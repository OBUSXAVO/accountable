// The Supabase Auth client: who is signed in on this browser. Only signing in goes to
// Supabase from here; the data always comes from our own API.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type Auth = SupabaseClient['auth']

/** Where the session is kept in localStorage. The end-to-end tests fill it in directly. */
export const STORAGE_KEY = 'accountable-session'

let auth: Promise<Auth> | undefined

async function connect(): Promise<Auth> {
  const response = await fetch('/api/config')
  if (!response.ok) throw new Error('The server did not give its settings')
  const { supabase_url, supabase_publishable_key } = await response.json()
  return createClient(supabase_url, supabase_publishable_key, { auth: { storageKey: STORAGE_KEY } }).auth
}

/** One client for the whole app. A failed attempt is forgotten, so it can be tried again. */
export function getAuth(): Promise<Auth> {
  auth ??= connect().catch((error) => {
    auth = undefined
    throw error
  })
  return auth
}

export async function accessToken(): Promise<string | null> {
  const { data } = await (await getAuth()).getSession()
  return data.session?.access_token ?? null
}

let leaving = false

/** Whether the person chose to sign out, and not that the session expired. */
export const leftOnPurpose = () => leaving

export async function leave(): Promise<void> {
  leaving = true
  await signOut()
}

/** Only this browser: the person may still be working on another one. */
export async function signOut(): Promise<void> {
  await (await getAuth()).signOut({ scope: 'local' })
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'El email o la contraseña no son correctos.',
  email_not_confirmed: 'Tu cuenta todavía no está confirmada. Avisa a quien administra Accountable.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
}

/** Returns the message to show, or null once signed in. */
export async function signIn(email: string, password: string): Promise<string | null> {
  const { error } = await (await getAuth()).signInWithPassword({ email, password })
  if (!error) {
    leaving = false
    return null
  }
  return MESSAGES[error.code ?? ''] ?? 'No se pudo iniciar sesión. Comprueba tu conexión e inténtalo de nuevo.'
}
