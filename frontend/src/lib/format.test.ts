import { describe, expect, it } from 'vitest'
import { dm, dmy, initials, money, moneyShort, percent, relativeDay } from './format'

describe('money', () => {
  it('groups thousands with a dot, even with four digits', () => {
    expect(money(12500)).toBe('US$ 12.500')
    expect(money(9500)).toBe('US$ 9.500')
    expect(money(0)).toBe('US$ 0')
  })
})

describe('moneyShort', () => {
  it('abbreviates millions and thousands', () => {
    expect(moneyShort(1_640_000)).toBe('US$ 1,64 M')
    expect(moneyShort(1_200_000)).toBe('US$ 1,2 M')
    expect(moneyShort(2_000_000)).toBe('US$ 2 M')
    expect(moneyShort(85_000)).toBe('US$ 85 k')
    expect(moneyShort(900)).toBe('US$ 900')
  })
})

describe('dates', () => {
  it('formats as dd/mm/aaaa', () => {
    expect(dmy('2026-12-18')).toBe('18/12/2026')
    expect(dmy('2026-12-18T10:30:00')).toBe('18/12/2026')
    expect(dm('2026-01-05')).toBe('05/01')
  })

  it('describes days relative to today', () => {
    expect(relativeDay('2026-12-18', '2026-12-18')).toBe('hoy')
    expect(relativeDay('2026-12-17T09:00:00', '2026-12-18')).toBe('ayer')
    expect(relativeDay('2026-12-16', '2026-12-18')).toBe('hace 2 días')
    expect(relativeDay('2026-12-23', '2026-12-18')).toBe('en 5 días')
    expect(relativeDay('2026-12-19', '2026-12-18')).toBe('mañana')
  })

  it('counts in months after 30 days', () => {
    expect(relativeDay('2026-11-10', '2026-12-18')).toBe('hace 1 mes')
    expect(relativeDay('2026-09-01', '2026-12-18')).toBe('hace 4 meses')
  })
})

it('formats percentages with a space', () => {
  expect(percent(75)).toBe('75 %')
})

describe('initials', () => {
  it.each([
    ['Luis Vega', 'LV'],
    ['María del Mar Gil', 'MG'],
    ['ana.ruiz@acme.com', 'AR'],
    ['ana@acme.com', 'A'],
  ])('%s -> %s', (name, expected) => expect(initials(name)).toBe(expected))
})
