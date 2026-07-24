// Domain model for the ITSM console. All string unions via `as const` (never enum).

export const INCIDENT_CATEGORIES = [
  'Hardware',
  'Software',
  'Network',
  'Access',
  'Email',
  'Other',
] as const
export type IncidentCategory = (typeof INCIDENT_CATEGORIES)[number]

export const PRIORITIES = ['P1', 'P2', 'P3', 'P4'] as const
export type Priority = (typeof PRIORITIES)[number]

export const INCIDENT_STATUSES = [
  'New',
  'In Progress',
  'On Hold',
  'Resolved',
  'Closed',
] as const
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number]

export const SLA_STATES = ['on-track', 'at-risk', 'breaching', 'met', 'breached'] as const
export type SlaState = (typeof SLA_STATES)[number]

export const TIMELINE_TYPES = ['status', 'assign', 'comment', 'priority', 'create'] as const
export type TimelineType = (typeof TIMELINE_TYPES)[number]

export type TimelineEntry = {
  id: string
  type: TimelineType
  actorId: string
  message: string
  at: string
}

export type Incident = {
  id: string
  summary: string
  description: string
  category: IncidentCategory
  priority: Priority
  status: IncidentStatus
  slaDueAt: string
  requester: string
  assigneeId: string
  relatedProblemId?: string
  relatedCiId?: string
  createdAt: string
  updatedAt: string
  timeline: TimelineEntry[]
}

export const REQUEST_STATUSES = [
  'Submitted',
  'Approved',
  'In Fulfillment',
  'Fulfilled',
  'Closed',
  'Rejected',
] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export const CATALOG_KEYS = [
  'new-laptop',
  'software-license',
  'access-request',
  'password-reset',
  'onboarding',
  'peripheral',
] as const
export type CatalogKey = (typeof CATALOG_KEYS)[number]

export type CatalogItem = {
  key: CatalogKey
  name: string
  description: string
  icon: string
  category: string
  defaultPriority: Priority
  defaultSlaHours: number
}

export type ServiceRequest = {
  id: string
  catalogType: CatalogKey
  title: string
  details: string
  status: RequestStatus
  priority: Priority
  requester: string
  assigneeId?: string
  slaDueAt: string
  createdAt: string
  updatedAt: string
  timeline: TimelineEntry[]
}

export const PROBLEM_STATUSES = ['Investigating', 'Known Error', 'Resolved'] as const
export type ProblemStatus = (typeof PROBLEM_STATUSES)[number]

export type Problem = {
  id: string
  title: string
  description: string
  rootCause?: string
  workaround?: string
  status: ProblemStatus
  priority: Priority
  ownerId: string
  linkedIncidentIds: string[]
  createdAt: string
  updatedAt: string
}

export const CHANGE_TYPES = ['Standard', 'Normal', 'Emergency'] as const
export type ChangeType = (typeof CHANGE_TYPES)[number]

export const RISK_LEVELS = ['Low', 'Medium', 'High'] as const
export type RiskLevel = (typeof RISK_LEVELS)[number]

export const CHANGE_STATUSES = [
  'Draft',
  'Pending Approval',
  'Approved',
  'Scheduled',
  'Implemented',
  'Closed',
  'Rejected',
] as const
export type ChangeStatus = (typeof CHANGE_STATUSES)[number]

export type Change = {
  id: string
  title: string
  description: string
  type: ChangeType
  risk: RiskLevel
  status: ChangeStatus
  scheduledStart: string
  scheduledEnd: string
  ownerId: string
  createdAt: string
  updatedAt: string
}

export const ASSET_TYPES = [
  'Laptop',
  'Desktop',
  'Server',
  'Network',
  'Software',
  'Mobile',
] as const
export type AssetType = (typeof ASSET_TYPES)[number]

export const ASSET_STATUSES = ['In Use', 'In Stock', 'In Repair', 'Retired'] as const
export type AssetStatus = (typeof ASSET_STATUSES)[number]

export type Asset = {
  id: string
  assetTag: string
  name: string
  type: AssetType
  status: AssetStatus
  ownerId: string
  location: string
  purchasedAt: string
  specs?: string
  linkedTicketIds: string[]
}

export const AGENT_ROLES = ['Agent', 'Lead', 'Admin'] as const
export type AgentRole = (typeof AGENT_ROLES)[number]

export type Agent = {
  id: string
  name: string
  email: string
  avatarInitials: string
  role: AgentRole
  team: string
}
