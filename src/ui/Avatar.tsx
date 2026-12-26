/** The account's first letter. Decoration: whatever holds it says whose account it is. */
export function Avatar({ email, large = false }: { email: string; large?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-ink font-bold text-ground uppercase ${large ? 'size-14 text-2xl' : 'size-9'}`}
    >
      {email.charAt(0)}
    </span>
  )
}
