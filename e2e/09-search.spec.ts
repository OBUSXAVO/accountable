import { expect, test } from './fixtures'

test('the search in the top bar finds any record, whatever the case or accents', async ({ page }) => {
  await page.goto('/pipeline')
  const box = page.getByRole('combobox', { name: 'Buscar en todo' })

  await box.fill('CLINICA santa')
  await page.getByRole('option', { name: 'Clínica Santa Fe' }).click()
  await expect(page.getByRole('heading', { name: 'Clínica Santa Fe' })).toBeVisible()

  await box.fill('marta ib')
  await expect(page.getByRole('option', { selected: true })).toContainText('Marta Ibarra')
  await box.press('Enter')
  await expect(page.getByRole('heading', { name: /Marta Ibarra/ })).toBeVisible()

  await box.fill('zzz')
  await expect(page.getByText('No hay resultados para «zzz»')).toBeVisible()
})

for (const width of [1024, 1279, 1280]) {
  test(`the top bar fits in a window ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 })
    await page.goto('/organizaciones')
    await expect(page.getByRole('button', { name: /^Tu cuenta/ })).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('link', { name: 'Productos', exact: true })).toBeInViewport({ ratio: 1 })
    const overflow = await page.locator('.topbar').evaluate((bar) => bar.scrollWidth - bar.clientWidth)
    expect(overflow).toBe(0)
  })
}
