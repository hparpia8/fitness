import type { ReactNode } from 'react'

function Icon({ children, size = '1.5rem' }: { children: ReactNode; size?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  )
}

const CLOUD = 'M7 18.5a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.5 1.02A4 4 0 0 1 17.5 18.5Z'

export const LogIcon = () => (
  <Icon>
    <path d="M12 5.5v13M5.5 12h13" />
    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
  </Icon>
)
export const RecordsIcon = () => (
  <Icon>
    <path d="M9 6h11.5M9 12h11.5M9 18h11.5M3.8 6h.01M3.8 12h.01M3.8 18h.01" />
  </Icon>
)
export const ChevronRight = () => (
  <Icon size="1.125rem">
    <path d="m9 5 7 7-7 7" />
  </Icon>
)
export const ChevronLeft = () => (
  <Icon>
    <path d="m15 5-7 7 7 7" />
  </Icon>
)
export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
)
export const CheckIcon = () => (
  <Icon size="1.25rem">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icon>
)
export const CloudIcon = () => (
  <Icon>
    <path d={CLOUD} />
  </Icon>
)
export const CloudOffIcon = () => (
  <Icon>
    <path d={CLOUD} />
    <path d="m4 3.5 16 17" />
  </Icon>
)
export const CloudAlertIcon = () => (
  <Icon>
    <path d={CLOUD} />
    <path d="M12 10.5v3M12 16h.01" />
  </Icon>
)
