import { expect, row, test } from './fixtures'

test('contacts: filter by status, create a lead and turn it into a customer', async ({ page }) => {
  await page.goto('/contactos')
  const table = page.getByRole('table', { name: 'Contactos' })
  const rows = table.locator('tbody tr')
  await expect(rows).toHaveCount(40)

  await page.getByRole('button', { name: /^Leads/ }).click()
  await expect(rows).toHaveCount(15)
  for (const chip of await rows.locator('.chip').allTextContents()) expect(chip).toBe('Lead')
  await page.getByRole('button', { name: /^Clientes/ }).click()
  await expect(rows).toHaveCount(13)
  await page.getByRole('button', { name: /^Todos/ }).click()

  await page.getByRole('button', { name: 'Nuevo contacto' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nombre').fill('Lucía')
  await dialog.getByLabel('Apellidos').fill('Prueba')
  await dialog.getByLabel('Email').fill('lucia@clinicasantafe.mx')
  await dialog.getByLabel('Organización').selectOption({ label: 'Clínica Santa Fe' })
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(row(page, 'Lucía Prueba')).toContainText('Lead')

  await row(page, 'Lucía Prueba').getByRole('link', { name: 'Lucía Prueba' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Lucía Prueba')
  await page.getByRole('button', { name: 'Editar' }).click()
  await dialog.getByLabel('Estado').selectOption('Cliente')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Cliente')
  await expect(page.getByRole('link', { name: 'Clínica Santa Fe' })).toBeVisible()
  await expect(page.getByText('Acuerdos (0)')).toBeVisible()

  // A seeded contact shows its deals.
  await page.goto('/contactos')
  await row(page, 'Marta Ibarra').getByRole('link', { name: 'Marta Ibarra' }).click()
  await expect(page.locator('.facts').getByRole('link', { name: 'Grupo Andino Logística' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Portal de proveedores' }).first()).toBeVisible()
})
