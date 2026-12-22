import { useState } from 'react'
import { useParams } from 'react-router'
import { ApiError } from '../api/client'
import { useProduct, useSetProductActive } from '../api/products'
import { Button } from '../components/Button'
import { ActiveChip } from '../components/Chips'
import { authorship, BackLink, Facts } from '../components/Detail'
import { LoadError, Loading, PageHeader } from '../components/Layout'
import { Panel } from '../components/Panel'
import { useToast } from '../components/Toast'
import { ProductForm } from '../forms/ProductForm'
import { moneyCents } from '../lib/format'
import { NotFoundPage } from './NotFoundPage'

export function ProductDetailPage() {
  const id = Number(useParams().id)
  const query = useProduct(id)
  const setActive = useSetProductActive()
  const toast = useToast()
  const [editing, setEditing] = useState(false)

  if (query.isPending) return <Loading />
  if (query.error instanceof ApiError && query.error.status === 404) return <NotFoundPage what="Este producto" />
  if (query.isError) return <LoadError />
  const product = query.data

  const toggle = async () => {
    try {
      await setActive.mutateAsync({ id, active: !product.active })
      toast(product.active ? 'Producto archivado' : 'Producto restaurado')
    } catch (error) {
      toast(error instanceof Error ? error.message : 'No se pudo guardar', 'error')
    }
  }

  return (
    <>
      <BackLink to="/productos" label="Productos" />
      <PageHeader title={product.name}>
        <Button variant="secondary" icon="edit" onClick={() => setEditing(true)}>
          Editar
        </Button>
        <Button variant="secondary" icon="archive" onClick={toggle} disabled={setActive.isPending}>
          {product.active ? 'Archivar' : 'Restaurar'}
        </Button>
      </PageHeader>
      <Panel title="Datos">
        <Facts
          items={[
            ['Precio', <span className="num">{moneyCents(product.unit_price_cents)}</span>],
            ['Estado', <ActiveChip active={product.active} />],
            ...authorship(product),
          ]}
        />
        {product.description && <p className="notes">{product.description}</p>}
      </Panel>
      {editing && <ProductForm product={product} onClose={() => setEditing(false)} />}
    </>
  )
}
