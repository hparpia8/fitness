import { useSyncExternalStore } from 'react'

export const TAB_NAMES = { log: 'Log', plan: 'Plan', records: 'Records' }
export type Tab = keyof typeof TAB_NAMES

export type Route = { screen: Tab | 'profile' } | { screen: 'history'; exerciseId: string }

export function parseRoute(hash: string): Route {
  const [screen, id] = hash.replace(/^#\/?/, '').split('/')
  if (screen === 'records') return id ? { screen: 'history', exerciseId: decodeURIComponent(id) } : { screen: 'records' }
  return { screen: screen === 'profile' || screen === 'plan' ? screen : 'log' }
}

export const historyHref = (exerciseId: string) => `#/records/${encodeURIComponent(exerciseId)}`

function subscribe(listener: () => void) {
  addEventListener('hashchange', listener)
  return () => removeEventListener('hashchange', listener)
}

export const useHash = () => useSyncExternalStore(subscribe, () => location.hash)
