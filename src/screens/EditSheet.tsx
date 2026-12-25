import { useRef, useState } from 'react'
import { deleteLift, updateLift } from '../data/db'
import { parseDraft, type Draft, type DraftField, type Lift } from '../domain/lifts'
import { requestSync } from '../sync/sync'
import { LiftFields } from '../ui/LiftFields'
import { Sheet } from '../ui/Sheet'

interface Props {
  lift: Lift
  exerciseName: string
  open: boolean
  onClose: () => void
  onSaved: () => void
  onDeleted: () => void
}

const toDraft = (lift: Lift): Draft => ({
  weight: String(lift.weight),
  reps: String(lift.reps),
  date: lift.performed_on,
})

export function EditSheet({ lift, exerciseName, open, onClose, onSaved, onDeleted }: Props) {
  const [draft, setDraft] = useState(() => toDraft(lift))
  const [wasOpen, setWasOpen] = useState(open)
  const [problem, setProblem] = useState<{ field: DraftField; message: string } | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const weightRef = useRef<HTMLInputElement>(null)
  const repsRef = useRef<HTMLInputElement>(null)

  // Reopening the same entry starts from what is stored, not from edits that were abandoned.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDraft(toDraft(lift))
      setProblem(null)
      setFailure(null)
    }
  }

  async function save() {
    const parsed = parseDraft(draft)
    if (!parsed.ok) {
      setProblem(parsed)
      if (parsed.field === 'weight') weightRef.current?.focus()
      if (parsed.field === 'reps') repsRef.current?.focus()
      return
    }
    try {
      await updateLift(lift.id, parsed.value)
      onClose()
      onSaved()
      void requestSync()
    } catch {
      setFailure('Those changes didn’t save. Try again.')
    }
  }

  async function remove() {
    try {
      await deleteLift(lift.id)
      onClose()
      onDeleted()
      void requestSync()
    } catch {
      setFailure('That entry couldn’t be deleted. Try again.')
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title={exerciseName}>
      <form
        noValidate
        className="overflow-y-auto px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]"
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
      >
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
        <button
          type="submit"
          className="press mt-2 min-h-13 w-full rounded-card bg-accent px-4 text-lg font-semibold text-on-accent"
        >
          Save changes
        </button>
        <button
          type="button"
          onClick={() => void remove()}
          className="press mt-3 min-h-12 w-full rounded-card font-semibold text-danger"
        >
          Delete entry
        </button>
        <p role="alert" className="font-medium text-danger not-empty:mt-3">
          {failure}
        </p>
      </form>
    </Sheet>
  )
}
