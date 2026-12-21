import type { Stage } from '../api/types'

export interface StageInfo {
  id: Stage
  name: string
  color: string
  ink: string
  probability: number
  open: boolean
}

export const STAGES: StageInfo[] = [
  { id: 'new', name: 'Nuevo', color: '#06D6A0', ink: '#073B4C', probability: 10, open: true },
  { id: 'qualified', name: 'Cualificado', color: '#FFC145', ink: '#073B4C', probability: 25, open: true },
  { id: 'proposal', name: 'Propuesta', color: '#F78C6B', ink: '#073B4C', probability: 50, open: true },
  { id: 'negotiation', name: 'Negociación', color: '#118AB2', ink: '#FFFFFF', probability: 75, open: true },
  { id: 'won', name: 'Ganado', color: '#073B4C', ink: '#FFFFFF', probability: 100, open: false },
  { id: 'lost', name: 'Perdido', color: '#8A9BA1', ink: '#FFFFFF', probability: 0, open: false },
]

export const OPEN_STAGES = STAGES.filter((s) => s.open)

export function stageInfo(id: Stage): StageInfo {
  return STAGES.find((s) => s.id === id)!
}

/** The stage color with an alpha channel, for tinted backgrounds. */
export function tint(hex: string, alpha: number): string {
  return (
    hex +
    Math.round(alpha * 255)
      .toString(16)
      .padStart(2, '0')
  )
}

export const INDUSTRIES = [
  'Software',
  'Manufactura',
  'Salud',
  'Retail',
  'Logística',
  'Finanzas',
  'Educación',
  'Energía',
]

export const CONTACT_STATUSES = [
  { id: 'lead', name: 'Lead', plural: 'Leads', color: '#FFC145', ink: '#073B4C' },
  { id: 'qualified', name: 'Cualificado', plural: 'Cualificados', color: '#118AB2', ink: '#FFFFFF' },
  { id: 'customer', name: 'Cliente', plural: 'Clientes', color: '#06D6A0', ink: '#073B4C' },
] as const

export const ACTIVITY_TYPES = [
  { id: 'note', name: 'Nota' },
  { id: 'call', name: 'Llamada' },
  { id: 'email', name: 'Email' },
] as const

export function activityTypeName(type: string): string {
  if (type === 'stage_change') return 'Cambio de etapa'
  return ACTIVITY_TYPES.find((t) => t.id === type)?.name ?? type
}
