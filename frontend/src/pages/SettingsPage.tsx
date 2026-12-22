import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useSaveSettings, useSettings, type CompanySettings, type SettingsInput } from '../api/settings'
import { Button } from '../components/Button'
import { Facts, signed } from '../components/Detail'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { Panel } from '../components/Panel'
import { useToast } from '../components/Toast'
import { applyServerError, blank, Field, optionalEmail } from '../forms/fields'
import { parseRate, rateText } from '../lib/rate'

const prefix = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9-]{1,10}$/, 'Usa de 1 a 10 letras sin acentos, cifras o guiones')

const isDays = (text: string) => /^\d{1,3}$/.test(text) && Number(text) <= 365

const schema = z
  .object({
    company_name: z.string().trim().min(1, 'Este campo es obligatorio').max(200, 'Máximo 200 caracteres'),
    address: z.string().trim().max(500, 'Máximo 500 caracteres'),
    email: optionalEmail.max(200, 'Máximo 200 caracteres'),
    phone: z.string().trim().max(50, 'Máximo 50 caracteres'),
    tax_label: z.string().trim().max(50, 'Máximo 50 caracteres'),
    tax_rate_thousandths: z
      .string()
      .refine((v) => parseRate(v) !== null, 'La tasa debe estar entre 0 y 100 %, con hasta tres decimales'),
    payment_terms_days: z.string().trim().refine(isDays, 'Escribe un número entero de días, de 0 a 365'),
    quote_prefix: prefix,
    invoice_prefix: prefix,
  })
  .refine(
    ({ quote_prefix, invoice_prefix }) => {
      const [quote, invoice] = [quote_prefix.toLowerCase(), invoice_prefix.toLowerCase()]
      // An empty one has its own message.
      return !quote || !invoice || (!quote.startsWith(invoice) && !invoice.startsWith(quote))
    },
    {
      path: ['invoice_prefix'],
      message: 'Choca con el prefijo de presupuesto: ninguno puede empezar por el otro',
    },
  )

type Values = z.infer<typeof schema>

function toValues(settings: CompanySettings): Values {
  return {
    company_name: settings.company_name ?? '',
    address: settings.address ?? '',
    email: settings.email ?? '',
    phone: settings.phone ?? '',
    tax_label: settings.tax_label ?? '',
    tax_rate_thousandths: rateText(settings.tax_rate_thousandths),
    payment_terms_days: String(settings.payment_terms_days),
    quote_prefix: settings.quote_prefix,
    invoice_prefix: settings.invoice_prefix,
  }
}

function toInput(values: Values): SettingsInput {
  return {
    ...values,
    address: blank(values.address),
    email: blank(values.email),
    phone: blank(values.phone),
    tax_label: blank(values.tax_label),
    tax_rate_thousandths: parseRate(values.tax_rate_thousandths)!,
    payment_terms_days: Number(values.payment_terms_days),
  }
}

/**
 * Filled when it opens and after saving, so data fetched again never replaces what is being typed.
 * Its fields are disabled while it saves, because the answer fills them again.
 */
function SettingsForm({ settings }: { settings: CompanySettings }) {
  const save = useSaveSettings()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(settings) })

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      reset(toValues(await save.mutateAsync(toInput(values))))
      toast('Ajustes guardados')
    } catch (error) {
      setFormError(applyServerError(error, setError, Object.keys(schema.shape)))
    }
  })

  const control = (name: keyof Values) => ({ ...register(name), 'aria-invalid': Boolean(errors[name]) })

  return (
    <form className="settings-form" onSubmit={submit} noValidate>
      <fieldset disabled={save.isPending}>
        <legend>Empresa</legend>
        <div className="form-grid">
          <Field label="Nombre de la empresa" error={errors.company_name?.message} wide>
            <input {...control('company_name')} />
          </Field>
          <Field label="Dirección" error={errors.address?.message} wide>
            <textarea rows={3} {...control('address')} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <input type="email" {...control('email')} />
          </Field>
          <Field label="Teléfono" error={errors.phone?.message}>
            <input {...control('phone')} />
          </Field>
        </div>
      </fieldset>
      <fieldset disabled={save.isPending}>
        <legend>Impuesto y pago</legend>
        <div className="form-grid">
          <Field label="Nombre del impuesto" error={errors.tax_label?.message}>
            <input {...control('tax_label')} placeholder="IVA" />
          </Field>
          <Field label="Tasa (%)" error={errors.tax_rate_thousandths?.message}>
            <input inputMode="decimal" {...control('tax_rate_thousandths')} />
          </Field>
          <Field label="Días para pagar" error={errors.payment_terms_days?.message}>
            <input inputMode="numeric" {...control('payment_terms_days')} />
          </Field>
        </div>
      </fieldset>
      <fieldset disabled={save.isPending}>
        <legend>Numeración</legend>
        <div className="form-grid">
          <Field label="Prefijo de presupuestos" error={errors.quote_prefix?.message}>
            {/* The clash shows under the other prefix, so changing this one checks both. */}
            <input
              {...register('quote_prefix', { deps: ['invoice_prefix'] })}
              aria-invalid={Boolean(errors.quote_prefix)}
            />
          </Field>
          <Field label="Prefijo de facturas" error={errors.invoice_prefix?.message}>
            <input {...control('invoice_prefix')} />
          </Field>
        </div>
      </fieldset>
      {formError && <p className="form-error">{formError}</p>}
      <div className="form-actions">
        <Button type="submit" disabled={save.isPending}>
          Guardar
        </Button>
      </div>
    </form>
  )
}

export function SettingsPage() {
  const { data: settings, isError } = useSettings()
  // A failed refetch keeps the data, and so the form with what is being typed.
  if (!settings) return isError ? <LoadError /> : <Loading />
  return (
    <div className="settings">
      <PageHeader title="Ajustes" />
      {!settings.company_name && (
        <p className="notice">Escribe el nombre de la empresa. Aparecerá en tus presupuestos y facturas.</p>
      )}
      <Panel>
        <SettingsForm settings={settings} />
        {settings.updated_by_name && settings.updated_at && (
          <Facts items={[['Último cambio', signed(settings.updated_by_name, settings.updated_at)]]} />
        )}
      </Panel>
    </div>
  )
}
