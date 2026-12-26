import { useEffect, useRef, type ReactNode } from 'react'

/** The heading of a page whose content can be replaced in place, such as signing in. Focus follows it. */
export function PageTitle({ children }: { children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true })
  }, [])
  return (
    <h1 ref={heading} tabIndex={-1} className="text-[min(1.875rem,12vw)] leading-tight font-bold tracking-tight wrap-break-word">
      {children}
    </h1>
  )
}
