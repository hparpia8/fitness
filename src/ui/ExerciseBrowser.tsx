import { useRef, useState } from 'react'
import type { Library } from '../data/library'
import { cleanName, findByName, MAX_NAME_LENGTH, searchExercises, type Exercise } from '../domain/exercises'
import { CheckIcon, PlusIcon, SearchIcon } from './icons'
import { card } from './styles'

interface Props {
  library: Library
  /** Shown above the full list until something is typed. */
  lead: { title: string; ids: string[] }
  /** Exercises with a tick. Leave out where picking one closes the list. */
  chosen?: string[]
  onPick: (exerciseId: string) => void
  /** Adds an exercise that isn't in the list, and picks it. */
  onCreate: (name: string) => Promise<void>
}

/** Search, the exercise list, and a way to add one that's missing. Fills the sheet it is in. */
export function ExerciseBrowser({ library, lead, chosen, onPick, onCreate }: Props) {
  const [query, setQuery] = useState('')
  const [failed, setFailed] = useState(false)
  const list = useRef<HTMLDivElement>(null)

  const matches = searchExercises(library.exercises, query)
  const newName = cleanName(query)
  const canCreate = newName !== '' && !findByName(library.exercises, newName)
  const leading = lead.ids
    .map((id) => library.exercises.find((exercise) => exercise.id === id))
    .filter((exercise) => exercise !== undefined)

  function search(text: string) {
    setQuery(text)
    setFailed(false)
    list.current?.scrollTo(0, 0)
  }

  function pick(id: string) {
    if (query) search('')
    onPick(id)
  }

  async function create() {
    try {
      await onCreate(newName)
      search('')
    } catch {
      setFailed(true)
    }
  }

  return (
    <>
      <form
        className="px-4 pb-3"
        onSubmit={(event) => {
          event.preventDefault()
          const first = matches[0]
          if (query && first) pick(first.id)
          else if (canCreate) void create()
        }}
      >
        <span className="relative block">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-muted">
            <SearchIcon />
          </span>
          <input
            type="search"
            aria-label="Search or add an exercise"
            placeholder="Search or add"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="words"
            enterKeyHint="go"
            maxLength={MAX_NAME_LENGTH}
            value={query}
            onChange={(event) => search(event.target.value)}
            className="min-h-12 w-full rounded-card border border-field bg-surface pr-4 pl-11"
          />
        </span>
      </form>
      <div
        ref={list}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]"
      >
        {failed && (
          <p role="alert" className="pb-3 font-medium text-danger">
            That exercise couldn’t be added. Try again.
          </p>
        )}
        {query === '' && <Group title={lead.title} exercises={leading} chosen={chosen} onPick={pick} />}
        <Group title={query === '' ? 'All exercises' : 'Matches'} exercises={matches} chosen={chosen} onPick={pick} />
        {canCreate && (
          <button
            type="button"
            onClick={() => void create()}
            className="press flex min-h-13 w-full items-center gap-3 rounded-card bg-surface px-4 py-2 text-left font-semibold"
          >
            <PlusIcon />
            <span className="min-w-0 wrap-break-word">Add “{newName}”</span>
          </button>
        )}
      </div>
    </>
  )
}

interface GroupProps extends Pick<Props, 'onPick'> {
  title: string
  exercises: Exercise[]
  chosen: string[] | undefined
}

function Group({ title, exercises, chosen, onPick }: GroupProps) {
  if (exercises.length === 0) return null
  return (
    <section className="pb-6">
      <h3 className="px-1 pb-1.5 text-sm font-medium text-muted">{title}</h3>
      <ul className={`divide-y divide-line ${card}`}>
        {exercises.map(({ id, name }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={chosen?.includes(id)}
              onClick={() => onPick(id)}
              className="flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left -outline-offset-3 transition-colors active:bg-pressed"
            >
              <span className="min-w-0 flex-1 wrap-break-word">{name}</span>
              {chosen?.includes(id) && <CheckIcon />}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
