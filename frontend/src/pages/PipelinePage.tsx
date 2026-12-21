import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useQueryClient } from '@tanstack/react-query'
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { keys, useMoveDeal, usePipeline } from '../api/queries'
import type { Deal, Pipeline, Stage } from '../api/types'
import { Button } from '../components/Button'
import { LateChip } from '../components/Chips'
import { Icon } from '../components/Icon'
import { LoadError, Loading } from '../components/Layout'
import { useToast } from '../components/Toast'
import { DealForm } from '../forms/DealForm'
import { dm, dmy, money, moneyShort } from '../lib/format'
import { boardTotals, columnIds, moveCard, neighbours } from '../lib/pipeline'
import { OPEN_STAGES, STAGES, stageInfo, tint } from '../lib/stages'

const COLUMN_PREFIX = 'column-'

export function PipelinePage() {
  const query = usePipeline()
  const [adding, setAdding] = useState<Stage | null>(null)

  if (query.isPending) return <Loading />
  if (query.isError) return <LoadError />
  const totals = boardTotals(query.data)

  return (
    <>
      <div className="pipeline-head">
        <h1>Pipeline</h1>
        <div className="kpi">
          Valor abierto
          <b className="num" data-testid="board-value">
            {money(totals.value)}
          </b>
        </div>
        <div className="kpi">
          Ingresos esperados
          <b className="num" data-testid="board-expected">
            {money(totals.expected)}
          </b>
        </div>
        <div className="kpi">
          Retrasados
          <b className={totals.late ? 'num late' : 'num'} data-testid="board-late">
            {totals.late}
          </b>
        </div>
        <Button icon="plus" className="push-right" onClick={() => setAdding('new')}>
          Nuevo acuerdo
        </Button>
      </div>
      <div className="proportion" aria-label="Valor abierto por etapa" role="img">
        {OPEN_STAGES.map((stage) =>
          totals.columns[stage.id].value > 0 ? (
            <div
              key={stage.id}
              title={`${stage.name}: ${money(totals.columns[stage.id].value)}`}
              style={{ flex: totals.columns[stage.id].value, background: stage.color }}
            />
          ) : null,
        )}
      </div>
      <Board pipeline={query.data} onAdd={setAdding} />
      {adding && <DealForm defaults={{ stage: adding }} onClose={() => setAdding(null)} />}
    </>
  )
}

function Board({ pipeline, onAdd }: { pipeline: Pipeline; onAdd: (stage: Stage) => void }) {
  const client = useQueryClient()
  const move = useMoveDeal()
  const toast = useToast()
  const [items, setItems] = useState(() => columnIds(pipeline))
  const [activeId, setActiveId] = useState<number | null>(null)
  const start = useRef<{ stage: Stage; index: number } | null>(null)
  const movedRecently = useRef(false)
  // The keyboard sensor keeps the options it started with, so it reads the columns through a ref.
  const itemsRef = useRef(items)
  useLayoutEffect(() => {
    itemsRef.current = items
  })

  // Follow the server (or the optimistic cache) when it changes and no card is in the air.
  // Adjusted while rendering, as React recommends, so a dropped card never shows its old
  // place for a frame before the optimistic cache arrives.
  const [shownPipeline, setShownPipeline] = useState(pipeline)
  if (pipeline !== shownPipeline && activeId === null) {
    setShownPipeline(pipeline)
    setItems(columnIds(pipeline))
  }

  const dealsById = useMemo(() => {
    const map = new Map<number, Deal>()
    for (const column of pipeline.columns) for (const deal of column.deals) map.set(deal.id, deal)
    return map
  }, [pipeline])
  const totals = boardTotals(pipeline)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: columnKeyboardCoordinates,
      // Space picks a card up; Enter on a resting card opens it.
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] },
    }),
  )

  // Left and right jump to the next column; up and down move within the column.
  function columnKeyboardCoordinates(
    ...[event, args]: Parameters<KeyboardCoordinateGetter>
  ): ReturnType<KeyboardCoordinateGetter> {
    if (event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return sortableKeyboardCoordinates(event, args)
    event.preventDefault()
    const { active, droppableRects } = args.context
    if (!active) return undefined
    const stage = containerOf(active.id, itemsRef.current)
    const index = STAGES.findIndex((s) => s.id === stage) + (event.code === 'ArrowRight' ? 1 : -1)
    const next = STAGES[index]
    const rect = next && droppableRects.get(COLUMN_PREFIX + next.id)
    if (!rect) return undefined
    return { x: rect.left, y: rect.top }
  }

  function containerOf(id: UniqueIdentifier, current = items): Stage | undefined {
    if (typeof id === 'string' && id.startsWith(COLUMN_PREFIX)) return id.slice(COLUMN_PREFIX.length) as Stage
    return STAGES.find((s) => current[s.id].includes(id as number))?.id
  }

  function describe(id: UniqueIdentifier | undefined): string {
    if (id === undefined) return 'ninguna columna'
    const stage = containerOf(id)
    if (!stage) return 'ninguna columna'
    const position = typeof id === 'number' ? items[stage].indexOf(id) + 1 : items[stage].length
    return `la columna ${stageInfo(stage).name}, posición ${Math.max(position, 1)}`
  }

  const nameOf = (id: UniqueIdentifier) => dealsById.get(id as number)?.name ?? 'la tarjeta'

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Has tomado «${nameOf(active.id)}».`,
    onDragOver: ({ active, over }) => `«${nameOf(active.id)}» está sobre ${describe(over?.id)}.`,
    onDragEnd: ({ active, over }) =>
      over ? `«${nameOf(active.id)}» se soltó en ${describe(over.id)}.` : `«${nameOf(active.id)}» vuelve a su sitio.`,
    onDragCancel: ({ active }) => `Movimiento cancelado. «${nameOf(active.id)}» vuelve a su sitio.`,
  }

  function onDragStart({ active }: DragStartEvent) {
    const stage = containerOf(active.id)!
    start.current = { stage, index: items[stage].indexOf(active.id as number) }
    setActiveId(active.id as number)
  }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over || movedRecently.current) return
    setItems((current) => {
      // Work from the latest state: several drag-over events can arrive before a render.
      const from = containerOf(active.id, current)
      const to = containerOf(over.id, current)
      if (!from || !to || from === to) return current
      const fromIds = current[from].filter((id) => id !== active.id)
      const toIds = current[to].filter((id) => id !== active.id)
      const overIndex = toIds.indexOf(over.id as number)
      const translated = active.rect.current.translated
      const below = translated && translated.top > over.rect.top + over.rect.height / 2
      const index = overIndex >= 0 ? overIndex + (below ? 1 : 0) : toIds.length
      toIds.splice(index, 0, active.id as number)
      // The layout shifts after a move; ignore collisions until the next frame so
      // the card does not bounce back and forth between two columns.
      movedRecently.current = true
      requestAnimationFrame(() => {
        movedRecently.current = false
      })
      return { ...current, [from]: fromIds, [to]: toIds }
    })
  }

  function onDragEnd({ active, over }: DragEndEvent) {
    const id = active.id as number
    const stage = containerOf(id)
    if (!over || !stage) {
      onDragCancel()
      return
    }
    let ids = items[stage]
    if (typeof over.id === 'number' && over.id !== id && containerOf(over.id) === stage) {
      ids = arrayMove(ids, ids.indexOf(id), ids.indexOf(over.id))
    }
    const index = ids.indexOf(id)
    const from = start.current
    setItems({ ...items, [stage]: ids })
    setActiveId(null)
    if (from && from.stage === stage && from.index === index) return

    // Optimistic: the board and its totals change right away.
    void client.cancelQueries({ queryKey: keys.pipeline })
    const previous = client.getQueryData<Pipeline>(keys.pipeline)
    client.setQueryData<Pipeline>(keys.pipeline, (current) => (current ? moveCard(current, id, stage, index) : current))
    const deal = dealsById.get(id)
    move.mutate(
      { id, data: { stage, ...neighbours(ids, id) } },
      {
        onSuccess: () => {
          if (deal && deal.stage !== stage) toast(`«${deal.name}» movido a ${stageInfo(stage).name}`)
        },
        onError: (error) => {
          if (previous) client.setQueryData(keys.pipeline, previous)
          toast(`No se pudo mover el acuerdo: ${error.message}`, 'error')
        },
      },
    )
  }

  function onDragCancel() {
    setActiveId(null)
    setItems(columnIds(pipeline))
  }

  const active = activeId !== null ? dealsById.get(activeId) : undefined

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Pulsa intro para abrir el acuerdo. Para moverlo, pulsa espacio, muévelo con las flechas y pulsa espacio otra vez para soltarlo, o escape para cancelar.',
        },
      }}
    >
      <div className="board">
        {STAGES.map((stage) => (
          <Column
            key={stage.id}
            stage={stage.id}
            ids={items[stage.id]}
            dealsById={dealsById}
            totals={totals.columns[stage.id]}
            onAdd={onAdd}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {active ? (
          <CardBody deal={active} compact={!stageInfo(containerOf(active.id) ?? active.stage).open} lifted />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

function Column({
  stage,
  ids,
  dealsById,
  totals,
  onAdd,
}: {
  stage: Stage
  ids: number[]
  dealsById: Map<number, Deal>
  totals: { count: number; value: number; expected: number }
  onAdd: (stage: Stage) => void
}) {
  const info = stageInfo(stage)
  const { setNodeRef } = useDroppable({ id: COLUMN_PREFIX + stage })
  const deals = ids.map((id) => dealsById.get(id)).filter(Boolean) as Deal[]

  return (
    <section
      className={info.open ? 'column' : 'column closed'}
      style={{ background: tint(info.color, info.open ? 0.2 : 0.12) }}
      aria-label={`Columna ${info.name}`}
      data-testid={`column-${stage}`}
    >
      <header className="column-head">
        <div className="column-title">
          <span>{info.name}</span>
          <span className="num" data-testid={`column-count-${stage}`}>
            {ids.length}
          </span>
        </div>
        <div className="column-sub" data-testid={`column-total-${stage}`}>
          {info.open ? (
            <>
              <span className="num">{moneyShort(totals.value)}</span>, esperado{' '}
              <span className="num">{moneyShort(totals.expected)}</span>
            </>
          ) : (
            <>
              Últimos 30 días, <span className="num">{moneyShort(totals.value)}</span>
            </>
          )}
        </div>
      </header>
      <SortableContext id={stage} items={ids} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="column-cards">
          {deals.map((deal) => (
            <SortableCard key={deal.id} deal={deal} compact={!info.open} />
          ))}
          {deals.length === 0 && <p className="column-empty">Suelta aquí un acuerdo</p>}
        </div>
      </SortableContext>
      {info.open && (
        <button
          type="button"
          className="add-deal"
          onClick={() => onAdd(stage)}
          aria-label={`Añadir acuerdo en ${info.name}`}
        >
          <Icon name="plus" size={14} />
          Añadir acuerdo
        </button>
      )}
    </section>
  )
}

function SortableCard({ deal, compact }: { deal: Deal; compact: boolean }) {
  const navigate = useNavigate()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, active } =
    useSortable({
      id: deal.id,
      attributes: { roleDescription: 'tarjeta arrastrable' },
    })
  const style = { transform: CSS.Translate.toString(transform), transition }

  if (isDragging) {
    // The gap where the card will land.
    return <div ref={setNodeRef} style={style} className={compact ? 'card-gap compact' : 'card-gap'} />
  }

  return (
    <div
      ref={(node) => {
        setNodeRef(node)
        setActivatorNodeRef(node)
      }}
      style={style}
      {...attributes}
      {...listeners}
      // The same role and tab stop dnd-kit gives, written out so they are plain to see.
      role="button"
      tabIndex={0}
      aria-label={`${deal.name}, ${deal.organization_name}, ${money(deal.value)}`}
      className="card-shell"
      data-testid={`card-${deal.id}`}
      onClick={(event) => {
        if (!(event.target as HTMLElement).closest('a')) navigate(`/acuerdos/${deal.id}`)
      }}
      onKeyDown={(event) => {
        if (active) return // the keyboard sensor handles keys while a card is in the air
        if (event.key === 'Enter') navigate(`/acuerdos/${deal.id}`)
        else listeners?.onKeyDown?.(event)
      }}
    >
      <CardBody deal={deal} compact={compact} />
    </div>
  )
}

function CardBody({ deal, compact, lifted }: { deal: Deal; compact: boolean; lifted?: boolean }) {
  return (
    <div className={['card', compact ? 'compact' : '', lifted ? 'lifted' : ''].join(' ')}>
      <Link to={`/acuerdos/${deal.id}`} className="card-name" tabIndex={-1}>
        {deal.name}
      </Link>
      <div className="card-org">
        {compact ? deal.organization_name : `${deal.organization_name}, ${deal.contact_name}`}
      </div>
      <div className="card-row">
        <span className="num">{money(deal.value)}</span>
        {deal.is_late ? (
          <LateChip deal={deal} />
        ) : (
          <span className="num muted card-date">{compact ? dm(deal.close_date) : dmy(deal.close_date)}</span>
        )}
      </div>
    </div>
  )
}
