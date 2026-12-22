import {
  columnFilteringFeature,
  constructFilterFn,
  constructSortFn,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowSortingFeature,
  sortFn_basic,
  tableFeatures,
  useTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Icon } from './Icon'
import { IconButton } from './Button'

/** Lowercase and without accents, so "logistica" finds "Logística". */
export function normalize(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

const includesLoose = constructFilterFn({
  ...filterFn_includesString,
  resolveFilterValue: normalize,
  resolveDataValue: normalize,
})

const textEs = constructSortFn({
  sort: (a, b) => String(a ?? '').localeCompare(String(b ?? ''), 'es', { sensitivity: 'base', numeric: true }),
})

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesLoose },
})

type Features = typeof features
type CellValue = string | number | null

export interface TableColumn<T> {
  id: string
  header: string
  /** Used to search and to sort. */
  value: (row: T) => string | number | null
  cell?: (row: T) => ReactNode
  numeric?: boolean
  searchable?: boolean
  width?: string
}

export function DataTable<T extends { id: number }>({
  data,
  columns,
  searchLabel,
  emptyText,
  rowHref,
  rowActions,
  onEdit,
  onDelete,
  toolbar,
  label,
}: {
  data: T[]
  columns: TableColumn<T>[]
  searchLabel: string
  emptyText: string
  rowHref?: (row: T) => string
  /** Buttons of its own for each row, before the ones to edit and delete. */
  rowActions?: (row: T) => ReactNode
  onEdit?: (row: T) => void
  onDelete?: (row: T) => void
  toolbar?: ReactNode
  label: string
}) {
  const navigate = useNavigate()
  const [globalFilter, setGlobalFilter] = useState('')
  const [sorting, setSorting] = useState<{ id: string; desc: boolean }[]>([])

  const columnDefs = useMemo<ColumnDef<Features, T, CellValue>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        header: column.header,
        accessorFn: column.value,
        sortFn: column.numeric ? sortFn_basic : textEs,
        sortUndefined: 'last',
        enableGlobalFilter: column.searchable ?? !column.numeric,
        cell: (ctx: { row: { original: T } }) =>
          column.cell ? column.cell(ctx.row.original) : column.value(ctx.row.original),
      })) as unknown as ColumnDef<Features, T, CellValue>[],
    [columns],
  )

  const table = useTable({
    features,
    columns: columnDefs,
    data,
    state: { globalFilter, sorting },
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    globalFilterFn: includesLoose,
    getColumnCanGlobalFilter: (column: { columnDef: { enableGlobalFilter?: boolean } }) =>
      column.columnDef.enableGlobalFilter !== false,
  } as never) as ReturnType<typeof useTable<Features, T>>

  const rows = table.getRowModel().rows
  const byId = new Map(columns.map((c) => [c.id, c]))
  const hasActions = Boolean(rowActions || onEdit || onDelete)

  return (
    <div className="data-table">
      <div className="table-toolbar">
        <label className="search-box">
          <Icon name="search" size={16} />
          <span className="visually-hidden">{searchLabel}</span>
          <input
            type="search"
            placeholder={searchLabel}
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
          />
        </label>
        {toolbar}
      </div>
      <div className="table-scroll">
        <table aria-label={label}>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const column = byId.get(header.column.id)!
                  const sorted = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      className={column.numeric ? 'num-col' : undefined}
                      style={{ width: column.width }}
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
                    >
                      <button type="button" className="sort-btn" onClick={header.column.getToggleSortingHandler()}>
                        {column.header}
                        <Icon
                          name={sorted === 'asc' ? 'up' : sorted === 'desc' ? 'down' : 'sort'}
                          size={14}
                          className={sorted ? 'sort-icon on' : 'sort-icon'}
                        />
                      </button>
                    </th>
                  )
                })}
                {hasActions && (
                  <th className="actions-col">
                    <span className="visually-hidden">Acciones</span>
                  </th>
                )}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => {
              const href = rowHref?.(row.original)
              return (
                <tr
                  key={row.id}
                  className={href ? 'clickable' : undefined}
                  onClick={(event) => {
                    if (!href || (event.target as HTMLElement).closest('button, a, input')) return
                    navigate(href)
                  }}
                >
                  {row.getAllCells().map((cell) => {
                    const column = byId.get(cell.column.id)!
                    return (
                      <td key={cell.id} className={column.numeric ? 'num-col num' : undefined}>
                        <table.FlexRender cell={cell} />
                      </td>
                    )
                  })}
                  {hasActions && (
                    <td className="actions-col">
                      {rowActions?.(row.original)}
                      {onEdit && <IconButton icon="edit" label="Editar" onClick={() => onEdit(row.original)} />}
                      {onDelete && (
                        <IconButton
                          icon="trash"
                          label="Eliminar"
                          className="danger"
                          onClick={() => onDelete(row.original)}
                        />
                      )}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="table-empty">{globalFilter ? `No hay resultados para «${globalFilter}»` : emptyText}</p>
        )}
      </div>
    </div>
  )
}
