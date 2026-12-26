export interface Exercise {
  id: string
  name: string
}

const NAMES = [
  // Chest
  'Bench Press', 'Incline Bench Press', 'Dumbbell Bench Press', 'Incline Dumbbell Press', 'Dip', 'Push-Up',
  // Back
  'Deadlift', 'Barbell Row', 'Dumbbell Row', 'T-Bar Row', 'Seated Cable Row', 'Lat Pulldown', 'Pull-Up', 'Chin-Up',
  // Shoulders
  'Overhead Press', 'Dumbbell Shoulder Press', 'One-Arm Overhead Press', 'Lateral Raise', 'TYI Raise',
  // Legs
  'Back Squat', 'Front Squat', 'Hack Squat', 'Leg Press', 'Romanian Deadlift', 'Split Squat', 'Bulgarian Split Squat',
  'Hip Thrust', 'Leg Extension', 'Leg Curl', 'Calf Raise',
  // Arms
  'Barbell Curl', 'Dumbbell Curl', 'Hammer Curl', 'Triceps Pushdown', 'Skull Crusher',
  // Core
  'Cable Crunch',
  // Whole body
  'Farmer Carry',
]

/** Ids are the slugged names and are stored with every lift, so a preset must never be renamed in place. */
export const PRESETS: Exercise[] = NAMES.map((name) => ({
  id: name.toLowerCase().replaceAll(' ', '-'),
  name,
}))

export const MAX_NAME_LENGTH = 60

const normalise = (text: string) => text.toLowerCase().replace(/[\s-]+/g, ' ').trim()

export const cleanName = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH).trim()

export function searchExercises(exercises: Exercise[], query: string): Exercise[] {
  const words = normalise(query).split(' ').filter(Boolean)
  return exercises.filter(({ name }) => {
    const target = normalise(name)
    return words.every((word) => target.includes(word))
  })
}

export function findByName(exercises: Exercise[], name: string): Exercise | undefined {
  const target = normalise(name)
  return exercises.find((exercise) => normalise(exercise.name) === target)
}

export const byName = (a: Exercise, b: Exercise) => a.name.localeCompare(b.name, 'en')
