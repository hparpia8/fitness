import { describe, expect, it } from 'vitest'
import { findByName, PRESETS, searchExercises } from './exercises'
import { bestLift, formatDay, formatLift, localDay, parseDraft, recentExerciseIds, type Lift } from './lifts'

const lift = (values: Partial<Lift>): Lift => ({
  id: crypto.randomUUID(),
  exercise_id: 'bench-press',
  weight: 100,
  reps: 5,
  performed_on: '2026-01-01',
  created_at: '2026-01-01T10:00:00.000Z',
  deleted_at: null,
  ...values,
})

describe('bestLift', () => {
  it('prefers the heaviest weight, whatever the reps', () => {
    const heavy = lift({ weight: 225, reps: 1 })
    expect(bestLift([lift({ weight: 185, reps: 12 }), heavy, lift({ weight: 200, reps: 5 })])).toBe(heavy)
  })
  it('breaks a weight tie on reps', () => {
    const more = lift({ weight: 225, reps: 6 })
    expect(bestLift([lift({ weight: 225, reps: 5 }), more])).toBe(more)
  })
  it('keeps the earliest of two identical lifts', () => {
    const first = lift({ performed_on: '2025-06-01' })
    expect(bestLift([lift({ performed_on: '2025-07-01' }), first])).toBe(first)
  })
  it('ranks bodyweight lifts by reps', () => {
    const more = lift({ weight: 0, reps: 15 })
    expect(bestLift([lift({ weight: 0, reps: 10 }), more])).toBe(more)
  })
  it('has no best without lifts', () => {
    expect(bestLift<Lift>([])).toBeUndefined()
  })
})

describe('parseDraft', () => {
  const parse = (weight: string, reps: string, date: string | null = null) =>
    parseDraft({ weight, reps, date }, '2026-03-04')

  it.each([
    ['225', 225],
    ['72.5', 72.5],
    ['72,5', 72.5],
    ['.5', 0.5],
    ['0', 0],
    [' 45. ', 45],
  ])('reads %s as a weight', (text, weight) => {
    expect(parse(text, '5')).toEqual({ ok: true, value: { weight, reps: 5, performed_on: '2026-03-04' } })
  })
  it.each(['', 'abc', '-5', '1.2.3', '.', '1e5', '123456', '1.234'])('refuses %j as a weight', (text) => {
    expect(parse(text, '5')).toMatchObject({ ok: false, field: 'weight' })
  })
  it.each(['', '0', '2.5', '-1', 'x'])('refuses %j as reps', (text) => {
    expect(parse('100', text)).toMatchObject({ ok: false, field: 'reps' })
  })
  it('uses the chosen date', () => {
    expect(parse('100', '5', '2025-12-31')).toMatchObject({ value: { performed_on: '2025-12-31' } })
  })
})

describe('formatting', () => {
  const now = new Date(2026, 2, 1, 9)
  it.each([
    ['2026-03-01', 'Today'],
    ['2026-02-28', 'Yesterday'],
    ['2026-01-05', 'Jan 5'],
    ['2025-12-31', 'Dec 31, 2025'],
  ])('writes %s as %s', (day, text) => expect(formatDay(day, now)).toBe(text))
  it('uses the local day, not the UTC one', () => {
    expect(localDay(new Date(2026, 0, 9, 23, 59))).toBe('2026-01-09')
    expect(localDay(new Date(2026, 0, 9, 0, 1))).toBe('2026-01-09')
  })
  it('writes lifts so they cannot wrap', () => {
    const text = (weight: number, reps: number) => formatLift({ weight, reps }).replaceAll('\u00a0', ' ')
    expect(formatLift({ weight: 225, reps: 5 })).not.toContain(' ')
    expect(text(72.5, 8)).toBe('72.5 lb × 8')
    expect(text(1005, 1)).toBe('1,005 lb × 1')
    expect(text(0, 12)).toBe('Bodyweight × 12')
  })
})

describe('exercises', () => {
  it('has 31 presets with unique ids', () => {
    expect(PRESETS).toHaveLength(31)
    expect(new Set(PRESETS.map((exercise) => exercise.id)).size).toBe(31)
  })
  it('searches by words in any order, ignoring case and hyphens', () => {
    expect(searchExercises(PRESETS, 'press INCLINE').map((e) => e.name)).toEqual([
      'Incline Bench Press',
      'Incline Dumbbell Press',
    ])
    expect(searchExercises(PRESETS, 'pull up').map((e) => e.name)).toEqual(['Pull-Up'])
  })
  it('spots an exercise that already exists', () => {
    expect(findByName(PRESETS, '  bench  press ')?.id).toBe('bench-press')
    expect(findByName(PRESETS, 'bench')).toBeUndefined()
  })
  it('orders recents by when they were logged, not the date on the lift', () => {
    expect(
      recentExerciseIds([
        lift({ exercise_id: 'deadlift', created_at: '2026-01-03T10:00:00.000Z', performed_on: '2020-01-01' }),
        lift({ exercise_id: 'dip', created_at: '2026-01-02T10:00:00.000Z' }),
        lift({ exercise_id: 'deadlift', created_at: '2026-01-01T10:00:00.000Z' }),
      ]),
    ).toEqual(['deadlift', 'dip'])
  })
})
