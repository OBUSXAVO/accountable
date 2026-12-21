import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi'
import { renderApp } from '../test/render'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
})

const names = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0].textContent)

describe('ContactsPage', () => {
  it('filters the contacts by status, with a count on each filter', async () => {
    renderApp('/contactos')
    await screen.findByRole('link', { name: 'Ana López' })
    expect(names()).toHaveLength(4)
    await userEvent.click(screen.getByRole('button', { name: /^Leads\s*2$/ }))
    expect(names()).toEqual(['Bruno', 'Libre'])
    expect(screen.getByRole('button', { name: /^Leads/ })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: /^Clientes\s*1$/ }))
    expect(names()).toEqual(['Ana López'])
  })

  it('searches without caring about accents', async () => {
    renderApp('/contactos')
    await userEvent.type(await screen.findByRole('searchbox', { name: 'Buscar contactos' }), 'lopez')
    expect(names()).toEqual(['Ana López'])
    await userEvent.type(screen.getByRole('searchbox'), 'zzz')
    expect(screen.getByText('No hay resultados para «lopezzzz»')).toBeInTheDocument()
  })

  it('creates a contact without an organization', async () => {
    renderApp('/contactos')
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo contacto' }))
    const dialog = await screen.findByRole('dialog', { name: 'Nuevo contacto' })
    await within(dialog).findByLabelText('Organización')
    await userEvent.type(within(dialog).getByLabelText('Nombre'), 'Dora')
    await userEvent.type(within(dialog).getByLabelText('Email'), 'dora@')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(within(dialog).getByText(/email válido/)).toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText('Email'), 'globex.com')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Contacto guardado')).toBeInTheDocument()
    expect(api.calls.find((c) => c.method === 'POST')?.body).toEqual({
      first_name: 'Dora',
      last_name: null,
      email: 'dora@globex.com',
      phone: null,
      job_title: null,
      organization_id: null,
      status: 'lead',
    })
  })

  it('edits a contact with the values it has', async () => {
    renderApp('/contactos')
    const row = await screen.findByRole('row', { name: /Carla Ruiz/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Editar' }))
    const dialog = await screen.findByRole('dialog', { name: 'Editar contacto' })
    expect(await within(dialog).findByLabelText('Organización')).toHaveValue('2')
    expect(within(dialog).getByLabelText('Estado')).toHaveValue('qualified')
    await userEvent.selectOptions(within(dialog).getByLabelText('Estado'), 'Cliente')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(api.writes()).toEqual(['PUT /contacts/3']))
  })

  it('deletes a contact', async () => {
    renderApp('/contactos')
    const row = await screen.findByRole('row', { name: /Bruno/ })
    await userEvent.click(within(row).getByRole('button', { name: 'Eliminar' }))
    const dialog = screen.getByRole('dialog', { name: '¿Eliminar «Bruno»?' })
    await within(dialog).findByText(/También se eliminarán/)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('Contacto eliminado')).toBeInTheDocument()
  })
})

describe('ContactDetailPage', () => {
  it('shows the contact, its organization, its deals and its timeline', async () => {
    renderApp('/contactos/1')
    expect(await screen.findByRole('heading', { name: /Ana López/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute('href', '/organizaciones/1')
    expect(screen.getByRole('link', { name: 'ana@acme.com' })).toHaveAttribute('href', 'mailto:ana@acme.com')
    expect(screen.getByRole('heading', { name: 'Acuerdos (3)' })).toBeInTheDocument()
    const timeline = screen.getByRole('list', { name: 'Línea de tiempo' })
    expect(within(timeline).getAllByRole('listitem')).toHaveLength(3)
    expect(within(timeline).getByText('Vencido 16/12')).toBeInTheDocument()
    expect(within(timeline).getAllByRole('link', { name: 'Licencias anuales' })).toHaveLength(2)
  })

  it('says when a contact has nothing filled in', async () => {
    renderApp('/contactos/4')
    expect(await screen.findByRole('heading', { name: /Libre/ })).toBeInTheDocument()
    expect(screen.getAllByText('Sin indicar')).toHaveLength(4)
    expect(screen.getByText('Este contacto no es el contacto principal de ningún acuerdo.')).toBeInTheDocument()
    expect(screen.getByText(/Todavía no hay actividad/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Añadir acuerdo' })).toBeNull()
  })

  it('logs an activity with a follow-up', async () => {
    renderApp('/contactos/1')
    const form = await screen.findByRole('form', { name: 'Registrar actividad' })
    await userEvent.click(await within(form).findByRole('radio', { name: 'Llamada' }))
    await userEvent.click(within(form).getByRole('button', { name: 'Registrar' }))
    expect(within(form).getByText('Escribe qué ha pasado')).toBeInTheDocument()
    await userEvent.type(within(form).getByLabelText('Descripción'), 'Llamada para cerrar fecha')
    await userEvent.type(within(form).getByLabelText('Seguimiento (opcional)'), '2026-12-22')
    await userEvent.click(within(form).getByRole('button', { name: 'Registrar' }))
    expect(await screen.findByText('Actividad registrada')).toBeInTheDocument()
    expect(api.calls.find((c) => c.method === 'POST')?.body).toEqual({
      type: 'call',
      description: 'Llamada para cerrar fecha',
      occurred_at: '2026-12-18',
      follow_up_date: '2026-12-22',
      contact_id: 1,
      deal_id: null,
    })
    expect(within(form).getByLabelText('Descripción')).toHaveValue('')
  })

  it('shows a server error on the activity form', async () => {
    api.fail('POST', '/activities', 422, [{ field: 'occurred_at', message: 'Fecha no válida' }])
    renderApp('/contactos/1')
    const form = await screen.findByRole('form', { name: 'Registrar actividad' })
    await userEvent.type(await within(form).findByLabelText('Descripción'), 'Algo')
    await userEvent.click(within(form).getByRole('button', { name: 'Registrar' }))
    expect(await within(form).findByText('Fecha no válida')).toBeInTheDocument()
  })

  it('edits and deletes an activity from its menu', async () => {
    renderApp('/contactos/1')
    const entry = (await screen.findByText('Llamada de seguimiento con Ana')).closest('li')!
    await userEvent.click(within(entry).getByRole('button', { name: 'Opciones de la actividad' }))
    await userEvent.click(within(entry).getByRole('menuitem', { name: 'Editar' }))
    const dialog = screen.getByRole('dialog', { name: 'Editar actividad' })
    expect(within(dialog).getByLabelText('Descripción')).toHaveValue('Llamada de seguimiento con Ana')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText('Actividad guardada')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()

    await userEvent.click(within(entry).getByRole('button', { name: 'Opciones de la actividad' }))
    await userEvent.click(within(entry).getByRole('menuitem', { name: 'Eliminar' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('Actividad eliminada')).toBeInTheDocument()
    expect(api.writes()).toEqual(['PUT /activities/1', 'DELETE /activities/1'])
  })

  it('closes the activity menu with Escape or a click elsewhere', async () => {
    renderApp('/contactos/1')
    const entry = (await screen.findByText('Llamada de seguimiento con Ana')).closest('li')!
    const more = within(entry).getByRole('button', { name: 'Opciones de la actividad' })
    await userEvent.click(more)
    within(entry).getByRole('menuitem', { name: 'Editar' }).focus()
    await userEvent.keyboard('{Escape}')
    expect(within(entry).queryByRole('menu')).toBeNull()
    await userEvent.click(more)
    expect(within(entry).getByRole('menu')).toBeInTheDocument()
    await userEvent.click(document.body)
    expect(within(entry).queryByRole('menu')).toBeNull()
  })

  it('says so when an activity cannot be deleted', async () => {
    api.fail('DELETE', '/activities/1', 500, 'boom')
    renderApp('/contactos/1')
    const entry = (await screen.findByText('Llamada de seguimiento con Ana')).closest('li')!
    await userEvent.click(within(entry).getByRole('button', { name: 'Opciones de la actividad' }))
    await userEvent.click(within(entry).getByRole('menuitem', { name: 'Eliminar' }))
    const dialog = screen.getByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByText('No se pudo eliminar la actividad')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('opens the deal, edit and delete dialogs', async () => {
    renderApp('/contactos/1')
    await userEvent.click(await screen.findByRole('button', { name: 'Añadir acuerdo' }))
    const dealDialog = await screen.findByRole('dialog', { name: 'Nuevo acuerdo' })
    expect(await within(dealDialog).findByLabelText('Contacto principal')).toHaveValue('1')
    await userEvent.click(within(dealDialog).getByRole('button', { name: 'Cancelar' }))

    await userEvent.click(screen.getByRole('button', { name: 'Editar' }))
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancelar' }))

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    const dialog = screen.getByRole('dialog', { name: '¿Eliminar «Ana López»?' })
    await within(dialog).findByText(/También se eliminarán/)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Eliminar' }))
    expect(await screen.findByRole('heading', { name: 'Contactos' })).toBeInTheDocument()
  })

  it('says a contact that does not exist', async () => {
    renderApp('/contactos/404')
    expect(await screen.findByRole('heading', { name: 'Este contacto no existe' })).toBeInTheDocument()
  })

  it('shows an error when the contact cannot load', async () => {
    api.fail('GET', '/contacts/1', 500, 'boom')
    renderApp('/contactos/1')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los datos')
  })
})
