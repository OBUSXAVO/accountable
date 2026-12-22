// A small, typed copy of what the API returns, for the page tests. Typed on purpose:
// when the API types change, tsc points at the data that no longer matches.
import type { ProductDetail } from '../api/products'
import type { CompanySettings } from '../api/settings'
import type {
  Activity,
  Authored,
  Contact,
  ContactDetail,
  Dashboard,
  Deal,
  DealDetail,
  Organization,
  OrganizationDetail,
  Pipeline,
  Stage,
  User,
} from '../api/types'

export const TODAY = '2026-12-18'

export const me: User = { id: 'u1', email: 'luis@acme.com', name: 'Luis Vega' }

export const authored: Authored = {
  created_at: '2026-11-02T10:00:00',
  created_by_name: 'Luis Vega',
  updated_at: '2026-12-01T10:00:00',
  updated_by_name: 'Marta Gil',
}

export const organizations: Organization[] = [
  {
    id: 1,
    name: 'Acme',
    website: 'https://acme.com',
    industry: 'Software',
    notes: 'Cliente desde 2024.',
    contact_count: 2,
    open_deal_count: 2,
  },
  { id: 2, name: 'Globex', website: null, industry: null, notes: null, contact_count: 1, open_deal_count: 0 },
]

export const contacts: Contact[] = [
  {
    id: 1,
    first_name: 'Ana',
    last_name: 'López',
    name: 'Ana López',
    email: 'ana@acme.com',
    phone: '+52 55 1234 5678',
    job_title: 'Directora de compras',
    organization_id: 1,
    organization_name: 'Acme',
    status: 'customer',
    deal_count: 3,
  },
  {
    id: 2,
    first_name: 'Bruno',
    last_name: null,
    name: 'Bruno',
    email: null,
    phone: null,
    job_title: null,
    organization_id: 1,
    organization_name: 'Acme',
    status: 'lead',
    deal_count: 0,
  },
  {
    id: 3,
    first_name: 'Carla',
    last_name: 'Ruiz',
    name: 'Carla Ruiz',
    email: null,
    phone: null,
    job_title: 'Gerente',
    organization_id: 2,
    organization_name: 'Globex',
    status: 'qualified',
    deal_count: 1,
  },
  {
    id: 4,
    first_name: 'Libre',
    last_name: null,
    name: 'Libre',
    email: null,
    phone: null,
    job_title: null,
    organization_id: null,
    organization_name: null,
    status: 'lead',
    deal_count: 0,
  },
]

function deal(
  id: number,
  name: string,
  stage: Stage,
  value: number,
  close_date: string,
  extra: Partial<Deal> = {},
): Deal {
  const probability = { new: 10, qualified: 25, proposal: 50, negotiation: 75, won: 100, lost: 0 }[stage]
  const is_open = stage !== 'won' && stage !== 'lost'
  return {
    id,
    name,
    organization_id: 1,
    organization_name: 'Acme',
    contact_id: 1,
    contact_name: 'Ana López',
    stage,
    value,
    probability,
    expected: (value * probability) / 100,
    close_date,
    position: id * 1024,
    is_open,
    is_late: is_open && close_date < TODAY,
    ...extra,
  }
}

export const products: ProductDetail[] = [
  {
    id: 1,
    name: 'Usuario adicional',
    description: 'Para personal temporal.',
    unit_price_cents: 4950,
    active: true,
    ...authored,
  },
  { id: 2, name: 'Impresora de etiquetas', description: null, unit_price_cents: 28995, active: false, ...authored },
]

export const companySettings: CompanySettings = {
  company_name: 'Acme',
  address: 'Calle Uno 1\nCiudad de México',
  email: 'hola@acme.example',
  phone: '55 0000 0000',
  tax_label: 'IVA',
  tax_rate_thousandths: 16000,
  payment_terms_days: 30,
  quote_prefix: 'QT-',
  invoice_prefix: 'INV-',
  updated_at: '2026-12-01T10:00:00',
  updated_by_name: 'Marta Gil',
}

export const deals: Deal[] = [
  deal(1, 'Portal de proveedores', 'new', 10000, '2027-01-10'),
  deal(2, 'Licencias anuales', 'proposal', 20000, '2026-12-01'),
  deal(3, 'Piloto de sensores', 'won', 5000, '2026-12-10'),
  deal(4, 'Migración a la nube', 'negotiation', 40000, '2027-02-01', {
    organization_id: 2,
    organization_name: 'Globex',
    contact_id: 3,
    contact_name: 'Carla Ruiz',
  }),
]

function activity(id: number, extra: Partial<Activity>): Activity {
  return {
    id,
    type: 'note',
    contact_id: 1,
    contact_name: 'Ana López',
    deal_id: null,
    deal_name: null,
    description: 'Una nota',
    occurred_at: '2026-12-15T10:00:00',
    follow_up_date: null,
    done: false,
    from_stage: null,
    to_stage: null,
    follow_up_status: null,
    created_by_name: null,
    ...extra,
  }
}

export const activities: Activity[] = [
  activity(1, {
    type: 'call',
    description: 'Llamada de seguimiento con Ana',
    follow_up_date: '2026-12-16',
    follow_up_status: 'overdue',
  }),
  activity(2, {
    type: 'stage_change',
    deal_id: 2,
    deal_name: 'Licencias anuales',
    description: 'Movido de Cualificado a Propuesta',
    from_stage: 'qualified',
    to_stage: 'proposal',
    occurred_at: '2026-12-10T09:00:00',
  }),
  activity(3, {
    type: 'email',
    deal_id: 2,
    deal_name: 'Licencias anuales',
    description: 'Enviada la propuesta',
    follow_up_date: '2026-12-20',
    follow_up_status: 'upcoming',
    occurred_at: '2026-12-11T09:00:00',
  }),
]

export const organizationDetail: OrganizationDetail = {
  ...organizations[0],
  ...authored,
  contacts: contacts.filter((c) => c.organization_id === 1),
  deals: deals.filter((d) => d.organization_id === 1),
}

export const contactDetail: ContactDetail = {
  ...contacts[0],
  ...authored,
  organization: { id: 1, name: 'Acme' },
  deals: deals.filter((d) => d.contact_id === 1),
  timeline: activities,
}

export const dealDetail: DealDetail = { ...deals[1], ...authored, timeline: activities.filter((a) => a.deal_id === 2) }

const STAGE_ORDER: Stage[] = ['new', 'qualified', 'proposal', 'negotiation', 'won', 'lost']

export const pipeline: Pipeline = {
  today: TODAY,
  closed_since: '2026-11-18',
  columns: STAGE_ORDER.map((stage) => ({ stage, deals: deals.filter((d) => d.stage === stage) })),
}

const MONTHS = [
  '2026-01-01',
  '2026-02-01',
  '2026-03-01',
  '2026-04-01',
  '2026-05-01',
  '2026-06-01',
  '2026-07-01',
  '2026-08-01',
  '2026-09-01',
  '2026-10-01',
  '2026-11-01',
  '2026-12-01',
]

export const dashboard: Dashboard = {
  today: TODAY,
  open_count: 3,
  open_value: 70000,
  open_expected: 41000,
  won_this_month: 5000,
  won_this_month_count: 1,
  win_rate: 50,
  overdue_followups: 1,
  late_deals: 1,
  negotiation_closing_this_month: 0,
  months: MONTHS.map((month, index) => ({
    month,
    won_value: index * 1000,
    won_count: index % 3,
    lost_count: index % 2,
  })),
  funnel: STAGE_ORDER.slice(0, 5).map((stage, index) => ({ stage, count: 5 - index, value: (5 - index) * 10000 })),
  followups: activities.filter((a) => a.follow_up_date),
  recent_activity: activities,
}
