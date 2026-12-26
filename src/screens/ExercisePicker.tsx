import type { Library } from '../data/library'
import { ExerciseBrowser } from '../ui/ExerciseBrowser'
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
  return (
    <Sheet open={open} title="Exercise" onClose={onClose}>
      {/* A new key each time it opens, so the last search is gone. */}
      <ExerciseBrowser
        key={String(open)}
        library={library}
        lead={{ title: 'Recent', ids: library.recentIds.slice(0, RECENT_COUNT) }}
        onPick={onPick}
        onCreate={onCreate}
      />
    </Sheet>
  )
}
