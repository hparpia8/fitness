import { useSyncExternalStore } from 'react'
import { applyUpdate, subscribeToUpdate, updateReady } from './serviceWorker'

export function UpdatePrompt() {
  const ready = useSyncExternalStore(subscribeToUpdate, updateReady)
  return (
    <div role="status">
      {ready && (
        <div className="arrive mx-auto mb-2 flex w-[calc(100%-2rem)] max-w-[32rem] items-center justify-between rounded-card bg-ink py-1 pr-1 pl-4 text-ground">
          A new version is ready
          <button type="button" onClick={applyUpdate} className="press min-h-11 rounded-lg px-4 font-semibold underline underline-offset-4">
            Update
          </button>
        </div>
      )}
    </div>
  )
}
