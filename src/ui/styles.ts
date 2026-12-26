const button = 'press rounded-card font-semibold'

/** Yellow, one per screen: the thing to press. */
export const primaryButton = `${button} min-h-14 bg-accent px-6 text-xl font-bold text-on-accent`
export const secondaryButton = `${button} min-h-12 w-full bg-surface px-4 text-ink`
export const textButton = 'press min-h-11 min-w-11 rounded-full bg-pressed px-4 font-semibold text-ink'
export const card = 'overflow-hidden rounded-card bg-surface'
/** A full-width row in a card that does something. */
export const rowButton =
  'min-h-13 w-full px-4 py-2 text-left font-medium -outline-offset-3 transition-colors active:bg-pressed disabled:text-muted'
export const backLink = 'press -ml-1.5 inline-flex min-h-14 items-center gap-0.5 pr-3 font-semibold'
