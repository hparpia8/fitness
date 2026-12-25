import type { ReactNode } from 'react'
import { useAccount } from '../sync/useAccount'
import { syncConfigured } from '../sync/client'
import { useSyncState } from '../sync/sync'
import { CloudAlertIcon, CloudIcon, CloudOffIcon } from './icons'

function useSyncStatus() {
  const { online, failed } = useSyncState()
  const { account, loaded, pendingCode } = useAccount()
  if (!online) return { icon: <CloudOffIcon />, text: 'Offline', label: 'Offline. Backup and export' }
  if (!syncConfigured || !loaded) return { icon: <CloudOffIcon />, text: null, label: 'Backup and export' }
  if (pendingCode) return { icon: <CloudOffIcon />, text: 'Enter code', label: 'Enter your emailed code' }
  if (!account) return { icon: <CloudOffIcon />, text: 'Sign in', label: 'Sign in to back up' }
  if (failed) return { icon: <CloudAlertIcon />, text: 'Not synced', label: 'Not synced. Backup and export' }
  return { icon: <CloudIcon />, text: null, label: 'Backed up. Backup and export' }
}

export function Header({ title, onOpenBackup }: { title: string; onOpenBackup: () => void }) {
  return (
    <header className="flex min-h-13 items-center justify-between gap-2 pt-1 pb-2">
      <h1 tabIndex={-1} className="text-3xl font-bold tracking-tight">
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
      className="press -mr-2 flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium text-muted"
    >
      {text}
      {icon}
    </button>
  )
}
