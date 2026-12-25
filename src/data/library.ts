import { byName, PRESETS, type Exercise } from '../domain/exercises'
import { groupByExercise, recentExerciseIds, type Lift } from '../domain/lifts'
import { db } from './db'

export interface Library {
  /** Every exercise, A to Z. */
  exercises: Exercise[]
  /** Exercise ids, most recently logged first. */
  recentIds: string[]
  liftsByExercise: Map<string, Lift[]>
  nameOf: (exerciseId: string) => string
}

export async function loadLibrary(store = db): Promise<Library> {
  const [custom, allLifts] = await Promise.all([store.exercises.toArray(), store.lifts.toArray()])
  const lifts = allLifts.filter((lift) => !lift.deleted_at)
  const exercises = [
    ...PRESETS,
    ...custom.filter((exercise) => !exercise.deleted_at).map(({ id, name }) => ({ id, name })),
  ].sort(byName)
  const names = new Map(exercises.map(({ id, name }) => [id, name]))
  return {
    exercises,
    recentIds: recentExerciseIds(lifts).filter((id) => names.has(id)),
    liftsByExercise: groupByExercise(lifts),
    nameOf: (id) => names.get(id) ?? 'Unnamed exercise',
  }
}
