import { screen, waitFor } from '@testing-library/react'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { installFakeApi, PASSWORD } from '../test/fakeApi'
import { STORAGE_KEY } from './session'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/acuerdos')
  api = installFakeApi()
})

async function signIn(password = PASSWORD) {
  await userEvent.type(await screen.findByLabelText('Email'), 'luis@acme.com')
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

function sentTokens() {
  return vi
    .mocked(fetch)
    .mock.calls.filter(([url]) => String(url).startsWith('/api/') && url !== '/api/config')
    .map(([, init]) => (init?.headers as Record<string, string> | undefined)?.Authorization)
}

describe('SessionGate', () => {
  it('shows only the sign-in screen, and asks for no data, until someone signs in', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(sentTokens()).toEqual([])
  })

  it('goes to the page that was asked for, and sends the token with every request', async () => {
    render(<App />)
    await signIn()
    expect(await screen.findByRole('heading', { name: 'Acuerdos' })).toBeInTheDocument()
    await waitFor(() => expect(sentTokens().length).toBeGreaterThan(1))
    expect(new Set(sentTokens())).toEqual(new Set(['Bearer a.test.token']))
  })

  it('explains a wrong password and missing fields', async () => {
    render(<App />)
    await userEvent.click(await screen.findByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Escribe tu email')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu contraseña')).toBeInTheDocument()
    await signIn('otra')
    expect(await screen.findByText('El email o la contraseña no son correctos.')).toBeInTheDocument()
  })

  it('signs out from the menu under the initials', async () => {
    render(<App />)
    await signIn()
    const button = await screen.findByRole('button', { name: 'Tu cuenta: Luis Vega' })
    expect(button).toHaveTextContent('LV')
    await userEvent.click(button)
    expect(screen.getByText('luis@acme.com')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByText('luis@acme.com')).not.toBeInTheDocument()
    expect(button).toHaveFocus()
    await userEvent.click(button)
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    expect(await screen.findByRole('heading', { name: 'Inicia sesión' })).toBeInTheDocument()
    expect(screen.queryByText(/ha caducado/)).not.toBeInTheDocument()
  })

  it('goes back to the sign-in screen when the API no longer accepts the session', async () => {
    render(<App />)
    await signIn()
    await screen.findByRole('heading', { name: 'Acuerdos' })
    api.fail('GET', '/pipeline', 401, 'Tu sesión no es válida')
    await userEvent.click(screen.getByRole('link', { name: 'Pipeline' }))
    expect(await screen.findByText(/Tu sesión ha caducado/)).toBeInTheDocument()
  })

  it('says that the session expired when Supabase does not renew it', async () => {
    render(<App />)
    await signIn()
    await screen.findByRole('heading', { name: 'Acuerdos' })
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...session, expires_at: 1 }))
    await userEvent.click(screen.getByRole('link', { name: 'Pipeline' }))
    expect(await screen.findByText(/Tu sesión ha caducado/)).toBeInTheDocument()
  })

  it('says so when the server is down', async () => {
    api.fail('GET', '/config', 500, 'boom')
    vi.resetModules()
    const { default: FreshApp } = await import('../App')
    render(<FreshApp />)
    expect(await screen.findByText('No se pudieron cargar los datos')).toBeInTheDocument()
  })
})
