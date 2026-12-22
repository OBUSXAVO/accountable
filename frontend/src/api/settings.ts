import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import { useRefreshAll } from './queries'

export interface SettingsInput {
  company_name: string
  address: string | null
  email: string | null
  phone: string | null
  tax_label: string | null
  /** Thousandths of a point: 16 % is 16000 (see lib/rate.ts). */
  tax_rate_thousandths: number
  payment_terms_days: number
  quote_prefix: string
  invoice_prefix: string
}

export interface CompanySettings extends Omit<SettingsInput, 'company_name'> {
  /** Null until someone saves it. */
  company_name: string | null
  updated_at: string | null
  updated_by_name: string | null
}

const KEY = ['settings']

/** Not kept after leaving the page: its form is filled once, so it must start from the latest settings. */
export const useSettings = () =>
  useQuery({ queryKey: KEY, queryFn: () => api<CompanySettings>('/settings'), gcTime: 0 })

export function useSaveSettings() {
  const client = useQueryClient()
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: (data: SettingsInput) => api<CompanySettings>('/settings', { method: 'PUT', body: data }),
    onSuccess: (saved) => {
      client.setQueryData(KEY, saved)
      return refresh()
    },
  })
}
