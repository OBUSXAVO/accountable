import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { useDeal } from '../api/queries'
import { ActivityForm } from '../components/ActivityForm'
import { Button } from '../components/Button'
import { LateChip, StageChip } from '../components/Chips'
import { DeleteRecord } from '../components/DeleteRecord'
import { authorship, BackLink, Facts } from '../components/Detail'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { Panel } from '../components/Panel'
import { Timeline } from '../components/Timeline'
import { DealForm } from '../forms/DealForm'
import { dmy, money, percent } from '../lib/format'
import { DEAL_PANELS } from '../sections'
import { NotFoundPage } from './NotFoundPage'

export function DealDetailPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const query = useDeal(id)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)

  if (query.isPending) return <Loading />
  if (query.error instanceof ApiError && query.error.status === 404) return <NotFoundPage what="Este acuerdo" />
  if (query.isError) return <LoadError />
  const deal = query.data

  return (
    <>
      <BackLink to="/acuerdos" label="Acuerdos" />
      <PageHeader title={deal.name}>
        <Button variant="secondary" icon="edit" onClick={() => setDialog('edit')}>
          Editar
        </Button>
        <Button variant="secondary" icon="trash" onClick={() => setDialog('delete')}>
          Eliminar
        </Button>
      </PageHeader>
      <section className="panel deal-highlights" aria-label="Resumen del acuerdo">
        <div>
          <span className="sub">Valor</span>
          <b className="num">{money(deal.value)}</b>
        </div>
        <div>
          <span className="sub">Ingresos esperados</span>
          <b className="num">{money(deal.expected)}</b>
        </div>
        <div>
          <span className="sub">Probabilidad</span>
          <b className="num" data-testid="deal-probability">
            {percent(deal.probability)}
          </b>
        </div>
        <div>
          <span className="sub">Etapa</span>
          <b>
            <StageChip stage={deal.stage} />
          </b>
        </div>
        <div>
          <span className="sub">{deal.is_open ? 'Cierre previsto' : 'Cerrado el'}</span>
          <b className={deal.is_late ? 'num late' : 'num'}>
            {dmy(deal.close_date)} <LateChip deal={deal} withDate={false} />
          </b>
        </div>
      </section>
      <div className="detail-grid">
        <div className="detail-main">
          <Panel title="Datos">
            <Facts
              items={[
                ['Organización', <Link to={`/organizaciones/${deal.organization_id}`}>{deal.organization_name}</Link>],
                ['Contacto principal', <Link to={`/contactos/${deal.contact_id}`}>{deal.contact_name}</Link>],
                ...authorship(deal),
              ]}
            />
          </Panel>
          {DEAL_PANELS.map((DealPanel, index) => (
            <DealPanel key={index} deal={deal} />
          ))}
        </div>
        <div className="detail-side">
          <Panel title="Registrar actividad">
            <ActivityForm dealId={deal.id} />
          </Panel>
          <Panel title="Línea de tiempo">
            <Timeline activities={deal.timeline} />
          </Panel>
        </div>
      </div>
      {dialog === 'edit' && <DealForm deal={deal} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && (
        <DeleteRecord
          kind="deals"
          id={deal.id}
          name={deal.name}
          onClose={() => setDialog(null)}
          onDeleted={() => navigate('/acuerdos')}
        />
      )}
    </>
  )
}
