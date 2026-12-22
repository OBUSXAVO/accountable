import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from './client'
import type {
  Activity,
  ActivityInput,
  Contact,
  ContactDetail,
  ContactInput,
  Dashboard,
  Deal,
  DealDetail,
  DealInput,
  DeleteImpact,
  MoveInput,
  Organization,
  OrganizationDetail,
  OrganizationInput,
  Pipeline,
  RecordKind,
  User,
} from './types'

export const keys = {
  organizations: ['organizations'] as const,
  organization: (id: number) => ['organizations', id] as const,
  contacts: ['contacts'] as const,
  contact: (id: number) => ['contacts', id] as const,
  deals: ['deals'] as const,
  deal: (id: number) => ['deals', id] as const,
  pipeline: ['pipeline'] as const,
  dashboard: ['dashboard'] as const,
}

export const useMe = () => useQuery({ queryKey: ['me'], queryFn: () => api<User>('/me'), staleTime: Infinity })
export const useOrganizations = () =>
  useQuery({ queryKey: keys.organizations, queryFn: () => api<Organization[]>('/organizations') })
export const useOrganization = (id: number) =>
  useQuery({ queryKey: keys.organization(id), queryFn: () => api<OrganizationDetail>(`/organizations/${id}`) })
export const useContacts = () => useQuery({ queryKey: keys.contacts, queryFn: () => api<Contact[]>('/contacts') })
export const useContact = (id: number) =>
  useQuery({ queryKey: keys.contact(id), queryFn: () => api<ContactDetail>(`/contacts/${id}`) })
export const useDeals = () => useQuery({ queryKey: keys.deals, queryFn: () => api<Deal[]>('/deals') })
export const useDeal = (id: number) =>
  useQuery({ queryKey: keys.deal(id), queryFn: () => api<DealDetail>(`/deals/${id}`) })
export const usePipeline = () => useQuery({ queryKey: keys.pipeline, queryFn: () => api<Pipeline>('/pipeline') })
export const useDashboard = () => useQuery({ queryKey: keys.dashboard, queryFn: () => api<Dashboard>('/dashboard') })

export const useDeleteImpact = (kind: RecordKind, id: number | null) =>
  useQuery({
    queryKey: ['delete-impact', kind, id],
    queryFn: () => api<DeleteImpact>(`/${kind}/${id}/delete-impact`),
    enabled: id !== null,
    gcTime: 0,
  })

/** Any change can touch every screen (counts, timelines, dashboard), so refetch everything. */
export function useRefreshAll() {
  const client = useQueryClient()
  return () => client.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'delete-impact' })
}

export function useSave<TInput, TResult>(path: string) {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: TInput }) =>
      api<TResult>(id ? `${path}/${id}` : path, { method: id ? 'PUT' : 'POST', body: data }),
    onSuccess: refresh,
  })
}

export const useSaveOrganization = () => useSave<OrganizationInput, OrganizationDetail>('/organizations')
export const useSaveContact = () => useSave<ContactInput, ContactDetail>('/contacts')
export const useSaveDeal = () => useSave<DealInput, DealDetail>('/deals')

export function useDeleteRecord(kind: RecordKind) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/${kind}/${id}`, { method: 'DELETE' }),
    onSuccess: (_data, id) => {
      // Never refetch the deleted record or its delete impact: both would be a 404.
      client.removeQueries({ queryKey: [kind, id] })
      client.removeQueries({ queryKey: ['delete-impact', kind, id] })
      return client.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] !== 'delete-impact' && !(query.queryKey[0] === kind && query.queryKey[1] === id),
      })
    },
    // A document may have arrived since the dialog opened: ask again, so the dialog explains it.
    onError: (_error, id) => client.invalidateQueries({ queryKey: ['delete-impact', kind, id] }),
  })
}

export function useCreateActivity() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: (data: ActivityInput) => api<Activity>('/activities', { method: 'POST', body: data }),
    onSuccess: refresh,
  })
}

export function useUpdateActivity() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ActivityInput> }) =>
      api<Activity>(`/activities/${id}`, { method: 'PUT', body: data }),
    onSuccess: refresh,
  })
}

export function useDeleteActivity() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: (id: number) => api<void>(`/activities/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}

/**
 * Move a card on the board. The caller updates the pipeline cache optimistically;
 * the shared scope runs moves one after another, in the order they were made, and
 * the data is refetched once the last pending move has finished.
 */
let pendingMoves = 0

export function useMoveDeal() {
  const client = useQueryClient()
  return useMutation({
    scope: { id: 'move-deal' },
    mutationFn: ({ id, data }: { id: number; data: MoveInput }) =>
      api<Deal>(`/deals/${id}/move`, { method: 'POST', body: data }),
    onMutate: () => {
      pendingMoves += 1
    },
    onSettled: () => {
      pendingMoves -= 1
      if (pendingMoves === 0)
        return client.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'delete-impact' })
    },
  })
}

export const useToday = () =>
  useQuery({
    queryKey: ['today'],
    queryFn: async () => (await api<{ today: string }>('/today')).today,
    staleTime: 60_000,
  })
