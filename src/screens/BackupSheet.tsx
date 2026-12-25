import { useState, type ReactNode } from 'react'
import { exportJson } from '../data/export'
import {
  requestSync,
  resolveDifferentAccount,
  signIn,
  signOut,
  syncConfigured,
  useSyncState,
  type SignInResult,
} from '../sync/sync'
import { useAccount } from '../sync/useAccount'
import { Sheet } from '../ui/Sheet'

const FIELD = 'mt-1.5 min-h-12 w-full rounded-card border border-field bg-surface px-4'
const SECONDARY = 'press min-h-12 w-full rounded-card bg-surface px-4 font-semibold text-accent'

export function BackupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { account } = useAccount()
  const [exportFailed, setExportFailed] = useState(false)

  return (
    <Sheet open={open} onClose={onClose} title="Backup">
      <div className="overflow-y-auto px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        {!syncConfigured ? (
          <p className="text-muted">Lifts are saved on this phone only. Sync isn’t set up for this copy of the app.</p>
        ) : account ? (
          <SignedIn email={account.email} />
        ) : (
          <SignInForm />
        )}

        <section className="mt-10">
          <h3 className="font-semibold">Your data</h3>
          <p className="mt-0.5 mb-3 text-muted">Every lift as a JSON file you can keep anywhere.</p>
          <button
            type="button"
            className={SECONDARY}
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
        <button type="button" className={SECONDARY} disabled={!online || running} onClick={() => void requestSync()}>
          Sync now
        </button>
        <button type="button" className={SECONDARY} onClick={() => void signOut().catch(() => undefined)}>
          Sign out
        </button>
      </div>
      <p className="mt-3 text-sm text-muted">Signing out keeps your lifts on this phone.</p>
    </section>
  )
}

const MESSAGES: Partial<Record<SignInResult, string>> = {
  'wrong-credentials': 'That email and password don’t match an account.',
  unreachable: 'Couldn’t reach the server. Your lifts are safe on this phone, so try again later.',
}

function SignInForm(): ReactNode {
  const [result, setResult] = useState<SignInResult | 'missing' | null>(null)
  const [busy, setBusy] = useState(false)

  if (result === 'different-account') {
    const answer = (copy: boolean) => {
      setResult(null)
      void resolveDifferentAccount(copy).catch(() => setResult('unreachable'))
    }
    return (
      <section role="alert">
        <p className="font-semibold">This phone’s lifts came from another account</p>
        <p className="mt-0.5 mb-3 text-muted">Copy them into the account you just signed in to?</p>
        <div className="grid gap-3">
          <button type="button" className={SECONDARY} onClick={() => answer(true)}>
            Copy lifts and sign in
          </button>
          <button type="button" className={SECONDARY} onClick={() => answer(false)}>
            Cancel
          </button>
        </div>
      </section>
    )
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        const text = (name: string) => {
          const value = form.get(name)
          return typeof value === 'string' ? value : ''
        }
        const email = text('email').trim()
        const password = text('password')
        if (!email || !password) {
          setResult('missing')
          return
        }
        setBusy(true)
        setResult(null)
        void signIn(email, password)
          .then(setResult)
          .finally(() => setBusy(false))
      }}
    >
      <p className="mb-4 text-muted">Lifts are saved on this phone. Sign in to back them up and see them on other devices.</p>
      <label className="block font-medium">
        Email
        <input name="email" type="email" autoComplete="username" autoCapitalize="none" className={FIELD} />
      </label>
      <label className="mt-4 block font-medium">
        Password
        <input name="password" type="password" autoComplete="current-password" className={FIELD} />
      </label>
      <p role="alert" className="font-medium text-danger not-empty:mt-3">
        {result === 'missing' ? 'Enter your email and password.' : result && MESSAGES[result]}
      </p>
      <button
        type="submit"
        disabled={busy}
        className="press mt-5 min-h-13 w-full rounded-card bg-accent px-4 text-lg font-semibold text-on-accent"
      >
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
