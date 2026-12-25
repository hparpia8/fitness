import type { AppDb, SyncedTable } from '../data/db'

export interface Cursor {
  updated_at: string
  id: string
}

export type RemoteRow = Record<string, unknown> & { id: string; updated_at: string }

export interface Remote {
  push(table: SyncedTable, rows: object[]): Promise<void>
  /** Rows after the cursor in (updated_at, id) order, one page at a time. Empty means caught up. */
  pull(table: SyncedTable, after: Cursor | null): Promise<RemoteRow[]>
}

// Exercises go first so another device never sees a lift before its exercise's name.
const TABLES: SyncedTable[] = ['exercises', 'lifts']
const PUSH_BATCH = 500
/** Re-read a little history each time, in case a slower write committed behind the cursor. */
const OVERLAP_MS = 60_000
const FIRST_ID = '00000000-0000-0000-0000-000000000000'

export async function syncOnce(db: AppDb, remote: Remote): Promise<void> {
  for (const table of TABLES) await pushTable(db, remote, table)
  for (const table of TABLES) await pullTable(db, remote, table)
}

async function pushTable(db: AppDb, remote: Remote, table: SyncedTable) {
  const pending = await db.outbox.where('table').equals(table).toArray()
  for (let start = 0; start < pending.length; start += PUSH_BATCH) {
    const batch = pending.slice(start, start + PUSH_BATCH)
    const rows = await db.table<object, string>(table).bulkGet(batch.map((entry) => entry.row_id))
    await remote.push(table, rows.filter((row) => row !== undefined))
    await db.transaction('rw', db.outbox, async () => {
      for (const sent of batch) {
        const current = await db.outbox.get(sent.key)
        if (current?.rev === sent.rev) await db.outbox.delete(sent.key)
      }
    })
  }
}

async function pullTable(db: AppDb, remote: Remote, table: SyncedTable) {
  const saved = await db.getMeta<Cursor>(`cursor:${table}`)
  let cursor: Cursor | null = saved
    ? { updated_at: new Date(Date.parse(saved.updated_at) - OVERLAP_MS).toISOString(), id: FIRST_ID }
    : null
  for (;;) {
    const page = await remote.pull(table, cursor)
    const last = page.at(-1)
    if (!last) return
    cursor = { updated_at: last.updated_at, id: last.id }
    const next = cursor
    await db.transaction('rw', db.table(table), db.outbox, db.meta, async () => {
      const waiting = new Set((await db.outbox.where('table').equals(table).toArray()).map((entry) => entry.row_id))
      // A row still waiting to upload keeps the local version: it will sync last, so it wins.
      const incoming = page.filter((row) => !waiting.has(row.id)).map(toLocal)
      await db.table(table).bulkPut(incoming)
      await db.setMeta(`cursor:${table}`, next)
    })
  }
}

function toLocal(row: RemoteRow): object {
  const local: Record<string, unknown> = { ...row }
  delete local.updated_at
  delete local.user_id
  // Postgres writes timestamps differently; keep one format so they still sort as text.
  if (typeof local.created_at === 'string') local.created_at = new Date(local.created_at).toISOString()
  return local
}
