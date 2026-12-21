import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import { useContacts, useOrganizations, useSaveDeal } from '../api/queries'
import type { Deal, DealDetail, Stage } from '../api/types'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { useToast } from '../components/Toast'
import { STAGES, stageInfo } from '../lib/stages'
import { applyServerError, Field } from './fields'

export const PROBABILITY_MESSAGE = 'La probabilidad debe ser un número entero entre 0 y 100'
const VALUE_MESSAGE = 'Escribe el valor en dólares, sin céntimos, por ejemplo 12500'

/** "12.500", "12 500" or "12500" -> 12500; anything else -> null. */
export function parseValue(text: string): number | null {
  const compact = text.trim().replace(/\s/g, '')
  if (/^\d+$/.test(compact)) return Number(compact)
  if (/^\d{1,3}(\.\d{3})+$/.test(compact)) return Number(compact.replace(/\./g, ''))
  return null
}

export function parseProbability(text: string): number | null {
  const trimmed = text.trim()
  if (!/^\d{1,3}$/.test(trimmed)) return null
  const value = Number(trimmed)
  return value <= 100 ? value : null
}

export const dealSchema = z.object({
  name: z.string().trim().min(1, 'Este campo es obligatorio').max(200, 'Máximo 200 caracteres'),
  organization_id: z.string().min(1, 'Elige una organización'),
  contact_id: z.string().min(1, 'Elige el contacto principal'),
  stage: z.enum(['new', 'qualified', 'proposal', 'negotiation', 'won', 'lost']),
  value: z.string().refine((v) => parseValue(v) !== null, VALUE_MESSAGE),
  probability: z.string().refine((v) => parseProbability(v) !== null, PROBABILITY_MESSAGE),
  close_date: z.string().min(1, 'Elige la fecha de cierre'),
})

type Values = z.infer<typeof dealSchema>
type Defaults = { stage?: Stage; organization_id?: number; contact_id?: number }

function initialValues(deal: Deal | undefined, defaults: Defaults = {}): Values {
  if (deal) {
    return {
      name: deal.name,
      organization_id: String(deal.organization_id),
      contact_id: String(deal.contact_id),
      stage: deal.stage,
      value: String(deal.value),
      probability: String(deal.probability),
      close_date: deal.close_date,
    }
  }
  const stage = defaults.stage ?? 'new'
  return {
    name: '',
    organization_id: String(defaults.organization_id ?? ''),
    contact_id: String(defaults.contact_id ?? ''),
    stage,
    value: '',
    probability: String(stageInfo(stage).probability),
    close_date: '',
  }
}

export function DealForm({
  deal,
  defaults,
  onClose,
  onSaved,
}: {
  deal?: Deal
  defaults?: Defaults
  onClose: () => void
  onSaved?: (saved: DealDetail) => void
}) {
  const save = useSaveDeal()
  const organizations = useOrganizations()
  const contacts = useContacts()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    control,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(dealSchema),
    defaultValues: initialValues(deal, defaults),
  })
  const errorOf = (name: keyof Values) => errors[name]?.message

  const organizationId = useWatch({ control, name: 'organization_id' })
  const orgContacts = (contacts.data ?? []).filter((c) => String(c.organization_id) === organizationId)

  // Only contacts of the chosen organization can be the main contact.
  useEffect(() => {
    if (!contacts.data) return
    const current = getValues('contact_id')
    if (current && !orgContacts.some((c) => String(c.id) === current)) setValue('contact_id', '')
  }, [organizationId, contacts.data]) // eslint-disable-line react-hooks/exhaustive-deps

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const saved = await save.mutateAsync({
        id: deal?.id,
        data: {
          name: values.name.trim(),
          organization_id: Number(values.organization_id),
          contact_id: Number(values.contact_id),
          stage: values.stage as Stage,
          value: parseValue(values.value)!,
          probability: parseProbability(values.probability),
          close_date: values.close_date,
        },
      })
      toast('Acuerdo guardado')
      onSaved?.(saved)
      onClose()
    } catch (error) {
      setFormError(applyServerError(error, setError, Object.keys(dealSchema.shape)))
    }
  })

  const title = deal ? 'Editar acuerdo' : 'Nuevo acuerdo'
  if (organizations.isPending || contacts.isPending) {
    return (
      <Modal title={title} onClose={onClose}>
        <p className="muted">Cargando…</p>
      </Modal>
    )
  }

  return (
    <Modal title={title} onClose={onClose} width={560}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Nombre" error={errorOf('name')} wide>
            <input {...register('name')} aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="Organización" error={errorOf('organization_id')}>
            <select {...register('organization_id')} aria-invalid={Boolean(errors.organization_id)}>
              <option value="">Elige una organización</option>
              {(organizations.data ?? []).map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Contacto principal"
            error={errorOf('contact_id')}
            hint={organizationId && orgContacts.length === 0 ? 'Esta organización no tiene contactos' : undefined}
          >
            <select {...register('contact_id')} disabled={!organizationId} aria-invalid={Boolean(errors.contact_id)}>
              <option value="">{organizationId ? 'Elige un contacto' : 'Elige antes la organización'}</option>
              {orgContacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Etapa" error={errorOf('stage')}>
            <select
              {...register('stage', {
                onChange: (event) =>
                  setValue('probability', String(stageInfo(event.target.value as Stage).probability)),
              })}
            >
              {STAGES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Fecha de cierre" error={errorOf('close_date')}>
            <input type="date" {...register('close_date')} aria-invalid={Boolean(errors.close_date)} />
          </Field>
          <Field label="Valor (US$)" error={errorOf('value')}>
            <input
              inputMode="numeric"
              {...register('value')}
              aria-invalid={Boolean(errors.value)}
              placeholder="12500"
            />
          </Field>
          <Field label="Probabilidad (%)" error={errorOf('probability')}>
            <input inputMode="numeric" {...register('probability')} aria-invalid={Boolean(errors.probability)} />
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
