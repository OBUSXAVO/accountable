// Where quotes, invoices and bills plug into the pages they share. Each area adds its own lines here
// and keeps everything else in its own files.
import type { ComponentType } from 'react'
import type { DealDetail, OrganizationDetail } from './api/types'

/** Pages under the "Dinero" menu of the top bar. */
export const MONEY_PAGES: { to: string; label: string }[] = []

/** Blocks of the "Dinero" section of the dashboard. Each one fetches its own data. */
export const MONEY_BLOCKS: ComponentType[] = []

/** Panels on the page of a deal and of an organization. Each one fetches its own data. */
export const DEAL_PANELS: ComponentType<{ deal: DealDetail }>[] = []
export const ORGANIZATION_PANELS: ComponentType<{ organization: OrganizationDetail }>[] = []
