import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useSaveProduct, type Product } from '../api/products'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { useToast } from '../components/Toast'
import { centsText, moneyCents, parseCents } from '../lib/format'
import { applyServerError, blank, Field } from './fields'

const MAX_PRICE_CENTS = 1_000_000_000

const schema = z.object({
  name: z.string().trim().min(1, 'Este campo es obligatorio').max(200, 'Máximo 200 caracteres'),
  unit_price_cents: z
    .string()
    .refine((v) => parseCents(v) !== null, 'Escribe el precio, por ejemplo 1.250,50')
    .refine((v) => (parseCents(v) ?? 0) <= MAX_PRICE_CENTS, `El precio máximo es ${moneyCents(MAX_PRICE_CENTS)}`),
  description: z.string(),
})

type Values = z.infer<typeof schema>

export function ProductForm({ product, onClose }: { product?: Product; onClose: () => void }) {
  const save = useSaveProduct()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: product?.name ?? '',
      unit_price_cents: product ? centsText(product.unit_price_cents) : '',
      description: product?.description ?? '',
    },
  })

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await save.mutateAsync({
        id: product?.id,
        data: {
          name: values.name,
          unit_price_cents: parseCents(values.unit_price_cents)!,
          description: blank(values.description),
        },
      })
      toast('Producto guardado')
      onClose()
    } catch (error) {
      setFormError(applyServerError(error, setError, Object.keys(schema.shape)))
    }
  })

  return (
    <Modal title={product ? 'Editar producto' : 'Nuevo producto'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Nombre" error={errors.name?.message} wide>
            <input {...register('name')} aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="Precio (US$)" error={errors.unit_price_cents?.message}>
            <input
              inputMode="decimal"
              {...register('unit_price_cents')}
              placeholder="1.250,50"
              aria-invalid={Boolean(errors.unit_price_cents)}
            />
          </Field>
          <Field label="Descripción" error={errors.description?.message} wide>
            <textarea rows={3} {...register('description')} />
          </Field>
        </div>
        {formError && <p className="form-error">{formError}</p>}
        <div className="form-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={save.isPending}>
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
