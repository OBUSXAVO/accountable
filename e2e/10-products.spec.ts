import { expect, row, test } from './fixtures'

// The repeated name is refused on purpose.
test.use({ expectedErrors: /422/ })

test('products: add, edit, find, archive and restore', async ({ page }) => {
  await page.goto('/productos')
  const rows = page.getByRole('table', { name: 'Productos' }).locator('tbody tr')
  await expect(rows).toHaveCount(10)
  await page.getByLabel('Mostrar archivados').check()
  await expect(rows).toHaveCount(12)

  // Add.
  await page.getByRole('button', { name: 'Nuevo producto' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nombre').fill('HORA DE CONSULTORÍA')
  await dialog.getByLabel('Precio (US$)').fill('1,250.50')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(dialog.getByText('Escribe el precio, por ejemplo 1.250,50')).toBeVisible()
  await dialog.getByLabel('Precio (US$)').fill('1.250,50')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(dialog.getByText('Ya hay un producto con ese nombre')).toBeVisible()
  await dialog.getByLabel('Nombre').fill('Calibración trimestral')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByText('Producto guardado')).toBeVisible()
  await page.reload()
  await expect(row(page, 'Calibración trimestral')).toContainText('US$ 1.250,50')

  // Edit.
  await row(page, 'Calibración trimestral').getByRole('button', { name: 'Editar' }).click()
  await dialog.getByLabel('Precio (US$)').fill('49,5')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(row(page, 'Calibración trimestral')).toContainText('US$ 49,50')

  // Find it from the top bar, and archive it.
  const box = page.getByRole('combobox', { name: 'Buscar en todo' })
  await box.fill('calibracion')
  await page.getByRole('option', { name: 'Calibración trimestral' }).click()
  await expect(page.locator('.facts')).toContainText('Añadido porana.ruiz@example.com, 18/12/2026')
  await page.getByRole('button', { name: 'Archivar' }).click()
  await expect(page.getByRole('button', { name: 'Restaurar' })).toBeVisible()
  await box.fill('calibracion')
  await expect(page.getByText('No hay resultados para «calibracion»')).toBeVisible()

  // Restore it.
  await page.getByRole('button', { name: 'Restaurar' }).click()
  await expect(page.getByRole('button', { name: 'Archivar' })).toBeVisible()
  await page.goto('/productos')
  await expect(row(page, 'Calibración trimestral')).toContainText('Activo')
})
