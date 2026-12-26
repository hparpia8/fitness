import { useState } from 'react'
import { restoreLift } from '../data/db'
import type { Library } from '../data/library'
import { bestLift, formatDay, formatLift, newestFirst, type Lift } from '../domain/lifts'
import { requestSync } from '../sync/sync'
import { ChevronLeft, ChevronRight } from '../ui/icons'
import { LiftNumber } from '../ui/LiftNumber'
import { FloatingNotice } from '../ui/Notice'
import { backLink, bestTag, card, pageTitle } from '../ui/styles'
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
      <h1 tabIndex={-1} className={pageTitle}>
        {library.nameOf(exerciseId)}
      </h1>
      <p className="mt-0.5 mb-3 text-sm text-muted tabular-nums">{best && `Best ${formatLift(best)}, ${formatDay(best.performed_on)}`}</p>

      {lifts.length === 0 ? (
        <p className="py-10 text-center text-muted">No lifts here. Log one and it shows up in this list.</p>
      ) : (
        <ul className={`divide-y divide-line ${card}`}>
          {lifts.map((lift) => (
            <li key={lift.id}>
              <button
                type="button"
                onClick={() => {
                  setEditing(lift)
                  setOpen(true)
                }}
                className="flex min-h-11 w-full items-center gap-2 py-2 pr-2.5 pl-3.5 text-left -outline-offset-3 transition-colors active:bg-pressed"
              >
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="sr-only">{formatLift(lift)} </span>
                  <span className="text-[min(1.0625rem,9vw)]">
                    <LiftNumber {...lift} />
                  </span>
                  <span className="text-sm text-muted">{formatDay(lift.performed_on)}</span>
                </span>
                {lift === best && <span className={bestTag}>Best</span>}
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
      <FloatingNotice notice={notice} />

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
