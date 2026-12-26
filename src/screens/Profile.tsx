import { useState } from 'react'
import { exportJson } from '../data/export'
import { signOut } from '../sync/auth'
import { syncConfigured } from '../sync/client'
import { requestSync, useSyncState } from '../sync/sync'
import { useAccount } from '../sync/useAccount'
import { Avatar } from '../ui/Avatar'
import { ChevronLeft } from '../ui/icons'
import { TAB_NAMES, type Tab } from '../ui/route'
import { PageTitle } from '../ui/PageTitle'
import { backLink, card, rowButton, secondaryButton } from '../ui/styles'
import { SignedOut } from './SignedOut'

/** The account, or the way to one. Opened from the header, and leads back to the tab it came from. */
export function Profile({ back }: { back: Tab }) {
  const { account, loaded } = useAccount()

  return (
    <>
      <a href={`#/${back}`} className={backLink}>
        <ChevronLeft />
        {TAB_NAMES[back]}
      </a>
      {!syncConfigured ? (
        <>
          <PageTitle>Backup</PageTitle>
          <p className="mt-1 text-sm text-muted">Lifts are saved on this phone only. Sync isn’t set up for this copy of the app.</p>
          <ExportOnly />
        </>
      ) : !loaded ? null : account ? (
        <SignedIn email={account.email} />
      ) : (
        <>
          <SignedOut />
          <ExportOnly />
        </>
      )}
    </>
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
    <>
      <PageTitle>Profile</PageTitle>
      <div className={`mt-2 flex items-center gap-3 px-3.5 py-3 ${card}`}>
        <Avatar email={email} large />
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-snug wrap-anywhere">{email}</p>
          <p role="status" className="text-[0.8125rem] text-muted">
            {status}
          </p>
        </div>
      </div>
      <div className={`mt-4 divide-y divide-line ${card}`}>
        <button type="button" className={rowButton} disabled={!online || running} onClick={() => void requestSync()}>
          Sync now
        </button>
        <ExportRow />
      </div>
      <button type="button" className={`mt-4 ${secondaryButton}`} onClick={() => void signOut().catch(() => undefined)}>
        Log out
      </button>
      <p className="mt-2 px-3.5 text-[0.8125rem] text-muted">Your lifts stay on this phone after you log out.</p>
    </>
  )
}

function ExportOnly() {
  return (
    <section className="mt-6">
      <h2 className="sr-only">Your data</h2>
      <div className={card}>
        <ExportRow />
      </div>
    </section>
  )
}

function ExportRow() {
  const [failed, setFailed] = useState(false)
  return (
    <div>
      <button
        type="button"
        className={rowButton}
        onClick={() => {
          setFailed(false)
          exportJson().catch(() => setFailed(true))
        }}
      >
        <span className="block">Export</span>
        <span className="block text-[0.8125rem] text-muted">Your lifts and plan as a JSON file</span>
      </button>
      <p role="alert" className="px-3.5 text-sm font-medium text-danger not-empty:pb-3">
        {failed && 'The export didn’t work. Try again.'}
      </p>
    </div>
  )
}
