import { expect, row, signIn, test } from './fixtures'

test.describe('signed out', () => {
  test.use({ user: null, expectedErrors: /400 \(Bad Request\)/ })

  test('every page asks to sign in, and then opens the page that was asked for', async ({ page, request }) => {
    for (const path of ['/', '/organizaciones', '/contactos/1', '/pipeline', '/no-existe', '/acuerdos']) {
      await page.goto(path)
      await expect(page.getByRole('heading', { name: 'Inicia sesión' })).toBeVisible()
    }
    expect((await request.get('/api/deals')).status()).toBe(401)

    await signIn(page, 'ana.ruiz@example.com', 'otra')
    await expect(page.getByText('El email o la contraseña no son correctos.')).toBeVisible()
    await signIn(page, 'ana.ruiz@example.com')
    await expect(page.getByRole('heading', { name: 'Acuerdos' })).toBeVisible()

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Acuerdos' })).toBeVisible()
  })
})

test('two people share the records, and each record says who added it', async ({ page }) => {
  await page.goto('/organizaciones')
  await page.getByRole('button', { name: 'Nueva organización' }).click()
  await page.getByLabel('Nombre').fill('Compartida SA')
  await page.getByRole('button', { name: 'Guardar' }).click()

  await page.getByRole('button', { name: /^Tu cuenta/ }).click()
  await page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await signIn(page, 'luis@example.com')

  await row(page, 'Compartida SA').click()
  const facts = page.locator('.facts')
  await expect(facts).toContainText('Añadido porana.ruiz@example.com, 18/12/2026')
  await page.getByRole('button', { name: 'Editar' }).click()
  await page.getByLabel('Notas').fill('La lleva Luis')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(facts).toContainText('Último cambioLuis Vega, 18/12/2026')
  await expect(facts).toContainText('Añadido porana.ruiz@example.com')
})
