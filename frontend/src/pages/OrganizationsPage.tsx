import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useOrganizations } from '../api/queries'
import type { Organization } from '../api/types'
import { Button } from '../components/Button'
import { DataTable, type TableColumn } from '../components/DataTable'
import { DeleteRecord } from '../components/DeleteRecord'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { OrganizationForm } from '../forms/OrganizationForm'

export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

export function hrefFor(url: string) {
  return /^https?:\/\//.test(url) ? url : `https://${url}`
}

export function OrganizationsPage() {
  const organizations = useOrganizations()
  const [editing, setEditing] = useState<Organization | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Organization | null>(null)

  const columns = useMemo<TableColumn<Organization>[]>(
    () => [
      {
        id: 'name',
        header: 'Nombre',
        value: (o) => o.name,
        cell: (o) => (
          <Link className="cell-main" to={`/organizaciones/${o.id}`}>
            {o.name}
          </Link>
        ),
      },
      { id: 'industry', header: 'Sector', value: (o) => o.industry ?? '' },
      {
        id: 'website',
        header: 'Sitio web',
        value: (o) => o.website ?? '',
        cell: (o) =>
          o.website ? (
            <a href={hrefFor(o.website)} target="_blank" rel="noreferrer">
              {displayUrl(o.website)}
            </a>
          ) : null,
      },
      { id: 'contacts', header: 'Contactos', value: (o) => o.contact_count ?? 0, numeric: true, width: '110px' },
      { id: 'deals', header: 'Acuerdos abiertos', value: (o) => o.open_deal_count ?? 0, numeric: true, width: '150px' },
    ],
    [],
  )

  return (
    <>
      <PageHeader title="Organizaciones">
        <Button icon="plus" onClick={() => setEditing('new')}>
          Nueva organización
        </Button>
      </PageHeader>
      <section className="panel">
        {organizations.isPending ? (
          <Loading />
        ) : organizations.isError ? (
          <LoadError />
        ) : (
          <DataTable
            label="Organizaciones"
            data={organizations.data}
            columns={columns}
            searchLabel="Buscar organizaciones"
            emptyText="Todavía no hay organizaciones. Añade la primera con «Nueva organización»."
            rowHref={(o) => `/organizaciones/${o.id}`}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
        )}
      </section>
      {editing && (
        <OrganizationForm organization={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <DeleteRecord kind="organizations" id={deleting.id} name={deleting.name} onClose={() => setDeleting(null)} />
      )}
    </>
  )
}
