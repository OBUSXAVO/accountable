import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi'
import { renderApp } from '../test/render'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
})

const firstColumn = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0].textContent)

describe('DealsPage', () => {
  it('lists the deals, marks the late one and sorts by a column', async () => {
    renderApp('/acuerdos')
    const late = await screen.findByRole('row', { name: /Licencias anuales/ })
    expect(within(late).getByText(/Retrasado/)).toBeInTheDocument()
    expect(within(late).getByText('US$ 20.000')).toBeInTheDocument()

    // Numbers sort from the largest first.
    await userEvent.click(screen.getByRole('button', { name: /Valor/ }))
    expect(screen.getByRole('columnheader', { name: /Valor/ })).toHaveAttribute('aria-sort', 'descending')
    expect(firstColumn()[0]).toBe('Migración a la nube')
    await userEvent.click(screen.getByRole('button', { name: /Valor/ }))
    expect(screen.getByRole('columnheader', { name: /Valor/ })).toHaveAttribute('aria-sort', 'ascending')
    expect(firstColumn()[0]).toBe('Piloto de sensores')
  })

  it('sorts the stages in pipeline order and finds a deal by its stage name', async () => {
    renderApp('/acuerdos')
    await userEvent.click(await screen.findByRole('button', { name: /Etapa/ }))
    expect(firstColumn()).toEqual([
      'Portal de proveedores',
      'Licencias anuales',
      'Migración a la nube',
      'Piloto de sensores',
    ])
    for (const header of ['Probabilidad', 'Ingresos esperados', 'Cierre', 'Organización', 'Contacto']) {
      await userEvent.click(screen.getByRole('button', { name: new RegExp(header) }))
      expect(screen.getByRole('columnheader', { name: new RegExp(header) })).toHaveAttribute('aria-sort')
    }
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar acuerdos' }), 'negociacion')
    expect(firstColumn()).toEqual(['Migración a la nube'])
  })

  it('edits and deletes a deal from its row', async () => {
    renderApp('/acuerdos')
    const row = await screen.findByRole('row', { name: /Portal de proveedores/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Editar' }))
    const dialog = await screen.findByRole('dialog', { name: 'Editar acuerdo' })
    expect(await within(dialog).findByLabelText('Nombre')).toHaveValue('Portal de proveedores')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))

    await userEvent.click(within(row).getByRole('button', { name: 'Eliminar' }))
    const confirm = screen.getByRole('dialog', { name: '¿Eliminar «Portal de proveedores»?' })
    await within(confirm).findByText(/También se eliminarán/)
    await userEvent.click(within(confirm).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('Acuerdo eliminado')).toBeInTheDocument()
    expect(api.writes()).toEqual(['DELETE /deals/1'])
  })

  it('shows an error when the list cannot load', async () => {
    api.fail('GET', '/deals', 500, 'boom')
    renderApp('/acuerdos')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los datos')
  })

  it('opens a deal when its row is clicked', async () => {
    renderApp('/acuerdos')
    await userEvent.click(within(await screen.findByRole('row', { name: /Licencias anuales/ })).getAllByRole('cell')[1])
    expect(await screen.findByRole('heading', { name: 'Licencias anuales' })).toBeInTheDocument()
  })

  it('creates a deal with a hand-set probability', async () => {
    renderApp('/acuerdos')
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo acuerdo' }))
    const dialog = await screen.findByRole('dialog', { name: 'Nuevo acuerdo' })
    await userEvent.type(await within(dialog).findByLabelText('Nombre'), 'Tablero de ventas')
    await userEvent.selectOptions(within(dialog).getByLabelText('Organización'), 'Acme')
    await userEvent.selectOptions(within(dialog).getByLabelText('Contacto principal'), 'Bruno')
    await userEvent.selectOptions(within(dialog).getByLabelText('Etapa'), 'Propuesta')
    await userEvent.type(within(dialog).getByLabelText('Fecha de cierre'), '2027-03-01')
    await userEvent.type(within(dialog).getByLabelText('Valor (US$)'), '12.500')
    await userEvent.clear(within(dialog).getByLabelText('Probabilidad (%)'))
    await userEvent.type(within(dialog).getByLabelText('Probabilidad (%)'), '60')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Acuerdo guardado')).toBeInTheDocument()
    expect(api.calls.find((c) => c.method === 'POST')?.body).toEqual({
      name: 'Tablero de ventas',
      organization_id: 1,
      contact_id: 2,
      stage: 'proposal',
      value: 12500,
      probability: 60,
      close_date: '2027-03-01',
    })
  })

  it('shows a server error that belongs to no field', async () => {
    api.fail('PUT', '/deals/2', 500, 'No se pudo guardar')
    renderApp('/acuerdos/2')
    await userEvent.click(await screen.findByRole('button', { name: 'Editar' }))
    const dialog = await screen.findByRole('dialog', { name: 'Editar acuerdo' })
    expect(await within(dialog).findByLabelText('Valor (US$)')).toHaveValue('20000')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(await within(dialog).findByText('No se pudo guardar')).toBeInTheDocument()
  })
})

describe('DealDetailPage', () => {
  it('shows the deal figures, its links and its timeline', async () => {
    renderApp('/acuerdos/2')
    expect(await screen.findByRole('heading', { name: 'Licencias anuales' })).toBeInTheDocument()
    expect(screen.getAllByText(/Retrasado/).length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute('href', '/organizaciones/1')
    expect(screen.getByRole('link', { name: 'Ana López' })).toHaveAttribute('href', '/contactos/1')
    const timeline = screen.getByRole('list', { name: 'Línea de tiempo' })
    const system = within(timeline).getByText('Movido de Cualificado a Propuesta').closest('li')!
    expect(within(system).queryByRole('button', { name: 'Opciones de la actividad' })).toBeNull()
  })

  it('logs an activity on the deal, not on the contact', async () => {
    renderApp('/acuerdos/2')
    const form = await screen.findByRole('form', { name: 'Registrar actividad' })
    await userEvent.type(await within(form).findByLabelText('Descripción'), 'Revisión del contrato')
    await userEvent.click(within(form).getByRole('button', { name: 'Registrar' }))
    await waitFor(() =>
      expect(api.calls.find((c) => c.method === 'POST')?.body).toMatchObject({ contact_id: null, deal_id: 2 }),
    )
  })

  it('marks a follow-up as done, and unticks it again if the save fails', async () => {
    renderApp('/acuerdos/2')
    const box = await screen.findByRole('checkbox', { name: 'Hecho' })
    await userEvent.click(box)
    expect(await screen.findByText('Seguimiento hecho')).toBeInTheDocument()
    expect(api.calls.find((c) => c.method === 'PUT')).toEqual({
      method: 'PUT',
      path: '/activities/3',
      body: { done: true },
    })

    api.fail('PUT', '/activities/3', 500, 'boom')
    await userEvent.click(box)
    expect(await screen.findByText('No se pudo actualizar el seguimiento')).toBeInTheDocument()
    await waitFor(() => expect(box).not.toBeChecked())
  })

  it('deletes the deal and goes back to the list', async () => {
    renderApp('/acuerdos/2')
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar' }))
    const dialog = screen.getByRole('dialog')
    await within(dialog).findByText(/También se eliminarán/)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByRole('heading', { name: 'Acuerdos' })).toBeInTheDocument()
  })

  it('says a deal that does not exist', async () => {
    renderApp('/acuerdos/404')
    expect(await screen.findByRole('heading', { name: 'Este acuerdo no existe' })).toBeInTheDocument()
  })

  it('shows an error when the deal cannot load', async () => {
    api.fail('GET', '/deals/2', 500, 'boom')
    renderApp('/acuerdos/2')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los datos')
  })
})

describe('OrganizationDetailPage', () => {
  it('shows the organization with its contacts, deals and open value', async () => {
    renderApp('/organizaciones/1')
    expect(await screen.findByRole('heading', { name: 'Acme' })).toBeInTheDocument()
    expect(screen.getByText('Cliente desde 2024.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'acme.com' })).toHaveAttribute('href', 'https://acme.com')
    expect(screen.getByRole('heading', { name: 'Contactos (2)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Acuerdos (3)' })).toBeInTheDocument()
    expect(screen.getByText('US$ 30.000')).toBeInTheDocument()
  })

  it('has empty lists, and cannot add a deal, without contacts', async () => {
    renderApp('/organizaciones/2')
    expect(await screen.findByText('Esta organización no tiene contactos.')).toBeInTheDocument()
    expect(screen.getByText('Esta organización no tiene acuerdos.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Añadir acuerdo' })).toBeDisabled()
  })

  it('adds a contact and a deal already linked to it', async () => {
    renderApp('/organizaciones/1')
    await userEvent.click(await screen.findByRole('button', { name: 'Añadir contacto' }))
    const contactDialog = await screen.findByRole('dialog', { name: 'Nuevo contacto' })
    expect(await within(contactDialog).findByLabelText('Organización')).toHaveValue('1')
    await userEvent.click(within(contactDialog).getByRole('button', { name: 'Cancelar' }))

    await userEvent.click(screen.getByRole('button', { name: 'Añadir acuerdo' }))
    const dealDialog = await screen.findByRole('dialog', { name: 'Nuevo acuerdo' })
    expect(await within(dealDialog).findByLabelText('Organización')).toHaveValue('1')
    await userEvent.click(within(dealDialog).getByRole('button', { name: 'Cancelar' }))

    await userEvent.click(screen.getByRole('button', { name: 'Editar' }))
    expect(await screen.findByRole('dialog', { name: 'Editar organización' })).toBeInTheDocument()
  })

  it('deletes the organization and goes back to the list', async () => {
    renderApp('/organizaciones/1')
    await userEvent.click(await screen.findByRole('button', { name: 'Eliminar' }))
    const dialog = screen.getByRole('dialog')
    await within(dialog).findByText(/También se eliminarán/)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByRole('heading', { name: 'Organizaciones' })).toBeInTheDocument()
  })

  it('says an organization that does not exist', async () => {
    renderApp('/organizaciones/404')
    expect(await screen.findByRole('heading', { name: 'Esta organización no existe' })).toBeInTheDocument()
  })

  it('shows an error when the organization cannot load', async () => {
    api.fail('GET', '/organizations/1', 500, 'boom')
    renderApp('/organizaciones/1')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los datos')
  })
})
