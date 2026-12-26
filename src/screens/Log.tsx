import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { addExercise, addLift, deleteLift } from '../data/db'
import type { Library } from '../data/library'
import {
  beats,
  bestLift,
  emptyDraft,
  formatDay,
  formatLift,
  parseDraft,
  type Draft,
  type DraftField,
} from '../domain/lifts'
import { requestSync } from '../sync/sync'
import { Header } from '../ui/Header'
import { ChevronRight } from '../ui/icons'
import { LiftFields } from '../ui/LiftFields'
import { Notice } from '../ui/Notice'
import { primaryButton, rowButton } from '../ui/styles'
import { useNotice } from '../ui/useNotice'
import { ExercisePicker } from './ExercisePicker'

interface Props {
  library: Library
  /** Chosen here or in Plan. null means the last one logged. */
  picked: string | null
  setPicked: (exerciseId: string) => void
}

export function Log({ library, picked, setPicked }: Props) {
  const [pickerOpen, setPickerOpen] = useState(false)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [problem, setProblem] = useState<{ field: DraftField; message: string } | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const { notice, show, clear } = useNotice()
  const saving = useRef(false)
  const weightRef = useRef<HTMLInputElement>(null)
  const repsRef = useRef<HTMLInputElement>(null)

  // Opens on the last exercise logged, so repeating one is just two numbers and Save.
  const exerciseId = picked ?? library.recentIds[0] ?? null
  const best = exerciseId ? bestLift(library.liftsByExercise.get(exerciseId) ?? []) : undefined


  function pick(id: string) {
    // iOS only raises the keypad if focus moves inside the tap itself, so close the sheet synchronously.
    flushSync(() => {
      setPicked(id)
      setPickerOpen(false)
      setProblem(null)
      clear()
    })
    weightRef.current?.focus()
  }

  async function create(name: string) {
    const exercise = await addExercise(name)
    void requestSync()
    pick(exercise.id)
  }

  async function save() {
    if (saving.current) return
    setFailure(null)
    if (!exerciseId) {
      setPickerOpen(true)
      return
    }
    const parsed = parseDraft(draft)
    if (!parsed.ok) {
      setProblem(parsed)
      if (parsed.field === 'weight') weightRef.current?.focus()
      if (parsed.field === 'reps') repsRef.current?.focus()
      return
    }

    saving.current = true
    try {
      const lift = await addLift({ exercise_id: exerciseId, ...parsed.value })
      setPicked(exerciseId)
      setDraft(emptyDraft)
      setProblem(null)
      // Drops the keypad so the confirmation and Undo are in view.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      show({
        title: `Saved ${formatLift(lift)}`,
        newBest: best !== undefined && beats(lift, best),
        onUndo: () => void undo(lift.id, draft),
      })
      void requestSync()
      if ('storage' in navigator) void navigator.storage.persist()
    } catch {
      setFailure('That didn’t save. Your numbers are still here, so try again.')
    } finally {
      saving.current = false
    }
  }

  async function undo(id: string, previous: Draft) {
    try {
      await deleteLift(id)
      // Give the numbers back: undo usually means "fix that", not "forget it".
      setDraft((current) => (current.weight === '' && current.reps === '' ? previous : current))
      show({ title: 'Entry removed' })
      void requestSync()
    } catch {
      setFailure('Undo didn’t work. You can delete the entry in Records.')
    }
  }

  return (
    <>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
      >
        <Header title="Log">
          <button type="submit" className={primaryButton}>
            Save
          </button>
        </Header>
        <LiftFields
          draft={draft}
          onChange={(next) => {
            setDraft(next)
            setProblem(null)
          }}
          problem={problem}
          weightRef={weightRef}
          repsRef={repsRef}
        >
          <button type="button" onClick={() => setPickerOpen(true)} className={`flex items-center justify-between gap-3 ${rowButton}`}>
            Exercise{' '}
            <span className="flex min-w-0 items-center gap-1 text-right text-muted">
              <span className="min-w-0 wrap-break-word">{exerciseId ? library.nameOf(exerciseId) : 'Choose'}</span>
              <ChevronRight />
            </span>
          </button>
        </LiftFields>
      </form>

      {exerciseId && (
        <p className="px-3.5 pt-2 text-sm text-muted tabular-nums">
          {best ? `Best ${formatLift(best)}, ${formatDay(best.performed_on)}` : 'No lifts yet'}
        </p>
      )}
      <p role="alert" className="font-medium text-danger not-empty:mt-3">
        {failure}
      </p>
      <div className="mt-3">
        <Notice notice={notice} />
      </div>

      <ExercisePicker
        open={pickerOpen}
        library={library}
        onClose={() => setPickerOpen(false)}
        onPick={pick}
        onCreate={create}
      />
    </>
  )
}
