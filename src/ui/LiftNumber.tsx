import { formatWeight, type Lift } from '../domain/lifts'

type Load = Pick<Lift, 'weight' | 'reps'>

/** A lift drawn as numbers. Sized by the text around it; hidden from screen readers, so pair it with formatLift. */
export function LiftNumber({ weight, reps }: Load) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-baseline leading-none font-semibold whitespace-nowrap tabular-nums"
    >
      {weight === 0 ? (
        <span className="text-[min(0.9em,1rem)] font-semibold">Bodyweight</span>
      ) : (
        <>
          {formatWeight(weight)}
          <span className="ml-[0.3em] text-[min(0.9em,0.875rem)] font-medium tracking-normal opacity-75">lb</span>
        </>
      )}
      <span className="mx-[0.35em] text-[min(0.9em,1rem)] font-medium opacity-75">×</span>
      {reps}
    </span>
  )
}
