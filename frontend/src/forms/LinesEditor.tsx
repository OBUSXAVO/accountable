import { useRef, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import type { Preview } from '../api/documents'
import { useProducts, type Product } from '../api/products'
import { Button, IconButton } from '../components/Button'
import { centsText, moneyCents, parseCents } from '../lib/format'
import { Field } from './fields'
import { NEW_LINE, type LineValues } from './lines'

interface Values {
  lines: LineValues[]
}

/** The server's amount for a line, found by its quantity and price: the lines may have moved since. */
function amountOf(line: LineValues, preview: Preview | null): string {
  const quantity = parseCents(line.quantity_hundredths)
  const price = parseCents(line.unit_price_cents)
  const index = preview?.sent.findIndex((s) => s.quantity_hundredths === quantity && s.unit_price_cents === price) ?? -1
  return index < 0 ? '–' : moneyCents(preview!.lines[index])
}

function LineFields({ index, products, preview }: { index: number; products: Product[]; preview: Preview | null }) {
  const { register, setValue, control, formState } = useFormContext<Values>()
  const line = useWatch({ control, name: `lines.${index}` })
  const errors = formState.errors.lines?.[index]
  const offered = products.filter((p) => p.active || String(p.id) === line.product_id)

  const fillIn = (id: string) => {
    const product = products.find((p) => String(p.id) === id)
    if (!product) return
    const options = { shouldValidate: formState.isSubmitted, shouldDirty: true }
    setValue(`lines.${index}.description`, product.name, options)
    setValue(`lines.${index}.unit_price_cents`, centsText(product.unit_price_cents), options)
  }

  return (
    <div className="line-fields">
      <Field label="Producto" error={errors?.product_id?.message} wide>
        <select
          {...register(`lines.${index}.product_id`, { onChange: (event) => fillIn(event.target.value) })}
          aria-invalid={Boolean(errors?.product_id)}
        >
          <option value="">Elige un producto</option>
          {offered.map((p) => (
            <option key={p.id} value={p.id}>
              {p.active ? p.name : `${p.name} (archivado)`}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Descripción" error={errors?.description?.message} wide>
        <input {...register(`lines.${index}.description`)} aria-invalid={Boolean(errors?.description)} />
      </Field>
      <Field label="Cantidad" error={errors?.quantity_hundredths?.message}>
        <input
          inputMode="decimal"
          {...register(`lines.${index}.quantity_hundredths`)}
          aria-invalid={Boolean(errors?.quantity_hundredths)}
        />
      </Field>
      <Field label="Precio (US$)" error={errors?.unit_price_cents?.message}>
        <input
          inputMode="decimal"
          {...register(`lines.${index}.unit_price_cents`)}
          aria-invalid={Boolean(errors?.unit_price_cents)}
        />
      </Field>
      <div className="line-amount">
        <span>Importe</span>
        <b className="num">{amountOf(line, preview)}</b>
      </div>
    </div>
  )
}

/** The lines of a quote or an invoice, inside the FormProvider of a form that has "lines". */
export function LinesEditor({ preview }: { preview: Preview | null }) {
  const { control, formState } = useFormContext<Values>()
  const { fields, append, remove, move } = useFieldArray({ control, name: 'lines' })
  const products = useProducts()
  const add = useRef<HTMLButtonElement>(null)
  const errors = formState.errors.lines
  const error = errors?.message ?? errors?.root?.message

  /** Moving a line takes the focus from its button, or disables it: then it goes to the other arrow. */
  const moveLine = (event: MouseEvent<HTMLButtonElement>, from: number, to: number) => {
    const button = event.currentTarget
    const other = (to < from ? button.nextElementSibling : button.previousElementSibling) as HTMLButtonElement
    flushSync(() => move(from, to))
    ;(button.disabled ? other : button).focus()
  }

  // The browser drops the choice of a select whose options are not there yet.
  if (!products.data)
    return <p className="muted">{products.isError ? 'No se pudieron cargar los productos.' : 'Cargando…'}</p>

  return (
    <div className="lines-editor">
      {fields.map((field, index) => (
        <div key={field.id} className="line" role="group" aria-label={`Línea ${index + 1}`}>
          <div className="line-head">
            <span className="sub">Línea {index + 1}</span>
            <IconButton
              icon="up"
              label="Subir"
              disabled={index === 0}
              onClick={(event) => moveLine(event, index, index - 1)}
            />
            <IconButton
              icon="down"
              label="Bajar"
              disabled={index === fields.length - 1}
              onClick={(event) => moveLine(event, index, index + 1)}
            />
            <IconButton
              icon="trash"
              label="Quitar"
              className="danger"
              onClick={() => {
                remove(index)
                // The button that had the focus is gone.
                add.current?.focus()
              }}
            />
          </div>
          <LineFields index={index} products={products.data} preview={preview} />
        </div>
      ))}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button ref={add} variant="secondary" icon="plus" onClick={() => append(NEW_LINE)}>
        Añadir línea
      </Button>
    </div>
  )
}
