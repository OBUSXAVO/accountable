import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi'
import { renderApp } from '../test/render'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
})

const row = (name: string) => screen.getByRole('row', { name: new RegExp(name) })
const save = (dialog: HTMLElement) => userEvent.click(within(dialog).getByRole('button', { name: 'Guardar' }))

describe('ProductsPage', () => {
  it('shows prices with cents, and archived products only when asked', async () => {
    renderApp('/productos')
    expect(await screen.findByRole('link', { name: 'Usuario adicional' })).toHaveAttribute('href', '/productos/1')
    expect(row('Usuario adicional')).toHaveTextContent('US$ 49,50')
    expect(screen.queryByText('Impresora de etiquetas')).toBeNull()

    await userEvent.click(screen.getByRole('checkbox', { name: 'Mostrar archivados' }))
    expect(row('Impresora de etiquetas')).toHaveTextContent('Archivado')
    expect(row('Usuario adicional')).toHaveTextContent('Activo')
    expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull()
  })

  it('creates a product, sending whole cents', async () => {
    renderApp('/productos')
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo producto' }))
    const dialog = screen.getByRole('dialog', { name: 'Nuevo producto' })
    await userEvent.type(within(dialog).getByLabelText('Nombre'), 'Soporte')
    await userEvent.type(within(dialog).getByLabelText('Precio (US$)'), '49,50')
    await save(dialog)
    expect(await screen.findByText('Producto guardado')).toBeInTheDocument()
    expect(api.calls.find((c) => c.method === 'POST')).toMatchObject({
      path: '/products',
      body: { name: 'Soporte', unit_price_cents: 4950, description: null },
    })
  })

  it('refuses a price it could misread, and one that is too high, without sending it', async () => {
    renderApp('/productos')
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo producto' }))
    const dialog = screen.getByRole('dialog')
    const price = within(dialog).getByLabelText('Precio (US$)')
    await userEvent.type(price, '1,250.50')
    await save(dialog)
    expect(within(dialog).getByText('Este campo es obligatorio')).toBeInTheDocument()
    expect(within(dialog).getByText('Escribe el precio, por ejemplo 1.250,50')).toBeInTheDocument()
    await userEvent.clear(price)
    await userEvent.type(price, '10.000.000,01')
    expect(await within(dialog).findByText('El precio máximo es US$ 10.000.000,00')).toBeInTheDocument()
    expect(api.writes()).toEqual([])
  })

  it('edits from the row and shows a repeated name under its field', async () => {
    renderApp('/productos')
    await screen.findByRole('link', { name: 'Usuario adicional' })
    await userEvent.click(within(row('Usuario adicional')).getByRole('button', { name: 'Editar' }))
    const dialog = screen.getByRole('dialog', { name: 'Editar producto' })
    expect(within(dialog).getByLabelText('Precio (US$)')).toHaveValue('49,50')
    api.fail('PUT', '/products/1', 422, [{ field: 'name', message: 'Ya hay un producto con ese nombre' }])
    await save(dialog)
    expect(await within(dialog).findByText('Ya hay un producto con ese nombre')).toBeInTheDocument()
  })
})

describe('ProductDetailPage', () => {
  it('shows the product and who added it, and archives it', async () => {
    renderApp('/productos/1')
    expect(await screen.findByRole('heading', { name: 'Usuario adicional' })).toBeInTheDocument()
    expect(screen.getByText('US$ 49,50')).toBeInTheDocument()
    expect(screen.getByText('Para personal temporal.')).toBeInTheDocument()
    expect(screen.getByText(/^Luis Vega,/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Archivar' }))
    expect(await screen.findByText('Producto archivado')).toBeInTheDocument()
    expect(api.writes()).toEqual(['POST /products/1/archive'])
  })

  it('restores an archived product', async () => {
    renderApp('/productos/2')
    await userEvent.click(await screen.findByRole('button', { name: 'Restaurar' }))
    expect(await screen.findByText('Producto restaurado')).toBeInTheDocument()
    expect(api.writes()).toEqual(['POST /products/2/restore'])
  })

  it('says when archiving fails', async () => {
    renderApp('/productos/1')
    api.fail('POST', '/products/1/archive', 500, null)
    await userEvent.click(await screen.findByRole('button', { name: 'Archivar' }))
    expect(await screen.findByText(/No se pudo completar la operación/)).toBeInTheDocument()
  })

  it('says when the product does not exist', async () => {
    renderApp('/productos/99')
    expect(await screen.findByRole('heading', { name: 'Este producto no existe' })).toBeInTheDocument()
  })

  it('opens from the search in the top bar', async () => {
    renderApp('/pipeline')
    await userEvent.type(screen.getByRole('combobox', { name: 'Buscar en todo' }), 'u')
    const group = await screen.findByRole('group', { name: 'Productos' })
    await userEvent.click(within(group).getByRole('option', { name: 'Usuario adicional' }))
    expect(await screen.findByRole('heading', { name: 'Usuario adicional' })).toBeInTheDocument()
  })
})
