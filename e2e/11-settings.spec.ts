import { expect, signIn, test } from './fixtures'

test('company settings: the whole team shares them, and they say who changed them last', async ({ page }) => {
  await page.goto('/')
  const account = page.getByRole('button', { name: /^Tu cuenta/ })
  await account.click()
  await page.getByRole('link', { name: 'Ajustes' }).click()

  const name = page.getByLabel('Nombre de la empresa')
  const address = page.getByLabel('Dirección')
  const rate = page.getByLabel('Tasa (%)')
  await expect(name).toHaveValue('Nogal Azul Sistemas')
  await expect(address).toHaveValue('Avenida de Ejemplo 120, piso 4\nColonia Centro\n06000 Ciudad de México')
  await expect(rate).toHaveValue('16')
  await expect(page.getByText('Último cambio')).toHaveCount(0)

  await rate.fill('8,875')
  await address.fill('Calle Nueva 5\n06000 Ciudad de México')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByText('Ajustes guardados')).toBeVisible()

  await page.reload()
  await expect(rate).toHaveValue('8,875')
  await expect(address).toHaveValue('Calle Nueva 5\n06000 Ciudad de México')

  await account.click()
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await signIn(page, 'luis@example.com')
  await expect(rate).toHaveValue('8,875')
  await expect(address).toHaveValue('Calle Nueva 5\n06000 Ciudad de México')
  await expect(page.locator('.facts')).toContainText('Último cambioana.ruiz@example.com, 18/12/2026')
})
