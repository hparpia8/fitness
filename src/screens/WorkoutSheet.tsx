import { useRef, useState } from 'react'
import { addExercise, addWorkout, updateWorkout, type Workout } from '../data/db'
import type { Library, PlanWithWorkouts } from '../data/library'
import { cleanName } from '../domain/exercises'
import { requestSync } from '../sync/sync'
import { ExerciseBrowser } from '../ui/ExerciseBrowser'
import { NameSheet } from '../ui/NameSheet'

interface Props {
  library: Library
  /** Where a new one goes. null when there is no plan yet. */
  plan: PlanWithWorkouts | null
  /** null makes a new one. */
  workout: Workout | null
  open: boolean
  onClose: () => void
  onDelete: () => void
}

/** A workout's name and which exercises are in it, in the order they were tapped. */
export function WorkoutSheet({ library, plan, workout, open, onClose, onDelete }: Props) {
  const [name, setName] = useState(workout?.name ?? `Day ${(plan?.workouts.length ?? 0) + 1}`)
  const [chosen, setChosen] = useState(workout?.exercise_ids ?? [])
  const [problem, setProblem] = useState<string | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const saving = useRef(false)

  function toggle(id: string) {
    setProblem(null)
    setChosen((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))
  }

  function rename(value: string) {
    setName(value)
    setProblem(null)
  }

  async function save() {
    const values = { name: cleanName(name), exercise_ids: chosen }
    if (values.name === '') {
      setProblem('Give the workout a name.')
      nameRef.current?.focus()
      return
    }
    if (chosen.length === 0) {
      setProblem('Pick at least one exercise.')
      return
    }
    if (saving.current) return
    saving.current = true
    try {
      await (workout ? updateWorkout(workout.id, values) : addWorkout(plan?.id ?? null, values))
      onClose()
      void requestSync()
    } catch {
      setProblem('That didn’t save. Try again.')
    } finally {
      saving.current = false
    }
  }

  return (
    <NameSheet
      title={workout ? 'Edit workout' : 'New workout'}
      open={open}
      onClose={onClose}
      onSave={() => void save()}
      name={name}
      onRename={rename}
      nameRef={nameRef}
      problem={problem}
    >
      <ExerciseBrowser
        library={library}
        // What it started with, not what is ticked now, so rows don't move under a finger.
        lead={{ title: 'In this workout', ids: workout?.exercise_ids ?? [] }}
        chosen={chosen}
        onPick={toggle}
        onCreate={async (newName) => {
          const exercise = await addExercise(newName)
          toggle(exercise.id)
        }}
      />
      {workout && (
        <div className="border-t border-line px-4 pt-1 pb-[calc(env(safe-area-inset-bottom)+0.5rem)]">
          <button type="button" onClick={onDelete} className="press min-h-11 w-full text-danger">
            Delete workout
          </button>
        </div>
      )}
    </NameSheet>
  )
}
