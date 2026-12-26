import { useState } from 'react'
import { deleteWorkout, restoreWorkout, type Workout } from '../data/db'
import type { Library } from '../data/library'
import { bestLift, formatLift } from '../domain/lifts'
import { requestSync } from '../sync/sync'
import { Header } from '../ui/Header'
import { ChevronRight } from '../ui/icons'
import { FloatingNotice } from '../ui/Notice'
import { card, primaryButton, textButton } from '../ui/styles'
import { useNotice } from '../ui/useNotice'
import { WorkoutSheet } from './WorkoutSheet'

/** Workouts as lists of exercises. Tapping one opens it in Log. */
export function Plan({ library, onChoose }: { library: Library; onChoose: (exerciseId: string) => void }) {
  /** `key` makes every opening start fresh. The sheet stays while it slides away. */
  const [sheet, setSheet] = useState<{ workout: Workout | null; key: string } | null>(null)
  const [open, setOpen] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const { notice, show } = useNotice()
  const { workouts } = library

  function edit(workout: Workout | null) {
    setSheet({ workout, key: crypto.randomUUID() })
    setOpen(true)
  }

  async function change(work: Promise<void>, done: () => void) {
    try {
      await work
      setFailure(null)
      done()
      void requestSync()
    } catch {
      setFailure('That didn’t work. Try again.')
    }
  }

  const undo = (id: string) => void change(restoreWorkout(id), () => show({ title: 'Workout restored' }))
  const remove = (id: string) => {
    setOpen(false)
    void change(deleteWorkout(id), () => show({ title: 'Workout deleted', onUndo: () => undo(id) }))
  }

  const add = (
    <button type="button" onClick={() => edit(null)} className={primaryButton}>
      Add workout
    </button>
  )

  return (
    <>
      <Header title="Plan" />
      {workouts.length === 0 ? (
        <div className="pt-24 text-center">
          <p className="text-2xl font-bold tracking-tight">No workouts yet</p>
          <p className="mx-auto mt-1 mb-6 max-w-64 text-balance text-muted">
            Name one and pick its exercises. Tap an exercise at the gym to log it.
          </p>
          {add}
        </div>
      ) : (
        <>
          {workouts.map((workout) => (
            <section key={workout.id} className="mb-6">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <h2 className="min-w-0 pl-1 text-xl leading-tight font-bold tracking-tight wrap-break-word">{workout.name}</h2>
                <button type="button" aria-label={`Edit ${workout.name}`} onClick={() => edit(workout)} className={textButton}>
                  Edit
                </button>
              </div>
              <ul className={`divide-y divide-line ${card}`}>
                {workout.exercise_ids.map((id) => {
                  const best = bestLift(library.liftsByExercise.get(id) ?? [])
                  return (
                    <li key={id}>
                      <a
                        href="#/log"
                        onClick={() => onChoose(id)}
                        className="flex min-h-13 items-center gap-2 py-2 pr-3 pl-4 -outline-offset-3 transition-colors active:bg-pressed"
                      >
                        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
                          <span className="min-w-0 font-medium wrap-break-word">{library.nameOf(id)}</span>{' '}
                          {best && <span className="text-muted tabular-nums">{formatLift(best)}</span>}
                        </span>
                        <span className="text-muted">
                          <ChevronRight />
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          <div className="grid">{add}</div>
        </>
      )}

      <p role="alert" className="font-medium text-danger not-empty:mt-3">
        {failure}
      </p>
      <FloatingNotice notice={notice} />

      {sheet && (
        <WorkoutSheet
          key={sheet.key}
          library={library}
          workout={sheet.workout}
          open={open}
          onClose={() => setOpen(false)}
          onDelete={() => {
            if (sheet.workout) remove(sheet.workout.id)
          }}
        />
      )}
    </>
  )
}
