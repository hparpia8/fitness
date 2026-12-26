import { registerSW } from 'virtual:pwa-register'

let ready = false
let listener: (() => void) | undefined
let activate: ((reload?: boolean) => Promise<void>) | undefined

export const updateReady = () => ready
export const applyUpdate = () => void activate?.(true)
export function subscribeToUpdate(onChange: () => void) {
  listener = onChange
  return () => {
    listener = undefined
  }
}

export function startServiceWorker() {
  activate = registerSW({
    onNeedRefresh() {
      ready = true
      listener?.()
    },
    onRegisteredSW(_url, registration) {
      // An installed app can stay open for weeks, so look for updates each time it comes back.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => undefined)
      })
    },
  })
}
