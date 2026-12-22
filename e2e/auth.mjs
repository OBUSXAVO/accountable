// A stand-in for Supabase Auth, for the end-to-end tests and the UI checks: it signs real
// tokens with a key made on the spot, so the app verifies them exactly as in production.
import { generateKeyPairSync, randomUUID, sign } from 'node:crypto'
import { createServer } from 'node:http'

export const AUTH_PORT = 8102
export const AUTH_URL = `http://localhost:${AUTH_PORT}`
/** Only this server accepts it, for either of its two people. */
export const TEST_PASSWORD = 'solo-para-pruebas'

const PEOPLE = {
  'ana.ruiz@example.com': { id: '11111111-1111-4111-8111-111111111111', user_metadata: {} },
  'luis@example.com': { id: '22222222-2222-4222-8222-222222222222', user_metadata: { full_name: 'Luis Vega' } },
}

const HOUR = 3600
const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' })
const jwks = { keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'e2e', alg: 'ES256', use: 'sig' }] }
const refreshTokens = new Map()

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')

function accessToken(email) {
  const { id, user_metadata } = PEOPLE[email]
  const now = Math.floor(Date.now() / 1000)
  const claims = { iss: `${AUTH_URL}/auth/v1`, aud: 'authenticated', sub: id, email, user_metadata }
  const body = `${encode({ alg: 'ES256', typ: 'JWT', kid: 'e2e' })}.${encode({ ...claims, iat: now, exp: now + HOUR })}`
  const signature = sign('sha256', Buffer.from(body), { key: privateKey, dsaEncoding: 'ieee-p1363' })
  return `${body}.${signature.toString('base64url')}`
}

function session(email) {
  const refresh_token = randomUUID()
  refreshTokens.set(refresh_token, email)
  return {
    access_token: accessToken(email),
    refresh_token,
    token_type: 'bearer',
    expires_in: HOUR,
    expires_at: Math.floor(Date.now() / 1000) + HOUR,
    user: { ...PEOPLE[email], email, aud: 'authenticated', app_metadata: {}, created_at: '2026-01-01T00:00:00Z' },
  }
}

function answer(url, body) {
  if (url.pathname === '/auth/v1/.well-known/jwks.json') return [200, jwks]
  if (url.pathname === '/auth/v1/logout') return [204]
  if (url.pathname !== '/auth/v1/token') return [404, { message: 'Not found' }]
  const email =
    url.searchParams.get('grant_type') === 'refresh_token'
      ? refreshTokens.get(body.refresh_token)
      : body.password === TEST_PASSWORD && body.email in PEOPLE && body.email
  return email ? [200, session(email)] : [400, { code: 'invalid_credentials', message: 'Invalid login credentials' }]
}

export function startAuth() {
  const server = createServer(async (request, response) => {
    let text = ''
    for await (const chunk of request) text += chunk
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': request.headers['access-control-request-headers'] ?? '*',
      'Access-Control-Allow-Methods': 'GET, POST',
      'Access-Control-Expose-Headers': '*',
      // As Supabase does: without it, the client does not read the error codes.
      'X-Supabase-Api-Version': '2024-01-01',
    }
    const [status, body] =
      request.method === 'OPTIONS' ? [204] : answer(new URL(request.url, AUTH_URL), text ? JSON.parse(text) : {})
    response.writeHead(status, { ...cors, ...(body && { 'Content-Type': 'application/json' }) })
    response.end(body && JSON.stringify(body))
  })
  server.listen(AUTH_PORT, '127.0.0.1')
  return server
}
