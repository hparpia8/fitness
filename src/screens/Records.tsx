import type { Library } from '../data/library'
import { bestLift, formatDay, formatLift } from '../domain/lifts'
import { Header } from '../ui/Header'
import { ChevronRight } from '../ui/icons'
import { historyHref } from '../ui/route'

export function Records({ library, onOpenBackup }: { library: Library; onOpenBackup: () => void }) {
  const rows = [...library.liftsByExercise]
    .map(([id, lifts]) => ({ id, name: library.nameOf(id), best: bestLift(lifts) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))

  return (
    <>
      <Header title="Records" onOpenBackup={onOpenBackup} />
      {rows.length === 0 ? (
        <div className="pt-16 text-center">
          <p className="text-xl font-semibold">No records yet</p>
          <p className="mx-auto mt-1 max-w-64 text-muted">Log a lift and your best for that exercise shows up here.</p>
          <a
            href="#/log"
            className="press mt-5 inline-flex min-h-12 items-center rounded-card bg-accent px-6 font-semibold text-on-accent"
          >
            Log a lift
          </a>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-card bg-surface">
          {rows.map(({ id, name, best }) => (
            <li key={id} className="border-line not-first:border-t">
              <a
                href={historyHref(id)}
                className="flex min-h-17 items-center gap-2 py-2.5 pr-3 pl-4 -outline-offset-3 transition-colors active:bg-pressed"
              >
                <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4">
                  <span className="min-w-0">
                    <span className="block font-medium wrap-break-word">{name}</span>
                    <span className="block text-sm text-muted">{best && formatDay(best.performed_on)}</span>
                  </span>
                  <span className="text-xl font-semibold tracking-tight tabular-nums">{best && formatLift(best)}</span>
                </span>
                <span className="text-muted">
                  <ChevronRight />
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
