import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useDeals } from '../api/queries'
import type { Deal } from '../api/types'
import { Button } from '../components/Button'
import { LateChip, StageChip } from '../components/Chips'
import { DataTable, type TableColumn } from '../components/DataTable'
import { DeleteRecord } from '../components/DeleteRecord'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { DealForm } from '../forms/DealForm'
import { dmy, money, percent } from '../lib/format'
import { STAGES, stageInfo } from '../lib/stages'

export function DealsPage() {
  const deals = useDeals()
  const [editing, setEditing] = useState<Deal | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Deal | null>(null)

  const columns = useMemo<TableColumn<Deal>[]>(
    () => [
      {
        id: 'name',
        header: 'Nombre',
        value: (d) => d.name,
        cell: (d) => (
          <Link className="cell-main" to={`/acuerdos/${d.id}`}>
            {d.name}
          </Link>
        ),
      },
      {
        id: 'organization',
        header: 'Organización',
        value: (d) => d.organization_name,
        cell: (d) => <Link to={`/organizaciones/${d.organization_id}`}>{d.organization_name}</Link>,
      },
      {
        id: 'contact',
        header: 'Contacto',
        value: (d) => d.contact_name,
        cell: (d) => <Link to={`/contactos/${d.contact_id}`}>{d.contact_name}</Link>,
      },
      {
        id: 'stage',
        header: 'Etapa',
        // Sorting by stage follows the pipeline order; searching uses the name.
        value: (d) => `${STAGES.findIndex((s) => s.id === d.stage)} ${stageInfo(d.stage).name}`,
        cell: (d) => <StageChip stage={d.stage} />,
      },
      { id: 'value', header: 'Valor', value: (d) => d.value, numeric: true, cell: (d) => money(d.value) },
      {
        id: 'probability',
        header: 'Probabilidad',
        value: (d) => d.probability,
        numeric: true,
        cell: (d) => percent(d.probability),
      },
      {
        id: 'expected',
        header: 'Ingresos esperados',
        value: (d) => d.expected,
        numeric: true,
        cell: (d) => money(d.expected),
      },
      {
        id: 'close_date',
        header: 'Cierre',
        value: (d) => d.close_date,
        searchable: false,
        cell: (d) => (
          <span className={d.is_late ? 'close-cell late' : 'close-cell'}>
            <span className="num">{dmy(d.close_date)}</span>
            <LateChip deal={d} withDate={false} />
          </span>
        ),
      },
    ],
    [],
  )

  return (
    <>
      <PageHeader title="Acuerdos">
        <Button icon="plus" onClick={() => setEditing('new')}>
          Nuevo acuerdo
        </Button>
      </PageHeader>
      <section className="panel">
        {deals.isPending ? (
          <Loading />
        ) : deals.isError ? (
          <LoadError />
        ) : (
          <DataTable
            label="Acuerdos"
            data={deals.data}
            columns={columns}
            searchLabel="Buscar acuerdos"
            emptyText="Todavía no hay acuerdos."
            rowHref={(d) => `/acuerdos/${d.id}`}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        )}
      </section>
      {editing && <DealForm deal={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <DeleteRecord kind="deals" id={deleting.id} name={deleting.name} onClose={() => setDeleting(null)} />
      )}
    </>
  )
}
