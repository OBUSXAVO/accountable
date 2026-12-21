import { expect, request as http, test as base, type Locator, type Page } from '@playwright/test'
import { AUTH_URL, TEST_PASSWORD } from './auth.mjs'

interface Session {
  access_token: string
}

/** The session that signing in would leave in the browser. */
async function sessionOf(email: string): Promise<Session> {
  const context = await http.newContext()
  const url = `${AUTH_URL}/auth/v1/token?grant_type=password`
  const response = await context.post(url, { data: { email, password: TEST_PASSWORD } })
  const session = await response.json()
  await context.dispose()
  return session
}

/** Fill in the sign-in screen by hand. */
export async function signIn(page: Page, email: string, password = TEST_PASSWORD) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
}

interface Options {
  /** Who starts the test signed in, or null for nobody. */
  user: string | null
  /** Console errors that a test causes on purpose. */
  expectedErrors: RegExp | null
}

/**
 * Every test fails on a browser console error or on a request that leaves
 * the machine (nothing in these tests may reach Supabase).
 */
export const test = base.extend<Options & { session: Session | null; guard: void }>({
  user: ['ana.ruiz@example.com', { option: true }],
  expectedErrors: [null, { option: true }],
  session: async ({ user }, use) => use(user ? await sessionOf(user) : null),
  storageState: async ({ session, baseURL }, use) => {
    const localStorage = [{ name: 'accountable-session', value: JSON.stringify(session) }]
    await use({ cookies: [], origins: session ? [{ origin: baseURL!, localStorage }] : [] })
  },
  request: async ({ session, baseURL }, use) => {
    const headers = session ? { Authorization: `Bearer ${session.access_token}` } : undefined
    const context = await http.newContext({ baseURL, extraHTTPHeaders: headers })
    await use(context)
    await context.dispose()
  },
  guard: [
    async ({ page, expectedErrors }, use) => {
      const problems: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error' && !expectedErrors?.test(message.text()))
          problems.push(`console: ${message.text()}`)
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
