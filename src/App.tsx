import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { loadLibrary } from './data/library'
import { useLive } from './data/useLive'
import { History } from './screens/History'
import { Log } from './screens/Log'
import { Plan } from './screens/Plan'
import { Profile } from './screens/Profile'
import { Records } from './screens/Records'
import { LogIcon, PlanIcon, RecordsIcon } from './ui/icons'
import { parseRoute, TAB_NAMES, useHash, type Tab } from './ui/route'
import { primaryButton } from './ui/styles'
import { UpdatePrompt } from './ui/UpdatePrompt'

const TITLES = { ...TAB_NAMES, history: 'Records', profile: 'Profile' }
const HIGHLIGHT = { log: '', plan: 'translate-x-full', records: 'translate-x-[200%]' }
const query = () => loadLibrary()

export function App() {
  const hash = useHash()
  const route = parseRoute(hash)
  const { data: library, error } = useLive(query)
  // Profile belongs to no tab, so the one it was opened from stays current and is where Back leads.
  const [lastTab, setLastTab] = useState<Tab>('log')
  const tab = route.screen === 'profile' ? lastTab : route.screen === 'history' ? 'records' : route.screen
  if (tab !== lastTab) setLastTab(tab)
  const [picked, setPicked] = useState<string | null>(null)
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
        className="mx-auto max-w-[34rem] px-4 pt-[calc(env(safe-area-inset-top)+0.25rem)] pb-[calc(env(safe-area-inset-bottom)+6rem)]"
      >
        {library && (
          <>
            {/* Log stays mounted so a half-typed lift survives a look at Records. */}
            <div hidden={route.screen !== 'log'}>
              <Log library={library} picked={picked} setPicked={setPicked} />
            </div>
            {route.screen === 'plan' && <Plan library={library} onChoose={setPicked} />}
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
        <nav aria-label="Main" className="tab-bar mx-auto w-[min(15.5rem,380px)] max-w-[calc(100%-1.5rem)] rounded-full p-0.5">
          <div className="relative grid grid-cols-3">
            <span
              aria-hidden="true"
              className={`tab-highlight absolute inset-y-0 left-0 w-1/3 rounded-full bg-bar-highlight ${HIGHLIGHT[tab]}`}
            />
            <TabLink tab="log" icon={LogIcon} current={tab} />
            <TabLink tab="plan" icon={PlanIcon} current={tab} />
            <TabLink tab="records" icon={RecordsIcon} current={tab} />
          </div>
        </nav>
      </div>
    </>
  )
}

interface TabProps {
  tab: Tab
  icon: ComponentType<{ filled: boolean }>
  current: Tab
}

function TabLink({ tab, icon: Icon, current }: TabProps) {
  const selected = tab === current
  return (
    <a
      href={`#/${tab}`}
      aria-current={selected ? 'page' : undefined}
      className={`relative flex min-h-11 min-w-0 flex-col items-center justify-center rounded-full text-[min(0.6875rem,17px)] leading-tight font-semibold transition-colors ${selected ? 'text-ink' : 'text-muted'}`}
    >
      <Icon filled={selected} />
      {TAB_NAMES[tab]}
    </a>
  )
}

function Failure() {
  return (
    <main className="mx-auto max-w-80 px-4 pt-32 text-center" role="alert">
      <h1 className="font-semibold">Your lifts couldn’t be opened</h1>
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
