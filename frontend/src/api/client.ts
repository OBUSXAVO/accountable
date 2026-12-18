export interface FieldMessage {
  field: string
  message: string
}

export class ApiError extends Error {
  status: number
  fields: Record<string, string>

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function parseError(response: Response): Promise<ApiError> {
  let body: unknown = null
  try {
    body = await response.json()
  } catch {
    // Not JSON: fall through to a generic message.
  }
  const detail = (body as { detail?: unknown } | null)?.detail
  if (response.status === 422 && Array.isArray(detail)) {
    const fields: Record<string, string> = {}
    for (const item of detail as FieldMessage[]) fields[item.field] = item.message
    return new ApiError(422, (detail as FieldMessage[])[0]?.message ?? 'Revisa los datos', fields)
  }
  if (typeof detail === 'string') return new ApiError(response.status, detail)
  if (response.status === 404) return new ApiError(404, 'No se encontró el registro')
  return new ApiError(response.status, 'No se pudo completar la operación. Inténtalo de nuevo.')
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor')
  }
  if (!response.ok) throw await parseError(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}
