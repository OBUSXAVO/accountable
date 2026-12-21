import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useOrganizations, useSaveContact } from '../api/queries'
import type { Contact, ContactDetail, ContactStatus } from '../api/types'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { useToast } from '../components/Toast'
import { CONTACT_STATUSES } from '../lib/stages'
import { applyServerError, blank, Field } from './fields'

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

const schema = z.object({
  first_name: z.string().trim().min(1, 'Este campo es obligatorio').max(100, 'Máximo 100 caracteres'),
  last_name: z.string().max(100, 'Máximo 100 caracteres'),
  email: z
    .string()
    .trim()
    .refine((v) => v === '' || EMAIL_RE.test(v), 'Escribe un email válido, por ejemplo ana@empresa.com'),
  phone: z.string().max(50, 'Máximo 50 caracteres'),
  job_title: z.string().max(150, 'Máximo 150 caracteres'),
  organization_id: z.string(),
  status: z.enum(['lead', 'qualified', 'customer']),
})

type Values = z.infer<typeof schema>

function initialValues(contact: Contact | undefined, defaultOrganizationId: number | undefined): Values {
  const orgId = contact ? contact.organization_id : defaultOrganizationId
  return {
    first_name: contact?.first_name ?? '',
    last_name: contact?.last_name ?? '',
    email: contact?.email ?? '',
    phone: contact?.phone ?? '',
    job_title: contact?.job_title ?? '',
    organization_id: orgId ? String(orgId) : '',
    status: contact?.status ?? 'lead',
  }
}

export function ContactForm({
  contact,
  defaultOrganizationId,
  onClose,
  onSaved,
}: {
  contact?: Contact
  defaultOrganizationId?: number
  onClose: () => void
  onSaved?: (saved: ContactDetail) => void
}) {
  const save = useSaveContact()
  const organizations = useOrganizations()
  const toast = useToast()
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: initialValues(contact, defaultOrganizationId),
  })
  const errorOf = (name: keyof Values) => errors[name]?.message

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      const saved = await save.mutateAsync({
        id: contact?.id,
        data: {
          first_name: values.first_name.trim(),
          last_name: blank(values.last_name),
          email: blank(values.email),
          phone: blank(values.phone),
          job_title: blank(values.job_title),
          organization_id: values.organization_id ? Number(values.organization_id) : null,
          status: values.status as ContactStatus,
        },
      })
      toast('Contacto guardado')
      onSaved?.(saved)
      onClose()
    } catch (error) {
      setFormError(applyServerError(error, setError, Object.keys(schema.shape)))
    }
  })

  const title = contact ? 'Editar contacto' : 'Nuevo contacto'
  if (organizations.isPending) {
    return (
      <Modal title={title} onClose={onClose}>
        <p className="muted">Cargando…</p>
      </Modal>
    )
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label="Nombre" error={errorOf('first_name')}>
            <input {...register('first_name')} aria-invalid={Boolean(errors.first_name)} />
          </Field>
          <Field label="Apellidos" error={errorOf('last_name')}>
            <input {...register('last_name')} />
          </Field>
          <Field label="Email" error={errorOf('email')}>
            <input type="email" {...register('email')} aria-invalid={Boolean(errors.email)} />
          </Field>
          <Field label="Teléfono" error={errorOf('phone')}>
            <input type="tel" {...register('phone')} />
          </Field>
          <Field label="Cargo" error={errorOf('job_title')}>
            <input {...register('job_title')} />
          </Field>
          <Field label="Estado" error={errorOf('status')}>
            <select {...register('status')}>
              {CONTACT_STATUSES.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Organización" error={errorOf('organization_id')} wide>
            <select {...register('organization_id')}>
              <option value="">Sin organización</option>
              {(organizations.data ?? []).map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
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
