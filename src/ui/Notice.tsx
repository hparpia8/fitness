import { CheckIcon } from './icons'

export interface NoticeContent {
  /** Changes with every notice so a repeat is announced again. */
  key: string
  title: string
  detail?: string
  onUndo?: () => void
}

/** The live region stays mounted so screen readers hear each change. */
export function Notice({ notice }: { notice: NoticeContent | null }) {
  return (
    <div role="status">
      {notice && (
        <div key={notice.key} className="arrive flex min-h-14 items-center gap-3 rounded-card bg-surface py-1.5 pr-1.5 pl-4">
          <span className="text-accent">
            <CheckIcon />
          </span>
          <p className="min-w-0 flex-1 py-1 leading-snug">
            <span className="block font-semibold wrap-break-word tabular-nums">{notice.title}</span>
            {notice.detail && <span className="block text-sm text-muted">{notice.detail}</span>}
          </p>
          {notice.onUndo && (
            <button
              type="button"
              onClick={notice.onUndo}
              className="press min-h-11 min-w-11 rounded-lg px-3 font-semibold text-accent"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}
