import { useRef, useState } from 'react'
import { addExercise, addWorkout, updateWorkout, type Workout } from '../data/db'
import type { Library } from '../data/library'
import { cleanName, MAX_NAME_LENGTH } from '../domain/exercises'
import { requestSync } from '../sync/sync'
import { ExerciseBrowser } from '../ui/ExerciseBrowser'
import { Sheet } from '../ui/Sheet'

interface Props {
  library: Library
  /** null makes a new one. */
  workout: Workout | null
  open: boolean
  onClose: () => void
  onDelete: () => void
}

/** A workout's name and which exercises are in it, in the order they were tapped. */
export function WorkoutSheet({ library, workout, open, onClose, onDelete }: Props) {
  const [name, setName] = useState(workout?.name ?? '')
  const [chosen, setChosen] = useState(workout?.exercise_ids ?? [])
  const [problem, setProblem] = useState<string | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const saving = useRef(false)

  function toggle(id: string) {
    setProblem(null)
    setChosen((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))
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
      await (workout ? updateWorkout(workout.id, values) : addWorkout(values))
      onClose()
      void requestSync()
    } catch {
      setProblem('That didn’t save. Try again.')
    } finally {
      saving.current = false
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={workout ? 'Edit workout' : 'New workout'}
      action={{ label: 'Save', onClick: () => void save() }}
    >
      <div className="px-4 pt-1 pb-3">
        <label className="block text-sm font-medium text-muted">
          Name
          <input
            ref={nameRef}
            type="text"
            name="workout"
            placeholder="Push day"
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="done"
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setProblem(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
            className="mt-1 min-h-12 w-full rounded-card border border-field bg-surface px-4 font-normal text-ink"
          />
        </label>
        <p role="alert" className="font-medium text-danger not-empty:mt-2">
          {problem}
        </p>
      </div>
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
        <div className="border-t border-line px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)]">
          <button type="button" onClick={onDelete} className="press min-h-12 w-full rounded-card font-semibold text-danger">
            Delete workout
          </button>
        </div>
      )}
    </Sheet>
  )
}
