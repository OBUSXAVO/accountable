import { expect, test as base, type Locator, type Page } from '@playwright/test'

/**
 * Every test fails on a browser console error or on a request that leaves
 * the machine (the app must work offline once built).
 */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page }, use) => {
      const problems: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`console: ${message.text()}`)
      })
      page.on('pageerror', (error) => problems.push(`page error: ${error.message}`))
      page.on('request', (request) => {
        const host = new URL(request.url()).hostname
        if (!['localhost', '127.0.0.1'].includes(host) && !request.url().startsWith('data:')) {
          problems.push(`external request: ${request.url()}`)
        }
      })
      await use()
      expect(problems, 'console errors or external requests').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export function column(page: Page, stage: string): Locator {
  return page.getByTestId(`column-${stage}`)
}

export function card(page: Page, name: string): Locator {
  return page.locator('[data-testid^="card-"]').filter({ hasText: name })
}

export async function cardNames(page: Page, stage: string): Promise<string[]> {
  return column(page, stage).locator('.card-name').allTextContents()
}

/** Like cardNames, but first waits for the board to load, so it never reads an empty column. */
export async function loadedCardNames(page: Page, stage: string): Promise<string[]> {
  await expect(column(page, stage).locator('.card-name').first()).toBeVisible()
  return cardNames(page, stage)
}

/** Drag with the mouse in small steps, as dnd-kit's pointer sensor expects. */
export async function drag(
  page: Page,
  source: Locator,
  target: Locator,
  where: 'top' | 'center' | 'bottom' = 'center',
) {
  const from = (await source.boundingBox())!
  const to = (await target.boundingBox())!
  const x = to.x + to.width / 2
  const y = where === 'top' ? to.y + 4 : where === 'bottom' ? to.y + to.height - 4 : to.y + to.height / 2
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2 + 10, { steps: 5 })
  await page.mouse.move(x, y, { steps: 25 })
  await page.waitForTimeout(150)
  await page.mouse.move(x, y + 1, { steps: 2 })
  await page.mouse.up()
}

/** Parse "US$ 1.251.000" into 1251000. */
export function amount(text: string | null): number {
  return Number((text ?? '').replace(/[^\d]/g, ''))
}

export function row(page: Page, text: string): Locator {
  return page.getByRole('row').filter({ hasText: text })
}
