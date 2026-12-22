import { zodResolver } from '@hookform/resolvers/zod'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormProvider, useForm } from 'react-hook-form'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { ApiError } from '../api/client'
import type { LineInput, Preview } from '../api/documents'
import { products } from '../test/data'
import { renderWithData } from '../test/render'
import { applyServerError } from './fields'
import { lineValues, linesSchema, toLineInputs, type LineValues } from './lines'
import { LinesEditor } from './LinesEditor'

const schema = z.object({ lines: linesSchema })
const send = vi.fn<(lines: LineInput[]) => Promise<void>>()
beforeEach(() => {
  send.mockReset()
  send.mockResolvedValue()
})

/** The smallest form with lines, as quotes and invoices will have. */
function Host({ lines, preview }: { lines: LineValues[]; preview: Preview | null }) {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { lines } })
  const submit = form.handleSubmit(async (values) => {
    try {
      await send(toLineInputs(values.lines)!)
    } catch (error) {
      applyServerError(error, form.setError, ['lines'])
    }
  })
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate>
        <LinesEditor preview={preview} />
        <button>Guardar</button>
      </form>
    </FormProvider>
  )
}

const HOUR: LineInput = { product_id: 1, description: 'Hora', quantity_hundredths: 150, unit_price_cents: 12500 }
const CABLE: LineInput = { product_id: 1, description: 'Cable', quantity_hundredths: 100, unit_price_cents: 999 }

const render = (lines: LineInput[] = [], preview: Preview | null = null) =>
  renderWithData(<Host lines={lines.map(lineValues)} preview={preview} />, [[['products'], products]])
const line = (n: number) => within(screen.getByRole('group', { name: `Línea ${n}` }))
const click = (name: string, n?: number) => userEvent.click((n ? line(n) : screen).getByRole('button', { name }))
const save = () => click('Guardar')

describe('LinesEditor', () => {
  it('fills in the description and the price of the chosen product, which can then change', async () => {
    render()
    await click('Añadir línea')
    await userEvent.selectOptions(line(1).getByLabelText('Producto'), 'Usuario adicional')
    expect(line(1).getByLabelText('Descripción')).toHaveValue('Usuario adicional')
    const price = line(1).getByLabelText('Precio (US$)')
    expect(price).toHaveValue('49,50')
    await userEvent.clear(price)
    await userEvent.type(price, '40')
    const quantity = line(1).getByLabelText('Cantidad')
    expect(quantity).toHaveValue('1')
    await userEvent.type(quantity, ',5')
    await save()
    expect(send).toHaveBeenCalledWith([
      { product_id: 1, description: 'Usuario adicional', quantity_hundredths: 150, unit_price_cents: 4000 },
    ])
  })

  it('moves and removes lines with everything they have', async () => {
    render([HOUR, CABLE])
    expect(line(1).getByRole('button', { name: 'Subir' })).toBeDisabled()
    expect(line(2).getByRole('button', { name: 'Bajar' })).toBeDisabled()
    await click('Subir', 2)
    expect(line(1).getByLabelText('Descripción')).toHaveValue('Cable')
    await click('Bajar', 1)
    await click('Quitar', 1)
    expect(screen.queryByRole('group', { name: 'Línea 2' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Añadir línea' })).toHaveFocus()
    await save()
    expect(send).toHaveBeenCalledWith([CABLE])
  })

  it('keeps the focus on the line that moves, also when it cannot go further', async () => {
    render([HOUR, CABLE, HOUR])
    await click('Subir', 3)
    expect(line(2).getByRole('button', { name: 'Subir' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(line(1).getByRole('button', { name: 'Bajar' })).toHaveFocus()
  })

  it.each(['0', ' ', '1,255', '100.000'])('refuses the quantity "%s"', async (text) => {
    render([HOUR])
    const quantity = line(1).getByLabelText('Cantidad')
    await userEvent.clear(quantity)
    await userEvent.type(quantity, text)
    await save()
    expect(quantity).toHaveAccessibleDescription('La cantidad debe estar entre 0,01 y 99.999,99')
    expect(send).not.toHaveBeenCalled()
  })

  it('asks for what is missing in a new line', async () => {
    render()
    await click('Añadir línea')
    await save()
    expect(line(1).getByLabelText('Producto')).toHaveAccessibleDescription('Elige un producto')
    expect(line(1).getByLabelText('Descripción')).toHaveAccessibleDescription('Este campo es obligatorio')
  })

  it("puts the server's messages in their line, or above them all", async () => {
    render([HOUR, CABLE])
    send.mockRejectedValueOnce(new ApiError(422, 'x', { 'lines.1.product_id': 'Este producto está archivado' }))
    await save()
    await waitFor(() =>
      expect(line(2).getByLabelText('Producto')).toHaveAccessibleDescription('Este producto está archivado'),
    )
    send.mockRejectedValueOnce(new ApiError(422, 'x', { lines: 'El subtotal no puede pasar' }))
    await save()
    expect(await screen.findByText('El subtotal no puede pasar')).toBeInTheDocument()
  })

  it('offers an archived product only in the line that has it', async () => {
    render([HOUR, { ...CABLE, product_id: 2 }])
    expect(line(1).queryByRole('option', { name: /Impresora/ })).toBeNull()
    expect(line(2).getByRole('option', { name: 'Impresora de etiquetas (archivado)' })).toBeInTheDocument()
    expect(line(2).getByLabelText('Producto')).toHaveValue('2')
  })

  it("shows the server's amounts, each with its own line, and a dash for what it has not priced", async () => {
    const totals = { subtotal_cents: 19749, tax_cents: 0, total_cents: 19749 }
    render([HOUR, CABLE], { pages: [], lines: [18750, 999], ...totals, sent: [HOUR, CABLE] })
    expect(line(1).getByText('US$ 187,50')).toBeInTheDocument()
    await click('Subir', 2)
    expect(line(1).getByText('US$ 9,99')).toBeInTheDocument()
    await userEvent.type(line(1).getByLabelText('Cantidad'), '0')
    expect(line(1).queryByText(/US\$ \d/)).toBeNull()
    expect(line(2).getByText('US$ 187,50')).toBeInTheDocument()
  })
})

describe('toLineInputs', () => {
  it('gives nothing while a line is unfinished', () => {
    expect(toLineInputs([lineValues(HOUR)])).toEqual([HOUR])
    expect(toLineInputs([lineValues(HOUR), { ...lineValues(CABLE), quantity_hundredths: '1,' }])).toBeNull()
  })
})
