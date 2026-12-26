import { useState } from 'react'
import { deleteRow, restoreRow, showPlan, type Workout } from '../data/db'
import type { Library, PlanWithWorkouts } from '../data/library'
import { bestLift, formatLift } from '../domain/lifts'
import { requestSync } from '../sync/sync'
import { ChevronRight, PlusIcon } from '../ui/icons'
import { FloatingNotice } from '../ui/Notice'
import { card, primaryButton, tabButton } from '../ui/styles'
import { useNotice } from '../ui/useNotice'
import { PlanSheet } from './PlanSheet'
import { WorkoutSheet } from './WorkoutSheet'

/** What the open sheet edits. null makes a new one. */
type Editing = { kind: 'plan'; plan: PlanWithWorkouts | null } | { kind: 'workout'; workout: Workout | null }

const quietButton = 'press min-h-11 min-w-11 px-3.5 text-sm font-medium text-muted'

/** One plan at a time: its workouts, each a list of exercises. Tapping an exercise opens it in Log. */
export function Plan({ library, onChoose }: { library: Library; onChoose: (exerciseId: string) => void }) {
  /** `key` makes every opening start fresh. The sheet stays while it slides away. */
  const [sheet, setSheet] = useState<(Editing & { key: string }) | null>(null)
  const [open, setOpen] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const { notice, show: notify } = useNotice()
  const { plans, plan } = library

  function show(editing: Editing) {
    setSheet({ ...editing, key: crypto.randomUUID() })
    setOpen(true)
  }

  async function change(work: Promise<void>, done?: () => void) {
    try {
      await work
      setFailure(null)
      done?.()
      void requestSync()
    } catch {
      setFailure('That didn’t work. Try again.')
    }
  }

  function remove({ kind, id }: { kind: 'plan' | 'workout'; id: string }) {
    const table = `${kind}s` as const
    const what = kind === 'plan' ? 'Plan' : 'Workout'
    const undo = () => void change(restoreRow(table, id), () => notify({ title: `${what} restored` }))
    setOpen(false)
    void change(deleteRow(table, id), () => notify({ title: `${what} deleted`, onUndo: undo }))
  }

  const add = (
    <button type="button" onClick={() => show({ kind: 'workout', workout: null })} className={primaryButton}>
      Add workout
    </button>
  )

  return (
    <>
      {plan && (
        <div role="group" aria-label="Plans" className="-mt-1.5 mb-1.5 flex flex-wrap items-center gap-1">
          {plans.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === plan.id}
              onClick={() => void change(showPlan(id))}
              className={tabButton}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            aria-label="Add plan"
            onClick={() => show({ kind: 'plan', plan: null })}
            className="press flex size-11 items-center justify-center text-muted"
          >
            <PlusIcon />
          </button>
          <button type="button" onClick={() => show({ kind: 'plan', plan })} className={`ml-auto ${quietButton}`}>
            Edit plan
          </button>
        </div>
      )}

      {!plan || plan.workouts.length === 0 ? (
        <div className="pt-24 text-center">
          <p className="font-semibold">{plan ? `Nothing in ${plan.name} yet` : 'No plan yet'}</p>
          <p className="mx-auto mt-1 mb-3 max-w-64 text-sm text-balance text-muted">
            Add a workout for each day you train. Tap an exercise at the gym to log it.
          </p>
          {add}
        </div>
      ) : (
        <>
          {plan.workouts.map((workout) => (
            <section key={workout.id} className={`mb-3 ${card}`}>
              <div className="flex flex-wrap items-center justify-end">
                <h2 className="min-w-[min(6rem,100%)] flex-1 pl-3.5 leading-tight font-semibold wrap-break-word">{workout.name}</h2>
                <button type="button" aria-label={`Edit ${workout.name}`} onClick={() => show({ kind: 'workout', workout })} className={quietButton}>
                  Edit
                </button>
              </div>
              <ul className="divide-y divide-line border-t border-line">
                {workout.exercise_ids.map((id) => {
                  const best = bestLift(library.liftsByExercise.get(id) ?? [])
                  return (
                    <li key={id}>
                      <a
                        href="#/log"
                        onClick={() => onChoose(id)}
                        className="flex min-h-11 items-center gap-1.5 py-2 pr-2.5 pl-3.5 -outline-offset-3 transition-colors active:bg-pressed"
                      >
                        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3">
                          <span className="min-w-0 wrap-break-word">{library.nameOf(id)}</span>{' '}
                          {best && <span className="text-sm text-muted tabular-nums">{formatLift(best)}</span>}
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
          <div className="mt-4 text-center">{add}</div>
        </>
      )}

      <p role="alert" className="font-medium text-danger not-empty:mt-3">
        {failure}
      </p>
      <FloatingNotice notice={notice} />

      {sheet?.kind === 'plan' && (
        <PlanSheet
          key={sheet.key}
          plans={plans}
          plan={sheet.plan}
          open={open}
          onClose={() => setOpen(false)}
          onDelete={() => {
            if (sheet.plan) remove({ kind: 'plan', id: sheet.plan.id })
          }}
        />
      )}
      {sheet?.kind === 'workout' && (
        <WorkoutSheet
          key={sheet.key}
          library={library}
          plan={plan}
          workout={sheet.workout}
          open={open}
          onClose={() => setOpen(false)}
          onDelete={() => {
            if (sheet.workout) remove({ kind: 'workout', id: sheet.workout.id })
          }}
        />
      )}
    </>
  )
}
