import { useRef, useState } from 'react'
import type { Library } from '../data/library'
import { cleanName, findByName, MAX_NAME_LENGTH, searchExercises, type Exercise } from '../domain/exercises'
import { PlusIcon, SearchIcon } from '../ui/icons'
import { Sheet } from '../ui/Sheet'

interface Props {
  open: boolean
  library: Library
  onClose: () => void
  onPick: (exerciseId: string) => void
  onCreate: (name: string) => Promise<void>
}

const RECENT_COUNT = 5

export function ExercisePicker({ open, library, onClose, onPick, onCreate }: Props) {
  const [query, setQuery] = useState('')
  const [failed, setFailed] = useState(false)
  const list = useRef<HTMLDivElement>(null)

  const matches = searchExercises(library.exercises, query)
  const newName = cleanName(query)
  const canCreate = newName !== '' && !findByName(library.exercises, newName)
  const recent = library.recentIds
    .slice(0, RECENT_COUNT)
    .map((id) => library.exercises.find((exercise) => exercise.id === id))
    .filter((exercise) => exercise !== undefined)

  function reset() {
    setQuery('')
    setFailed(false)
    list.current?.scrollTo(0, 0)
  }

  function pick(id: string) {
    reset()
    onPick(id)
  }

  async function create() {
    try {
      await onCreate(newName)
      reset()
    } catch {
      setFailed(true)
    }
  }

  return (
    <Sheet
      open={open}
      title="Exercise"
      onClose={() => {
        reset()
        onClose()
      }}
    >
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
            onChange={(event) => {
              setQuery(event.target.value)
              list.current?.scrollTo(0, 0)
            }}
            className="min-h-12 w-full rounded-card border border-field bg-surface pr-4 pl-11"
          />
        </span>
      </form>
      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        {failed && (
          <p role="alert" className="pb-3 font-medium text-danger">
            That exercise couldn’t be added. Try again.
          </p>
        )}
        {query === '' && recent.length > 0 && <Group title="Recent" exercises={recent} onPick={pick} />}
        {matches.length > 0 && (
          <Group title={query === '' ? 'All exercises' : 'Matches'} exercises={matches} onPick={pick} />
        )}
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
    </Sheet>
  )
}

function Group({ title, exercises, onPick }: { title: string; exercises: Exercise[]; onPick: (id: string) => void }) {
  return (
    <section className="pb-6">
      <h3 className="px-1 pb-1.5 text-sm font-medium text-muted">{title}</h3>
      <ul className="divide-y divide-line overflow-hidden rounded-card bg-surface">
        {exercises.map((exercise) => (
          <li key={exercise.id}>
            <button
              type="button"
              onClick={() => onPick(exercise.id)}
              className="min-h-12 w-full px-4 py-2 text-left wrap-break-word -outline-offset-3 transition-colors active:bg-pressed"
            >
              {exercise.name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
