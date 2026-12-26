import type { AuthError, User } from '@supabase/supabase-js'
import { adoptAccount, db, type Account, type PendingCode } from '../data/db'
import { getClient } from './client'
import { clearSyncResult, requestSync } from './sync'

export type AuthProblem =
  | 'wrong-credentials'
  | 'wrong-code'
  | 'weak-password'
  | 'bad-email'
  | 'email-taken'
  | 'sign-ups-off'
  | 'no-email'
  | 'slow-down'
  | 'unreachable'
  | 'refused'

/** `code-sent` means the app now waits for an emailed code, held as `pendingCode`. */
export type AuthResult = 'signed-in' | 'different-account' | 'code-sent' | AuthProblem

function explain(error: AuthError): AuthProblem {
  switch (error.code) {
    case 'invalid_credentials':
      return 'wrong-credentials'
    case 'otp_expired':
      return 'wrong-code'
    case 'weak_password':
      return 'weak-password'
    case 'email_address_invalid':
      return 'bad-email'
    case 'user_already_exists':
    case 'email_exists':
      return 'email-taken'
    case 'signup_disabled':
      return 'sign-ups-off'
    // Without an email provider, Supabase only writes to the project's own team.
    case 'email_address_not_authorized':
      return 'no-email'
  }
  if (error.status === 429) return 'slow-down'
  return error.status && error.status >= 400 && error.status < 500 ? 'refused' : 'unreachable'
}

/** Signs in with a session from the server, unless this phone's lifts belong to someone else. */
async function finish(user: User): Promise<AuthResult> {
  const account = { user_id: user.id, email: user.email ?? '' }
  const owner = await db.getMeta<string>('owner')
  if (owner && owner !== account.user_id) {
    undecided = account
    return 'different-account'
  }
  await adoptAccount(account)
  void requestSync()
  return 'signed-in'
}

async function waitForCode(pending: PendingCode): Promise<AuthResult> {
  await db.setMeta('pendingCode', pending)
  return 'code-sent'
}

export const cancelCode = () => db.meta.delete('pendingCode')

export async function signIn(email: string, password: string): Promise<AuthResult> {
  try {
    const { auth } = await getClient()
    const { data, error } = await auth.signInWithPassword({ email, password })
    if (error?.code === 'email_not_confirmed') {
      const resend = await auth.resend({ type: 'signup', email })
      // Too soon to send another means the last code is still in their inbox.
      if (resend.error && resend.error.status !== 429) return explain(resend.error)
      return await waitForCode({ email, purpose: 'sign-up' })
    }
    if (error) return explain(error)
    return await finish(data.user)
  } catch {
    return 'unreachable'
  }
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
  try {
    const { auth } = await getClient()
    const { data, error } = await auth.signUp({ email, password })
    if (error) return explain(error)
    if (data.session) return await finish(data.session.user)
    // Supabase sends no email for an address that already has an account; an empty list is how it says so.
    if (data.user?.identities?.length === 0) return 'email-taken'
    return await waitForCode({ email, purpose: 'sign-up' })
  } catch {
    return 'unreachable'
  }
}

export async function requestReset(email: string): Promise<AuthResult> {
  try {
    const { auth } = await getClient()
    const { error } = await auth.resetPasswordForEmail(email)
    if (error) return explain(error)
    return await waitForCode({ email, purpose: 'reset' })
  } catch {
    return 'unreachable'
  }
}

export async function resendCode({ email, purpose }: PendingCode): Promise<AuthResult> {
  if (purpose === 'reset') return requestReset(email)
  try {
    const { auth } = await getClient()
    const { error } = await auth.resend({ type: 'signup', email })
    return error ? explain(error) : 'code-sent'
  } catch {
    return 'unreachable'
  }
}

/** The email whose code was accepted. A code works once, so a retry after a refused password must skip it. */
let verified: string | null = null

/**
 * Checks the code, then sets the password. Sign-up sets it again on purpose: if someone else had started
 * an account with this email first, their password would otherwise still open it.
 */
export async function confirmCode(
  { email, purpose }: PendingCode,
  code: string,
  password: string,
): Promise<AuthResult> {
  try {
    const { auth } = await getClient()
    if (verified !== email) {
      const { error } = await auth.verifyOtp({ email, token: code, type: purpose === 'reset' ? 'recovery' : 'email' })
      if (error) return explain(error)
      verified = email
    }
    const { data, error } = await auth.updateUser({ password })
    if (error && error.code !== 'same_password') return explain(error)
    const user = data.user ?? (await auth.getSession()).data.session?.user
    if (!user) return 'unreachable'
    const result = await finish(user)
    verified = null
    await cancelCode()
    return result
  } catch {
    return 'unreachable'
  }
}

let undecided: Account | null = null

/** Answers `different-account`: either copy this phone's lifts to the new account, or back out. */
export async function resolveDifferentAccount(copyLifts: boolean): Promise<void> {
  const account = undecided
  undecided = null
  if (!account) return
  if (!copyLifts) return signOut()
  await adoptAccount(account)
  void requestSync()
}

export async function signOut(): Promise<void> {
  await db.meta.delete('account')
  clearSyncResult()
  const { auth } = await getClient()
  // Local scope works offline and leaves other devices signed in.
  await auth.signOut({ scope: 'local' })
}
