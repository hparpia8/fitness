import { Dexie, type EntityTable, type Table } from 'dexie'
import type { Lift } from '../domain/lifts'

export interface CustomExercise {
  id: string
  name: string
  created_at: string
  deleted_at: string | null
}

/** A named set of workouts, such as Plan A. */
export interface Plan {
  id: string
  name: string
  created_at: string
  deleted_at: string | null
}

/** A named list of exercises, in order. One day of a plan. */
export interface Workout {
  id: string
  plan_id: string
  name: string
  exercise_ids: string[]
  created_at: string
  deleted_at: string | null
}

/** In upload order. A row goes after what it points to, so another device never sees a lift before its exercise's name. */
export const SYNCED_TABLES = ['exercises', 'lifts', 'plans', 'workouts'] as const
export type SyncedTable = (typeof SYNCED_TABLES)[number]

/** One entry per row waiting to upload. `rev` changes on every edit, so an edit made mid-upload is not lost. */
export interface OutboxEntry {
  key: string
  table: SyncedTable
  row_id: string
  rev: string
}

export interface Account {
  user_id: string
  email: string
}

/** An emailed code the app is waiting for. Stored because iOS may close the app while you read the email. */
export interface PendingCode {
  email: string
  purpose: 'sign-up' | 'reset'
}

interface Meta {
  key: string
  value: unknown
}

export class AppDb extends Dexie {
  exercises!: EntityTable<CustomExercise, 'id'>
  lifts!: EntityTable<Lift, 'id'>
  plans!: EntityTable<Plan, 'id'>
  workouts!: EntityTable<Workout, 'id'>
  outbox!: Table<OutboxEntry, string>
  meta!: Table<Meta, string>

  // The name is where people's lifts are stored, so it stays even though the app's name changed.
  constructor(name = 'pr') {
    super(name)
    this.version(1).stores({ exercises: 'id', lifts: 'id', outbox: 'key, table', meta: 'key' })
    this.version(2).stores({ workouts: 'id' })
    this.version(3)
      .stores({ plans: 'id' })
      .upgrade(async (tx) => {
        // Workouts used to stand alone. They become the first plan.
        const workouts = tx.table<Workout, string>('workouts')
        const ids = await workouts.toCollection().primaryKeys()
        if (ids.length === 0) return
        const plan: Plan = { ...newRow(), name: FIRST_PLAN }
        await tx.table('plans').add(plan)
        await workouts.toCollection().modify({ plan_id: plan.id })
        await tx.table('outbox').bulkPut([outboxEntry('plans', plan.id), ...ids.map((id) => outboxEntry('workouts', id))])
      })
  }

  async getMeta<T>(key: string): Promise<T | undefined> {
    return (await this.meta.get(key))?.value as T | undefined
  }

  async setMeta(key: string, value: unknown): Promise<void> {
    await this.meta.put({ key, value })
  }
}

const FIRST_PLAN = 'Plan A'

function outboxEntry(table: SyncedTable, row_id: string): OutboxEntry {
  return { key: `${table}:${row_id}`, table, row_id, rev: crypto.randomUUID() }
}

function newRow() {
  return { id: crypto.randomUUID(), created_at: new Date().toISOString(), deleted_at: null }
}

export const db = new AppDb()

/** Every write also queues the row for upload, in the same transaction. */
async function insert<T extends { id: string }>(table: SyncedTable, row: T, store: AppDb): Promise<T> {
  await store.transaction('rw', store.table(table), store.outbox, async () => {
    await store.table(table).add(row)
    await store.outbox.put(outboxEntry(table, row.id))
  })
  return row
}

async function update(table: SyncedTable, id: string, changes: object, store: AppDb): Promise<void> {
  await store.transaction('rw', store.table(table), store.outbox, async () => {
    await store.table(table).update(id, changes)
    await store.outbox.put(outboxEntry(table, id))
  })
}

export const deleteRow = (table: SyncedTable, id: string, store = db) =>
  update(table, id, { deleted_at: new Date().toISOString() }, store)

export const restoreRow = (table: SyncedTable, id: string, store = db) => update(table, id, { deleted_at: null }, store)

type LiftValues = Pick<Lift, 'exercise_id' | 'weight' | 'reps' | 'performed_on'>

export const addLift = (values: LiftValues, store = db): Promise<Lift> =>
  insert('lifts', { ...newRow(), ...values }, store)

export const updateLift = (id: string, changes: Partial<Omit<LiftValues, 'exercise_id'>>, store = db) =>
  update('lifts', id, changes, store)

export const addExercise = (name: string, store = db): Promise<CustomExercise> =>
  insert('exercises', { ...newRow(), name }, store)

/** Which plan the Plan tab shows. Each phone remembers its own. */
export const showPlan = (id: string, store = db) => store.setMeta('plan', id)

export async function addPlan(name: string, store = db): Promise<Plan> {
  const plan: Plan = await insert('plans', { ...newRow(), name }, store)
  await showPlan(plan.id, store)
  return plan
}

export const renamePlan = (id: string, name: string, store = db) => update('plans', id, { name }, store)

type WorkoutValues = Pick<Workout, 'name' | 'exercise_ids'>

/** Without a plan to go in, it starts the first one. */
export async function addWorkout(planId: string | null, values: WorkoutValues, store = db): Promise<void> {
  await store.transaction('rw', store.plans, store.workouts, store.outbox, store.meta, async () => {
    const plan_id = planId ?? (await addPlan(FIRST_PLAN, store)).id
    await insert('workouts', { ...newRow(), plan_id, ...values }, store)
  })
}

export const updateWorkout = (id: string, values: WorkoutValues, store = db) => update('workouts', id, values, store)

/** Makes `account` the owner of this phone's data. A new owner gets every row uploaded and a fresh download. */
export async function adoptAccount(account: Account, store = db): Promise<void> {
  await store.transaction('rw', store.tables, async () => {
    const owner = await store.getMeta<string>('owner')
    if (owner !== account.user_id) {
      await store.meta.bulkDelete(SYNCED_TABLES.map((table) => `cursor:${table}`))
      for (const table of SYNCED_TABLES) {
        const ids = await store.table<unknown, string>(table).toCollection().primaryKeys()
        await store.outbox.bulkPut(ids.map((id) => outboxEntry(table, id)))
      }
      await store.setMeta('owner', account.user_id)
    }
    await store.setMeta('account', account)
  })
}
