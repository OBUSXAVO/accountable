import { describe, expect, it } from 'vitest'
import type { Deal, Pipeline, Stage } from '../api/types'
import { STAGES } from './stages'
import { boardTotals, columnIds, moveCard, neighbours } from './pipeline'

let nextId = 1
function deal(stage: Stage, value: number, probability: number, extra: Partial<Deal> = {}): Deal {
  return {
    id: nextId++,
    name: `D${nextId}`,
    organization_id: 1,
    organization_name: 'Acme',
    contact_id: 1,
    contact_name: 'Ana',
    stage,
    value,
    probability,
    expected: (value * probability) / 100,
    close_date: '2027-01-31',
    position: nextId,
    is_open: stage !== 'won' && stage !== 'lost',
    is_late: false,
    ...extra,
  }
}

function board(): Pipeline {
  nextId = 1
  const byStage: Record<Stage, Deal[]> = {
    new: [deal('new', 10000, 10)],
    qualified: [deal('qualified', 20000, 25)],
    proposal: [deal('proposal', 40000, 50), deal('proposal', 8000, 60, { is_late: true, close_date: '2026-12-01' })],
    negotiation: [],
    won: [deal('won', 50000, 100)],
    lost: [deal('lost', 9000, 0)],
  }
  return {
    today: '2026-12-18',
    closed_since: '2026-11-18',
    columns: STAGES.map((s) => ({ stage: s.id, deals: byStage[s.id] })),
  }
}

describe('boardTotals', () => {
  it('adds up open deals only, and every column on its own', () => {
    const totals = boardTotals(board())
    expect(totals.value).toBe(78000)
    expect(totals.expected).toBe(1000 + 5000 + 20000 + 4800)
    expect(totals.late).toBe(1)
    expect(totals.columns.proposal).toEqual({ count: 2, value: 48000, expected: 24800 })
    expect(totals.columns.won).toEqual({ count: 1, value: 50000, expected: 50000 })
    expect(totals.columns.negotiation).toEqual({ count: 0, value: 0, expected: 0 })
  })

  it('changes as soon as a card moves', () => {
    const start = board()
    const proposalId = start.columns[2].deals[0].id
    const moved = moveCard(start, proposalId, 'negotiation', 0)
    const totals = boardTotals(moved)
    expect(totals.columns.proposal.count).toBe(1)
    expect(totals.columns.negotiation).toEqual({ count: 1, value: 40000, expected: 30000 })
    expect(totals.expected).toBe(1000 + 5000 + 4800 + 30000)
    expect(totals.value).toBe(78000)
  })

  it('takes a won deal out of the open totals', () => {
    const start = board()
    const id = start.columns[0].deals[0].id
    const totals = boardTotals(moveCard(start, id, 'won', 0))
    expect(totals.value).toBe(68000)
    expect(totals.columns.won.count).toBe(2)
  })
})

describe('moveCard', () => {
  it('applies the stage probability and the close date when closing', () => {
    const start = board()
    const late = start.columns[2].deals[1]
    const moved = moveCard(start, late.id, 'won', 0)
    const card = moved.columns[4].deals[0]
    expect(card).toMatchObject({
      stage: 'won',
      probability: 100,
      close_date: '2026-12-18',
      is_late: false,
      is_open: false,
    })
  })

  it('keeps the probability when the card stays in its column', () => {
    const start = board()
    const [first, second] = start.columns[2].deals
    const moved = moveCard(start, second.id, 'proposal', 0)
    expect(moved.columns[2].deals.map((d) => d.id)).toEqual([second.id, first.id])
    expect(moved.columns[2].deals[0].probability).toBe(60)
  })
})

describe('neighbours', () => {
  it('finds the cards around a dropped card', () => {
    expect(neighbours([1, 2, 3], 2)).toEqual({ before_id: 1, after_id: 3 })
    expect(neighbours([5, 1, 2], 5)).toEqual({ before_id: null, after_id: 1 })
    expect(neighbours([1, 2, 5], 5)).toEqual({ before_id: 2, after_id: null })
    expect(neighbours([5], 5)).toEqual({ before_id: null, after_id: null })
  })

  it('works on the ids of a board', () => {
    const ids = columnIds(board())
    expect(ids.proposal).toHaveLength(2)
    expect(ids.negotiation).toEqual([])
  })
})
