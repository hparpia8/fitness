import { useId, type ComponentProps, type CSSProperties, type ReactNode, type Ref } from 'react'
import { digitsWide } from './LiftNumber'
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
  /** The first row of the card. */
  children?: ReactNode
}

/** One lift on one card: weight and reps, then the day, then the button. Shared by Log and Edit. */
export function LiftFields({ draft, onChange, problem, weightRef, repsRef, action, children }: Props) {
  const id = useId()
  const check = (field: DraftField) => ({
    'aria-invalid': problem?.field === field,
    'aria-describedby': problem?.field === field ? `${id}-problem` : undefined,
  })

  // A little over the digits' own width, so the caret fits too.
  const size = {
    '--weight-ems': digitsWide(draft.weight || '0') + 0.1,
    '--reps-ems': digitsWide(draft.reps || '0') + 0.1,
  } as CSSProperties

  return (
    <div>
      <div className="divide-y divide-line overflow-hidden rounded-card bg-surface">
        {children}
        <div className="@container">
          <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] divide-x divide-line" style={size}>
            <NumberCell
              label="Weight (lb)"
              id={`${id}-weight`}
              ref={weightRef}
              name="weight"
              inputMode="decimal"
              enterKeyHint="next"
              maxLength={8}
              value={draft.weight}
              onChange={(event) => onChange({ ...draft, weight: event.target.value })}
              {...check('weight')}
            />
            <NumberCell
              label="Reps"
              id={`${id}-reps`}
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
        </div>
        {/* The native picker sits invisibly over the row, so the row can say "Today". */}
        <div className="relative flex min-h-13 items-center justify-between gap-3 pr-3 pl-4 -outline-offset-3 outline-ink focus-within:outline-3 active:bg-pressed">
          <label htmlFor={`${id}-date`}>Date</label>
          <span className="rounded-lg bg-pressed px-3 py-1.5 font-medium whitespace-nowrap" aria-hidden="true">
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

      <p id={`${id}-problem`} role="alert" className="px-4 font-medium text-danger not-empty:mt-2">
        {problem?.message}
      </p>

      <button type="submit" className={`mt-4 w-full ${primaryButton}`}>
        {action}
      </button>
    </div>
  )
}

/** The input fills its cell, so a tap anywhere in it starts typing. */
function NumberCell({ label, id, ...input }: { label: string } & ComponentProps<'input'>) {
  const invalid = input['aria-invalid'] === true
  return (
    <div className="relative h-22">
      <label htmlFor={id} className={`absolute top-2.5 left-4 text-sm font-medium ${invalid ? 'text-danger' : 'text-muted'}`}>
        {label}
      </label>
      <input
        {...input}
        id={id}
        type="text"
        autoComplete="off"
        placeholder="0"
        className={`entry-size absolute inset-0 size-full rounded-card bg-transparent px-4 pt-6 font-bold tracking-tight tabular-nums -outline-offset-4 focus-visible:outline-2 placeholder:font-semibold placeholder:text-field ${invalid ? 'outline-2 outline-danger' : ''}`}
      />
    </div>
  )
}
