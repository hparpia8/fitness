export interface Lift {
  id: string
  exercise_id: string
  weight: number
  reps: number
  /** Local calendar day, YYYY-MM-DD. */
  performed_on: string
  created_at: string
  deleted_at: string | null
}

type Load = Pick<Lift, 'weight' | 'reps'>

export const beats = (a: Load, b: Load) => a.weight > b.weight || (a.weight === b.weight && a.reps > b.reps)

/** Heaviest wins, then most reps. An exact tie stays with whoever got there first. */
export function bestLift<T extends Lift>(lifts: T[]): T | undefined {
  let best: T | undefined
  for (const lift of lifts) {
    if (!best || beats(lift, best) || (!beats(best, lift) && isEarlier(lift, best))) best = lift
  }
  return best
}

function isEarlier(a: Lift, b: Lift) {
  if (a.performed_on !== b.performed_on) return a.performed_on < b.performed_on
  return a.created_at < b.created_at
}

export const newestFirst = (a: Lift, b: Lift) =>
  b.performed_on.localeCompare(a.performed_on) || b.created_at.localeCompare(a.created_at)

export function groupByExercise<T extends Lift>(lifts: T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  for (const lift of lifts) {
    const group = groups.get(lift.exercise_id)
    if (group) group.push(lift)
    else groups.set(lift.exercise_id, [lift])
  }
  return groups
}

/** Exercise ids by when they were last logged (not the date on the lift), newest first. */
export function recentExerciseIds(lifts: Lift[]): string[] {
  const sorted = [...lifts].sort((a, b) => b.created_at.localeCompare(a.created_at))
  return [...new Set(sorted.map((lift) => lift.exercise_id))]
}

export interface Draft {
  weight: string
  reps: string
  /** null means today, worked out when saving so a form left open overnight stays right. */
  date: string | null
}

export type DraftField = 'weight' | 'reps' | 'date'

export type ParsedDraft =
  | { ok: true; value: { weight: number; reps: number; performed_on: string } }
  | { ok: false; field: DraftField; message: string }

export const emptyDraft: Draft = { weight: '', reps: '', date: null }

/** Limits match the check constraints in supabase/migrations. */
export function parseDraft(draft: Draft, today = localDay()): ParsedDraft {
  // Some iOS regions put a comma on the decimal keypad.
  const weightText = draft.weight.trim().replace(',', '.')
  if (weightText === '') return { ok: false, field: 'weight', message: 'Enter the weight. For bodyweight, type 0.' }
  if (!/^(\d{1,5}(\.\d{0,2})?|\.\d{1,2})$/.test(weightText))
    return { ok: false, field: 'weight', message: 'Weight needs to be a number, like 135 or 72.5.' }

  const repsText = draft.reps.trim()
  if (repsText === '') return { ok: false, field: 'reps', message: 'Enter the reps.' }
  if (!/^\d{1,4}$/.test(repsText) || Number(repsText) === 0)
    return { ok: false, field: 'reps', message: 'Reps need to be a whole number, 1 or more.' }

  const performed_on = draft.date ?? today
  if (!/^\d{4}-\d{2}-\d{2}$/.test(performed_on)) return { ok: false, field: 'date', message: 'Pick a date.' }

  return { ok: true, value: { weight: Number(weightText), reps: Number(repsText), performed_on } }
}

export function localDay(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function formatDay(day: string, now = new Date()): string {
  if (day === localDay(now)) return 'Today'
  if (day === localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return 'Yesterday'
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  return new Date(year, month - 1, date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: year === now.getFullYear() ? undefined : 'numeric',
  })
}

export const formatWeight = (weight: number) => weight.toLocaleString('en-US', { maximumFractionDigits: 2 })

/** Joined with no-break spaces so a lift never splits across two lines. */
export const formatLift = ({ weight, reps }: Load) =>
  `${weight === 0 ? 'Bodyweight' : `${formatWeight(weight)} lb`} × ${reps}`.replaceAll(' ', '\u00a0')
