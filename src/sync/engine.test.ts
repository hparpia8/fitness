import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { Dexie } from 'dexie'
import { addExercise, addLift, addPlan, addWorkout, adoptAccount, AppDb, deleteRow, updateLift, type SyncedTable } from '../data/db'
import { buildExport } from '../data/export'
import { loadLibrary } from '../data/library'
import { syncOnce, type Cursor, type Remote, type RemoteRow } from './engine'

/** A server that stamps rows like the real trigger does and hands them out in small pages. */
class FakeServer implements Remote {
  rows = { exercises: new Map<string, RemoteRow>(), lifts: new Map<string, RemoteRow>(), plans: new Map<string, RemoteRow>(), workouts: new Map<string, RemoteRow>() }
  clock = Date.parse('2026-01-01T00:00:00Z')
  pushes: SyncedTable[] = []
  down = false
  duringPush: (() => Promise<void>) | undefined

  async push(table: SyncedTable, rows: object[]) {
    if (this.down) throw new Error('offline')
    this.pushes.push(table)
    for (const row of rows as RemoteRow[]) {
      this.rows[table].set(row.id, { ...row, updated_at: new Date((this.clock += 1000)).toISOString() })
    }
    await this.duringPush?.()
  }

  pull(table: SyncedTable, after: Cursor | null) {
    if (this.down) return Promise.reject(new Error('offline'))
    const rows = [...this.rows[table].values()]
      .sort((a, b) => a.updated_at.localeCompare(b.updated_at) || a.id.localeCompare(b.id))
      .filter((row) => !after || row.updated_at > after.updated_at || (row.updated_at === after.updated_at && row.id > after.id))
      .slice(0, 2)
    return Promise.resolve(rows)
  }
}

const bench = { exercise_id: 'bench-press', weight: 225, reps: 5, performed_on: '2026-01-01' }
let count = 0
const newPhone = () => new AppDb(`test-${count++}`)

describe('sync', () => {
  let server: FakeServer
  let a: AppDb
  let b: AppDb
  beforeEach(() => {
    server = new FakeServer()
    a = newPhone()
    b = newPhone()
  })

  it('copies lifts and custom exercises to another device, exercises first', async () => {
    const exercise = await addExercise('Zercher Squat', a)
    for (let reps = 1; reps <= 5; reps++) await addLift({ ...bench, exercise_id: exercise.id, reps }, a)
    await syncOnce(a, server)
    await syncOnce(b, server)
    expect(server.pushes).toEqual(['exercises', 'lifts'])
    expect(await b.lifts.count()).toBe(5)
    expect(await b.exercises.get(exercise.id)).toEqual(exercise)
    expect(await a.outbox.count()).toBe(0)
  })

  it('keeps everything queued while the server is down, then sends it', async () => {
    server.down = true
    await addLift(bench, a)
    await expect(syncOnce(a, server)).rejects.toThrow('offline')
    expect(await a.outbox.count()).toBe(1)
    server.down = false
    await syncOnce(a, server)
    expect(server.rows.lifts.size).toBe(1)
    expect(await a.outbox.count()).toBe(0)
  })

  it('lets the last device to sync win', async () => {
    const lift = await addLift(bench, a)
    await syncOnce(a, server)
    await syncOnce(b, server)
    await updateLift(lift.id, { weight: 230 }, b)
    await updateLift(lift.id, { weight: 235 }, a)
    await syncOnce(b, server)
    await syncOnce(a, server)
    await syncOnce(b, server)
    expect((await a.lifts.get(lift.id))?.weight).toBe(235)
    expect((await b.lifts.get(lift.id))?.weight).toBe(235)
  })

  it('does not lose an edit made while the same row is uploading', async () => {
    const lift = await addLift(bench, a)
    server.duringPush = async () => {
      server.duringPush = undefined
      await updateLift(lift.id, { reps: 6 }, a)
    }
    await syncOnce(a, server)
    expect((await a.lifts.get(lift.id))?.reps).toBe(6)
    expect(await a.outbox.count()).toBe(1)
    await syncOnce(a, server)
    expect(server.rows.lifts.get(lift.id)?.reps).toBe(6)
  })

  it('carries deletes across', async () => {
    const lift = await addLift(bench, a)
    await syncOnce(a, server)
    await syncOnce(b, server)
    await deleteRow('lifts', lift.id, a)
    await syncOnce(a, server)
    await syncOnce(b, server)
    expect((await b.lifts.get(lift.id))?.deleted_at).toBeTruthy()
    expect((await buildExport(b)).lifts).toEqual([])
  })

  it('queues every row again for a new account, but not for the same one', async () => {
    const lift = await addLift(bench, a)
    const first = { user_id: 'one', email: 'one@example.com' }
    await adoptAccount(first, a)
    await syncOnce(a, server)
    await adoptAccount(first, a)
    expect(await a.outbox.count()).toBe(0)
    await adoptAccount({ user_id: 'two', email: 'two@example.com' }, a)
    expect(await a.outbox.toArray()).toMatchObject([{ row_id: lift.id }])
    expect(await a.getMeta('cursor:lifts')).toBeUndefined()
  })

  it('copies plans before their workouts, and a deleted plan takes its workouts with it', async () => {
    await addWorkout(null, { name: 'Day 1', exercise_ids: ['bench-press'] }, a)
    const planB = await addPlan('Plan B', a)
    await addWorkout(planB.id, { name: 'Pull', exercise_ids: ['chin-up'] }, a)
    await syncOnce(a, server)
    await syncOnce(b, server)
    expect(server.pushes).toEqual(['plans', 'workouts'])
    const names = async () => (await loadLibrary(b)).plans.map(({ name, workouts }) => [name, ...workouts.map((w) => w.name)])
    expect(await names()).toEqual([['Plan A', 'Day 1'], ['Plan B', 'Pull']])
    await deleteRow('plans', planB.id, a)
    await syncOnce(a, server)
    await syncOnce(b, server)
    expect(await names()).toEqual([['Plan A', 'Day 1']])
  })

  it('puts workouts made before plans existed into Plan A, and uploads them', async () => {
    const name = `test-${count++}`
    const old = new Dexie(name)
    old.version(1).stores({ exercises: 'id', lifts: 'id', outbox: 'key, table', meta: 'key' })
    old.version(2).stores({ workouts: 'id' })
    const id = crypto.randomUUID()
    await old.table('workouts').add({ id, name: 'Push day', exercise_ids: ['dip'], created_at: '2026-01-01', deleted_at: null })
    old.close()
    const upgraded = new AppDb(name)
    const { plan } = await loadLibrary(upgraded)
    expect(plan).toMatchObject({ name: 'Plan A', workouts: [{ id, name: 'Push day' }] })
    await syncOnce(upgraded, server)
    expect(server.rows.workouts.get(id)?.plan_id).toBe(plan?.id)
  })
})
