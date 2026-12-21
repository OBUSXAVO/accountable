import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { keys } from '../api/queries'
import type { Dashboard } from '../api/types'
import { dashboard } from '../test/data'
import { installFakeApi } from '../test/fakeApi'
import { renderApp, renderWithData } from '../test/render'
import { DashboardPage } from './DashboardPage'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
})

describe('DashboardPage', () => {
  it('shows the figures, the follow-ups and the recent activity', async () => {
    renderApp('/')
    expect(await screen.findByTestId('open-expected')).toHaveTextContent('US$ 41.000')
    expect(
      screen.getByText('Diciembre lleva US$ 5.000 ganados. Hay 1 acuerdo retrasado por revisar.'),
    ).toBeInTheDocument()
    expect(screen.getByText('50 %')).toBeInTheDocument()
    expect(screen.getByTestId('overdue-followups')).toHaveClass('late')

    const followups = screen.getByTestId('followups')
    expect(within(followups).getAllByRole('listitem')).toHaveLength(2)
    expect(within(followups).getByText('Vencido 16/12')).toBeInTheDocument()
    expect(within(followups).getByRole('link', { name: 'Ana López' })).toHaveAttribute('href', '/contactos/1')

    const recent = screen.getByTestId('recent-activity')
    expect(within(recent).getAllByRole('listitem')).toHaveLength(3)
    expect(within(recent).getAllByRole('link', { name: 'Licencias anuales' })[0]).toHaveAttribute('href', '/acuerdos/2')
  })

  it('ticks a follow-up as done', async () => {
    renderApp('/')
    const box = await screen.findByRole('checkbox', { name: 'Marcar como hecho: Llamada de seguimiento con Ana' })
    await userEvent.click(box)
    expect(await screen.findByText('Seguimiento hecho')).toBeInTheDocument()
    await waitFor(() => expect(api.writes()).toEqual(['PUT /activities/1']))
  })

  it('handles an empty dashboard', () => {
    const empty: Dashboard = {
      ...dashboard,
      won_this_month: 0,
      win_rate: null,
      overdue_followups: 0,
      late_deals: 0,
      followups: [],
      recent_activity: [],
    }
    renderWithData(<DashboardPage />, [[keys.dashboard, empty]])
    expect(screen.getByText('Diciembre todavía no tiene acuerdos ganados.')).toBeInTheDocument()
    expect(screen.getByText('Sin cierres')).toBeInTheDocument()
    expect(screen.getByTestId('overdue-followups')).not.toHaveClass('late')
    expect(screen.getByText(/No hay seguimientos vencidos/)).toBeInTheDocument()
    expect(screen.getByText('Todavía no hay actividad.')).toBeInTheDocument()
  })

  it('shows an error when the figures cannot load', async () => {
    api.fail('GET', '/dashboard', 500, 'boom')
    renderApp('/')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los datos')
  })
})

describe('Layout', () => {
  it('marks the current section and moves between sections', async () => {
    renderApp('/')
    const nav = screen.getByRole('navigation', { name: 'Secciones' })
    expect(within(nav).getByRole('link', { name: 'Dashboard' })).toHaveClass('on')
    await userEvent.click(within(nav).getByRole('link', { name: 'Pipeline' }))
    expect(within(nav).getByRole('link', { name: 'Pipeline' })).toHaveClass('on')
    expect(within(nav).getByRole('link', { name: 'Dashboard' })).not.toHaveClass('on')
  })

  it('says a page that does not exist', () => {
    renderApp('/no-existe')
    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver al dashboard' })).toHaveAttribute('href', '/')
  })
})
