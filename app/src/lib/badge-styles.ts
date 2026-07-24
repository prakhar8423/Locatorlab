// Maps domain states to badge class strings built ONLY from theme tokens
// (primary / accent / destructive / muted / chart tokens). No raw color literals.
// Amber (warning) uses --chart-3, success-green uses --chart-1, red uses --destructive.

import type {
  AssetStatus,
  ChangeStatus,
  IncidentStatus,
  Priority,
  ProblemStatus,
  RequestStatus,
  RiskLevel,
  SlaState,
} from './types'

type Tone = 'green' | 'amber' | 'red' | 'blue' | 'slate' | 'muted'

const TONE_CLASS: Record<Tone, string> = {
  green:
    'border-transparent bg-[color-mix(in_oklab,var(--chart-1)_16%,transparent)] text-[var(--chart-1)]',
  amber:
    'border-transparent bg-[color-mix(in_oklab,var(--chart-3)_20%,transparent)] text-[color-mix(in_oklab,var(--chart-3)_80%,var(--foreground))]',
  red:
    'border-transparent bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] text-destructive',
  blue:
    'border-transparent bg-[color-mix(in_oklab,var(--accent)_16%,transparent)] text-accent',
  slate:
    'border-transparent bg-secondary text-secondary-foreground',
  muted:
    'border-transparent bg-muted text-muted-foreground',
}

export function toneClass(tone: Tone): string {
  return TONE_CLASS[tone]
}

const PRIORITY_TONE: Record<Priority, Tone> = { P1: 'red', P2: 'amber', P3: 'green', P4: 'slate' }
export const priorityTone = (p: Priority) => TONE_CLASS[PRIORITY_TONE[p]]

const INCIDENT_STATUS_TONE: Record<IncidentStatus, Tone> = {
  New: 'blue',
  'In Progress': 'amber',
  'On Hold': 'slate',
  Resolved: 'green',
  Closed: 'muted',
}
export const incidentStatusTone = (s: IncidentStatus) => TONE_CLASS[INCIDENT_STATUS_TONE[s]]

const REQUEST_STATUS_TONE: Record<RequestStatus, Tone> = {
  Submitted: 'blue',
  Approved: 'green',
  'In Fulfillment': 'amber',
  Fulfilled: 'green',
  Closed: 'muted',
  Rejected: 'red',
}
export const requestStatusTone = (s: RequestStatus) => TONE_CLASS[REQUEST_STATUS_TONE[s]]

const PROBLEM_STATUS_TONE: Record<ProblemStatus, Tone> = {
  Investigating: 'amber',
  'Known Error': 'red',
  Resolved: 'green',
}
export const problemStatusTone = (s: ProblemStatus) => TONE_CLASS[PROBLEM_STATUS_TONE[s]]

const CHANGE_STATUS_TONE: Record<ChangeStatus, Tone> = {
  Draft: 'muted',
  'Pending Approval': 'blue',
  Approved: 'green',
  Scheduled: 'amber',
  Implemented: 'green',
  Closed: 'muted',
  Rejected: 'red',
}
export const changeStatusTone = (s: ChangeStatus) => TONE_CLASS[CHANGE_STATUS_TONE[s]]

const RISK_TONE: Record<RiskLevel, Tone> = { Low: 'green', Medium: 'amber', High: 'red' }
export const riskTone = (r: RiskLevel) => TONE_CLASS[RISK_TONE[r]]

const ASSET_STATUS_TONE: Record<AssetStatus, Tone> = {
  'In Use': 'green',
  'In Stock': 'blue',
  'In Repair': 'amber',
  Retired: 'muted',
}
export const assetStatusTone = (s: AssetStatus) => TONE_CLASS[ASSET_STATUS_TONE[s]]

const SLA_TONE: Record<SlaState, Tone> = {
  'on-track': 'green',
  'at-risk': 'amber',
  breaching: 'red',
  met: 'green',
  breached: 'red',
}
export const slaTone = (s: SlaState) => TONE_CLASS[SLA_TONE[s]]
