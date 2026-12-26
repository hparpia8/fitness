import { useId, type ReactNode, type Ref } from 'react'
import { formatDay, localDay, type Draft, type DraftField } from '../domain/lifts'
import { FormRow } from './FormRow'
import { card } from './styles'

interface Props {
  draft: Draft
  onChange: (draft: Draft) => void
  problem: { field: DraftField; message: string } | null
  weightRef: Ref<HTMLInputElement>
  repsRef: Ref<HTMLInputElement>
  /** The first row of the card. */
  children?: ReactNode
}

/** One lift as a short form: weight, reps, date. Shared by Log and Edit. */
export function LiftFields({ draft, onChange, problem, weightRef, repsRef, children }: Props) {
  const id = useId()
  const check = (field: DraftField) => ({
    'aria-invalid': problem?.field === field,
    'aria-describedby': problem?.field === field ? `${id}-problem` : undefined,
  })

  return (
    <>
      <div className={`divide-y divide-line ${card}`}>
        {children}
        <FormRow
          label="Weight"
          unit="lb"
          numeric
          ref={weightRef}
          type="text"
          name="weight"
          inputMode="decimal"
          enterKeyHint="next"
          autoComplete="off"
          placeholder="0"
          maxLength={8}
          value={draft.weight}
          onChange={(event) => onChange({ ...draft, weight: event.target.value })}
          {...check('weight')}
        />
        <FormRow
          label="Reps"
          numeric
          ref={repsRef}
          type="text"
          name="reps"
          inputMode="numeric"
          enterKeyHint="done"
          autoComplete="off"
          placeholder="0"
          maxLength={4}
          value={draft.reps}
          onChange={(event) => onChange({ ...draft, reps: event.target.value })}
          {...check('reps')}
        />
        {/* The native picker sits invisibly over the row, so the row can say "Today". */}
        <div className="relative flex min-h-11 flex-wrap items-center justify-between gap-x-3 px-3.5 -outline-offset-3 outline-ink focus-within:outline-3 active:bg-pressed">
          <label htmlFor={`${id}-date`}>Date</label>
          <span className="whitespace-nowrap text-muted" aria-hidden="true">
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

      <p id={`${id}-problem`} role="alert" className="px-3.5 text-sm font-medium text-danger not-empty:mt-2">
        {problem?.message}
      </p>
    </>
  )
}
