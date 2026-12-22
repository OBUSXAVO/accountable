import { useMutation, useQuery } from '@tanstack/react-query'
import { api } from './client'
import { useRefreshAll, useSave } from './queries'
import type { Authored } from './types'

export interface Product {
  id: number
  name: string
  description: string | null
  unit_price_cents: number
  /** False once archived: products are never deleted. */
  active: boolean
}

export interface ProductDetail extends Product, Authored {}

export interface ProductInput {
  name: string
  description: string | null
  unit_price_cents: number
}

export const useProducts = () => useQuery({ queryKey: ['products'], queryFn: () => api<Product[]>('/products') })
export const useProduct = (id: number) =>
  useQuery({ queryKey: ['products', id], queryFn: () => api<ProductDetail>(`/products/${id}`) })
export const useSaveProduct = () => useSave<ProductInput, ProductDetail>('/products')

export function useSetProductActive() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      api<ProductDetail>(`/products/${id}/${active ? 'restore' : 'archive'}`, { method: 'POST' }),
    onSuccess: refresh,
  })
}
