import type { Library } from '../data/library'
import { bestLift, formatDay, formatLift, type Lift } from '../domain/lifts'
import { Header } from '../ui/Header'
import { ChevronRight } from '../ui/icons'
import { LiftNumber } from '../ui/LiftNumber'
import { historyHref } from '../ui/route'
import { card, primaryButton } from '../ui/styles'

interface Row {
  id: string
  name: string
  best: Lift
}

export function Records({ library }: { library: Library }) {
  const rows = [...library.liftsByExercise]
    .flatMap(([id, lifts]): Row[] => {
      const best = bestLift(lifts)
      return best ? [{ id, name: library.nameOf(id), best }] : []
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))

  return (
    <>
      <Header title="Records" />
      {rows.length > 0 ? (
        <ul className={`divide-y divide-line ${card}`}>
          {rows.map(({ id, name, best }) => (
            <li key={id}>
              <a
                href={historyHref(id)}
                className="flex min-h-14 items-center gap-1.5 py-2 pr-2.5 pl-3.5 -outline-offset-3 transition-colors active:bg-pressed"
              >
                {/* One plain sentence for screen readers in place of the drawn numbers. */}
                <span className="sr-only">
                  {name} {formatDay(best.performed_on)} {formatLift(best)}
                </span>
                <span aria-hidden="true" className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="min-w-0 flex-1 basis-28">
                    <span className="block leading-snug wrap-break-word">{name}</span>
                    <span className="block text-[0.8125rem] text-muted">{formatDay(best.performed_on)}</span>
                  </span>
                  <span className="text-[min(1.125rem,9vw)]">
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
          <p className="font-semibold">No records yet</p>
          <p className="mx-auto mt-1 max-w-64 text-sm text-balance text-muted">Log a lift and your best for that exercise shows up here.</p>
          <a href="#/log" className={`mt-3 inline-flex items-center ${primaryButton}`}>
            Log a lift
          </a>
        </div>
      )}
    </>
  )
}
