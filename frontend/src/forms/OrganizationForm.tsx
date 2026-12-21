import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useSaveOrganization } from '../api/queries'
import type { Organization, OrganizationDetail } from '../api/types'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { useToast } from '../components/Toast'
import { INDUSTRIES } from '../lib/stages'
import { applyServerError, blank, Field } from './fields'

const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(:\d+)?(\/\S*)?$/i

const schema = z.object({
  name: z.string().trim().min(1, 'Este campo es obligatorio').max(200, 'Máximo 200 caracteres'),
  website: z
    .string()
    .trim()
    .refine((v) => v === '' || URL_RE.test(v), 'Escribe una dirección web válida, por ejemplo https://empresa.com'),
  industry: z.string(),
  notes: z.string(),
})

type Values = z.infer<typeof schema>

export function OrganizationForm({
  organization,
  onClose,
  onSaved,
}: {
  organization?: Organization
  onClose: () => void
  onSaved?: (saved: OrganizationDetail) => void
}) {
  const save = useSaveOrganization()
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
      name: organization?.name ?? '',
      website: organization?.website ?? '',
      industry: organization?.industry ?? '',
      notes: organization?.notes ?? '',
    },
  })

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const saved = await save.mutateAsync({
        id: organization?.id,
        data: {
          name: values.name,
          website: blank(values.website),
          industry: blank(values.industry),
          notes: blank(values.notes),
        },
      })
      toast('Organización guardada')
      onSaved?.(saved)
      onClose()
    } catch (error) {
      setFormError(applyServerError(error, setError, Object.keys(schema.shape)))
    }
  })

  return (
    <Modal title={organization ? 'Editar organización' : 'Nueva organización'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Nombre" error={errors.name?.message} wide>
            <input {...register('name')} aria-invalid={Boolean(errors.name)} />
          </Field>
          <Field label="Sitio web" error={errors.website?.message}>
            <input {...register('website')} placeholder="https://empresa.com" aria-invalid={Boolean(errors.website)} />
          </Field>
          <Field label="Sector" error={errors.industry?.message}>
            <select {...register('industry')}>
              <option value="">Sin sector</option>
              {INDUSTRIES.map((industry) => (
                <option key={industry}>{industry}</option>
              ))}
            </select>
          </Field>
          <Field label="Notas" error={errors.notes?.message} wide>
            <textarea rows={3} {...register('notes')} />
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
