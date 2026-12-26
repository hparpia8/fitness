import { Dexie, type EntityTable, type Table } from 'dexie'
import type { Lift } from '../domain/lifts'

export interface CustomExercise {
  id: string
  name: string
  created_at: string
  deleted_at: string | null
}

/** A named list of exercises, in order. */
export interface Workout {
  id: string
  name: string
  exercise_ids: string[]
  created_at: string
  deleted_at: string | null
}

/** In upload order. Exercises go first so another device never sees a lift before its exercise's name. */
export const SYNCED_TABLES = ['exercises', 'lifts', 'workouts'] as const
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
  workouts!: EntityTable<Workout, 'id'>
  outbox!: Table<OutboxEntry, string>
  meta!: Table<Meta, string>

  constructor(name = 'pr') {
    super(name)
    this.version(1).stores({ exercises: 'id', lifts: 'id', outbox: 'key, table', meta: 'key' })
    this.version(2).stores({ workouts: 'id' })
  }

  async getMeta<T>(key: string): Promise<T | undefined> {
    return (await this.meta.get(key))?.value as T | undefined
  }

  async setMeta(key: string, value: unknown): Promise<void> {
    await this.meta.put({ key, value })
  }
}

export const db = new AppDb()

const outboxEntry = (table: SyncedTable, row_id: string): OutboxEntry => ({
  key: `${table}:${row_id}`,
  table,
  row_id,
  rev: crypto.randomUUID(),
})

type LiftValues = Pick<Lift, 'exercise_id' | 'weight' | 'reps' | 'performed_on'>

export async function addLift(values: LiftValues, store = db): Promise<Lift> {
  const lift: Lift = {
    id: crypto.randomUUID(),
    ...values,
    created_at: new Date().toISOString(),
    deleted_at: null,
  }
  await store.transaction('rw', store.lifts, store.outbox, async () => {
    await store.lifts.add(lift)
    await store.outbox.put(outboxEntry('lifts', lift.id))
  })
  return lift
}

export async function updateLift(
  id: string,
  changes: Partial<Pick<Lift, 'weight' | 'reps' | 'performed_on' | 'deleted_at'>>,
  store = db,
): Promise<void> {
  await store.transaction('rw', store.lifts, store.outbox, async () => {
    await store.lifts.update(id, changes)
    await store.outbox.put(outboxEntry('lifts', id))
  })
}

export const deleteLift = (id: string, store = db) =>
  updateLift(id, { deleted_at: new Date().toISOString() }, store)

export const restoreLift = (id: string, store = db) => updateLift(id, { deleted_at: null }, store)

export async function addExercise(name: string, store = db): Promise<CustomExercise> {
  const exercise: CustomExercise = {
    id: crypto.randomUUID(),
    name,
    created_at: new Date().toISOString(),
    deleted_at: null,
  }
  await store.transaction('rw', store.exercises, store.outbox, async () => {
    await store.exercises.add(exercise)
    await store.outbox.put(outboxEntry('exercises', exercise.id))
  })
  return exercise
}

type WorkoutValues = Pick<Workout, 'name' | 'exercise_ids'>

export async function addWorkout(values: WorkoutValues, store = db): Promise<void> {
  const workout: Workout = { id: crypto.randomUUID(), ...values, created_at: new Date().toISOString(), deleted_at: null }
  await store.transaction('rw', store.workouts, store.outbox, async () => {
    await store.workouts.add(workout)
    await store.outbox.put(outboxEntry('workouts', workout.id))
  })
}

export async function updateWorkout(
  id: string,
  changes: Partial<WorkoutValues & Pick<Workout, 'deleted_at'>>,
  store = db,
): Promise<void> {
  await store.transaction('rw', store.workouts, store.outbox, async () => {
    await store.workouts.update(id, changes)
    await store.outbox.put(outboxEntry('workouts', id))
  })
}

export const deleteWorkout = (id: string, store = db) =>
  updateWorkout(id, { deleted_at: new Date().toISOString() }, store)

export const restoreWorkout = (id: string, store = db) => updateWorkout(id, { deleted_at: null }, store)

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
