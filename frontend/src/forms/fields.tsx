import { cloneElement, isValidElement, useId, type ReactElement } from 'react'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { z } from 'zod'
import { ApiError } from '../api/client'

export function Field({
  label,
  error,
  hint,
  wide,
  children,
}: {
  label: string
  error?: string
  hint?: string
  wide?: boolean
  children: ReactElement<{ id?: string; 'aria-describedby'?: string }>
}) {
  const id = useId()
  const messageId = `${id}-message`
  const control = isValidElement(children)
    ? cloneElement(children, { id, 'aria-describedby': error || hint ? messageId : undefined })
    : children
  return (
    <div className={wide ? 'field wide' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {control}
      {hint && !error && (
        <span className="field-hint" id={messageId}>
          {hint}
        </span>
      )}
      {error && (
        <span className="field-error" role="alert" id={messageId}>
          {error}
        </span>
      )}
    </div>
  )
}

/** Put the server's 422 messages under their fields; returns a message for anything else. */
export function applyServerError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  knownFields: string[],
): string | null {
  if (error instanceof ApiError && error.status === 422) {
    let leftover: string | null = null
    for (const [field, message] of Object.entries(error.fields)) {
      if (knownFields.includes(field)) setError(field as Path<T>, { type: 'server', message })
      else leftover = message
    }
    return leftover
  }
  return error instanceof Error ? error.message : 'No se pudo guardar'
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export const optionalEmail = z
  .string()
  .trim()
  .refine((v) => v === '' || EMAIL_RE.test(v), 'Escribe un email válido, por ejemplo ana@empresa.com')

export const blank = (value: string) => (value.trim() === '' ? null : value.trim())
