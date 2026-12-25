import type { CSSProperties, ReactNode } from 'react'
import { formatWeight, type Lift } from '../domain/lifts'
import { ChevronRight } from './icons'

type Load = Pick<Lift, 'weight' | 'reps'>

/** A lift drawn as numbers. Sized by the text around it; hidden from screen readers, so pair it with formatLift. */
export function LiftNumber({ weight, reps }: Load) {
  return (
    <span aria-hidden="true" className="inline-flex items-baseline leading-none font-extrabold tracking-tighter whitespace-nowrap tabular-nums">
      {weight === 0 ? (
        <span className="text-[max(0.5em,1rem)] tracking-tight">Bodyweight</span>
      ) : (
        <>
          {formatWeight(weight)}
          <span className="ml-[0.14em] text-[max(0.3em,0.8125rem)] font-bold tracking-normal">lb</span>
        </>
      )}
      <span className="mx-[0.22em] text-[max(0.45em,1rem)] font-semibold">×</span>
      {reps}
    </span>
  )
}

/** Roughly how many ems wide the drawn lift is, a little on the safe side. */
function emsWide({ weight, reps }: Load) {
  const text = (weight === 0 ? '' : formatWeight(weight)) + String(reps)
  const digits = text.replace(/\D/g, '').length
  return digits * 0.6 + (text.length - digits) * 0.3 + (weight === 0 ? 3.7 : 1.1)
}

interface FaceProps {
  name: ReactNode
  caption: string
  lift?: Load | undefined
  chevron?: boolean
  numberClass?: string
}

/** What goes on the yellow block: whose record it is, then the number as large as the width allows. */
export function RecordFace({ name, caption, lift, chevron = true, numberClass = '' }: FaceProps) {
  return (
    <span className="@container relative block">
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className={`block leading-tight font-bold tracking-tight wrap-break-word ${lift ? 'text-xl' : 'text-4xl'}`}>
            {name}
          </span>
          <span className={`block font-medium text-on-accent-muted ${lift ? '' : 'mt-1'}`}>{caption}</span>
        </span>
        {chevron && (
          <span className="mt-1">
            <ChevronRight />
          </span>
        )}
      </span>
      {lift && (
        <span className={`poster mt-3 block ${numberClass}`} style={{ '--ems': emsWide(lift) } as CSSProperties}>
          <LiftNumber {...lift} />
        </span>
      )}
    </span>
  )
}
