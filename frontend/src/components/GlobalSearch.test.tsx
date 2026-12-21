import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { installFakeApi } from '../test/fakeApi'
import { renderApp } from '../test/render'

let api: ReturnType<typeof installFakeApi>
beforeEach(() => {
  api = installFakeApi()
  renderApp('/pipeline')
})

const box = () => screen.getByRole('combobox', { name: 'Buscar en todo' })
const chosen = () => screen.getByRole('option', { selected: true })

describe('GlobalSearch', () => {
  it('groups the results by kind and opens one with a click', async () => {
    await userEvent.type(box(), 'a')
    const contacts = await screen.findByRole('group', { name: 'Contactos' })
    expect(screen.getByRole('group', { name: 'Organizaciones' })).toBeInTheDocument()
    await userEvent.click(within(contacts).getByRole('option', { name: /Ana López/ }))
    expect(await screen.findByRole('heading', { name: /Ana López/ })).toBeInTheDocument()
    expect(box()).toHaveValue('')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('works with the keyboard alone, going round at both ends', async () => {
    await userEvent.type(box(), 'a')
    await screen.findByRole('listbox')
    expect(chosen()).toHaveTextContent('Acme')
    await userEvent.keyboard('{ArrowUp}')
    expect(chosen()).toHaveTextContent('Licencias anuales')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(chosen()).toHaveTextContent('Ana López')
    expect(box()).toHaveAttribute('aria-activedescendant', chosen().id)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await userEvent.type(box(), 'n')
    await screen.findByRole('listbox')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(await screen.findByRole('heading', { name: /Ana López/ })).toBeInTheDocument()
  })

  it('says when nothing matches', async () => {
    await userEvent.type(box(), 'zzz')
    expect(await screen.findByText('No hay resultados para «zzz»')).toBeInTheDocument()
  })

  it('says when the search fails', async () => {
    api.fail('GET', '/search', 500, 'boom')
    await userEvent.type(box(), 'x')
    expect(await screen.findByText('No se pudo buscar. Inténtalo de nuevo.')).toBeInTheDocument()
  })
})
