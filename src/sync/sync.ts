import { useSyncExternalStore } from 'react'
import { adoptAccount, db, type Account } from '../data/db'
import { syncOnce } from './engine'
import type { Client } from './remote'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const syncConfigured = Boolean(url && key)

export interface SyncState {
  online: boolean
  running: boolean
  failed: boolean
  lastSyncedAt: number | null
}

let state: SyncState = { online: navigator.onLine, running: false, failed: false, lastSyncedAt: null }
const listeners = new Set<() => void>()

function update(changes: Partial<SyncState>) {
  state = { ...state, ...changes }
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSyncState = () => useSyncExternalStore(subscribe, () => state)

let clientPromise: Promise<Client> | undefined

/** Loaded on demand so opening the app never waits for it. */
function getClient(): Promise<Client> {
  clientPromise ??= import('./remote')
    .then(({ connect }) => {
      if (!url || !key) throw new Error('Sync is not configured')
      const client = connect(url, key)
      client.auth.onAuthStateChange((event) => {
        // Fires on sign-out and when the server revokes the session. A failed refresh while offline does not.
        if (event === 'SIGNED_OUT') void db.meta.delete('account')
      })
      return client
    })
    .catch((error: unknown) => {
      clientPromise = undefined
      throw error
    })
  return clientPromise
}

let again = false

/** Safe to call at any time. Never throws; the outbox keeps whatever did not go through. */
export async function requestSync(): Promise<void> {
  if (!syncConfigured) return
  if (state.running) {
    again = true
    return
  }
  // Claimed before the first await so two calls cannot both start.
  update({ running: true })
  try {
    do {
      again = false
      await attemptSync()
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- set by other calls during the await
    } while (again)
  } catch (error) {
    console.warn('Sync failed', error)
    update({ failed: true })
  } finally {
    update({ running: false })
  }
}

async function attemptSync(): Promise<void> {
  const account = await db.getMeta<Account>('account')
  if (!account || !navigator.onLine) return
  const client = await getClient()
  const { data, error } = await client.auth.getSession()
  if (error) throw error
  if (!data.session) {
    // Nothing stored to refresh: the session is really gone, so ask for a sign-in.
    await db.meta.delete('account')
    return
  }
  if (data.session.user.id !== account.user_id) throw new Error('Session belongs to another account')
  const { supabaseRemote } = await import('./remote')
  await withLock(() => syncOnce(db, supabaseRemote(client, account.user_id)))
  update({ failed: false, lastSyncedAt: Date.now() })
}

/** One sync at a time across tabs. */
async function withLock(work: () => Promise<void>): Promise<void> {
  if ('locks' in navigator) await navigator.locks.request('pr-sync', work)
  else await work()
}

export type SignInResult = 'ok' | 'wrong-credentials' | 'unreachable' | 'different-account'

let undecided: Account | null = null

export async function signIn(email: string, password: string): Promise<SignInResult> {
  try {
    const client = await getClient()
    const { data, error } = await client.auth.signInWithPassword({ email, password })
    if (error) return error.status === 400 ? 'wrong-credentials' : 'unreachable'
    const account = { user_id: data.user.id, email: data.user.email ?? email }
    const owner = await db.getMeta<string>('owner')
    if (owner && owner !== account.user_id) {
      undecided = account
      return 'different-account'
    }
    await adoptAccount(account)
    void requestSync()
    return 'ok'
  } catch {
    return 'unreachable'
  }
}

/** Answers `different-account`: either copy this phone's lifts to the new account, or back out. */
export async function resolveDifferentAccount(copyLifts: boolean): Promise<void> {
  const account = undecided
  undecided = null
  if (!account) return
  if (!copyLifts) return signOut()
  await adoptAccount(account)
  void requestSync()
}

export async function signOut(): Promise<void> {
  await db.meta.delete('account')
  update({ failed: false, lastSyncedAt: null })
  const client = await getClient()
  // Local scope works offline and leaves other devices signed in.
  await client.auth.signOut({ scope: 'local' })
}

export function startSync() {
  addEventListener('online', () => {
    update({ online: true })
    void requestSync()
  })
  addEventListener('offline', () => update({ online: false }))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    update({ online: navigator.onLine })
    void requestSync()
  })
  void requestSync()
}
