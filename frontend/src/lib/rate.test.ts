import { describe, expect, it } from 'vitest'
import { parseRate, rateText } from './rate'

describe('parseRate', () => {
  it.each([
    ['16', 16000],
    ['8,875', 8875],
    ['8.875', 8875],
    ['8,5', 8500],
    [' 0,001 ', 1],
    ['0', 0],
    ['100', 100000],
    ['8,8755', null],
    ['100,001', null],
    ['150', null],
    ['-1', null],
    ['abc', null],
    ['', null],
  ])('reads "%s" as %s', (text, thousandths) => {
    expect(parseRate(text)).toBe(thousandths)
  })
})

describe('rateText', () => {
  it.each([
    [8875, '8,875'],
    [16000, '16'],
    [8500, '8,5'],
    [1, '0,001'],
    [0, '0'],
  ])('writes %s as "%s"', (thousandths, text) => {
    expect(rateText(thousandths)).toBe(text)
  })
})
