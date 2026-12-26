import { localDay, newestFirst } from '../domain/lifts'
import { db } from './db'
import { loadLibrary } from './library'

export async function buildExport(store = db) {
  const { liftsByExercise, workouts, nameOf } = await loadLibrary(store)
  const lifts = [...liftsByExercise.values()].flat().sort(newestFirst)
  return {
    app: 'PR',
    version: 1,
    exported_at: new Date().toISOString(),
    unit: 'lb',
    lifts: lifts.map(({ id, exercise_id, weight, reps, performed_on, created_at }) => ({
      id,
      exercise_id,
      exercise: nameOf(exercise_id),
      weight,
      reps,
      performed_on,
      created_at,
    })),
    workouts: workouts.map(({ id, name, exercise_ids }) => ({ id, name, exercises: exercise_ids.map(nameOf) })),
  }
}

/** Uses the share sheet where there is one: an installed iOS app has nowhere to show a download. */
export async function exportJson(): Promise<void> {
  const file = new File([JSON.stringify(await buildExport(), null, 2)], `pr-${localDay()}.json`, {
    type: 'application/json',
  })
  const touch = matchMedia('(pointer: coarse)').matches
  if (touch && 'canShare' in navigator && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) throw error
    }
    return
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
