// The lines of a quote or an invoice while they are being typed.
import { z } from 'zod'
import type { LineInput } from '../api/documents'
import { centsText, parseCents, quantityText } from '../lib/format'
import { price } from './fields'

const MAX_LINES = 100
const MAX_QUANTITY = 9_999_999

const lineSchema = z.object({
  product_id: z.string().min(1, 'Elige un producto'),
  description: z.string().trim().min(1, 'Este campo es obligatorio').max(500, 'Máximo 500 caracteres'),
  // A quantity is typed like a price: up to two decimals.
  quantity_hundredths: z.string().refine((text) => {
    const quantity = parseCents(text)
    return quantity !== null && quantity >= 1 && quantity <= MAX_QUANTITY
  }, 'La cantidad debe estar entre 0,01 y 99.999,99'),
  unit_price_cents: price,
})

/** For the "lines" of the schema of each form. */
export const linesSchema = z.array(lineSchema).max(MAX_LINES, `Un documento tiene como máximo ${MAX_LINES} líneas`)

export type LineValues = z.infer<typeof lineSchema>

export const NEW_LINE: LineValues = {
  product_id: '',
  description: '',
  quantity_hundredths: '1',
  unit_price_cents: '',
}

export const lineValues = (line: LineInput): LineValues => ({
  product_id: String(line.product_id),
  description: line.description,
  quantity_hundredths: quantityText(line.quantity_hundredths),
  unit_price_cents: centsText(line.unit_price_cents),
})

/** What the API takes, or null while any line is unfinished. */
export function toLineInputs(values: LineValues[]): LineInput[] | null {
  const lines = linesSchema.safeParse(values)
  if (!lines.success) return null
  return lines.data.map((line) => ({
    product_id: Number(line.product_id),
    description: line.description,
    quantity_hundredths: parseCents(line.quantity_hundredths)!,
    unit_price_cents: parseCents(line.unit_price_cents)!,
  }))
}
