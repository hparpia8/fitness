import type { ReactNode } from 'react'
import { useAccount } from '../sync/useAccount'
import { syncConfigured } from '../sync/client'
import { useSyncState } from '../sync/sync'
import { Avatar } from './Avatar'
import { PersonIcon } from './icons'
import { pageTitle } from './styles'

/** `text` shows only when something needs attention. `label` always says where the button leads. */
function useSyncStatus(): { email?: string; text?: string; label: string } {
  const { online, failed } = useSyncState()
  const { account, hadAccount, loaded, pendingCode } = useAccount()
  if (account) {
    const { email } = account
    if (!online) return { email, text: 'Offline', label: 'Offline. Profile' }
    if (failed) return { email, text: 'Not synced', label: 'Not synced. Profile' }
    return { email, label: 'Profile' }
  }
  if (!online) return { text: 'Offline', label: 'Offline. Backup and export' }
  if (!syncConfigured || !loaded) return { label: 'Backup and export' }
  if (pendingCode) return { text: 'Enter code', label: 'Enter code from your email' }
  return { label: hadAccount ? 'Sign in to back up' : 'Sign up to back up' }
}

/** The page's name, the account, then the page's main button if it has one. */
export function Header({ title, children }: { title: string; children?: ReactNode }) {
  const { email, text, label } = useSyncStatus()
  return (
    <header className="mb-1.5 flex min-h-11 flex-wrap items-center justify-end gap-x-1">
      <h1 tabIndex={-1} className={`mr-auto ${pageTitle}`}>
        {title}
      </h1>
      <a
        href="#/profile"
        aria-label={label}
        className="press flex min-h-11 min-w-[min(2.75rem,60px)] items-center justify-center gap-2 text-sm font-medium whitespace-nowrap text-muted last:-mr-1.5"
      >
        {text}
        {email ? (
          <Avatar email={email} />
        ) : (
          <span className="flex size-[min(2rem,48px)] items-center justify-center rounded-full bg-pressed text-ink">
            <PersonIcon />
          </span>
        )}
      </a>
      {children}
    </header>
  )
}
