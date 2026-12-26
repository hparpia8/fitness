/** Looks 34px tall but takes taps over 44px. See `compact` in index.css. */
const compact = 'press compact px-[min(0.875rem,20px)] text-[min(0.9375rem,26px)] font-semibold'

/** Yellow, one per screen: the thing to press. */
export const primaryButton = `${compact} [--fill:var(--accent)] text-on-accent`
export const textButton = `${compact} [--fill:var(--pressed)] text-ink`
/** One of a few to switch between. The current one is filled. */
export const tabButton = `${compact} max-w-full wrap-break-word text-muted aria-pressed:text-ink aria-pressed:[--fill:var(--surface)]`
/** Ends a form of its own, such as sign-up, so it spans the fields above it. */
export const submitButton = 'press min-h-11 w-full rounded-card bg-accent px-4 font-semibold text-on-accent'
export const secondaryButton = 'press min-h-11 w-full rounded-card bg-surface px-4'
export const card = 'overflow-hidden rounded-card bg-surface shadow-card'
/** A full-width row in a card that does something. */
export const rowButton =
  'min-h-11 w-full px-3.5 py-2 text-left -outline-offset-3 transition-colors active:bg-pressed disabled:text-muted'
export const backLink = 'press -ml-1.5 inline-flex min-h-[min(2.75rem,60px)] items-center gap-0.5 pr-3 text-[min(0.9375rem,36px)] font-medium'
/** Yellow, small: this lift is the best one. */
export const bestTag = 'rounded-md bg-accent px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-on-accent'
export const pageTitle = 'text-[min(1.25rem,10vw)] leading-tight font-bold tracking-tight wrap-break-word'
