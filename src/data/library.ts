import { byName, PRESETS, type Exercise } from '../domain/exercises'
import { groupByExercise, recentExerciseIds, type Lift } from '../domain/lifts'
import { db, type Plan, type Workout } from './db'

export interface PlanWithWorkouts extends Plan {
  /** Oldest first, so a plan keeps its order. */
  workouts: Workout[]
}

export interface Library {
  /** Every exercise, A to Z. */
  exercises: Exercise[]
  /** Exercise ids, most recently logged first. */
  recentIds: string[]
  liftsByExercise: Map<string, Lift[]>
  /** Oldest first. */
  plans: PlanWithWorkouts[]
  /** The one the Plan tab shows. */
  plan: PlanWithWorkouts | null
  nameOf: (exerciseId: string) => string
}

export async function loadLibrary(store = db): Promise<Library> {
  const [custom, allLifts, allPlans, allWorkouts, shown] = await Promise.all([
    store.exercises.toArray(),
    store.lifts.toArray(),
    store.plans.toArray(),
    store.workouts.toArray(),
    store.getMeta<string>('plan'),
  ])
  const lifts = allLifts.filter((lift) => !lift.deleted_at)
  const exercises = [
    ...PRESETS,
    ...custom.filter((exercise) => !exercise.deleted_at).map(({ id, name }) => ({ id, name })),
  ].sort(byName)
  const names = new Map(exercises.map(({ id, name }) => [id, name]))
  const workouts = inOrder(allWorkouts)
  const plans = inOrder(allPlans).map((plan) => ({
    ...plan,
    workouts: workouts.filter((workout) => workout.plan_id === plan.id),
  }))
  return {
    exercises,
    recentIds: recentExerciseIds(lifts).filter((id) => names.has(id)),
    liftsByExercise: groupByExercise(lifts),
    plans,
    plan: plans.find(({ id }) => id === shown) ?? plans[0] ?? null,
    nameOf: (id) => names.get(id) ?? 'Unnamed exercise',
  }
}

/** What isn't deleted, oldest first. */
const inOrder = <T extends { created_at: string; deleted_at: string | null }>(rows: T[]): T[] =>
  rows.filter((row) => !row.deleted_at).sort((a, b) => a.created_at.localeCompare(b.created_at))
