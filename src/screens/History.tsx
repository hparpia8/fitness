import { useState, type CSSProperties } from 'react'
import { restoreLift } from '../data/db'
import type { Library } from '../data/library'
import { bestLift, formatDay, formatLift, newestFirst, type Lift } from '../domain/lifts'
import { requestSync } from '../sync/sync'
import { ChevronLeft, ChevronRight } from '../ui/icons'
import { emsWide, LiftNumber } from '../ui/LiftNumber'
import { Notice } from '../ui/Notice'
import { backLink } from '../ui/styles'
import { useNotice } from '../ui/useNotice'
import { EditSheet } from './EditSheet'

export function History({ library, exerciseId }: { library: Library; exerciseId: string }) {
  const [editing, setEditing] = useState<Lift | null>(null)
  const [open, setOpen] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const { notice, show } = useNotice()

  const lifts = [...(library.liftsByExercise.get(exerciseId) ?? [])].sort(newestFirst)
  const best = bestLift(lifts)

  async function undoDelete(id: string) {
    try {
      await restoreLift(id)
      setFailure(null)
      show({ title: 'Entry restored' })
      void requestSync()
    } catch {
      setFailure('Undo didn’t work. Try again.')
    }
  }

  return (
    <>
      <a href="#/records" className={backLink}>
        <ChevronLeft />
        Records
      </a>
      <h1 tabIndex={-1} className="text-[min(1.875rem,12vw)] leading-tight font-bold tracking-tight wrap-break-word">
        {library.nameOf(exerciseId)}
      </h1>
      {best && (
        <div className="mt-3 mb-4 rounded-card bg-accent p-4 text-on-accent">
          <p className="flex justify-between gap-3 font-semibold">
            <span>Best</span> <span className="font-medium text-on-accent-muted">{formatDay(best.performed_on)}</span>
          </p>
          <p className="@container mt-2">
            <span className="sr-only">{formatLift(best)}</span>
            <span className="fit-width block leading-none" style={{ '--ems': emsWide(best) } as CSSProperties}>
              <LiftNumber {...best} />
            </span>
          </p>
        </div>
      )}

      {lifts.length === 0 ? (
        <p className="py-10 text-center text-muted">No lifts here. Log one and it shows up in this list.</p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card bg-surface">
          {lifts.map((lift) => (
            <li key={lift.id}>
              <button
                type="button"
                onClick={() => {
                  setEditing(lift)
                  setOpen(true)
                }}
                className="flex min-h-15 w-full items-center gap-2 py-3 pr-3 pl-4 text-left -outline-offset-3 transition-colors active:bg-pressed"
              >
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="sr-only">{formatLift(lift)} </span>
                  <span className="text-[min(1.5rem,10vw)]">
                    <LiftNumber {...lift} />
                  </span>
                  <span className="text-muted">{formatDay(lift.performed_on)}</span>
                </span>
                {lift === best && <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-semibold text-on-accent">Best</span>}
                <span className="text-muted">
                  <ChevronRight />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p role="alert" className="font-medium text-danger not-empty:mt-3">
        {failure}
      </p>
      {/* Kept above the tab bar so Undo is in reach however long the list is. */}
      <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] mt-3 rounded-card shadow-lg empty:hidden">
        <Notice notice={notice} />
      </div>

      {editing && (
        <EditSheet
          key={editing.id}
          lift={editing}
          exerciseName={library.nameOf(exerciseId)}
          open={open}
          onClose={() => setOpen(false)}
          onSaved={() => show({ title: 'Changes saved' })}
          onDeleted={() => show({ title: 'Entry deleted', onUndo: () => void undoDelete(editing.id) })}
        />
      )}
    </>
  )
}
