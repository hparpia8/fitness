/** The account's first letter. Decoration: whatever holds it says whose account it is. */
export function Avatar({ email, large = false }: { email: string; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-ink font-semibold text-ground uppercase ${large ? 'size-10 text-lg' : 'size-[min(2rem,48px)] text-[min(0.9375rem,26px)]'}`}
    >
      {email.charAt(0)}
    </span>
  )
}
