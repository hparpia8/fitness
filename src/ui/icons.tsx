import type { ReactNode } from 'react'

function Icon({ children, size = '1.5rem' }: { children: ReactNode; size?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      // As CSS, because Safari ignores min() in the width and height attributes.
      style={{ width: size, height: size }}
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

/** Tab icons are outlined, and filled for the current tab, as iOS does. */
export const LogIcon = ({ filled }: { filled: boolean }) => (
  <Icon size="min(1.25rem, 32px)">
    <circle cx="12" cy="12" r="9.5" fill={filled ? 'currentColor' : 'none'} />
    <path d="M12 7.5v9M7.5 12h9" stroke={filled ? 'var(--surface)' : 'currentColor'} />
  </Icon>
)
export const PlanIcon = ({ filled }: { filled: boolean }) => (
  <Icon size="min(1.25rem, 32px)">
    <rect x="4.5" y="3" width="15" height="18" rx="3.5" fill={filled ? 'currentColor' : 'none'} />
    <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" stroke={filled ? 'var(--surface)' : 'currentColor'} />
  </Icon>
)
export const RecordsIcon = ({ filled }: { filled: boolean }) => (
  <Icon size="min(1.25rem, 32px)">
    <path d="M7 3.5h10v6.5a5 5 0 0 1-10 0Z" fill={filled ? 'currentColor' : 'none'} />
    <path d="M7 5.5H3.8v1.2A3.8 3.8 0 0 0 7.3 10.5M17 5.5h3.2v1.2a3.8 3.8 0 0 1-3.5 3.8M12 15v5M8 20.5h8" />
  </Icon>
)
export const SearchIcon = () => (
  <Icon size="1.25rem">
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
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
export const ChevronDown = () => (
  <Icon size="1.125rem">
    <path d="m7 10 5 5 5-5" />
  </Icon>
)
export const PersonIcon = () => (
  <Icon size="min(1.25rem, 28px)">
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 19.5c1-3.5 4-5 7-5s6 1.5 7 5" />
  </Icon>
)
