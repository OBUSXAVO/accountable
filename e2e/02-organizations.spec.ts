import { expect, row, test } from './fixtures'

test('organizations: search, sort, create, edit and delete with cascade counts', async ({ page, request }) => {
  await page.goto('/organizaciones')
  const rows = page.getByRole('table', { name: 'Organizaciones' }).locator('tbody tr')
  await expect(rows).toHaveCount(12)

  await page.getByRole('searchbox').fill('andino logistica')
  await expect(rows).toHaveCount(1)
  await expect(rows.first()).toContainText('Grupo Andino Logística')
  await page.getByRole('searchbox').fill('')

  await page.getByRole('button', { name: /^Nombre/ }).click()
  await expect(rows.first()).toContainText('Aceros Monterrey')
  await page.getByRole('button', { name: /^Nombre/ }).click()
  await expect(rows.first()).toContainText('Transportes Golfo')

  // Create.
  await page.getByRole('button', { name: 'Nueva organización' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nombre').fill('Ferretería Norte')
  await dialog.getByLabel('Sitio web').fill('no es una web')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(dialog.getByText(/Escribe una dirección web válida/)).toBeVisible()
  await dialog.getByLabel('Sitio web').fill('https://ferreterianorte.mx')
  await dialog.getByLabel('Sector').selectOption('Retail')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByText('Organización guardada')).toBeVisible()
  await expect(row(page, 'Ferretería Norte')).toBeVisible()

  // Edit.
  await row(page, 'Ferretería Norte').getByRole('button', { name: 'Editar' }).click()
  await dialog.getByLabel('Nombre').fill('Ferretería del Norte')
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await page.reload()
  await expect(row(page, 'Ferretería del Norte')).toContainText('Retail')

  // Give it a contact, a deal and an activity, then delete it.
  const orgs = await (await request.get('/api/organizations')).json()
  const org = orgs.find((o: { name: string }) => o.name === 'Ferretería del Norte')
  const contact = await (
    await request.post('/api/contacts', { data: { first_name: 'Rosa', organization_id: org.id } })
  ).json()
  const deal = await (
    await request.post('/api/deals', {
      data: {
        name: 'Tornillería',
        organization_id: org.id,
        contact_id: contact.id,
        value: 1000,
        close_date: '2027-01-10',
      },
    })
  ).json()
  await request.post('/api/activities', { data: { type: 'note', description: 'Hola', deal_id: deal.id } })

  await page.reload()
  await row(page, 'Ferretería del Norte').getByRole('button', { name: 'Eliminar' }).click()
  await expect(dialog.getByRole('heading')).toHaveText('¿Eliminar «Ferretería del Norte»?')
  await expect(dialog).toContainText('También se eliminarán 1 contacto, 1 acuerdo y 1 actividad.')
  await dialog.getByRole('button', { name: 'Eliminar' }).click()
  await expect(page.getByText('Organización eliminada')).toBeVisible()
  await page.reload()
  await expect(row(page, 'Ferretería del Norte')).toHaveCount(0)
  expect((await request.get(`/api/contacts/${contact.id}`)).status()).toBe(404)
  expect((await request.get(`/api/deals/${deal.id}`)).status()).toBe(404)
})
