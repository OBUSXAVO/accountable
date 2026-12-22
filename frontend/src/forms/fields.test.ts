import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { applyServerError, blank } from './fields'

describe('applyServerError', () => {
  it('puts known fields under their input and returns the rest', () => {
    const setError = vi.fn()
    const error = new ApiError(422, 'x', { name: 'Obligatorio', other: 'Algo más' })
    expect(applyServerError(error, setError, ['name'])).toBe('Algo más')
    expect(setError).toHaveBeenCalledWith('name', { type: 'server', message: 'Obligatorio' })
  })

  it('puts a nested field in its place when it knows the list', () => {
    const setError = vi.fn()
    const error = new ApiError(422, 'x', { 'lines.0.description': 'Obligatorio', 'other.0': 'Algo más' })
    expect(applyServerError(error, setError, ['lines'])).toBe('Algo más')
    expect(setError).toHaveBeenCalledExactlyOnceWith('lines.0.description', { type: 'server', message: 'Obligatorio' })
  })

  it('returns the message of any other error', () => {
    expect(applyServerError(new ApiError(500, 'El servidor falló'), vi.fn(), [])).toBe('El servidor falló')
    expect(applyServerError('raro', vi.fn(), [])).toBe('No se pudo guardar')
  })
})

describe('blank', () => {
  it('turns empty text into null and trims the rest', () => {
    expect(blank('  ')).toBeNull()
    expect(blank(' Ana ')).toBe('Ana')
  })
})
