import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { checkAccessibility } from '../accessibility'
import { addWorkout, logLift, openLog, openPlan, openRecords, pickExercise } from '../helpers'
import { serveBuild } from '../static-server'

test.beforeEach(async ({ page }) => {
  // A CSP violation or an unhandled error anywhere fails the test.
  page.on('pageerror', (error) => expect.soft(error.message, 'page error').toBe(''))
  page.on('console', (message) => {
    if (message.type() === 'error') expect.soft(message.text(), 'console error').toBe('')
  })
  await page.goto('/')
})

const weight = (page: Page) => page.getByRole('textbox', { name: 'Weight (lb)' })
const reps = (page: Page) => page.getByRole('textbox', { name: 'Reps' })
const exercise = (page: Page) => page.getByRole('button', { name: /^(Exercise:|Choose exercise)/ })
const save = (page: Page) => page.getByRole('button', { name: 'Save', exact: true })

test('logs a first lift and keeps it after a reload', async ({ page }) => {
  await pickExercise(page, 'Bench Press')
  await expect(weight(page)).toBeFocused()
  await logLift(page, '225', '5')
  await page.reload()
  // Reopens on the last exercise, ready for two numbers and Save.
  await expect(exercise(page)).toHaveAccessibleName(/^Exercise: Bench Press/)
  await expect(page.getByText('Best 225 lb × 5, Today')).toBeVisible()
  // iPhone 14: 844px, less the 47px status bar and about 335px of keypad.
  const box = await save(page).boundingBox()
  expect((box?.y ?? 999) + (box?.height ?? 0), 'Save stays above the keypad').toBeLessThan(462)
  await openRecords(page)
  await expect(page.getByRole('link', { name: 'Bench Press Today 225 lb × 5' })).toBeVisible()
})

test('says so quietly when an entry beats the best, and never blocks one that does not', async ({ page }) => {
  await logLift(page, '225', '5', 'Deadlift')
  await expect(page.getByText('New best')).toBeHidden()
  await logLift(page, '225', '6')
  await expect(page.getByText('Saved 225 lb × 6 New best')).toBeVisible()
  await logLift(page, '135', '10')
  await expect(page.getByText('Saved 135 lb × 10')).toBeVisible()
  await expect(page.getByText('New best')).toBeHidden()
  await expect(page.getByText('Best 225 lb × 6, Today')).toBeVisible()
})

test('undo removes the entry and gives the numbers back', async ({ page }) => {
  await logLift(page, '315', '3', 'Back Squat')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Entry removed')).toBeVisible()
  await expect(weight(page)).toHaveValue('315')
  await expect(page.getByText('No lifts yet')).toBeVisible()
  await openRecords(page)
  await expect(page.getByText('No records yet')).toBeVisible()
})

test('explains what is missing and puts focus there', async ({ page }) => {
  await save(page).click()
  await expect(page.getByRole('dialog', { name: 'Exercise' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Exercise' })).toBeHidden()
  await pickExercise(page, 'Dip')
  await save(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'For bodyweight, type 0' })).toBeVisible()
  await weight(page).fill('0')
  await save(page).click()
  await expect(reps(page)).toBeFocused()
  await reps(page).fill('12')
  await save(page).click()
  await expect(page.getByText('Saved Bodyweight × 12')).toBeVisible()
})

test('adds a custom exercise and lists recents first', async ({ page }) => {
  await logLift(page, '185', '5', 'Front Squat')
  await exercise(page).click()
  const sheet = page.getByRole('dialog', { name: 'Exercise' })
  await sheet.getByRole('searchbox').fill('front squat')
  await expect(sheet.getByRole('button', { name: /^Add/ })).toBeHidden()
  await sheet.getByRole('searchbox').fill('Zercher  Squat')
  await sheet.getByRole('button', { name: 'Add “Zercher Squat”' }).click()
  await expect(weight(page)).toBeFocused()
  await logLift(page, '155', '5')
  await exercise(page).click()
  await expect(sheet.getByRole('listitem').nth(0)).toHaveText('Zercher Squat')
  await expect(sheet.getByRole('listitem').nth(1)).toHaveText('Front Squat')
})

test('edits, back-dates and deletes from history', async ({ page }) => {
  await logLift(page, '135', '8', 'Overhead Press')
  await logLift(page, '145', '3')
  await openRecords(page)
  await page.getByRole('link', { name: /Overhead Press/ }).click()
  await expect(page.getByRole('heading', { name: 'Overhead Press', level: 1 })).toBeVisible()
  await page.getByRole('button', { name: /145 lb × 3.*Best/ }).click()

  const sheet = page.getByRole('dialog', { name: 'Overhead Press' })
  await sheet.getByRole('textbox', { name: 'Weight (lb)' }).fill('125')
  await sheet.getByLabel('Date').fill('2024-02-29')
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(sheet).toBeHidden()
  await expect(page.getByRole('button', { name: '125 lb × 3 Feb 29, 2024' })).toBeVisible()
  await expect(page.getByRole('button', { name: /135 lb × 8.*Best/ })).toBeVisible()

  await page.getByRole('button', { name: /135 lb × 8/ }).click()
  await sheet.getByRole('button', { name: 'Delete entry' }).click()
  await expect(page.getByRole('button', { name: /135 lb × 8/ })).toBeHidden()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('button', { name: /135 lb × 8.*Best/ })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('link', { name: /Overhead Press Today 135 lb × 8/ })).toBeVisible()
})

test('keeps a half-typed lift while Records is open', async ({ page }) => {
  await pickExercise(page, 'Leg Press')
  await weight(page).fill('400')
  await openRecords(page)
  await expect(page.getByRole('heading', { name: 'Records' })).toBeFocused()
  await openLog(page)
  await expect(weight(page)).toHaveValue('400')
})

test('plans a workout, logs from it, then edits and deletes it', async ({ page }) => {
  await openPlan(page)
  await expect(page.getByText('No plan yet')).toBeVisible()
  await addWorkout(page, 'Push day', ['Overhead Press', 'Bench Press'])
  // In the order they were picked, not A to Z.
  await expect(page.getByRole('listitem')).toHaveText([/^Overhead Press/, /^Bench Press/])
  await page.getByRole('link', { name: 'Bench Press' }).click()
  await expect(exercise(page)).toHaveAccessibleName(/^Exercise: Bench Press/)
  await logLift(page, '225', '5')
  await page.reload()
  await openPlan(page)
  await expect(page.getByRole('link', { name: 'Bench Press 225 lb × 5' })).toBeVisible()

  await page.getByRole('button', { name: 'Edit Push day' }).click()
  const sheet = page.getByRole('dialog', { name: 'Edit workout' })
  await expect(sheet.getByRole('button', { name: 'Bench Press', pressed: true }).first()).toBeVisible()
  await sheet.getByRole('button', { name: 'Bench Press' }).first().click()
  await sheet.getByRole('button', { name: 'Overhead Press' }).first().click()
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(sheet.getByRole('alert').filter({ hasText: 'Pick at least one exercise.' })).toBeVisible()
  await sheet.getByRole('searchbox').fill('Zercher Squat')
  await sheet.getByRole('button', { name: 'Add “Zercher Squat”' }).click()
  await sheet.getByRole('textbox', { name: 'Name' }).fill('')
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(sheet.getByRole('textbox', { name: 'Name' })).toBeFocused()
  await sheet.getByRole('textbox', { name: 'Name' }).fill('Leg day')
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('heading', { name: 'Leg day' })).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveText([/^Zercher Squat/])

  await page.getByRole('button', { name: 'Edit Leg day' }).click()
  await sheet.getByRole('button', { name: 'Delete workout' }).click()
  await expect(page.getByText('Nothing in Plan A yet')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('heading', { name: 'Leg day' })).toBeVisible()
})

test('keeps several plans, each with its own workouts', async ({ page }) => {
  await openPlan(page)
  await expect(page.getByText('No plan yet')).toBeVisible()
  await addWorkout(page, null, ['Back Squat', 'Push-Up'])
  await addWorkout(page, null, ['Chin-Up', 'Deadlift'])
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Day 1', 'Day 2'])

  const planA = page.getByRole('button', { name: 'Plan A', exact: true })
  const planB = page.getByRole('button', { name: 'Plan B', exact: true })
  const sheet = page.getByRole('dialog', { name: /^(New|Edit) plan$/ })
  await page.getByRole('button', { name: 'Add plan' }).click()
  await expect(sheet.getByRole('textbox', { name: 'Name' })).toHaveValue('Plan B')
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(planB).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Nothing in Plan B yet')).toBeVisible()
  await addWorkout(page, 'Pull', ['Barbell Row'])
  await page.reload()
  await expect(planB).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Pull'])

  await planA.click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Day 1', 'Day 2'])
  await planB.click()
  await page.getByRole('button', { name: 'Edit plan' }).click()
  await sheet.getByRole('textbox', { name: 'Name' }).fill('')
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(sheet.getByRole('alert')).toHaveText('Give the plan a name.')
  await sheet.getByRole('textbox', { name: 'Name' }).fill('Winter')
  await sheet.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('button', { name: 'Edit plan' }).click()
  await sheet.getByRole('button', { name: 'Delete plan' }).click()
  await expect(planA).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('button', { name: 'Winter', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Pull'])
})

test('going back with a sheet open closes it instead of blocking the app', async ({ page }) => {
  await openRecords(page)
  await openLog(page)
  await exercise(page).click()
  await expect(page.getByRole('dialog', { name: 'Exercise' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog', { name: 'Exercise' })).toBeHidden()
  await openLog(page)
  await expect(weight(page)).toBeVisible()
})

test('works from a cold start with no network', async ({ context, browserName }) => {
  const server = await serveBuild()
  try {
    const installed = await context.newPage()
    await installed.goto(server.url)
    await installed.evaluate(() => navigator.serviceWorker.ready)
    await installed.close()
  } finally {
    await server.stop()
  }
  await expect(fetch(server.url)).rejects.toThrow()
  // Airplane mode as the browser reports it. Playwright's WebKit refuses every navigation in this mode,
  // even ones a service worker answers, so there the stopped server alone stands in for it.
  if (browserName === 'chromium') await context.setOffline(true)

  const cold = await context.newPage()
  await cold.goto(server.url)
  if (browserName === 'chromium') {
    await expect(cold.getByRole('link', { name: 'Offline. Backup and export' })).toBeVisible()
  }
  await logLift(cold, '405', '1', 'Deadlift')
  await cold.reload()
  await expect(cold.getByText('Best 405 lb × 1, Today')).toBeVisible()
})

test('says so when a save fails, and keeps the numbers', async ({ page }) => {
  await pickExercise(page, 'Hip Thrust')
  await weight(page).fill('315')
  await reps(page).fill('8')
  await page.evaluate(() => {
    IDBObjectStore.prototype.add = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await save(page).click()
  await expect(page.getByRole('alert').filter({ hasText: 'That didn’t save' })).toBeVisible()
  await expect(weight(page)).toHaveValue('315')
})

test('exports every lift as JSON', async ({ page }) => {
  await logLift(page, '225', '5', 'Bench Press')
  await page.evaluate(() => {
    navigator.canShare = () => false
  })
  await page.getByRole('link', { name: 'Backup and export' }).click()
  await expect(page.getByText('Sync isn’t set up')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /^Export/ }).click()
  const file = JSON.parse(await readFile(await (await download).path(), 'utf8')) as { lifts: object[] }
  expect(file.lifts).toMatchObject([{ exercise: 'Bench Press', weight: 225, reps: 5 }])
})

test('drags the sheet down to dismiss, and springs back from a short drag', async ({ page }) => {
  await exercise(page).click()
  const sheet = page.getByRole('dialog', { name: 'Exercise' })
  const heading = sheet.getByRole('heading', { name: 'Exercise', exact: true })
  const drag = async (distance: number, steps: number) => {
    await expect.poll(async () => sheet.evaluate((node) => node.getAnimations().length)).toBe(0)
    const box = await heading.boundingBox()
    if (!box) throw new Error('no heading')
    await page.mouse.move(box.x + 20, box.y + 10)
    await page.mouse.down()
    await page.mouse.move(box.x + 20, box.y + 10 + distance, { steps })
    await page.waitForTimeout(150)
    await page.mouse.move(box.x + 20, box.y + 10 + distance)
    await page.mouse.up()
  }
  await drag(40, 20)
  await expect(sheet).toBeVisible()
  await drag(600, 10)
  await expect(sheet).toBeHidden()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no accessibility violations or undersized targets in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    const check = (where: string) => checkAccessibility(page, where)
    await check('Log, empty')
    await save(page).click()
    await check('Exercise picker')
    await page.keyboard.press('Escape')
    await pickExercise(page, 'Bench Press')
    await save(page).click()
    await check('Log, problem')
    await logLift(page, '225', '5')
    await check('Log, saved')
    await openRecords(page)
    await check('Records')
    await page.getByRole('link', { name: /Bench Press/ }).click()
    await check('History')
    await page.getByRole('button', { name: /225 lb/ }).click()
    await check('Edit')
    await page.keyboard.press('Escape')
    await openLog(page)
    await page.getByRole('link', { name: 'Backup and export' }).click()
    await check('Backup')
    await openPlan(page)
    await check('Plan, empty')
    await addWorkout(page, 'Push day', ['Bench Press', 'Dip'])
    await check('Plan')
    await page.getByRole('button', { name: 'Edit Push day' }).click()
    await check('Edit workout')
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Add plan' }).click()
    await check('New plan')
  })
}
