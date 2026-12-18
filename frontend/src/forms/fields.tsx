import type { ReactNode } from 'react'
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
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
  children: ReactNode
}) {
  return (
    <label className={wide ? 'field wide' : 'field'}>
      {label}
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
    </label>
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

export const blank = (value: string) => (value.trim() === '' ? null : value.trim())
