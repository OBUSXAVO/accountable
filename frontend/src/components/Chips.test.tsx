import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LateChip } from './Chips'
import { ConfirmDelete, impactText } from './ConfirmDelete'

describe('LateChip', () => {
  it('shows only when the API marks the deal as late', () => {
    const { rerender } = render(<LateChip deal={{ is_late: true, close_date: '2026-12-10' }} />)
    expect(screen.getByText('Retrasado 10/12')).toBeInTheDocument()
    // The frontend never decides lateness from the date itself.
    rerender(<LateChip deal={{ is_late: false, close_date: '2020-01-01' }} />)
    expect(screen.queryByText(/Retrasado/)).toBeNull()
  })
})

describe('ConfirmDelete', () => {
  it('shows the counts it receives', () => {
    render(
      <ConfirmDelete
        name="Acme"
        impact={{ contacts: 3, deals: 2, activities: 14 }}
        onConfirm={() => {}}
        onClose={() => {}}
      />,
    )
    expect(screen.getByText('¿Eliminar «Acme»?')).toBeInTheDocument()
    expect(screen.getByText(/También se eliminarán 3 contactos, 2 acuerdos y 14 actividades\./)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeEnabled()
  })

  it('words single items and empty impacts', () => {
    expect(impactText({ contacts: 0, deals: 1, activities: 0 })).toBe('También se eliminará 1 acuerdo.')
    expect(impactText({ contacts: 0, deals: 0, activities: 2 })).toBe('También se eliminarán 2 actividades.')
    expect(impactText({ contacts: 0, deals: 0, activities: 0 })).toBe(
      'No hay registros vinculados que se vayan a eliminar.',
    )
  })
})
