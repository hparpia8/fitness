import { db, type Account, type PendingCode } from '../data/db'
import { useLive } from '../data/useLive'

async function read() {
  return {
    account: (await db.getMeta<Account>('account')) ?? null,
    pendingCode: (await db.getMeta<PendingCode>('pendingCode')) ?? null,
    hadAccount: (await db.getMeta<string>('owner')) !== undefined,
    pending: await db.outbox.count(),
  }
}

/** The last answer. A screen that has just opened starts from it, so it never flashes the signed-out view. */
let latest: Awaited<ReturnType<typeof read>> | undefined

async function load() {
  latest = await read()
  return latest
}

export function useAccount() {
  const data = useLive(load).data ?? latest
  return {
    loaded: data !== undefined,
    account: data?.account ?? null,
    pendingCode: data?.pendingCode ?? null,
    hadAccount: data?.hadAccount ?? false,
    pending: data?.pending ?? 0,
  }
}
