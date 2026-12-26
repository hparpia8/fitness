import { useId, type ComponentProps, type ReactNode, type Ref } from 'react'
import { formatDay, localDay, type Draft, type DraftField } from '../domain/lifts'
import { ChevronDown } from './icons'
import { card, primaryButton } from './styles'

interface Props {
  draft: Draft
  onChange: (draft: Draft) => void
  onSave: () => void
  problem: { field: DraftField; message: string } | null
  weightRef: Ref<HTMLInputElement>
  repsRef: Ref<HTMLInputElement>
  /** The top of the card. */
  children?: ReactNode
}

/** One lift on one card: weight and reps, then the date and Save. Shared by Log and Edit. */
export function LiftFields({ draft, onChange, onSave, problem, weightRef, repsRef, children }: Props) {
  const id = useId()
  const check = (field: DraftField) => ({
    'aria-invalid': problem?.field === field,
    'aria-describedby': problem?.field === field ? `${id}-problem` : undefined,
  })

  return (
    <form
      noValidate
      className={`px-3.5 pb-1.5 ${card}`}
      onSubmit={(event) => {
        event.preventDefault()
        onSave()
      }}
    >
      {children}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(7.5rem,100%),1fr))] gap-x-2.5 gap-y-2 pt-2.5">
        <NumberBox
          label="Weight"
          unit="lb"
          ref={weightRef}
          name="weight"
          inputMode="decimal"
          enterKeyHint="next"
          maxLength={8}
          value={draft.weight}
          onChange={(event) => onChange({ ...draft, weight: event.target.value })}
          {...check('weight')}
        />
        <NumberBox
          label="Reps"
          ref={repsRef}
          name="reps"
          inputMode="numeric"
          enterKeyHint="done"
          maxLength={4}
          value={draft.reps}
          onChange={(event) => onChange({ ...draft, reps: event.target.value })}
          {...check('reps')}
        />
      </div>
      <p id={`${id}-problem`} role="alert" className="text-sm font-medium text-danger not-empty:mt-2">
        {problem?.message}
      </p>
      <div className="mt-1.5 flex min-h-11 flex-wrap items-center justify-between gap-x-3">
        {/* The native picker sits invisibly over the words, so they can say "Today". */}
        <div className="press relative flex min-h-11 min-w-11 items-center gap-0.5 rounded-lg text-[0.9375rem] text-muted outline-ink focus-within:outline-3">
          <label htmlFor={`${id}-date`} className="sr-only">
            Date
          </label>
          <span className="whitespace-nowrap" aria-hidden="true">
            {formatDay(draft.date ?? localDay())}
          </span>
          <ChevronDown />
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
        <button type="submit" className={primaryButton}>
          Save
        </button>
      </div>
    </form>
  )
}

/** A tap anywhere on the box or its name starts typing. */
function NumberBox({ label, unit, ...input }: { label: string; unit?: string } & ComponentProps<'input'>) {
  const invalid = input['aria-invalid'] === true
  return (
    <label className="block min-w-0">
      <span className={`text-[0.8125rem] ${invalid ? 'text-danger' : 'text-muted'}`}>
        {label}
        {unit && <span className="sr-only"> ({unit})</span>}
      </span>
      <span
        className={`mt-1 flex items-center gap-1 rounded-[0.625rem] bg-ground px-[min(0.75rem,16px)] -outline-offset-1 focus-within:outline-[1.5px] ${invalid ? 'outline-[1.5px] outline-danger' : 'outline-ink'}`}
      >
        <input
          {...input}
          type="text"
          autoComplete="off"
          placeholder="0"
          className="row-input min-h-11 w-full min-w-0 flex-1 bg-transparent text-[min(1.25rem,34px)] font-semibold tabular-nums placeholder:font-normal"
        />
        {unit && (
          <span aria-hidden="true" className="text-sm text-muted">
            {unit}
          </span>
        )}
      </span>
    </label>
  )
}
