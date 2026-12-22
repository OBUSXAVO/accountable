import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { useOrganization } from '../api/queries'
import { Button } from '../components/Button'
import { LateChip, StageChip, StatusChip } from '../components/Chips'
import { DeleteRecord } from '../components/DeleteRecord'
import { authorship, BackLink, Facts, LinkedList } from '../components/Detail'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { Panel } from '../components/Panel'
import { ContactForm } from '../forms/ContactForm'
import { DealForm } from '../forms/DealForm'
import { OrganizationForm } from '../forms/OrganizationForm'
import { dmy, money } from '../lib/format'
import { ORGANIZATION_PANELS } from '../sections'
import { displayUrl, hrefFor } from './OrganizationsPage'
import { NotFoundPage } from './NotFoundPage'

export function OrganizationDetailPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const query = useOrganization(id)
  const [dialog, setDialog] = useState<'edit' | 'delete' | 'contact' | 'deal' | null>(null)

  if (query.isPending) return <Loading />
  if (query.error instanceof ApiError && query.error.status === 404) return <NotFoundPage what="Esta organización" />
  if (query.isError) return <LoadError />
  const org = query.data
  const openDeals = org.deals.filter((d) => d.is_open)

  return (
    <>
      <BackLink to="/organizaciones" label="Organizaciones" />
      <PageHeader title={org.name}>
        <Button variant="secondary" icon="edit" onClick={() => setDialog('edit')}>
          Editar
        </Button>
        <Button variant="secondary" icon="trash" onClick={() => setDialog('delete')}>
          Eliminar
        </Button>
      </PageHeader>
      <div className="detail-grid">
        <div className="detail-main">
          <Panel title="Datos">
            <Facts
              items={[
                ['Sector', org.industry],
                [
                  'Sitio web',
                  org.website ? (
                    <a href={hrefFor(org.website)} target="_blank" rel="noreferrer">
                      {displayUrl(org.website)}
                    </a>
                  ) : null,
                ],
                ['Acuerdos abiertos', <span className="num">{openDeals.length}</span>],
                ['Valor abierto', <span className="num">{money(openDeals.reduce((a, d) => a + d.value, 0))}</span>],
                ...authorship(org),
              ]}
            />
            {org.notes && <p className="notes">{org.notes}</p>}
          </Panel>
        </div>
        <div className="detail-side">
          <Panel
            title={`Contactos (${org.contacts.length})`}
            aside={
              <Button variant="ghost" icon="plus" onClick={() => setDialog('contact')}>
                Añadir contacto
              </Button>
            }
          >
            <LinkedList
              items={org.contacts}
              empty="Esta organización no tiene contactos."
              render={(c) => (
                <>
                  <div>
                    <Link to={`/contactos/${c.id}`} className="cell-main">
                      {c.name}
                    </Link>
                    <div className="cell-sub">{c.job_title}</div>
                  </div>
                  <StatusChip status={c.status} />
                </>
              )}
            />
          </Panel>
          <Panel
            title={`Acuerdos (${org.deals.length})`}
            aside={
              <Button
                variant="ghost"
                icon="plus"
                onClick={() => setDialog('deal')}
                disabled={org.contacts.length === 0}
              >
                Añadir acuerdo
              </Button>
            }
          >
            <LinkedList
              items={org.deals}
              empty="Esta organización no tiene acuerdos."
              render={(d) => (
                <>
                  <div>
                    <Link to={`/acuerdos/${d.id}`} className="cell-main">
                      {d.name}
                    </Link>
                    <div className="cell-sub">
                      {d.contact_name}, cierre <span className="num">{dmy(d.close_date)}</span>{' '}
                      <LateChip deal={d} withDate={false} />
                    </div>
                  </div>
                  <div className="linked-right">
                    <span className="num">{money(d.value)}</span>
                    <StageChip stage={d.stage} />
                  </div>
                </>
              )}
            />
          </Panel>
          {ORGANIZATION_PANELS.map((OrganizationPanel, index) => (
            <OrganizationPanel key={index} organization={org} />
          ))}
        </div>
      </div>
      {dialog === 'edit' && <OrganizationForm organization={org} onClose={() => setDialog(null)} />}
      {dialog === 'contact' && <ContactForm defaultOrganizationId={org.id} onClose={() => setDialog(null)} />}
      {dialog === 'deal' && <DealForm defaults={{ organization_id: org.id }} onClose={() => setDialog(null)} />}
      {dialog === 'delete' && (
        <DeleteRecord
          kind="organizations"
          id={org.id}
          name={org.name}
          onClose={() => setDialog(null)}
          onDeleted={() => navigate('/organizaciones')}
        />
      )}
    </>
  )
}
