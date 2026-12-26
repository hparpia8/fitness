import { createClient } from '@supabase/supabase-js'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { checkAccessibility } from '../accessibility'
import { addWorkout, logLift, openLog, openPlan, openRecords } from '../helpers'

const URL = 'http://127.0.0.1:54321'
const KEY = 'sb_publishable_local'
const PASSWORD = 'correct-horse-battery'

async function createUser(email = newEmail()) {
  const admin = createClient(URL, readFileSync('.local-supabase/service-role.jwt', 'utf8'), {
    auth: { persistSession: false },
  })
  const { data, error } = await admin.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true })
  if (error) throw error
  return { id: data.user.id, email }
}

async function apiAs(email: string) {
  const client = createClient(URL, KEY, { auth: { persistSession: false } })
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD })
  if (error) throw error
  return client
}

async function newPhone(browser: Browser) {
  const context = await browser.newContext()
  const page = await context.newPage()
  await page.goto('/')
  return { context, page }
}

/** A new phone offers sign-up first. One that had an account goes straight to signing in. */
async function openSignIn(page: Page) {
  await page.getByRole('link', { name: /^Sign (up|in) to back up$/ }).click()
  const existing = page.getByRole('button', { name: 'I already have an account' })
  await expect(existing.or(page.getByRole('button', { name: 'Forgot password' }))).toBeVisible()
  if (await existing.isVisible()) await existing.click()
}

async function signIn(page: Page, email: string, password = PASSWORD) {
  await openSignIn(page)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
}


test('lifts logged before sign-in and while offline reach a second device', async ({ browser }) => {
  const user = await createUser()
  const { page: first, context } = await newPhone(browser)
  await logLift(first, '225', '5', 'Bench Press')
  await signIn(first, user.email)
  await expect(first.getByText(/^Backed up at/)).toBeVisible()
  await openPlan(first)
  await addWorkout(first, 'Push day', ['Bench Press', 'Dip'])
  await openLog(first)

  await context.setOffline(true)
  await first.getByRole('button', { name: /^Exercise:/ }).click()
  await first.getByRole('searchbox').fill('Zercher Squat')
  await first.getByRole('button', { name: /^Add/ }).click()
  await expect(first.getByRole('textbox', { name: 'Weight (lb)' })).toBeFocused()
  await logLift(first, '155', '5')
  await first.getByRole('link', { name: /^Offline/ }).click()
  await expect(first.getByText('Offline. 2 changes will upload when you’re back.')).toBeVisible()
  await context.setOffline(false)
  await expect(first.getByText(/^Backed up at/)).toBeVisible()

  const { page: second } = await newPhone(browser)
  await signIn(second, user.email)
  await expect(second.getByText(/^Backed up at/)).toBeVisible()
  await openLog(second)
  await openRecords(second)
  await expect(second.getByRole('link', { name: /Bench Press Today 225 lb × 5/ })).toBeVisible()
  await expect(second.getByRole('link', { name: /Zercher Squat Today 155 lb × 5/ })).toBeVisible()

  await openPlan(second)
  await expect(second.getByRole('heading', { name: 'Push day' })).toBeVisible()
  await expect(second.getByRole('listitem')).toHaveText([/^Bench Press/, /^Dip/])
  await openRecords(second)

  // And back again: a delete on the second device reaches the first.
  await second.getByRole('link', { name: /Bench Press/ }).click()
  await second.getByRole('button', { name: /225 lb/ }).click()
  await second.getByRole('button', { name: 'Delete entry' }).click()
  const api = await apiAs(user.email)
  await expect
    .poll(async () => (await api.from('lifts').select('id').not('deleted_at', 'is', null)).data?.length)
    .toBe(1)
  await first.getByRole('button', { name: 'Sync now' }).click()
  await openLog(first)
  await openRecords(first)
  await expect(first.getByRole('link', { name: /Zercher Squat/ })).toBeVisible()
  await expect(first.getByRole('link', { name: /Bench Press/ })).toBeHidden()
})

test('stays signed in offline after a cold start with an expired session', async ({ browser }) => {
  const user = await createUser()
  const { page, context } = await newPhone(browser)
  await signIn(page, user.email)
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((name) => name.endsWith('-auth-token'))
    if (!key) throw new Error('no session')
    const session = JSON.parse(localStorage.getItem(key) ?? '') as { expires_at: number }
    localStorage.setItem(key, JSON.stringify({ ...session, expires_at: 1 }))
  })
  await context.setOffline(true)
  await page.reload()
  await openLog(page)
  await logLift(page, '315', '2', 'Deadlift')
  await page.getByRole('link', { name: /^Offline/ }).click()
  await expect(page.getByText(user.email)).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
})

test('explains a wrong password, and signing out keeps the lifts', async ({ browser }) => {
  const user = await createUser()
  const { page } = await newPhone(browser)
  await signIn(page, user.email, 'wrong')
  await expect(page.getByText('That email and password don’t match an account.')).toBeVisible()
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
  await openLog(page)
  await logLift(page, '225', '5', 'Bench Press')
  await page.getByRole('link', { name: 'Profile' }).click()
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeFocused()
  await expect(page.getByText(user.email)).toBeVisible()
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page.getByLabel('Email')).toBeVisible()
  await openLog(page)
  await expect(page.getByText(/^Best 225/)).toBeVisible()

  // A different account is asked about first, then gets a copy.
  const other = await createUser()
  await signIn(page, other.email)
  await page.getByRole('button', { name: 'Copy lifts and sign in' }).click()
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
  expect((await (await apiAs(other.email)).from('lifts').select('weight')).data).toEqual([{ weight: 225 }])
})

test('one user cannot read, change or plant another’s rows', async () => {
  const [alice, bob] = await Promise.all([createUser(), createUser()])
  const [asAlice, asBob] = await Promise.all([apiAs(alice.email), apiAs(bob.email)])
  const lift = { id: crypto.randomUUID(), exercise_id: 'dip', weight: 0, reps: 10, performed_on: '2026-01-01' }
  const exercise = { id: crypto.randomUUID(), name: 'Secret Squat' }
  const plan = { id: crypto.randomUUID(), name: 'Secret plan' }
  const workout = { id: crypto.randomUUID(), plan_id: plan.id, name: 'Secret day', exercise_ids: ['dip'] }
  expect((await asAlice.from('lifts').insert(lift)).error).toBeNull()
  expect((await asAlice.from('exercises').insert(exercise)).error).toBeNull()
  expect((await asAlice.from('plans').insert(plan)).error).toBeNull()
  expect((await asAlice.from('workouts').insert(workout)).error).toBeNull()

  for (const table of ['lifts', 'exercises', 'plans', 'workouts']) {
    expect((await asAlice.from(table).select('id')).data).toHaveLength(1)
    expect((await asBob.from(table).select('id')).data).toEqual([])
    const change = await asBob.from(table).update({ deleted_at: '2026-01-01' }).eq('user_id', alice.id).select()
    expect(change.data).toEqual([])
    // Even its owner cannot hard-delete.
    expect((await asAlice.from(table).delete().eq('user_id', alice.id)).error?.code).toBe('42501')
    const anonymous = createClient(URL, KEY, { auth: { persistSession: false } })
    expect((await anonymous.from(table).select('id')).error?.code).toBe('42501')
  }
  const planted = { ...lift, id: crypto.randomUUID(), user_id: alice.id }
  expect((await asBob.from('lifts').insert(planted)).error?.code).toBe('42501')
  expect((await asBob.from('lifts').upsert({ ...lift, user_id: alice.id }, { onConflict: 'user_id,id' })).error?.code).toBe('42501')
  expect((await asAlice.from('lifts').select('reps,deleted_at')).data).toEqual([{ reps: 10, deleted_at: null }])
})

/** The newest code emailed to an address, once at least `count` emails have arrived. */
async function emailedCode(email: string, count = 1) {
  let mails: string[] = []
  await expect
    .poll(async () => {
      mails = (await (await fetch(`${URL}/mail/${encodeURIComponent(email)}`)).json()) as string[]
      return mails.length
    })
    .toBeGreaterThanOrEqual(count)
  const code = /<strong>(\d{6})<\/strong>/.exec(mails.at(-1) ?? '')?.[1]
  if (!code) throw new Error(`No code in: ${mails.at(-1) ?? ''}`)
  return code
}

const newEmail = () => `${crypto.randomUUID()}@example.com`

async function startAccount(page: Page, email: string, password = PASSWORD) {
  await openSignIn(page)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Continue' }).click()
}

test('anyone can create an account with an emailed code, and their lifts come along', async ({ browser }) => {
  const email = newEmail()
  const { page } = await newPhone(browser)
  await logLift(page, '225', '5', 'Bench Press')
  await startAccount(page, email, 'short')
  await expect(page.getByText('Use a password of 8 to 72 characters.')).toBeVisible()
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Continue' }).click()

  await page.getByRole('textbox', { name: 'Code' }).fill('000000')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('That code is wrong or has expired')).toBeVisible()
  await page.getByRole('button', { name: 'Send a new code' }).click()
  await expect(page.getByText(`New code sent to ${email}.`)).toBeVisible()
  await page.getByRole('textbox', { name: 'Code' }).fill(await emailedCode(email, 2))
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
  expect((await (await apiAs(email)).from('lifts').select('weight')).data).toEqual([{ weight: 225 }])
})

test('waits for the code even if iOS closed the app, and a stranger’s password never opens the account', async ({ browser }) => {
  const email = newEmail()
  // Someone else starts an account with this address and a password they know.
  const stranger = createClient(URL, KEY, { auth: { persistSession: false } })
  expect((await stranger.auth.signUp({ email, password: 'strangers-password' })).error).toBeNull()

  const { page } = await newPhone(browser)
  await startAccount(page, email)
  await expect(page.getByRole('heading', { name: 'Enter your code' })).toBeVisible()
  await page.goto('/')
  await page.getByRole('link', { name: 'Enter code from your email' }).click()
  await page.getByRole('textbox', { name: 'Code' }).fill(await emailedCode(email, 2))
  // The password was only in memory, so it is asked for again.
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(/^Backed up at/)).toBeVisible()

  expect((await stranger.auth.signInWithPassword({ email, password: 'strangers-password' })).error?.code).toBe(
    'invalid_credentials',
  )
  await apiAs(email)
})

test('resets a forgotten password with an emailed code', async ({ browser }) => {
  const user = await createUser()
  const { page } = await newPhone(browser)
  await startAccount(page, user.email)
  await expect(page.getByText('That email already has an account.')).toBeVisible()
  await page.getByRole('button', { name: 'I already have an account' }).click()
  await page.getByRole('button', { name: 'Forgot password' }).click()
  await page.getByLabel('Email').fill(user.email)
  await page.getByRole('button', { name: 'Email me a code' }).click()
  await page.getByRole('textbox', { name: 'Code' }).fill(await emailedCode(user.email))
  await page.getByLabel('New password').fill('a-brand-new-password')
  await page.getByRole('button', { name: 'Change password' }).click()
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
  const client = createClient(URL, KEY, { auth: { persistSession: false } })
  expect((await client.auth.signInWithPassword({ email: user.email, password: PASSWORD })).error?.code).toBe(
    'invalid_credentials',
  )
  expect((await client.auth.signInWithPassword({ email: user.email, password: 'a-brand-new-password' })).error).toBeNull()
})

test('signing in before confirming asks for the code, and rate limits are explained', async ({ browser }) => {
  const email = newEmail()
  const client = createClient(URL, KEY, { auth: { persistSession: false } })
  await client.auth.signUp({ email, password: PASSWORD })
  const { page } = await newPhone(browser)
  await signIn(page, email)
  await expect(page.getByRole('heading', { name: 'Enter your code' })).toBeFocused()
  await page.route('**/auth/v1/resend*', (route) =>
    route.fulfill({
      status: 429,
      headers: { 'access-control-allow-origin': '*' },
      json: { code: 429, error_code: 'over_email_send_rate_limit', msg: 'wait' },
    }),
  )
  await page.getByRole('button', { name: 'Send a new code' }).click()
  await expect(page.getByText('Too many tries. Wait a minute, then try again.')).toBeVisible()
  await page.getByRole('textbox', { name: 'Code' }).fill(await emailedCode(email, 2))
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`account screens are accessible in ${colorScheme}`, async ({ browser }) => {
    const { page } = await newPhone(browser)
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await openSignIn(page)
    await checkAccessibility(page, 'Sign in')
    await page.getByRole('button', { name: 'Forgot password' }).click()
    await checkAccessibility(page, 'Reset password')
    await page.getByRole('button', { name: 'Back to sign in' }).click()
    await openLog(page)
    await startAccount(page, newEmail(), 'short')
    await checkAccessibility(page, 'Create account, problem')
    await page.getByLabel('Password').fill(PASSWORD)
    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByRole('textbox', { name: 'Code' })).toBeVisible()
    await page.goto('/')
    await page.getByRole('link', { name: 'Enter code from your email' }).click()
    await checkAccessibility(page, 'Enter code')
  })
}

test('with email confirmation off, signs in at once, and says when it cannot send a reset code', async ({ browser }) => {
  const email = newEmail()
  const { page } = await newPhone(browser)
  // What Supabase answers when Confirm email is off: the new user's session, with no code to wait for.
  await page.route('**/auth/v1/signup*', async (route) => {
    const user = await createUser(email)
    const response = await route.fetch({
      url: `${URL}/auth/v1/token?grant_type=password`,
      postData: { email: user.email, password: PASSWORD },
    })
    await route.fulfill({ response })
  })
  await page.route('**/auth/v1/recover*', (route) =>
    route.fulfill({
      status: 400,
      headers: { 'access-control-allow-origin': '*' },
      json: { code: 400, error_code: 'email_address_not_authorized', msg: 'not authorized' },
    }),
  )
  await openSignIn(page)
  await page.getByRole('button', { name: 'Forgot password' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Email me a code' }).click()
  await expect(page.getByText('This app can’t send emails yet')).toBeVisible()
  await page.getByRole('button', { name: 'Back to sign in' }).click()
  await openLog(page)

  await logLift(page, '225', '5', 'Bench Press')
  await startAccount(page, email)
  await expect(page.getByText(/^Backed up at/)).toBeVisible()
  expect((await (await apiAs(email)).from('lifts').select('weight')).data).toEqual([{ weight: 225 }])
})
