import { createClient } from '@supabase/supabase-js'
import type { SyncedTable } from '../data/db'
import type { Cursor, Remote, RemoteRow } from './engine'

const PAGE = 500
const COLUMNS: Record<SyncedTable, string> = {
  exercises: 'id,name,created_at,updated_at,deleted_at',
  lifts: 'id,exercise_id,weight,reps,performed_on,created_at,updated_at,deleted_at',
  plans: 'id,name,created_at,updated_at,deleted_at',
  workouts: 'id,plan_id,name,exercise_ids,created_at,updated_at,deleted_at',
}

export function connect(url: string, key: string) {
  return createClient(url, key, { auth: { detectSessionInUrl: false } })
}

export type Client = ReturnType<typeof connect>

export function supabaseRemote(client: Client, userId: string): Remote {
  return {
    async push(table, rows) {
      const { error } = await client
        .from(table)
        .upsert(rows.map((row) => ({ ...row, user_id: userId })), { onConflict: 'user_id,id' })
      if (error) throw error
    },
    async pull(table: SyncedTable, after: Cursor | null) {
      let query = client.from(table).select(COLUMNS[table]).order('updated_at').order('id').limit(PAGE)
      if (after) {
        query = query.or(
          `updated_at.gt."${after.updated_at}",and(updated_at.eq."${after.updated_at}",id.gt.${after.id})`,
        )
      }
      const { data, error } = await query
      if (error) throw error
      return data as unknown as RemoteRow[]
    },
  }
}
