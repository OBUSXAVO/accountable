import { expect, row, test } from './fixtures'

test('an activity with a follow-up shows on both timelines and on the dashboard until done', async ({ page }) => {
  await page.goto('/acuerdos')
  await row(page, 'Auditoría de seguridad').getByRole('link', { name: 'Auditoría de seguridad' }).click()
  const contactName = await page.locator('.facts dd').nth(1).textContent()

  const form = page.getByRole('form', { name: 'Registrar actividad' })
  await form.getByRole('radio', { name: 'Llamada' }).check()
  await form.getByLabel('Descripción').fill('Llamada para cerrar el alcance de la auditoría')
  await expect(form.getByLabel('Fecha', { exact: true })).toHaveValue('2026-12-18')
  await form.getByLabel('Seguimiento (opcional)').fill('2026-12-21')
  await form.getByRole('button', { name: 'Registrar' }).click()
  await expect(page.getByText('Actividad registrada')).toBeVisible()

  const first = page.getByRole('list', { name: 'Línea de tiempo' }).locator('li').first()
  await expect(first).toContainText('Llamada para cerrar el alcance de la auditoría')
  await expect(first).toContainText('Seguimiento 21/12/2026')

  await page.getByRole('link', { name: contactName! }).click()
  await expect(page.getByRole('list', { name: 'Línea de tiempo' }).locator('li').first()).toContainText(
    'Llamada para cerrar el alcance de la auditoría',
  )

  await page.getByRole('link', { name: 'Dashboard', exact: true }).click()
  const followup = page.getByTestId('followups').locator('li').filter({ hasText: 'cerrar el alcance de la auditoría' })
  await expect(followup).toContainText('21/12')
  await followup.getByRole('checkbox').check()
  await expect(page.getByText('Seguimiento hecho')).toBeVisible()
  await expect(followup).toHaveCount(0)
})

test('an activity can be edited and deleted from its timeline', async ({ page }) => {
  await page.goto('/contactos')
  await row(page, 'Rubén Ortega').getByRole('link', { name: 'Rubén Ortega' }).click()
  const form = page.getByRole('form', { name: 'Registrar actividad' })
  await form.getByLabel('Descripción').fill('Nota para editar')
  await form.getByRole('button', { name: 'Registrar' }).click()

  const timeline = page.getByRole('list', { name: 'Línea de tiempo' })
  const entry = timeline.locator('li').filter({ hasText: 'Nota para editar' })
  await entry.getByRole('button', { name: 'Opciones de la actividad' }).click()
  await page.getByRole('menuitem', { name: 'Editar' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Descripción').fill('Nota editada')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(timeline).toContainText('Nota editada')

  const edited = timeline.locator('li').filter({ hasText: 'Nota editada' })
  await edited.getByRole('button', { name: 'Opciones de la actividad' }).click()
  await page.getByRole('menuitem', { name: 'Eliminar' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click()
  await expect(page.getByText('Nota editada')).toHaveCount(0)
})
