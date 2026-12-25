import { useState } from 'react'
import { exportJson } from '../data/export'
import { signOut } from '../sync/auth'
import { syncConfigured } from '../sync/client'
import { requestSync, useSyncState } from '../sync/sync'
import { useAccount } from '../sync/useAccount'
import { secondaryButton } from '../ui/styles'
import { Sheet } from '../ui/Sheet'
import { SignedOut } from './SignedOut'

export function BackupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { account } = useAccount()
  const [exportFailed, setExportFailed] = useState(false)

  return (
    <Sheet open={open} onClose={onClose} title={syncConfigured ? 'Account' : 'Backup'}>
      <div className="overflow-y-auto px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        {!syncConfigured ? (
          <p className="text-muted">Lifts are saved on this phone only. Sync isn’t set up for this copy of the app.</p>
        ) : account ? (
          <SignedIn email={account.email} />
        ) : (
          <SignedOut />
        )}

        <section className="mt-10">
          <h3 className="font-semibold">Your data</h3>
          <p className="mt-0.5 mb-3 text-muted">Every lift as a JSON file you can keep anywhere.</p>
          <button
            type="button"
            className={secondaryButton}
            onClick={() => {
              setExportFailed(false)
              exportJson().catch(() => setExportFailed(true))
            }}
          >
            Export lifts
          </button>
          <p role="alert" className="font-medium text-danger not-empty:mt-3">
            {exportFailed && 'The export didn’t work. Try again.'}
          </p>
        </section>
      </div>
    </Sheet>
  )
}

function SignedIn({ email }: { email: string }) {
  const { online, running, failed, lastSyncedAt } = useSyncState()
  const { pending } = useAccount()
  const waiting = pending === 1 ? '1 change' : `${pending} changes`

  let status: string
  if (!online) status = pending ? `Offline. ${waiting} will upload when you’re back.` : 'Offline. Everything is backed up.'
  else if (running) status = 'Syncing…'
  else if (failed)
    status = pending
      ? `Sync didn’t work. ${waiting} are safe on this phone and will be tried again.`.replace('1 change are', '1 change is')
      : 'Sync didn’t work. It will be tried again.'
  else if (pending) status = `${waiting} waiting to upload.`
  else if (lastSyncedAt)
    status = `Backed up at ${new Date(lastSyncedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}.`
  else status = 'Backed up.'

  return (
    <section>
      <p className="font-semibold wrap-break-word">{email}</p>
      <p role="status" className="mt-0.5 mb-3 text-muted">
        {status}
      </p>
      <div className="grid gap-3">
        <button type="button" className={secondaryButton} disabled={!online || running} onClick={() => void requestSync()}>
          Sync now
        </button>
        <button type="button" className={secondaryButton} onClick={() => void signOut().catch(() => undefined)}>
          Sign out
        </button>
      </div>
      <p className="mt-3 text-sm text-muted">Signing out keeps your lifts on this phone.</p>
    </section>
  )
}
