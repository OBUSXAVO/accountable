import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi'
import { renderApp } from '../test/render'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
})

const NO_NAME = 'Escribe el nombre de la empresa. Aparecerá en tus presupuestos y facturas.'

const save = () => userEvent.click(screen.getByRole('button', { name: 'Guardar' }))

async function fill(label: string, text: string) {
  const field = screen.getByLabelText(label)
  await userEvent.clear(field)
  await userEvent.type(field, text)
}

async function open() {
  const app = renderApp('/ajustes')
  await screen.findByLabelText('Nombre de la empresa')
  return app
}

describe('SettingsPage', () => {
  it('shows the settings and who changed them last', async () => {
    await open()
    expect(screen.getByRole('heading', { name: 'Ajustes' })).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre de la empresa')).toHaveValue('Acme')
    expect(screen.getByLabelText('Dirección')).toHaveValue('Calle Uno 1\nCiudad de México')
    expect(screen.getByLabelText('Tasa (%)')).toHaveValue('16')
    expect(screen.getByLabelText('Días para pagar')).toHaveValue('30')
    expect(screen.getByLabelText('Prefijo de facturas')).toHaveValue('INV-')
    expect(screen.getByText('Último cambio')).toBeInTheDocument()
    expect(screen.getByText(/^Marta Gil,/)).toHaveTextContent('Marta Gil, 01/12/2026')
    expect(screen.queryByText(NO_NAME)).toBeNull()
  })

  it('saves a rate with decimals exactly, and empty details as null', async () => {
    await open()
    await fill('Tasa (%)', '8,875')
    await userEvent.clear(screen.getByLabelText('Teléfono'))
    await save()
    expect(await screen.findByText('Ajustes guardados')).toBeInTheDocument()
    expect(api.calls.find((c) => c.method === 'PUT')).toEqual({
      method: 'PUT',
      path: '/settings',
      body: {
        company_name: 'Acme',
        address: 'Calle Uno 1\nCiudad de México',
        email: 'hola@acme.example',
        phone: null,
        tax_label: 'IVA',
        tax_rate_thousandths: 8875,
        payment_terms_days: 30,
        quote_prefix: 'QT-',
        invoice_prefix: 'INV-',
      },
    })
    expect(screen.getByLabelText('Tasa (%)')).toHaveValue('8,875')
  })

  it('explains wrong values without sending them', async () => {
    await open()
    await fill('Tasa (%)', '150')
    await fill('Días para pagar', '400')
    await fill('Email', 'nada')
    await fill('Prefijo de presupuestos', 'QT_')
    await save()
    expect(await screen.findByText('La tasa debe estar entre 0 y 100 %, con hasta tres decimales')).toBeInTheDocument()
    expect(screen.getByText('Escribe un número entero de días, de 0 a 365')).toBeInTheDocument()
    expect(screen.getByText('Escribe un email válido, por ejemplo ana@empresa.com')).toBeInTheDocument()
    expect(screen.getByText('Usa de 1 a 10 letras sin acentos, cifras o guiones')).toBeInTheDocument()
    expect(api.writes()).toEqual([])
  })

  it('refuses prefixes that clash, until either one changes', async () => {
    const clash = 'Choca con el prefijo de presupuesto: ninguno puede empezar por el otro'
    await open()
    await fill('Prefijo de presupuestos', 'inv-')
    await save()
    expect(await screen.findByText(clash)).toBeInTheDocument()
    expect(api.writes()).toEqual([])
    await fill('Prefijo de presupuestos', 'P-')
    await waitFor(() => expect(screen.queryByText(clash)).toBeNull())
  })

  it("puts the server's message under its field", async () => {
    await open()
    api.fail('PUT', '/settings', 422, [{ field: 'phone', message: 'Máximo 50 caracteres' }])
    await save()
    expect(await screen.findByText('Máximo 50 caracteres')).toBeInTheDocument()
    expect(screen.getByLabelText('Teléfono')).toHaveAccessibleDescription('Máximo 50 caracteres')
  })

  it('asks for the company name until someone saves it', async () => {
    Object.assign(api.settings, { company_name: null, updated_at: null, updated_by_name: null })
    await open()
    expect(screen.getByText(NO_NAME)).toBeInTheDocument()
    expect(screen.queryByText('Último cambio')).toBeNull()
    await fill('Nombre de la empresa', 'Nueva')
    await save()
    expect(await screen.findByText('Ajustes guardados')).toBeInTheDocument()
    expect(screen.queryByText(NO_NAME)).toBeNull()
    expect(screen.getByText('Último cambio')).toBeInTheDocument()
  })

  it('keeps what is being typed when the data is fetched again, even if that fails', async () => {
    const { client } = await open()
    await fill('Nombre de la empresa', 'A medio escribir')
    api.settings.updated_by_name = 'Otra Persona'
    await act(() => client.invalidateQueries({ queryKey: ['settings'] }))
    expect(await screen.findByText(/^Otra Persona,/)).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre de la empresa')).toHaveValue('A medio escribir')
    api.fail('GET', '/settings', 500, null)
    await act(() => client.invalidateQueries({ queryKey: ['settings'] }))
    expect(screen.getByLabelText('Nombre de la empresa')).toHaveValue('A medio escribir')
  })

  it('opens from the menu under the initials, always with the latest settings', async () => {
    await open()
    await userEvent.click(screen.getByRole('link', { name: 'Productos' }))
    api.settings.company_name = 'Cambiada por otra persona'
    await userEvent.click(await screen.findByRole('button', { name: /^Tu cuenta/ }))
    await userEvent.click(screen.getByRole('link', { name: 'Ajustes' }))
    expect(await screen.findByLabelText('Nombre de la empresa')).toHaveValue('Cambiada por otra persona')
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull()
  })

  it('does not let anyone type what a slow save would then replace', async () => {
    await open()
    const release = api.hold('PUT', '/settings')
    await save()
    await waitFor(() => expect(api.writes()).toEqual(['PUT /settings']))
    expect(screen.getByLabelText('Teléfono')).toBeDisabled()
    release()
    expect(await screen.findByText('Ajustes guardados')).toBeInTheDocument()
    expect(screen.getByLabelText('Teléfono')).toBeEnabled()
  })

  it('opens with the latest settings after leaving during a slow save', async () => {
    await open()
    const release = api.hold('PUT', '/settings')
    await save()
    await waitFor(() => expect(api.writes()).toEqual(['PUT /settings']))
    await userEvent.click(screen.getByRole('link', { name: 'Productos' }))
    release()
    expect(await screen.findByText('Ajustes guardados')).toBeInTheDocument()
    api.settings.address = 'La cambió otra persona'
    await userEvent.click(screen.getByRole('button', { name: /^Tu cuenta/ }))
    await userEvent.click(screen.getByRole('link', { name: 'Ajustes' }))
    expect(await screen.findByLabelText('Dirección')).toHaveValue('La cambió otra persona')
  })

  it('does not call an empty prefix a clash', async () => {
    await open()
    await userEvent.clear(screen.getByLabelText('Prefijo de presupuestos'))
    await save()
    expect(await screen.findByText('Usa de 1 a 10 letras sin acentos, cifras o guiones')).toBeInTheDocument()
    expect(screen.queryByText(/^Choca/)).toBeNull()
  })

  it('says when the settings cannot be loaded', async () => {
    api.fail('GET', '/settings', 500, null)
    renderApp('/ajustes')
    expect(await screen.findByText('No se pudieron cargar los datos')).toBeInTheDocument()
  })
})
