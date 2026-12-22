export type Stage = 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'
export type ContactStatus = 'lead' | 'qualified' | 'customer'
export type ActivityType = 'note' | 'call' | 'email' | 'stage_change'
export type FollowUpStatus = 'overdue' | 'upcoming' | 'later' | 'done' | null

export interface User {
  id: string
  email: string
  name: string
}

/** Who added a record and who changed it last, and when. No names for the sample data. */
export interface Authored {
  created_at: string
  created_by_name: string | null
  updated_at: string
  updated_by_name: string | null
}

export interface Organization {
  id: number
  name: string
  website: string | null
  industry: string | null
  notes: string | null
  contact_count?: number
  open_deal_count?: number
}

export interface OrganizationDetail extends Organization, Authored {
  contacts: Contact[]
  deals: Deal[]
}

export interface Contact {
  id: number
  first_name: string
  last_name: string | null
  name: string
  email: string | null
  phone: string | null
  job_title: string | null
  organization_id: number | null
  organization_name: string | null
  status: ContactStatus
  deal_count?: number
}

export interface ContactDetail extends Contact, Authored {
  organization: { id: number; name: string } | null
  deals: Deal[]
  timeline: Activity[]
}

export interface Deal {
  id: number
  name: string
  organization_id: number
  organization_name: string
  contact_id: number
  contact_name: string
  stage: Stage
  value: number
  probability: number
  expected: number
  close_date: string
  position: number
  is_open: boolean
  is_late: boolean
}

export interface DealDetail extends Deal, Authored {
  timeline: Activity[]
}

export interface Activity {
  id: number
  type: ActivityType
  contact_id: number | null
  contact_name: string | null
  deal_id: number | null
  deal_name: string | null
  description: string
  occurred_at: string
  follow_up_date: string | null
  done: boolean
  from_stage: Stage | null
  to_stage: Stage | null
  follow_up_status: FollowUpStatus
  created_by_name: string | null
}

export interface PipelineColumn {
  stage: Stage
  deals: Deal[]
}

export interface Pipeline {
  today: string
  closed_since: string
  columns: PipelineColumn[]
}

export interface MonthFigures {
  month: string
  won_value: number
  won_count: number
  lost_count: number
}

export interface FunnelStep {
  stage: Stage
  count: number
  value: number
}

export interface Dashboard {
  today: string
  open_count: number
  open_value: number
  open_expected: number
  won_this_month: number
  won_this_month_count: number
  win_rate: number | null
  overdue_followups: number
  late_deals: number
  negotiation_closing_this_month: number
  months: MonthFigures[]
  funnel: FunnelStep[]
  followups: Activity[]
  recent_activity: Activity[]
}

export interface DeleteImpact {
  contacts: number
  deals: number
  activities: number
  /** Why it cannot be deleted. Only there when it cannot. */
  blocked?: string
}

export interface SearchResult {
  id: number
  name: string
  organization_name?: string | null
}

export type SearchResults = Record<SearchKind, SearchResult[]>

/** The records that can be deleted. */
export type RecordKind = 'organizations' | 'contacts' | 'deals'

export type SearchKind = RecordKind | 'products'

export interface OrganizationInput {
  name: string
  website: string | null
  industry: string | null
  notes: string | null
}

export interface ContactInput {
  first_name: string
  last_name: string | null
  email: string | null
  phone: string | null
  job_title: string | null
  organization_id: number | null
  status: ContactStatus
}

export interface DealInput {
  name: string
  organization_id: number
  contact_id: number
  stage: Stage
  value: number
  probability: number | null
  close_date: string
}

export interface ActivityInput {
  type: 'note' | 'call' | 'email'
  description: string
  occurred_at: string | null
  follow_up_date: string | null
  contact_id?: number | null
  deal_id?: number | null
  done?: boolean
}

export interface MoveInput {
  stage: Stage
  before_id: number | null
  after_id: number | null
}
