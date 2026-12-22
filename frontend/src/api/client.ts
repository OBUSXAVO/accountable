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

interface Session {
  token: () => Promise<string | null>
  /** The API did not accept the token. */
  rejected: () => void
}

let session: Session | null = null

/** SessionGate connects the signed-in session, and every request carries its token. */
export function connectSession(next: Session | null) {
  session = next
}

async function requestHeaders(hasBody: boolean): Promise<Record<string, string> | undefined> {
  const headers: Record<string, string> = {}
  if (hasBody) headers['Content-Type'] = 'application/json'
  const token = await session?.token()
  if (token) headers.Authorization = `Bearer ${token}`
  return Object.keys(headers).length > 0 ? headers : undefined
}

interface Options {
  method?: string
  body?: unknown
}

async function request(path: string, options: Options = {}): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      headers: await requestHeaders(options.body !== undefined),
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw new ApiError(0, 'No hay conexión con el servidor')
  }
  if (response.status === 401) session?.rejected()
  if (!response.ok) throw await parseError(response)
  return response
}

export async function api<T>(path: string, options?: Options): Promise<T> {
  const response = await request(path, options)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** Save a file from the API. A plain link would not carry the session. */
export async function download(path: string, filename: string): Promise<void> {
  const response = await request(path)
  const file = await response.blob().catch(() => {
    throw new ApiError(0, 'No hay conexión con el servidor')
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
