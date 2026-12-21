import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider, useToast } from './Toast'

function Trigger({ text, kind }: { text: string; kind?: 'ok' | 'error' }) {
  const toast = useToast()
  return (
    <button type="button" onClick={() => toast(text, kind)}>
      {text}
    </button>
  )
}

afterEach(() => vi.useRealTimers())

describe('Toast', () => {
  it('goes away by itself, an error later than a confirmation', () => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <Trigger text="Guardado" />
        <Trigger text="Falló" kind="error" />
      </ToastProvider>,
    )
    act(() => screen.getByRole('button', { name: 'Guardado' }).click())
    act(() => screen.getByRole('button', { name: 'Falló' }).click())
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('GuardadoFalló')
    expect(status.querySelector('.toast-error')).toHaveTextContent('Falló')

    act(() => vi.advanceTimersByTime(3000))
    expect(status).toHaveTextContent('Falló')
    expect(status).not.toHaveTextContent('Guardado')
    act(() => vi.advanceTimersByTime(3000))
    expect(status).toBeEmptyDOMElement()
  })
})
