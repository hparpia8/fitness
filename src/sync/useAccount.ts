import { db, type Account } from '../data/db'
import { useLive } from '../data/useLive'

const load = async () => ({
  account: (await db.getMeta<Account>('account')) ?? null,
  pending: await db.outbox.count(),
})

export function useAccount() {
  const { data } = useLive(load)
  return { loaded: data !== undefined, account: data?.account ?? null, pending: data?.pending ?? 0 }
}
