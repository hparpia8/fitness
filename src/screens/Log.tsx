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
import { useNotice } from '../ui/useNotice'
import { ExercisePicker } from './ExercisePicker'

export function Log({ library, onOpenBackup }: { library: Library; onOpenBackup: () => void }) {
  const [picked, setPicked] = useState<string | null>(null)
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
        title: `${library.nameOf(exerciseId)}, ${formatLift(lift)}`,
        detail: best && beats(lift, best) ? `Saved. New best, up from ${formatLift(best)}.` : 'Saved.',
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
      <Header title="Log" onOpenBackup={onOpenBackup} />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
      >
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="press flex min-h-17 w-full items-center gap-3 rounded-card bg-surface py-2.5 pr-3 pl-4 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-xl leading-tight font-semibold tracking-tight wrap-break-word">
              {exerciseId ? library.nameOf(exerciseId) : 'Choose exercise'}
            </span>
            <span className="mt-0.5 block text-sm text-muted tabular-nums">
              {best
                ? `Best ${formatLift(best)}, ${formatDay(best.performed_on)}`
                : exerciseId
                  ? 'No lifts yet'
                  : 'Pick from the list or add your own'}
            </span>
          </span>
          <span className="text-muted">
            <ChevronRight />
          </span>
        </button>

        <div className="mt-4">
          <LiftFields
            draft={draft}
            onChange={(next) => {
              setDraft(next)
              setProblem(null)
            }}
            problem={problem}
            weightRef={weightRef}
            repsRef={repsRef}
          />
        </div>

        <button
          type="submit"
          className="press mt-2 min-h-13 w-full rounded-card bg-accent px-4 text-lg font-semibold text-on-accent"
        >
          Save
        </button>
      </form>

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
