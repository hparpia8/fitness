import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'

/** WCAG 2.2 AA, 44px targets and no sideways scroll for whatever is on screen. */
export async function checkAccessibility(page: Page, where: string) {
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  expect.soft(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`), where).toEqual([])
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('a, button, input')]
      .filter((node) => node.checkVisibility())
      .map((node) => ({ text: node.textContent || node.getAttribute('name'), box: node.getBoundingClientRect() }))
      .filter(({ box }) => box.width < 44 || box.height < 44)
      .map(({ text, box }) => `${text} ${box.width}×${box.height}`),
  )
  expect.soft(small, `${where}: targets under 44px`).toEqual([])
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect.soft(overflow, `${where}: sideways scroll`).toBeLessThanOrEqual(0)
}
