import { describe, expect, it } from 'vitest'
import {
  centsText,
  dm,
  dmy,
  initials,
  money,
  moneyCents,
  moneyShort,
  parseCents,
  percent,
  quantityText,
  relativeDay,
} from './format'

describe('money', () => {
  it('groups thousands with a dot, even with four digits', () => {
    expect(money(12500)).toBe('US$ 12.500')
    expect(money(9500)).toBe('US$ 9.500')
    expect(money(0)).toBe('US$ 0')
  })
})

describe('quantityText', () => {
  it('leaves out the zeros at the end', () => {
    expect([100, 150, 33, 1, 150000].map(quantityText)).toEqual(['1', '1,5', '0,33', '0,01', '1500'])
    expect([100, 150, 33, 1, 150000].map((n) => parseCents(quantityText(n)))).toEqual([100, 150, 33, 1, 150000])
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

describe('amounts with cents', () => {
  it.each([
    [4950, 'US$ 49,50'],
    [125000, 'US$ 1.250,00'],
    [5, 'US$ 0,05'],
    [0, 'US$ 0,00'],
    [1_000_000_000, 'US$ 10.000.000,00'],
  ])('shows %i as %s', (cents, text) => expect(moneyCents(cents)).toBe(text))

  it.each([
    ['49,50', 4950],
    ['49.50', 4950],
    ['49,5', 4950],
    ['1250', 125000],
    ['1.250', 125000],
    ['1 250', 125000],
    ['1.250,50', 125050],
    [' 1.250.000,05 ', 125000005],
    ['1,250', null],
    ['1,250.50', null],
    ['0.125', null],
    ['0,50', 50],
    ['49,505', null],
    ['12.50,00', null],
    ['-5', null],
    ['abc', null],
    [',50', null],
    ['', null],
  ])('reads "%s" as %s', (text, cents) => expect(parseCents(text)).toBe(cents))

  it.each([0, 5, 4950, 125050, 1_000_000_000])('reads back what it puts in a field: %i', (cents) =>
    expect(parseCents(centsText(cents))).toBe(cents),
  )

  it('fills a field without thousands separators', () => expect(centsText(125050)).toBe('1250,50'))
})
