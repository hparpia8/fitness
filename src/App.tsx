import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { loadLibrary } from './data/library'
import { useLive } from './data/useLive'
import { History } from './screens/History'
import { Log } from './screens/Log'
import { Profile } from './screens/Profile'
import { Records } from './screens/Records'
import { LogIcon, RecordsIcon } from './ui/icons'
import { parseRoute, useHash } from './ui/route'
import { primaryButton } from './ui/styles'
import { UpdatePrompt } from './ui/UpdatePrompt'

const TITLES = { log: 'Log', records: 'Records', history: 'Records', profile: 'Profile' }
const query = () => loadLibrary()

export function App() {
  const hash = useHash()
  const route = parseRoute(hash)
  const { data: library, error } = useLive(query)
  // Profile belongs to neither tab, so the one it was opened from stays current and is where Back leads.
  const [lastTab, setLastTab] = useState<'log' | 'records'>('log')
  const tab = route.screen === 'profile' ? lastTab : route.screen === 'log' ? 'log' : 'records'
  if (tab !== lastTab) setLastTab(tab)
  const main = useRef<HTMLElement>(null)
  const firstRender = useRef(true)
  const scrollPositions = useRef(new Map<string, number>())

  const exerciseId = route.screen === 'history' ? route.exerciseId : ''
  const title = exerciseId && library ? library.nameOf(exerciseId) : TITLES[route.screen]
  useEffect(() => {
    document.title = `${title} · PR`
  }, [title])

  // Every route change starts at the top, except going back to the records list. Focus follows the heading.
  useEffect(() => {
    const positions = scrollPositions.current
    if (!firstRender.current) {
      // Log is still in the page when hidden, so look for the heading that shows. Profile adds its own a moment later.
      const heading = [...(main.current?.querySelectorAll('h1') ?? [])].find((node) => node.checkVisibility())
      if (heading) heading.focus({ preventScroll: true })
      else if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
      scrollTo(0, route.screen === 'records' ? (positions.get('records') ?? 0) : 0)
    }
    firstRender.current = false
    const remember = () => positions.set(route.screen, scrollY)
    addEventListener('scroll', remember, { passive: true })
    return () => removeEventListener('scroll', remember)
  }, [route.screen, exerciseId])

  if (error && !library) return <Failure />

  return (
    <>
      <main
        ref={main}
        className="mx-auto max-w-[34rem] px-4 pt-[env(safe-area-inset-top)] pb-[calc(env(safe-area-inset-bottom)+7rem)]"
      >
        {library && (
          <>
            {/* Log stays mounted so a half-typed lift survives a look at Records. */}
            <div hidden={route.screen !== 'log'}>
              <Log library={library} />
            </div>
            {route.screen === 'records' && <Records library={library} />}
            {route.screen === 'profile' && <Profile back={tab} />}
            {route.screen === 'history' && (
              <History key={route.exerciseId} library={library} exerciseId={route.exerciseId} />
            )}
          </>
        )}
      </main>
      {/* The strip beside the bar lets taps through to the list under it. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 *:pointer-events-auto">
        <UpdatePrompt />
        <nav aria-label="Main" className="tab-bar mx-auto w-[min(14.5rem,340px)] max-w-[calc(100%-1.5rem)] rounded-full p-1">
          <div className="relative grid grid-cols-2">
            <span
              aria-hidden="true"
              className={`tab-highlight absolute inset-y-0 left-0 w-1/2 rounded-full bg-bar-highlight ${tab === 'log' ? '' : 'translate-x-full'}`}
            />
            <Tab href="#/log" label="Log" icon={<LogIcon filled={tab === 'log'} />} current={tab === 'log'} />
            <Tab href="#/records" label="Records" icon={<RecordsIcon filled={tab === 'records'} />} current={tab === 'records'} />
          </div>
        </nav>
      </div>
    </>
  )
}

function Tab({ href, label, icon, current }: { href: string; label: string; icon: ReactNode; current: boolean }) {
  return (
    <a
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`relative flex min-h-13 min-w-0 flex-col items-center justify-center rounded-full text-[min(0.75rem,18px)] leading-tight font-semibold transition-colors ${current ? 'text-ink' : 'text-muted'}`}
    >
      {icon}
      {label}
    </a>
  )
}

function Failure() {
  return (
    <main className="mx-auto max-w-80 px-4 pt-32 text-center" role="alert">
      <h1 className="text-xl font-semibold">Your lifts couldn’t be opened</h1>
      <p className="mt-1 text-muted">Nothing was deleted. Reloading usually fixes this.</p>
      <button
        type="button"
        onClick={() => location.reload()}
        className={`mt-5 ${primaryButton}`}
      >
        Reload
      </button>
    </main>
  )
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <Failure /> : this.props.children
  }
}
