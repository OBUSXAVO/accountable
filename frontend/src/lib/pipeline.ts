import type { Deal, Pipeline, Stage } from '../api/types'
import { STAGES, stageInfo } from './stages'

export interface ColumnTotals {
  count: number
  value: number
  expected: number
}

export interface BoardTotals {
  value: number
  expected: number
  late: number
  columns: Record<Stage, ColumnTotals>
}

/** Totals of the board (open deals only) and of every column. */
export function boardTotals(pipeline: Pipeline): BoardTotals {
  const columns = {} as Record<Stage, ColumnTotals>
  const totals: BoardTotals = { value: 0, expected: 0, late: 0, columns }
  for (const column of pipeline.columns) {
    const sum: ColumnTotals = { count: column.deals.length, value: 0, expected: 0 }
    for (const deal of column.deals) {
      sum.value += deal.value
      sum.expected += deal.expected
    }
    columns[column.stage] = sum
    if (stageInfo(column.stage).open) {
      totals.value += sum.value
      totals.expected += sum.expected
      totals.late += column.deals.filter((d) => d.is_late).length
    }
  }
  return totals
}

/** The cards just above and below a card once it sits at `index` in `ids`. */
export function neighbours(ids: number[], movedId: number): { before_id: number | null; after_id: number | null } {
  const index = ids.indexOf(movedId)
  return {
    before_id: index > 0 ? ids[index - 1] : null,
    after_id: index >= 0 && index < ids.length - 1 ? ids[index + 1] : null,
  }
}

/**
 * The board right after dropping a card, before the server answers.
 * Mirrors the server rules: a new stage brings its probability, and closing
 * sets the close date to the server's today.
 */
export function moveCard(pipeline: Pipeline, dealId: number, toStage: Stage, toIndex: number): Pipeline {
  let moved: Deal | undefined
  const columns = pipeline.columns.map((column) => {
    const found = column.deals.find((d) => d.id === dealId)
    if (!found) return column
    moved = found
    return { ...column, deals: column.deals.filter((d) => d.id !== dealId) }
  })
  if (!moved) return pipeline

  let deal = moved
  if (deal.stage !== toStage) {
    const info = stageInfo(toStage)
    const closeDate = info.open ? deal.close_date : pipeline.today
    deal = {
      ...deal,
      stage: toStage,
      probability: info.probability,
      expected: (deal.value * info.probability) / 100,
      is_open: info.open,
      close_date: closeDate,
      is_late: info.open && closeDate < pipeline.today,
    }
  }
  const finalDeal = deal
  return {
    ...pipeline,
    columns: columns.map((column) => {
      if (column.stage !== toStage) return column
      const deals = [...column.deals]
      deals.splice(Math.max(0, Math.min(toIndex, deals.length)), 0, finalDeal)
      return { ...column, deals }
    }),
  }
}

export function emptyColumns(): Record<Stage, number[]> {
  return Object.fromEntries(STAGES.map((s) => [s.id, []])) as unknown as Record<Stage, number[]>
}

export function columnIds(pipeline: Pipeline): Record<Stage, number[]> {
  const ids = emptyColumns()
  for (const column of pipeline.columns) ids[column.stage] = column.deals.map((d) => d.id)
  return ids
}
