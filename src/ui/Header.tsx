import type { ReactNode } from 'react'
import { useAccount } from '../sync/useAccount'
import { syncConfigured } from '../sync/client'
import { useSyncState } from '../sync/sync'
import { CloudAlertIcon, CloudIcon, CloudOffIcon } from './icons'

function useSyncStatus() {
  const { online, failed } = useSyncState()
  const { account, hadAccount, loaded, pendingCode } = useAccount()
  if (!online) return { icon: <CloudOffIcon />, text: 'Offline', label: 'Offline. Backup and export' }
  if (!syncConfigured || !loaded) return { icon: <CloudOffIcon />, text: null, label: 'Backup and export' }
  if (pendingCode) return { icon: <CloudOffIcon />, text: 'Enter code', label: 'Enter your emailed code' }
  if (!account)
    return hadAccount
      ? { icon: null, text: 'Sign in', label: 'Sign in to back up' }
      : { icon: null, text: 'Sign up', label: 'Sign up to back up' }
  if (failed) return { icon: <CloudAlertIcon />, text: 'Not synced', label: 'Not synced. Backup and export' }
  return { icon: <CloudIcon />, text: null, label: 'Backed up. Backup and export' }
}

export function Header({ title, onOpenBackup }: { title: string; onOpenBackup: () => void }) {
  return (
    <header className="flex min-h-14 items-center justify-between gap-2 py-1.5">
      <h1 tabIndex={-1} className="text-4xl font-extrabold tracking-tighter">
        {title}
      </h1>
      <BackupButton onClick={onOpenBackup} />
    </header>
  )
}

function BackupButton({ onClick }: { onClick: () => void }): ReactNode {
  const { icon, text, label } = useSyncStatus()
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`press flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-surface font-semibold whitespace-nowrap ${text ? 'px-4' : ''}`}
    >
      {text}
      {icon}
    </button>
  )
}
