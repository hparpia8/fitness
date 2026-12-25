import type { Library } from '../data/library'
import { bestLift, formatDay, formatLift, newestFirst, type Lift } from '../domain/lifts'
import { Header } from '../ui/Header'
import { ChevronRight } from '../ui/icons'
import { LiftNumber, RecordFace } from '../ui/LiftNumber'
import { historyHref } from '../ui/route'
import { recordPanel } from '../ui/styles'

interface Row {
  id: string
  name: string
  best: Lift
}

export function Records({ library, onOpenBackup }: { library: Library; onOpenBackup: () => void }) {
  const rows = [...library.liftsByExercise].flatMap(([id, lifts]): Row[] => {
    const best = bestLift(lifts)
    return best ? [{ id, name: library.nameOf(id), best }] : []
  })
  // The newest record leads. The rest are A to Z so they're quick to find.
  const newest = [...rows].sort((a, b) => newestFirst(a.best, b.best))[0]
  const others = rows.filter((row) => row !== newest).sort((a, b) => a.name.localeCompare(b.name, 'en'))

  return (
    <>
      <Header title="Records" onOpenBackup={onOpenBackup} />
      {newest ? (
        <ul>
          <li>
            <a href={historyHref(newest.id)} className={`press ${recordPanel}`}>
              <RowLabel row={newest} />
              <span aria-hidden="true">
                <RecordFace
                  name={newest.name}
                  caption={`Newest best, ${formatDay(newest.best.performed_on)}`}
                  lift={newest.best}
                />
              </span>
            </a>
          </li>
          {others.map((row, index) => (
            <li
              key={row.id}
              className={`overflow-hidden border-line bg-surface ${index === 0 ? 'mt-3 rounded-t-card' : 'border-t'} ${index === others.length - 1 ? 'rounded-b-card' : ''}`}
            >
              <a
                href={historyHref(row.id)}
                className="flex min-h-19 items-center gap-2 py-3 pr-3 pl-4 -outline-offset-3 transition-colors active:bg-pressed"
              >
                <RowLabel row={row} />
                <span aria-hidden="true" className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <span className="min-w-0">
                    <span className="block font-semibold wrap-break-word">{row.name}</span>
                    <span className="block text-sm text-muted">{formatDay(row.best.performed_on)}</span>
                  </span>
                  <span className="text-3xl">
                    <LiftNumber {...row.best} />
                  </span>
                </span>
                <span className="text-muted">
                  <ChevronRight />
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <div className={`${recordPanel} pt-20`}>
          <p className="text-4xl leading-none font-extrabold tracking-tighter">No records yet</p>
          <p className="mt-3 max-w-64 font-medium text-on-accent-muted">
            Log a lift and your best for that exercise shows up here.
          </p>
          <a
            href="#/log"
            className="press mt-6 inline-flex min-h-14 items-center rounded-card bg-on-accent px-6 text-lg font-semibold text-accent"
          >
            Log a lift
          </a>
        </div>
      )}
    </>
  )
}

/** One plain sentence for screen readers in place of the drawn numbers. */
function RowLabel({ row }: { row: Row }) {
  return (
    <span className="sr-only">
      {row.name} {formatDay(row.best.performed_on)} {formatLift(row.best)}
    </span>
  )
}
