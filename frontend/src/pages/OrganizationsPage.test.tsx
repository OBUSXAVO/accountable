import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi'
import { renderApp } from '../test/render'
import { displayUrl, hrefFor } from './OrganizationsPage'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
})

const row = (name: string) => screen.getByRole('row', { name: new RegExp(name) })

describe('OrganizationsPage', () => {
  it('lists the organizations with their website and counts', async () => {
    renderApp('/organizaciones')
    expect(await screen.findByRole('link', { name: 'Acme' })).toHaveAttribute('href', '/organizaciones/1')
    expect(within(row('Acme')).getByRole('link', { name: 'acme.com' })).toHaveAttribute('href', 'https://acme.com')
    expect(within(row('Globex')).queryByRole('link', { name: /\./ })).toBeNull()
  })

  it('creates an organization', async () => {
    renderApp('/organizaciones')
    await userEvent.click(await screen.findByRole('button', { name: 'Nueva organización' }))
    const dialog = screen.getByRole('dialog', { name: 'Nueva organización' })
    expect(within(dialog).getByLabelText('Nombre')).toHaveFocus()
    await userEvent.type(within(dialog).getByLabelText('Nombre'), 'Initech')
    await userEvent.type(within(dialog).getByLabelText('Sitio web'), 'initech.com')
    await userEvent.selectOptions(within(dialog).getByLabelText('Sector'), 'Finanzas')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Organización guardada')).toBeInTheDocument()
    expect(api.calls.find((c) => c.method === 'POST')?.body).toEqual({
      name: 'Initech',
      website: 'initech.com',
      industry: 'Finanzas',
      notes: null,
    })
  })

  it('checks the fields before sending, and shows what the server rejects', async () => {
    renderApp('/organizaciones')
    await userEvent.click(await screen.findByRole('button', { name: 'Nueva organización' }))
    const dialog = screen.getByRole('dialog')
    await userEvent.type(within(dialog).getByLabelText('Sitio web'), 'no es una web')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(within(dialog).getByText('Este campo es obligatorio')).toBeInTheDocument()
    expect(within(dialog).getByText(/dirección web válida/)).toBeInTheDocument()
    expect(api.writes()).toEqual([])

    api.fail('POST', '/organizations', 422, [{ field: 'name', message: 'Ya existe una organización con ese nombre' }])
    await userEvent.clear(within(dialog).getByLabelText('Sitio web'))
    await userEvent.type(within(dialog).getByLabelText('Nombre'), 'Acme')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(await within(dialog).findByText('Ya existe una organización con ese nombre')).toBeInTheDocument()
  })

  it('edits an organization from its row', async () => {
    renderApp('/organizaciones')
    await userEvent.click(
      within(await screen.findByRole('row', { name: /Acme/ })).getByRole('button', { name: 'Editar' }),
    )
    const dialog = screen.getByRole('dialog', { name: 'Editar organización' })
    expect(within(dialog).getByLabelText('Nombre')).toHaveValue('Acme')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(api.writes()).toEqual(['PUT /organizations/1']))
  })

  it('deletes an organization after showing what goes with it', async () => {
    renderApp('/organizaciones')
    await userEvent.click(
      within(await screen.findByRole('row', { name: /Globex/ })).getByRole('button', { name: 'Eliminar' }),
    )
    const dialog = screen.getByRole('dialog', { name: '¿Eliminar «Globex»?' })
    expect(
      await within(dialog).findByText(/También se eliminarán 1 contacto, 2 acuerdos y 3 actividades/),
    ).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('Organización eliminada')).toBeInTheDocument()
    expect(api.writes()).toEqual(['DELETE /organizations/2'])
  })

  it('cancels a delete without sending anything', async () => {
    renderApp('/organizaciones')
    await userEvent.click(
      within(await screen.findByRole('row', { name: /Globex/ })).getByRole('button', { name: 'Eliminar' }),
    )
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.writes()).toEqual([])
  })

  it('explains why a record with documents cannot be deleted', async () => {
    const blocked = 'No se puede eliminar: tiene 2 presupuestos y 1 factura.'
    api.block('/organizations/2', blocked)
    renderApp('/organizaciones')
    await userEvent.click(
      within(await screen.findByRole('row', { name: /Globex/ })).getByRole('button', { name: 'Eliminar' }),
    )
    const dialog = screen.getByRole('dialog', { name: '¿Eliminar «Globex»?' })
    expect(await within(dialog).findByText(blocked)).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Eliminar' })).toBeNull()
    await userEvent.click(within(dialog).getByText('Cerrar'))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(api.writes()).toEqual([])
  })

  it('explains it too when the document arrives with the dialog already open', async () => {
    const blocked = 'No se puede eliminar: tiene 1 presupuesto.'
    renderApp('/organizaciones')
    await userEvent.click(
      within(await screen.findByRole('row', { name: /Globex/ })).getByRole('button', { name: 'Eliminar' }),
    )
    const dialog = screen.getByRole('dialog')
    await within(dialog).findByText(/También se eliminarán/)
    api.block('/organizations/2', blocked)
    api.fail('DELETE', '/organizations/2', 409, blocked)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await within(dialog).findByText(blocked)).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Eliminar' })).toBeNull()
  })

  it('says so when a delete fails', async () => {
    api.fail('DELETE', '/organizations/2', 500, 'El servidor no responde')
    renderApp('/organizaciones')
    await userEvent.click(
      within(await screen.findByRole('row', { name: /Globex/ })).getByRole('button', { name: 'Eliminar' }),
    )
    const dialog = screen.getByRole('dialog')
    await within(dialog).findByText(/También se eliminarán/)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('El servidor no responde')).toBeInTheDocument()
  })

  it('shows an error when the list cannot load', async () => {
    api.fail('GET', '/organizations', 500, 'boom')
    renderApp('/organizaciones')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los datos')
  })
})

describe('website helpers', () => {
  it('shows a website without its scheme and links it with one', () => {
    expect(displayUrl('https://acme.com/')).toBe('acme.com')
    expect(hrefFor('acme.com')).toBe('https://acme.com')
    expect(hrefFor('http://acme.com')).toBe('http://acme.com')
  })
})
