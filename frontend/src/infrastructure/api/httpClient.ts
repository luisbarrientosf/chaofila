import { UnauthorizedError } from '@/domain'

/** Error HTTP de la API con el mensaje que devolvió el backend. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  accessToken?: string
}

/** Cliente JSON mínimo sobre `fetch` para la API de Chao Fila!. */
export class HttpClient {
  private readonly baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '')
  }

  async request<T>(path: string, { method = 'GET', body, accessToken }: RequestOptions = {}) {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`

    let response: Response
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new ApiError(0, 'No pudimos conectar con el servidor')
    }

    const data: unknown = await response.json().catch(() => null)
    if (response.ok) return data as T

    const message = errorMessage(data) ?? `Error ${response.status}`
    if (response.status === 401) throw new UnauthorizedError(message)
    throw new ApiError(response.status, message)
  }
}

function errorMessage(data: unknown): string | undefined {
  if (!data || typeof data !== 'object' || !('message' in data)) return undefined
  const { message } = data as { message: unknown }
  if (Array.isArray(message)) return message.join('. ')
  return typeof message === 'string' ? message : undefined
}
