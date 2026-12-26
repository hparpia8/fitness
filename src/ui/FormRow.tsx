import type { ComponentProps } from 'react'

interface Props extends ComponentProps<'input'> {
  label: string
  /** For a number: right-aligned, with its unit after it if it has one. */
  numeric?: boolean
  unit?: string
}

/** One line of a form in a card: its name, then an input over the rest. A tap anywhere on it starts typing. */
export function FormRow({ label, numeric = false, unit, ...input }: Props) {
  const invalid = input['aria-invalid'] === true
  return (
    <label className="flex min-h-11 flex-wrap items-center gap-x-3 px-3.5 focus-within:bg-active">
      <span className={`${numeric ? '' : 'min-w-26'} ${invalid ? 'text-danger' : ''}`}>
        {label}
        {unit && <span className="sr-only"> ({unit})</span>}
      </span>
      {/* Drops under the name when large text leaves too little room beside it. */}
      <span className="flex min-w-[min(6rem,100%)] flex-1 items-center gap-1">
        <input
          {...input}
          className={`row-input min-h-11 min-w-0 flex-1 bg-transparent ${numeric ? 'text-right font-semibold tabular-nums placeholder:font-normal' : ''}`}
        />
        {unit && (
          <span aria-hidden="true" className="translate-y-px text-sm text-muted">
            {unit}
          </span>
        )}
      </span>
    </label>
  )
}
