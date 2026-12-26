import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { primaryButton, textButton } from './styles'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  /** The sheet's main button. In the header, so the keypad never covers it. */
  action?: { label: string; onClick: () => void } | { label: string; form: string }
  children: ReactNode
}

interface Drag {
  pointerId: number
  /** Pointer position minus sheet position, so the sheet stays under the finger. */
  offset: number
  samples: { y: number; time: number }[]
}

/** Where a flick would come to rest, in px, using iOS scroll deceleration. */
const project = (velocity: number, rate = 0.998) => ((velocity / 1000) * rate) / (1 - rate)

/**
 * Bottom sheet on a native modal dialog, which supplies the focus trap, Escape and inert background.
 * Drag the header down to dismiss.
 */
export function Sheet({ open, onClose, title, action, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const drag = useRef<Drag | null>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Swiping back leaves the screen the sheet belongs to. Left open, it would block the next one.
  const closeOnNavigate = useEffectEvent(onClose)
  useEffect(() => {
    if (!open) return
    const listener = () => closeOnNavigate()
    addEventListener('hashchange', listener)
    return () => removeEventListener('hashchange', listener)
  }, [open])

  function startDrag(event: PointerEvent<HTMLElement>) {
    const dialog = ref.current
    if (!dialog || !event.isPrimary || (event.target as Element).closest('button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    // Read the live position so a sheet caught mid-animation does not jump.
    const live = new DOMMatrixReadOnly(getComputedStyle(dialog).transform).m42
    drag.current = {
      pointerId: event.pointerId,
      offset: event.clientY - live,
      samples: [{ y: event.clientY, time: event.timeStamp }],
    }
    dialog.style.transform = `translateY(${live}px)`
    dialog.dataset.dragging = ''
  }

  function moveDrag(event: PointerEvent<HTMLElement>) {
    if (!drag.current || event.pointerId !== drag.current.pointerId || !ref.current) return
    drag.current.samples = [...drag.current.samples.slice(-4), { y: event.clientY, time: event.timeStamp }]
    ref.current.style.transform = `translateY(${Math.max(0, event.clientY - drag.current.offset)}px)`
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    const dialog = ref.current
    const current = drag.current
    if (!current || !dialog || event.pointerId !== current.pointerId) return
    drag.current = null
    delete dialog.dataset.dragging
    // Commit the last dragged position first, so the transition starts from there.
    dialog.getBoundingClientRect()
    dialog.style.transform = ''

    const first = current.samples[0]
    const last = current.samples.at(-1)
    if (event.type === 'pointercancel' || !first || !last) return
    const velocity = last.time > first.time ? ((last.y - first.y) / (last.time - first.time)) * 1000 : 0
    const rest = last.y - current.offset + project(velocity)
    if (rest > dialog.clientHeight / 2) onClose()
  }

  return (
    // Escape is the keyboard route; this handler only adds "tap outside".
    <dialog
      ref={ref}
      className="sheet"
      inert={!open}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onClose()
      }}
      onClose={(event) => {
        if (event.target === event.currentTarget && open) onClose()
      }}
      onClick={(event) => {
        const box = event.currentTarget.getBoundingClientRect()
        const outside = event.clientY < box.top || event.clientX < box.left || event.clientX > box.right
        if (event.target === event.currentTarget && outside) onClose()
      }}
    >
      <header
        className="relative flex shrink-0 touch-none items-center gap-2 px-4 pt-3 pb-1.5"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <span className="absolute top-1.5 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-field" aria-hidden="true" />
        <h2 id={titleId} className="min-w-0 flex-1 text-[1.0625rem] font-semibold wrap-break-word">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className={textButton}
        >
          Close
        </button>
        {action && (
          <button {...('form' in action ? { type: 'submit', form: action.form } : { type: 'button', onClick: action.onClick })} className={primaryButton}>
            {action.label}
          </button>
        )}
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </dialog>
  )
}
