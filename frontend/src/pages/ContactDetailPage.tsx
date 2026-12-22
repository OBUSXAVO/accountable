import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { useContact } from '../api/queries'
import { ActivityForm } from '../components/ActivityForm'
import { Button } from '../components/Button'
import { LateChip, StageChip, StatusChip } from '../components/Chips'
import { DeleteRecord } from '../components/DeleteRecord'
import { authorship, BackLink, Facts, LinkedList } from '../components/Detail'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { Panel } from '../components/Panel'
import { Timeline } from '../components/Timeline'
import { ContactForm } from '../forms/ContactForm'
import { DealForm } from '../forms/DealForm'
import { dmy, money } from '../lib/format'
import { NotFoundPage } from './NotFoundPage'

export function ContactDetailPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const query = useContact(id)
  const [dialog, setDialog] = useState<'edit' | 'delete' | 'deal' | null>(null)

  if (query.isPending) return <Loading />
  if (query.error instanceof ApiError && query.error.status === 404) return <NotFoundPage what="Este contacto" />
  if (query.isError) return <LoadError />
  const contact = query.data

  return (
    <>
      <BackLink to="/contactos" label="Contactos" />
      <PageHeader
        title={
          <span className="title-with-chip">
            {contact.name} <StatusChip status={contact.status} />
          </span>
        }
      >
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
                ['Cargo', contact.job_title],
                [
                  'Organización',
                  contact.organization ? (
                    <Link to={`/organizaciones/${contact.organization.id}`}>{contact.organization.name}</Link>
                  ) : null,
                ],
                ['Email', contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : null],
                ['Teléfono', contact.phone ? <span className="num">{contact.phone}</span> : null],
                ...authorship(contact),
              ]}
            />
          </Panel>
          <Panel
            title={`Acuerdos (${contact.deals.length})`}
            aside={
              contact.organization_id ? (
                <Button variant="ghost" icon="plus" onClick={() => setDialog('deal')}>
                  Añadir acuerdo
                </Button>
              ) : undefined
            }
          >
            <LinkedList
              items={contact.deals}
              empty="Este contacto no es el contacto principal de ningún acuerdo."
              render={(d) => (
                <>
                  <div>
                    <Link to={`/acuerdos/${d.id}`} className="cell-main">
                      {d.name}
                    </Link>
                    <div className="cell-sub">
                      Cierre <span className="num">{dmy(d.close_date)}</span> <LateChip deal={d} withDate={false} />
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
        </div>
        <div className="detail-side">
          <Panel title="Registrar actividad">
            <ActivityForm contactId={contact.id} />
          </Panel>
          <Panel title="Línea de tiempo">
            <Timeline activities={contact.timeline} showDeal />
          </Panel>
        </div>
      </div>
      {dialog === 'edit' && <ContactForm contact={contact} onClose={() => setDialog(null)} />}
      {dialog === 'deal' && contact.organization_id && (
        <DealForm
          defaults={{ organization_id: contact.organization_id, contact_id: contact.id }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'delete' && (
        <DeleteRecord
          kind="contacts"
          id={contact.id}
          name={contact.name}
          onClose={() => setDialog(null)}
          onDeleted={() => navigate('/contactos')}
        />
      )}
    </>
  )
}
