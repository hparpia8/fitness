import { useSyncExternalStore } from 'react'
import { db, type Account } from '../data/db'
import { getClient, syncConfigured } from './client'
import { syncOnce } from './engine'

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

export const clearSyncResult = () => update({ failed: false, lastSyncedAt: null })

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
