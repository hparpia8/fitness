import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { loadLibrary } from './data/library'
import { useLive } from './data/useLive'
import { BackupSheet } from './screens/BackupSheet'
import { History } from './screens/History'
import { Log } from './screens/Log'
import { Records } from './screens/Records'
import { LogIcon, RecordsIcon } from './ui/icons'
import { parseRoute, useHash } from './ui/route'
import { primaryButton } from './ui/styles'
import { UpdatePrompt } from './ui/UpdatePrompt'

const TITLES = { log: 'Log', records: 'Records', history: 'Records' }
const query = () => loadLibrary()

export function App() {
  const hash = useHash()
  const route = parseRoute(hash)
  const { data: library, error } = useLive(query)
  const [backupOpen, setBackupOpen] = useState(false)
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
      main.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true })
      scrollTo(0, route.screen === 'records' ? (positions.get('records') ?? 0) : 0)
    }
    firstRender.current = false
    const remember = () => positions.set(route.screen, scrollY)
    addEventListener('scroll', remember, { passive: true })
    return () => removeEventListener('scroll', remember)
  }, [route.screen, exerciseId])

  if (error && !library) return <Failure />

  const openBackup = () => setBackupOpen(true)
  return (
    <>
      <main
        ref={main}
        className="mx-auto max-w-[34rem] px-4 pt-[env(safe-area-inset-top)] pb-[calc(env(safe-area-inset-bottom)+6rem)]"
      >
        {library && (
          <>
            {/* Log stays mounted so a half-typed lift survives a look at Records. */}
            <div hidden={route.screen !== 'log'}>
              <Log library={library} onOpenBackup={openBackup} />
            </div>
            {route.screen === 'records' && <Records library={library} onOpenBackup={openBackup} />}
            {route.screen === 'history' && (
              <History key={route.exerciseId} library={library} exerciseId={route.exerciseId} />
            )}
          </>
        )}
      </main>
      <div className="fixed inset-x-0 bottom-0 z-10">
        <UpdatePrompt />
        <nav aria-label="Main" className="tab-bar">
          <div className="mx-auto grid max-w-[34rem] grid-cols-2">
            <Tab href="#/log" label="Log" icon={<LogIcon />} current={route.screen === 'log'} />
            <Tab href="#/records" label="Records" icon={<RecordsIcon />} current={route.screen !== 'log'} />
          </div>
        </nav>
      </div>
      <BackupSheet open={backupOpen} onClose={() => setBackupOpen(false)} />
    </>
  )
}

function Tab({ href, label, icon, current }: { href: string; label: string; icon: ReactNode; current: boolean }) {
  return (
    <a
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-1 pt-1.5 text-xs font-semibold -outline-offset-3 ${current ? 'text-ink' : 'text-muted'}`}
    >
      <span className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors ${current ? 'bg-accent text-on-accent' : ''}`}>
        {icon}
      </span>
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
