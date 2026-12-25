import { useId, type Ref } from 'react'
import { primaryButton } from './styles'
import { formatDay, localDay, type Draft, type DraftField } from '../domain/lifts'

interface Props {
  draft: Draft
  onChange: (draft: Draft) => void
  problem: { field: DraftField; message: string } | null
  weightRef: Ref<HTMLInputElement>
  repsRef: Ref<HTMLInputElement>
  /** What the submit button says. */
  action: string
}

const NUMBER_INPUT =
  'w-full min-w-0 rounded-card border bg-surface py-3 text-center text-[3.5rem] leading-none font-extrabold tracking-tighter tabular-nums'

/** The lift as it is spoken: weight × reps, then the day. Shared by Log and Edit. */
export function LiftFields({ draft, onChange, problem, weightRef, repsRef, action }: Props) {
  const id = useId()
  const border = (field: DraftField) => (problem?.field === field ? 'border-danger' : 'border-field')
  const described = (field: DraftField) => (problem?.field === field ? `${id}-problem` : undefined)

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,3fr)_auto_minmax(0,2fr)] items-end gap-x-2">
        <label htmlFor={`${id}-weight`} className="mb-1 text-sm font-medium text-muted">
          Weight (lb)
        </label>
        <span aria-hidden="true" />
        <label htmlFor={`${id}-reps`} className="mb-1 text-sm font-medium text-muted">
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

      <div className="mt-3 flex gap-3">
        {/* The native picker sits invisibly over the button, so the button can say "Today". */}
        <div className="press relative flex min-h-14 min-w-24 flex-col justify-center rounded-card bg-surface px-4 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ink">
          <label htmlFor={`${id}-date`} className="text-sm leading-tight text-muted">
            Date
          </label>
          <span className="leading-tight font-semibold whitespace-nowrap" aria-hidden="true">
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
        <button type="submit" className={`${primaryButton} min-w-0 flex-1`}>
          {action}
        </button>
      </div>
    </div>
  )
}
