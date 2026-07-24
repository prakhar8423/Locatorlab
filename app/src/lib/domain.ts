import { differenceInHours, formatDistanceToNowStrict, isAfter } from 'date-fns'
import { AGENTS } from './seed'
import type {
  Agent,
  IncidentStatus,
  Priority,
  RequestStatus,
  SlaState,
} from './types'

const AT_RISK_HOURS = 4

export function agentById(id?: string): Agent | undefined {
  if (!id) return undefined
  return AGENTS.find((a) => a.id === id)
}

export function agentName(id?: string): string {
  return agentById(id)?.name ?? 'Unassigned'
}

// Terminal statuses whose SLA is considered met/breached rather than counting down.
const RESOLVED_INCIDENT_STATUSES: IncidentStatus[] = ['Resolved', 'Closed']
const RESOLVED_REQUEST_STATUSES: RequestStatus[] = ['Fulfilled', 'Closed', 'Rejected']

export function incidentSlaState(status: IncidentStatus, slaDueAt: string): SlaState {
  const due = new Date(slaDueAt)
  const isDone = RESOLVED_INCIDENT_STATUSES.includes(status)
  if (isDone) return isAfter(new Date(), due) ? 'breached' : 'met'
  if (isAfter(new Date(), due)) return 'breaching'
  return differenceInHours(due, new Date()) <= AT_RISK_HOURS ? 'at-risk' : 'on-track'
}

export function requestSlaState(status: RequestStatus, slaDueAt: string): SlaState {
  const due = new Date(slaDueAt)
  const isDone = RESOLVED_REQUEST_STATUSES.includes(status)
  if (isDone) return isAfter(new Date(), due) ? 'breached' : 'met'
  if (isAfter(new Date(), due)) return 'breaching'
  return differenceInHours(due, new Date()) <= AT_RISK_HOURS ? 'at-risk' : 'on-track'
}

export function slaLabel(state: SlaState, slaDueAt: string): string {
  const rel = formatDistanceToNowStrict(new Date(slaDueAt), { addSuffix: true })
  switch (state) {
    case 'breaching':
      return `Overdue ${rel.replace(' ago', '')}`
    case 'breached':
      return 'Breached'
    case 'met':
      return 'Met'
    case 'at-risk':
      return `Due ${rel}`
    default:
      return `Due ${rel}`
  }
}

export const PRIORITY_RANK: Record<Priority, number> = { P1: 0, P2: 1, P3: 2, P4: 3 }

export function nextId(prefix: string, existing: string[]): string {
  const nums = existing
    .map((id) => Number(id.split('-')[1]))
    .filter((n) => !Number.isNaN(n))
  const max = nums.length ? Math.max(...nums) : 1000
  return `${prefix}-${max + 1}`
}

export function makeTimelineEntry(
  type: 'status' | 'assign' | 'comment' | 'priority' | 'create',
  actorId: string,
  message: string,
) {
  return {
    id: `tle-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    actorId,
    message,
    at: new Date().toISOString(),
  }
}
