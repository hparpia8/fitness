import { CheckIcon } from './icons'
import { bestTag, textButton } from './styles'

export interface NoticeContent {
  /** Changes with every notice so a repeat is announced again. */
  key: string
  title: string
  newBest?: boolean
  onUndo?: () => void
}

/** Kept above the tab bar, so Undo is in reach however long the page is. */
export function FloatingNotice({ notice }: { notice: NoticeContent | null }) {
  return (
    <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+5rem)] mt-3 rounded-card has-[p]:shadow-lg">
      <Notice notice={notice} />
    </div>
  )
}

/** The live region stays mounted so screen readers hear each change. */
export function Notice({ notice }: { notice: NoticeContent | null }) {
  return (
    <div role="status">
      {notice && (
        <div key={notice.key} className="arrive flex min-h-11 items-center gap-2.5 rounded-card bg-surface pr-1.5 pl-3">
          <span>
            <CheckIcon />
          </span>
          <p className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 py-2 text-[0.9375rem] leading-snug">
            <span className="min-w-0 font-medium wrap-break-word tabular-nums">{notice.title}</span>{' '}
            {notice.newBest && <span className={`record-fill ${bestTag}`}>New best</span>}
          </p>
          {notice.onUndo && (
            <button
              type="button"
              onClick={notice.onUndo}
              className={textButton}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
