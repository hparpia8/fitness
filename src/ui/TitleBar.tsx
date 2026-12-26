import { useAccount } from '../sync/useAccount'
import { syncConfigured } from '../sync/client'
import { useSyncState } from '../sync/sync'
import { Avatar } from './Avatar'
import { ChevronLeft, PersonIcon } from './icons'
import { TAB_NAMES, type Route, type Tab } from './route'
import { backLink, pageTitle } from './styles'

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

/** Stays at the top of every screen: the logo and where you are, or the way back, then the account. */
export function TitleBar({ route, tab }: { route: Route; tab: Tab }) {
  const { screen } = route
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex min-h-[min(3rem,64px)] max-w-[34rem] flex-wrap items-center justify-between gap-x-[min(0.75rem,8px)] px-4">
        {screen === 'history' || screen === 'profile' ? (
          <a href={`#/${tab}`} className={backLink}>
            <ChevronLeft />
            {TAB_NAMES[tab]}
          </a>
        ) : (
          // A new heading for each tab, so that it can take focus and be read out.
          <h1 key={screen} tabIndex={-1} className={`flex items-center gap-[min(0.5rem,10px)] ${pageTitle}`}>
            <img src="/icon.svg" alt="" className="size-[min(1.75rem,40px)]" />
            {screen === 'log' ? (
              <span>
                Benchmate<span className="sr-only">, log a lift</span>
              </span>
            ) : (
              TAB_NAMES[screen]
            )}
          </h1>
        )}
        {screen !== 'profile' && <AccountLink />}
      </div>
    </header>
  )
}

function AccountLink() {
  const { email, text, label } = useSyncStatus()
  return (
    <a
      href="#/profile"
      aria-label={label}
      className="press -mr-1.5 flex min-h-[min(2.75rem,60px)] min-w-[min(2.75rem,60px)] items-center justify-center gap-2 text-sm font-medium whitespace-nowrap text-muted"
    >
      {text}
      {email ? (
        <Avatar email={email} />
      ) : (
        <span className="flex size-[min(2rem,48px)] items-center justify-center rounded-full bg-ground text-ink">
          <PersonIcon />
        </span>
      )}
    </a>
  )
}
