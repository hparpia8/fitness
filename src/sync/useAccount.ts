import { db, type Account, type PendingCode } from '../data/db'
import { useLive } from '../data/useLive'

const load = async () => ({
  account: (await db.getMeta<Account>('account')) ?? null,
  pendingCode: (await db.getMeta<PendingCode>('pendingCode')) ?? null,
  hadAccount: (await db.getMeta<string>('owner')) !== undefined,
  pending: await db.outbox.count(),
})

export function useAccount() {
  const { data } = useLive(load)
  return {
    loaded: data !== undefined,
    account: data?.account ?? null,
    pendingCode: data?.pendingCode ?? null,
    hadAccount: data?.hadAccount ?? false,
    pending: data?.pending ?? 0,
  }
}
