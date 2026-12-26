import { expect, type Page } from '@playwright/test'

export async function pickExercise(page: Page, name: string) {
  await page.getByRole('button', { name: /^(Exercise:|Choose exercise)/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Exercise' })
  await sheet.getByRole('searchbox').fill(name)
  await sheet.getByRole('button', { name, exact: true }).click()
  await expect(sheet).toBeHidden()
}

export async function logLift(page: Page, weight: string, reps: string, exercise?: string) {
  if (exercise) await pickExercise(page, exercise)
  await page.getByRole('textbox', { name: 'Weight (lb)' }).fill(weight)
  await page.getByRole('textbox', { name: 'Reps' }).fill(reps)
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByText(`${weight === '0' ? 'Bodyweight' : `${weight} lb`} × ${reps}`).first()).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Weight (lb)' })).toHaveValue('')
}

/** Makes a workout from the Plan tab. Without a name it keeps the suggested one. */
export async function addWorkout(page: Page, name: string | null, exercises: string[]) {
  await page.getByRole('button', { name: 'Add workout' }).click()
  const sheet = page.getByRole('dialog', { name: 'New workout' })
  if (name) await sheet.getByRole('textbox', { name: 'Name' }).fill(name)
  for (const exercise of exercises) await sheet.getByRole('button', { name: exercise, exact: true }).click()
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(sheet).toBeHidden()
}

/** Waits for the tab to change, so whatever checks the page next doesn't catch it between two screens. */
async function openTab(page: Page, name: string) {
  const tab = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name })
  await tab.click()
  await expect(tab).toHaveAttribute('aria-current', 'page')
}
export const openRecords = (page: Page) => openTab(page, 'Records')
export const openPlan = (page: Page) => openTab(page, 'Plan')
export const openLog = (page: Page) => openTab(page, 'Log')
