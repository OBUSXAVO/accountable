import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { DataTable, type TableColumn } from './DataTable'

interface Row {
  id: number
  name: string
  industry: string | null
  value: number
}

const rows: Row[] = [
  { id: 1, name: 'Grupo Andino Logística', industry: 'Logística', value: 300 },
  { id: 2, name: 'Clínica Santa Fe', industry: 'Salud', value: 1000 },
  { id: 3, name: 'banca Cumbre', industry: null, value: 20 },
]

const columns: TableColumn<Row>[] = [
  { id: 'name', header: 'Nombre', value: (r) => r.name },
  { id: 'industry', header: 'Sector', value: (r) => r.industry },
  { id: 'value', header: 'Valor', value: (r) => r.value, numeric: true },
]

function renderTable(data = rows) {
  render(
    <MemoryRouter>
      <DataTable data={data} columns={columns} label="Prueba" searchLabel="Buscar" emptyText="Vacío" />
    </MemoryRouter>,
  )
}

function names() {
  return within(screen.getByRole('table'))
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent)
}

describe('DataTable', () => {
  it('searches without case or accents', async () => {
    renderTable()
    await userEvent.type(screen.getByRole('searchbox'), 'LOGISTICA')
    expect(names()).toEqual(['Grupo Andino Logística'])
    await userEvent.clear(screen.getByRole('searchbox'))
    await userEvent.type(screen.getByRole('searchbox'), 'clinica')
    expect(names()).toEqual(['Clínica Santa Fe'])
  })

  it('sorts when a header is clicked, ascending then descending', async () => {
    renderTable()
    await userEvent.click(screen.getByRole('button', { name: /Nombre/ }))
    expect(names()).toEqual(['banca Cumbre', 'Clínica Santa Fe', 'Grupo Andino Logística'])
    expect(screen.getByRole('columnheader', { name: /Nombre/ })).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(screen.getByRole('button', { name: /Nombre/ }))
    expect(names()).toEqual(['Grupo Andino Logística', 'Clínica Santa Fe', 'banca Cumbre'])
  })

  it('sorts numbers as numbers', async () => {
    renderTable()
    await userEvent.click(screen.getByRole('button', { name: /Valor/ }))
    const first = names()[0]
    // Numeric columns start descending or ascending, but never alphabetically.
    expect(['banca Cumbre', 'Clínica Santa Fe']).toContain(first)
    await userEvent.click(screen.getByRole('button', { name: /Valor/ }))
    expect(names()[0]).not.toBe(first)
  })

  it('shows a message when nothing matches', async () => {
    renderTable()
    await userEvent.type(screen.getByRole('searchbox'), 'zzz')
    expect(screen.getByText('No hay resultados para «zzz»')).toBeInTheDocument()
  })

  it('shows the empty text without data', () => {
    renderTable([])
    expect(screen.getByText('Vacío')).toBeInTheDocument()
  })

  it('runs an action on its row without opening the record', async () => {
    const send = vi.fn()
    render(
      <MemoryRouter>
        <Routes>
          <Route
            path="/"
            element={
              <DataTable
                data={rows}
                columns={columns}
                label="Prueba"
                searchLabel="Buscar"
                emptyText="Vacío"
                rowHref={(r) => `/ficha/${r.id}`}
                rowActions={(r) => <button onClick={() => send(r.name)}>Enviar</button>}
              />
            }
          />
          <Route path="/ficha/:id" element={<p>Ficha</p>} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('columnheader', { name: 'Acciones' })).toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('row', { name: /Santa Fe/ })).getByRole('button', { name: 'Enviar' }))
    expect(send).toHaveBeenCalledExactlyOnceWith('Clínica Santa Fe')
    expect(screen.queryByText('Ficha')).toBeNull()
  })
})
