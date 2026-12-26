import type { ReactNode } from 'react'
import { useAccount } from '../sync/useAccount'
import { syncConfigured } from '../sync/client'
import { useSyncState } from '../sync/sync'
import { Avatar } from './Avatar'
import { CloudOffIcon } from './icons'

function useSyncStatus(): { icon: ReactNode; text: string | null; label: string } {
  const { online, failed } = useSyncState()
  const { account, hadAccount, loaded, pendingCode } = useAccount()
  if (account) {
    const icon = <Avatar email={account.email} />
    if (!online) return { icon, text: 'Offline', label: 'Offline. Profile' }
    if (failed) return { icon, text: 'Not synced', label: 'Not synced. Profile' }
    return { icon, text: null, label: 'Profile' }
  }
  if (!online) return { icon: <CloudOffIcon />, text: 'Offline', label: 'Offline. Backup and export' }
  if (!syncConfigured || !loaded) return { icon: <CloudOffIcon />, text: null, label: 'Backup and export' }
  if (pendingCode) return { icon: null, text: 'Enter code', label: 'Enter code from your email' }
  return hadAccount
    ? { icon: null, text: 'Sign in', label: 'Sign in to back up' }
    : { icon: null, text: 'Sign up', label: 'Sign up to back up' }
}

export function Header({ title }: { title: string }) {
  const { icon, text, label } = useSyncStatus()
  return (
    <header className="flex min-h-15 items-center justify-between gap-2 py-2">
      <h1 tabIndex={-1} className="text-[min(1.875rem,12vw)] leading-tight font-bold tracking-tight">
        {title}
      </h1>
      <a
        href="#/profile"
        aria-label={label}
        className={`press flex min-h-11 min-w-[min(2.75rem,72px)] items-center justify-center gap-2 rounded-full bg-surface font-semibold whitespace-nowrap ${text ? 'pl-4' : ''} ${text && !icon ? 'pr-4' : text ? 'pr-1.5' : ''}`}
      >
        {text}
        {icon}
      </a>
    </header>
  )
}
