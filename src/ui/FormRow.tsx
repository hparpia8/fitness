import type { ComponentProps } from 'react'

/** One line of a form in a card: its name, then an input over the rest. A tap anywhere on it starts typing. */
export function FormRow({ label, ...input }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="flex min-h-11 flex-wrap items-center gap-x-3 px-3.5 focus-within:bg-active">
      <span className="min-w-26">{label}</span>
      {/* Drops under the name when large text leaves too little room beside it. */}
      <input {...input} className="row-input min-h-11 min-w-[min(6rem,100%)] flex-1 bg-transparent" />
    </label>
  )
}
