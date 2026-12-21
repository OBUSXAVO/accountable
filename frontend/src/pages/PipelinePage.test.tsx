// Dragging needs real layout, which jsdom does not have: the end-to-end tests drag the
// cards in Chrome. These cover what the board shows and the actions around the cards.
import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi'
import { renderApp } from '../test/render'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
})

describe('PipelinePage', () => {
  it('shows the open totals and one column per stage', async () => {
    renderApp('/pipeline')
    expect(await screen.findByTestId('board-value')).toHaveTextContent('US$ 70.000')
    expect(screen.getByTestId('board-expected')).toHaveTextContent('US$ 41.000')
    expect(screen.getByTestId('board-late')).toHaveTextContent('1')
    expect(screen.getByTestId('column-count-new')).toHaveTextContent('1')
    expect(screen.getByTestId('column-total-won')).toHaveTextContent('Últimos 30 días')
    expect(within(screen.getByTestId('column-qualified')).getByText('Suelta aquí un acuerdo')).toBeInTheDocument()
    expect(within(screen.getByTestId('column-proposal')).getByText(/Retrasado/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Valor abierto por etapa' })).toBeInTheDocument()
  })

  it('adds a deal in the stage of its column', async () => {
    renderApp('/pipeline')
    const column = await screen.findByTestId('column-negotiation')
    await userEvent.click(within(column).getByRole('button', { name: /Añadir acuerdo/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Nuevo acuerdo' })
    expect(await within(dialog).findByLabelText('Etapa')).toHaveValue('negotiation')
    expect(within(dialog).getByLabelText('Probabilidad (%)')).toHaveValue('75')
  })

  it('adds a deal from the header, in the first stage', async () => {
    renderApp('/pipeline')
    await userEvent.click(await screen.findByRole('button', { name: 'Nuevo acuerdo' }))
    expect(await within(await screen.findByRole('dialog')).findByLabelText('Etapa')).toHaveValue('new')
  })

  it('opens a deal with a click on its card', async () => {
    renderApp('/pipeline')
    await userEvent.click(within(await screen.findByTestId('card-2')).getByText('Acme, Ana López'))
    expect(await screen.findByRole('heading', { name: 'Licencias anuales' })).toBeInTheDocument()
  })

  it('opens a deal with Enter on its card', async () => {
    renderApp('/pipeline')
    const card = await screen.findByRole('button', { name: /^Migración a la nube/ })
    fireEvent.keyDown(card, { key: 'Enter', code: 'Enter' })
    expect(await screen.findByRole('heading', { name: 'Migración a la nube' })).toBeInTheDocument()
    expect(api.writes()).toEqual([])
  })

  it('shows an error when the board cannot load', async () => {
    api.fail('GET', '/pipeline', 500, 'boom')
    renderApp('/pipeline')
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los datos')
  })
})
