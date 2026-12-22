import { expect, test } from './fixtures'

test('opening / lands on the dashboard with every figure and chart', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('link', { name: 'Dashboard', exact: true })).toHaveClass(/on/)
  await expect(page.getByText('Ingresos esperados del pipeline')).toBeVisible()
  await expect(page.getByTestId('open-expected')).toHaveText(/^US\$ [\d.]+$/)
  await expect(page.getByTestId('overdue-followups')).toHaveText('5')
  // Line chart, bar chart and funnel.
  await expect(
    page.getByRole('img', { name: /Ingresos ganados por mes/ }).locator('.recharts-area-curve'),
  ).toBeVisible()
  await expect(
    page
      .getByRole('img', { name: /ganados y perdidos por mes/ })
      .locator('.recharts-bar-rectangle')
      .first(),
  ).toBeVisible()
  await expect(page.getByTestId('funnel').locator('.funnel-step')).toHaveCount(5)
  await expect(page.getByTestId('followups').locator('li')).toHaveCount(10)
  await expect(page.getByTestId('recent-activity').locator('li')).toHaveCount(10)
})

test('every route survives a reload', async ({ page }) => {
  for (const path of [
    '/organizaciones',
    '/contactos',
    '/acuerdos',
    '/pipeline',
    '/acuerdos/1',
    '/contactos/1',
    '/organizaciones/1',
    '/productos',
    '/productos/1',
    '/ajustes',
  ]) {
    await page.goto(path)
    await page.reload()
    await expect(page.locator('h1').first()).toBeVisible()
  }
})
