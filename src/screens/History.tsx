import { useState } from 'react'
import { restoreLift } from '../data/db'
import type { Library } from '../data/library'
import { bestLift, formatDay, formatLift, newestFirst, type Lift } from '../domain/lifts'
import { requestSync } from '../sync/sync'
import { ChevronLeft, ChevronRight } from '../ui/icons'
import { LiftNumber, RecordFace } from '../ui/LiftNumber'
import { Notice } from '../ui/Notice'
import { recordPanel, textButton } from '../ui/styles'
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
      <a
        href="#/records"
        className={`mt-1 inline-flex items-center gap-0.5 pl-2 ${textButton}`}
      >
        <ChevronLeft />
        Records
      </a>
      <h1 tabIndex={-1} className={best ? `my-3 ${recordPanel}` : 'mt-4 text-3xl font-bold tracking-tight wrap-break-word'}>
        {best ? (
          <>
            <span className="sr-only">{library.nameOf(exerciseId)}</span>
            <span aria-hidden="true">
              <RecordFace
                name={library.nameOf(exerciseId)}
                caption={`Best, ${formatDay(best.performed_on)}`}
                lift={best}
                chevron={false}
              />
            </span>
          </>
        ) : (
          library.nameOf(exerciseId)
        )}
      </h1>

      {lifts.length === 0 ? (
        <p className="py-10 text-center text-muted">No lifts here. Log one and it shows up in this list.</p>
      ) : (
        <ul className="overflow-hidden rounded-card bg-surface">
          {lifts.map((lift) => (
            <li key={lift.id} className="border-line not-first:border-t">
              <button
                type="button"
                onClick={() => {
                  setEditing(lift)
                  setOpen(true)
                }}
                className="flex min-h-19 w-full items-center gap-2 py-3 pr-3 pl-4 text-left -outline-offset-3 transition-colors active:bg-pressed"
              >
                <span className="min-w-0 flex-1">
                  <span className="sr-only">{formatLift(lift)} </span>
                  <span className="block text-3xl">
                    <LiftNumber {...lift} />
                  </span>
                  <span className="mt-1 block text-sm text-muted">{formatDay(lift.performed_on)}</span>
                </span>
                {lift === best && <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-on-accent">Best</span>}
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
      <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+5rem)] mt-3 rounded-card shadow-lg empty:hidden">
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
