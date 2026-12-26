import type { Library } from '../data/library'
import { bestLift, formatDay, formatLift, type Lift } from '../domain/lifts'
import { Header } from '../ui/Header'
import { ChevronRight } from '../ui/icons'
import { LiftNumber } from '../ui/LiftNumber'
import { historyHref } from '../ui/route'
import { primaryButton } from '../ui/styles'

interface Row {
  id: string
  name: string
  best: Lift
}

export function Records({ library, onOpenBackup }: { library: Library; onOpenBackup: () => void }) {
  const rows = [...library.liftsByExercise]
    .flatMap(([id, lifts]): Row[] => {
      const best = bestLift(lifts)
      return best ? [{ id, name: library.nameOf(id), best }] : []
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))

  return (
    <>
      <Header title="Records" onOpenBackup={onOpenBackup} />
      {rows.length > 0 ? (
        <ul className="divide-y divide-line overflow-hidden rounded-card bg-surface">
          {rows.map(({ id, name, best }) => (
            <li key={id}>
              <a
                href={historyHref(id)}
                className="flex min-h-19 items-center gap-2 py-3 pr-3 pl-4 -outline-offset-3 transition-colors active:bg-pressed"
              >
                {/* One plain sentence for screen readers in place of the drawn numbers. */}
                <span className="sr-only">
                  {name} {formatDay(best.performed_on)} {formatLift(best)}
                </span>
                <span aria-hidden="true" className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="min-w-0 flex-1 basis-28">
                    <span className="block leading-snug font-semibold wrap-break-word">{name}</span>
                    <span className="block text-sm text-muted">{formatDay(best.performed_on)}</span>
                  </span>
                  <span className="text-[1.75rem]">
                    <LiftNumber {...best} />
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
        <div className="pt-24 text-center">
          <p className="text-2xl font-bold tracking-tight">No records yet</p>
          <p className="mx-auto mt-1 max-w-64 text-muted">Log a lift and your best for that exercise shows up here.</p>
          <a href="#/log" className={`mt-6 inline-flex items-center ${primaryButton}`}>
            Log a lift
          </a>
        </div>
      )}
    </>
  )
}
