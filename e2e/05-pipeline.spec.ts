import { amount, card, cardNames, column, loadedCardNames, drag, expect, row, test } from './fixtures'

test('dragging a card to another column changes stage, probability and totals', async ({ page }) => {
  await page.goto('/pipeline')
  const expectedBefore = amount(await page.getByTestId('board-expected').textContent())
  const valueBefore = amount(await page.getByTestId('board-value').textContent())
  const proposalCount = Number(await page.getByTestId('column-count-proposal').textContent())
  const negotiationCount = Number(await page.getByTestId('column-count-negotiation').textContent())

  // App de inventario: US$ 68.500 at 50 %, so 75 % adds 17.125 to the expected revenue.
  await drag(page, card(page, 'App de inventario'), column(page, 'negotiation'), 'top')
  await expect(column(page, 'negotiation')).toContainText('App de inventario')
  await expect(page.getByTestId('column-count-negotiation')).toHaveText(String(negotiationCount + 1))
  await expect(page.getByTestId('column-count-proposal')).toHaveText(String(proposalCount - 1))
  await expect(page.getByTestId('board-expected')).toHaveText(/US\$/)
  expect(amount(await page.getByTestId('board-expected').textContent())).toBe(expectedBefore + 17125)
  expect(amount(await page.getByTestId('board-value').textContent())).toBe(valueBefore)

  await page.reload()
  await expect(column(page, 'negotiation')).toContainText('App de inventario')
  await expect(column(page, 'proposal')).not.toContainText('App de inventario')

  await page.goto('/acuerdos')
  await expect(row(page, 'App de inventario')).toContainText('Negociación')
  await expect(row(page, 'App de inventario')).toContainText('75 %')
  await row(page, 'App de inventario').getByRole('link', { name: 'App de inventario' }).click()
  await expect(page.getByRole('list', { name: 'Línea de tiempo' }).locator('li').first()).toContainText(
    'Movido de Propuesta a Negociación',
  )
})

test('dragging a card within its column keeps it where it was dropped', async ({ page }) => {
  await page.goto('/pipeline')
  const before = await loadedCardNames(page, 'qualified')
  const last = before[before.length - 1]
  await drag(page, card(page, last), card(page, before[0]), 'top')
  await expect.poll(() => cardNames(page, 'qualified')).toEqual([last, ...before.slice(0, -1)])
  await page.waitForLoadState('networkidle')
  await page.reload()
  await expect.poll(() => cardNames(page, 'qualified')).toEqual([last, ...before.slice(0, -1)])
})

test('a deal added in a column starts in that stage', async ({ page }) => {
  await page.goto('/pipeline')
  await page.getByRole('button', { name: 'Añadir acuerdo en Cualificado' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('Etapa')).toHaveValue('qualified')
  await dialog.getByLabel('Nombre').fill('Pantallas en tienda')
  await dialog.getByLabel('Organización').selectOption({ label: 'Farmacias Alameda' })
  await dialog.getByLabel('Contacto principal').selectOption({ index: 1 })
  await dialog.getByLabel('Valor (US$)').fill('15000')
  await dialog.getByLabel('Fecha de cierre').fill('2027-03-15')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(column(page, 'qualified')).toContainText('Pantallas en tienda')

  await card(page, 'Pantallas en tienda').click()
  await expect(page.getByTestId('deal-probability')).toHaveText('25 %')
})

test('winning a deal updates the dashboard', async ({ page }) => {
  await page.goto('/')
  const wonBefore = amount(await page.getByTestId('won-this-month').textContent())

  await page.goto('/pipeline')
  // Piloto de sensores: US$ 45.500.
  await drag(page, card(page, 'Piloto de sensores'), column(page, 'won'), 'top')
  await expect(column(page, 'won')).toContainText('Piloto de sensores')
  await page.waitForLoadState('networkidle')

  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  await expect
    .poll(async () => amount(await page.getByTestId('won-this-month').textContent()))
    .toBe(wonBefore + 45500)
  await expect(page.getByTestId('recent-activity').locator('li').first()).toContainText('Movido de Nuevo a Ganado')
})

test('a card can be moved with the keyboard only', async ({ page }) => {
  await page.goto('/pipeline')
  const name = (await loadedCardNames(page, 'new'))[0]
  await card(page, name).focus()
  await page.keyboard.press('Space')
  await page.waitForTimeout(200)
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(300)
  await page.keyboard.press('Space')
  await expect(column(page, 'qualified')).toContainText(name)
  await page.waitForLoadState('networkidle')
  await page.reload()
  await expect(column(page, 'qualified')).toContainText(name)
})
