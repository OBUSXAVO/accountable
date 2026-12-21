import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useContacts } from '../api/queries'
import type { Contact, ContactStatus } from '../api/types'
import { Button } from '../components/Button'
import { StatusChip } from '../components/Chips'
import { DataTable, type TableColumn } from '../components/DataTable'
import { DeleteRecord } from '../components/DeleteRecord'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { ContactForm } from '../forms/ContactForm'
import { CONTACT_STATUSES } from '../lib/stages'

export function ContactsPage() {
  const contacts = useContacts()
  const [status, setStatus] = useState<ContactStatus | 'all'>('all')
  const [editing, setEditing] = useState<Contact | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Contact | null>(null)

  const columns = useMemo<TableColumn<Contact>[]>(
    () => [
      {
        id: 'name',
        header: 'Nombre',
        value: (c) => c.name,
        cell: (c) => (
          <Link className="cell-main" to={`/contactos/${c.id}`}>
            {c.name}
          </Link>
        ),
      },
      { id: 'job_title', header: 'Cargo', value: (c) => c.job_title ?? '' },
      {
        id: 'organization',
        header: 'Organización',
        value: (c) => c.organization_name ?? '',
        cell: (c) =>
          c.organization_id ? <Link to={`/organizaciones/${c.organization_id}`}>{c.organization_name}</Link> : null,
      },
      { id: 'email', header: 'Email', value: (c) => c.email ?? '' },
      {
        id: 'phone',
        header: 'Teléfono',
        value: (c) => c.phone ?? '',
        cell: (c) => <span className="num">{c.phone}</span>,
      },
      {
        id: 'status',
        header: 'Estado',
        value: (c) => CONTACT_STATUSES.find((s) => s.id === c.status)!.name,
        cell: (c) => <StatusChip status={c.status} />,
      },
    ],
    [],
  )

  const all = contacts.data ?? []
  const visible = status === 'all' ? all : all.filter((c) => c.status === status)
  const filters = [
    { id: 'all' as const, label: 'Todos', count: all.length },
    ...CONTACT_STATUSES.map((s) => ({ id: s.id, label: s.plural, count: all.filter((c) => c.status === s.id).length })),
  ]

  return (
    <>
      <PageHeader title="Contactos">
        <Button icon="plus" onClick={() => setEditing('new')}>
          Nuevo contacto
        </Button>
      </PageHeader>
      <section className="panel">
        {contacts.isPending ? (
          <Loading />
        ) : contacts.isError ? (
          <LoadError />
        ) : (
          <DataTable
            label="Contactos"
            data={visible}
            columns={columns}
            searchLabel="Buscar contactos"
            emptyText={status === 'all' ? 'Todavía no hay contactos.' : 'No hay contactos con este estado.'}
            rowHref={(c) => `/contactos/${c.id}`}
            onEdit={setEditing}
            onDelete={setDeleting}
            toolbar={
              <div className="segmented" role="group" aria-label="Filtrar por estado">
                {filters.map((f) => (
                  <button key={f.id} type="button" aria-pressed={status === f.id} onClick={() => setStatus(f.id)}>
                    {f.label}
                    <span className="count">{f.count}</span>
                  </button>
                ))}
              </div>
            }
          />
        )}
      </section>
      {editing && <ContactForm contact={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <DeleteRecord kind="contacts" id={deleting.id} name={deleting.name} onClose={() => setDeleting(null)} />
      )}
    </>
  )
}
