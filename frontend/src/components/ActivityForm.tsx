import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useCreateActivity, useToday, useUpdateActivity } from '../api/queries'
import type { Activity } from '../api/types'
import { applyServerError, Field } from '../forms/fields'
import { ACTIVITY_TYPES } from '../lib/stages'
import { Button } from './Button'
import { useToast } from './Toast'

const schema = z.object({
  type: z.enum(['note', 'call', 'email']),
  description: z.string().trim().min(1, 'Escribe qué ha pasado'),
  occurred_at: z.string().min(1, 'Elige la fecha'),
  follow_up_date: z.string(),
})

type Values = z.infer<typeof schema>

/** "Registrar actividad" on a contact or a deal, or the edit form of an existing activity. */
export function ActivityForm({
  contactId,
  dealId,
  activity,
  onDone,
}: {
  contactId?: number
  dealId?: number
  activity?: Activity
  onDone?: () => void
}) {
  const today = useToday()
  if (!today.data) return <p className="muted">Cargando…</p>
  return (
    <ActivityFormInner contactId={contactId} dealId={dealId} activity={activity} onDone={onDone} today={today.data} />
  )
}

function ActivityFormInner({
  contactId,
  dealId,
  activity,
  onDone,
  today,
}: {
  contactId?: number
  dealId?: number
  activity?: Activity
  onDone?: () => void
  today: string
}) {
  const create = useCreateActivity()
  const update = useUpdateActivity()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const defaults: Values = {
    type: (activity?.type as Values['type']) ?? 'note',
    description: activity?.description ?? '',
    occurred_at: activity ? activity.occurred_at.slice(0, 10) : today,
    follow_up_date: activity?.follow_up_date ?? '',
  }
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults })

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    const data = {
      type: values.type,
      description: values.description.trim(),
      occurred_at: values.occurred_at,
      follow_up_date: values.follow_up_date || null,
    }
    try {
      if (activity) {
        await update.mutateAsync({ id: activity.id, data })
        toast('Actividad guardada')
      } else {
        await create.mutateAsync({ ...data, contact_id: dealId ? null : contactId, deal_id: dealId ?? null })
        toast('Actividad registrada')
        reset({ ...defaults, type: values.type })
      }
      onDone?.()
    } catch (error) {
      setFormError(applyServerError(error, setError, Object.keys(schema.shape)))
    }
  })

  const busy = create.isPending || update.isPending
  return (
    <form
      className="activity-form"
      onSubmit={submit}
      noValidate
      aria-label={activity ? 'Editar actividad' : 'Registrar actividad'}
    >
      <div className="segmented" role="radiogroup" aria-label="Tipo">
        {ACTIVITY_TYPES.map((t) => (
          <label key={t.id} className="seg-option">
            <input type="radio" value={t.id} {...register('type')} />
            <span>{t.name}</span>
          </label>
        ))}
      </div>
      <Field label="Descripción" error={errors.description?.message} wide>
        <textarea rows={2} {...register('description')} aria-invalid={Boolean(errors.description)} />
      </Field>
      <div className="activity-dates">
        <Field label="Fecha" error={errors.occurred_at?.message}>
          <input type="date" {...register('occurred_at')} />
        </Field>
        <Field label="Seguimiento (opcional)" error={errors.follow_up_date?.message}>
          <input type="date" {...register('follow_up_date')} />
        </Field>
        <Button type="submit" disabled={busy}>
          {activity ? 'Guardar' : 'Registrar'}
        </Button>
      </div>
      {formError && <p className="form-error">{formError}</p>}
    </form>
  )
}
