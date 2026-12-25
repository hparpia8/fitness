import { useId, type Ref } from 'react'
import { formatDay, localDay, type Draft, type DraftField } from '../domain/lifts'

interface Props {
  draft: Draft
  onChange: (draft: Draft) => void
  problem: { field: DraftField; message: string } | null
  weightRef: Ref<HTMLInputElement>
  repsRef: Ref<HTMLInputElement>
}

const NUMBER_INPUT =
  'w-full min-w-0 rounded-card border bg-surface py-3 text-center text-5xl leading-none font-semibold tracking-tight tabular-nums'

/** The lift as it is spoken: weight × reps, then the day. Shared by Log and Edit. */
export function LiftFields({ draft, onChange, problem, weightRef, repsRef }: Props) {
  const id = useId()
  const border = (field: DraftField) => (problem?.field === field ? 'border-danger' : 'border-field')
  const described = (field: DraftField) => (problem?.field === field ? `${id}-problem` : undefined)

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,3fr)_auto_minmax(0,2fr)] items-end gap-x-2">
        <label htmlFor={`${id}-weight`} className="mb-1.5 text-sm font-medium text-muted">
          Weight (lb)
        </label>
        <span aria-hidden="true" />
        <label htmlFor={`${id}-reps`} className="mb-1.5 text-sm font-medium text-muted">
          Reps
        </label>
        <input
          ref={weightRef}
          id={`${id}-weight`}
          name="weight"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="next"
          maxLength={8}
          value={draft.weight}
          onChange={(event) => onChange({ ...draft, weight: event.target.value })}
          aria-invalid={problem?.field === 'weight'}
          aria-describedby={described('weight')}
          className={`${NUMBER_INPUT} ${border('weight')}`}
        />
        <span className="self-center text-2xl text-muted" aria-hidden="true">
          ×
        </span>
        <input
          ref={repsRef}
          id={`${id}-reps`}
          name="reps"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={4}
          value={draft.reps}
          onChange={(event) => onChange({ ...draft, reps: event.target.value })}
          aria-invalid={problem?.field === 'reps'}
          aria-describedby={described('reps')}
          className={`${NUMBER_INPUT} ${border('reps')}`}
        />
      </div>

      <p id={`${id}-problem`} role="alert" className="text-sm font-medium text-danger not-empty:mt-2">
        {problem?.message}
      </p>

      {/* The native picker sits invisibly over the row, so the row can say "Today". */}
      <div className="relative mt-2 flex min-h-11 items-center justify-between rounded-lg px-1 focus-within:outline-3 focus-within:outline-accent">
        <label htmlFor={`${id}-date`} className="text-muted">
          Date
        </label>
        <span className="font-semibold text-accent" aria-hidden="true">
          {formatDay(draft.date ?? localDay())}
        </span>
        <input
          id={`${id}-date`}
          name="date"
          type="date"
          required
          value={draft.date ?? localDay()}
          onChange={(event) => onChange({ ...draft, date: event.target.value || null })}
          onClick={(event) => {
            try {
              event.currentTarget.showPicker()
            } catch {
              // iOS opens its own picker on tap.
            }
          }}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  )
}
