import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useProducts, type Product } from '../api/products'
import { Button } from '../components/Button'
import { ActiveChip } from '../components/Chips'
import { DataTable, type TableColumn } from '../components/DataTable'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { ProductForm } from '../forms/ProductForm'
import { moneyCents } from '../lib/format'

export function ProductsPage() {
  const products = useProducts()
  const [showArchived, setShowArchived] = useState(false)
  const [editing, setEditing] = useState<Product | 'new' | null>(null)

  const columns = useMemo<TableColumn<Product>[]>(
    () => [
      {
        id: 'name',
        header: 'Nombre',
        value: (p) => p.name,
        cell: (p) => (
          <Link className="cell-main" to={`/productos/${p.id}`}>
            {p.name}
          </Link>
        ),
      },
      { id: 'description', header: 'Descripción', value: (p) => p.description ?? '' },
      {
        id: 'unit_price_cents',
        header: 'Precio',
        value: (p) => p.unit_price_cents,
        numeric: true,
        cell: (p) => moneyCents(p.unit_price_cents),
        width: '150px',
      },
      {
        id: 'active',
        header: 'Estado',
        value: (p) => (p.active ? 'Activo' : 'Archivado'),
        cell: (p) => <ActiveChip active={p.active} />,
      },
    ],
    [],
  )

  const all = products.data ?? []

  return (
    <>
      <PageHeader title="Productos">
        <Button icon="plus" onClick={() => setEditing('new')}>
          Nuevo producto
        </Button>
      </PageHeader>
      <section className="panel">
        {products.isPending ? (
          <Loading />
        ) : products.isError ? (
          <LoadError />
        ) : (
          <DataTable
            label="Productos"
            data={showArchived ? all : all.filter((p) => p.active)}
            columns={columns}
            searchLabel="Buscar productos"
            emptyText={all.length > 0 ? 'Todos los productos están archivados.' : 'Todavía no hay productos.'}
            rowHref={(p) => `/productos/${p.id}`}
            onEdit={setEditing}
            toolbar={
              <label className="done-box">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(event) => setShowArchived(event.target.checked)}
                />
                Mostrar archivados
              </label>
            }
          />
        )}
      </section>
      {editing && <ProductForm product={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  )
}
