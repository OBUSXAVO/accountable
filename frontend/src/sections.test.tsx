// Quotes, invoices and bills bring their own pages, panels and blocks. These tests bring some made up.
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DealDetail, OrganizationDetail } from './api/types'
import * as sections from './sections'
import { installFakeApi } from './test/fakeApi'
import { renderApp } from './test/render'

vi.mock('./sections', () => ({ MONEY_PAGES: [], MONEY_BLOCKS: [], DEAL_PANELS: [], ORGANIZATION_PANELS: [] }))

beforeEach(() => {
  installFakeApi()
  for (const list of Object.values(sections)) list.length = 0
})

const moneyButton = () => screen.queryByRole('button', { name: 'Dinero' })

describe('sections', () => {
  it('shows nothing about money while there is nothing to show', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Embudo de ventas' })).toBeInTheDocument()
    expect(moneyButton()).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Dinero' })).toBeNull()
  })

  it('opens the money pages from a menu in the top bar', async () => {
    // Two routes that exist, in place of the pages to come.
    sections.MONEY_PAGES.push({ to: '/productos', label: 'Presupuestos' }, { to: '/ajustes', label: 'Facturas' })
    renderApp('/pipeline')
    const button = moneyButton()!
    expect(button).not.toHaveClass('on')
    await userEvent.click(button)
    expect(screen.getByRole('link', { name: 'Facturas' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('link', { name: 'Facturas' })).toBeNull()
    expect(button).toHaveFocus()

    await userEvent.click(button)
    await userEvent.click(screen.getByRole('link', { name: 'Presupuestos' }))
    expect(await screen.findByRole('heading', { name: 'Productos' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Facturas' })).toBeNull()
    expect(button).toHaveClass('on')
  })

  it('marks the menu on the detail of one of its pages, but not on a page that only starts the same', async () => {
    sections.MONEY_PAGES.push({ to: '/productos', label: 'Presupuestos' })
    const { unmount } = renderApp('/productos/1')
    expect(moneyButton()).toHaveClass('on')
    unmount()
    renderApp('/productos-antiguos')
    expect(moneyButton()).not.toHaveClass('on')
  })

  it('shows the panels of a deal and of an organization, and the blocks of the dashboard', async () => {
    sections.DEAL_PANELS.push(({ deal }: { deal: DealDetail }) => <p>Panel de {deal.name}</p>)
    sections.ORGANIZATION_PANELS.push(({ organization }: { organization: OrganizationDetail }) => (
      <p>Panel de {organization.name}</p>
    ))
    sections.MONEY_BLOCKS.push(() => <p>Lo que nos deben</p>)
    const deal = renderApp('/acuerdos/2')
    expect(await screen.findByText('Panel de Licencias anuales')).toBeInTheDocument()
    deal.unmount()
    const organization = renderApp('/organizaciones/1')
    expect(await screen.findByText('Panel de Acme')).toBeInTheDocument()
    organization.unmount()
    renderApp('/')
    const money = await screen.findByRole('region', { name: 'Dinero' })
    expect(within(money).getByText('Lo que nos deben')).toBeInTheDocument()
  })
})
