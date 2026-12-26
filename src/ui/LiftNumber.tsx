import { formatWeight, type Lift } from '../domain/lifts'

type Load = Pick<Lift, 'weight' | 'reps'>

/** A lift drawn as numbers. Sized by the text around it; hidden from screen readers, so pair it with formatLift. */
export function LiftNumber({ weight, reps }: Load) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-baseline leading-none font-bold tracking-tight whitespace-nowrap tabular-nums"
    >
      {weight === 0 ? (
        <span className="text-[max(0.6em,1rem)] font-semibold">Bodyweight</span>
      ) : (
        <>
          {formatWeight(weight)}
          <span className="ml-[0.3em] text-[max(0.5em,0.875rem)] font-medium tracking-normal opacity-75">lb</span>
        </>
      )}
      <span className="mx-[0.35em] text-[max(0.6em,1rem)] font-medium opacity-75">×</span>
      {reps}
    </span>
  )
}

/** Roughly how many ems wide the drawn lift is, a little on the safe side. */
export function emsWide({ weight, reps }: Load) {
  return digitsWide(weight === 0 ? '' : formatWeight(weight)) + digitsWide(String(reps)) + (weight === 0 ? 4.4 : 2.1)
}

export function digitsWide(text: string) {
  const digits = text.replace(/\D/g, '').length
  return digits * 0.62 + (text.length - digits) * 0.3
}
