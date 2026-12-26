import { byName, PRESETS, type Exercise } from '../domain/exercises'
import { groupByExercise, recentExerciseIds, type Lift } from '../domain/lifts'
import { db, type Workout } from './db'

export interface Library {
  /** Every exercise, A to Z. */
  exercises: Exercise[]
  /** Exercise ids, most recently logged first. */
  recentIds: string[]
  liftsByExercise: Map<string, Lift[]>
  /** Oldest first, so the plan keeps its order. */
  workouts: Workout[]
  nameOf: (exerciseId: string) => string
}

export async function loadLibrary(store = db): Promise<Library> {
  const [custom, allLifts, workouts] = await Promise.all([
    store.exercises.toArray(),
    store.lifts.toArray(),
    store.workouts.toArray(),
  ])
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
    workouts: workouts
      .filter((workout) => !workout.deleted_at)
      .sort((a, b) => a.created_at.localeCompare(b.created_at)),
    nameOf: (id) => names.get(id) ?? 'Unnamed exercise',
  }
}
