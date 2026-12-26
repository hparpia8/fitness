import { db } from '../data/db'
import type { Client } from './remote'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

export const syncConfigured = Boolean(url && key)

let clientPromise: Promise<Client> | undefined

/** Loaded on demand so opening the app never waits for it. */
export function getClient(): Promise<Client> {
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
