import { expect, type Page } from '@playwright/test'

export async function pickExercise(page: Page, name: string) {
  await page.getByRole('button', { name: /^(Choose exercise|.*(Best|No lifts yet))/ }).click()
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

/** Makes a workout from the Plan tab. */
export async function addWorkout(page: Page, name: string, exercises: string[]) {
  await page.getByRole('button', { name: 'Add workout' }).click()
  const sheet = page.getByRole('dialog', { name: 'New workout' })
  await sheet.getByRole('textbox', { name: 'Name' }).fill(name)
  for (const exercise of exercises) await sheet.getByRole('button', { name: exercise, exact: true }).click()
  await sheet.getByRole('button', { name: 'Save' }).click()
  await expect(sheet).toBeHidden()
}

export const openRecords = (page: Page) => page.getByRole('link', { name: 'Records', exact: true }).last().click()
export const openPlan = (page: Page) => page.getByRole('link', { name: 'Plan', exact: true }).last().click()
export const openLog = (page: Page) => page.getByRole('link', { name: 'Log', exact: true }).last().click()
