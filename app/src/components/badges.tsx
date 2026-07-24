import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  assetStatusTone,
  changeStatusTone,
  incidentStatusTone,
  priorityTone,
  problemStatusTone,
  requestStatusTone,
  riskTone,
  slaTone,
} from '@/lib/badge-styles'
import { slaLabel } from '@/lib/domain'
import type {
  AssetStatus,
  ChangeStatus,
  IncidentStatus,
  Priority,
  ProblemStatus,
  RequestStatus,
  RiskLevel,
  SlaState,
} from '@/lib/types'

type PillProps = { className?: string }

export function PriorityBadge({ priority, className }: { priority: Priority } & PillProps) {
  return (
    <Badge className={cn('font-semibold tabular-nums', priorityTone(priority), className)}>
      {priority}
    </Badge>
  )
}

export function IncidentStatusBadge({ status, className }: { status: IncidentStatus } & PillProps) {
  return <Badge className={cn(incidentStatusTone(status), className)}>{status}</Badge>
}

export function RequestStatusBadge({ status, className }: { status: RequestStatus } & PillProps) {
  return <Badge className={cn(requestStatusTone(status), className)}>{status}</Badge>
}

export function ProblemStatusBadge({ status, className }: { status: ProblemStatus } & PillProps) {
  return <Badge className={cn(problemStatusTone(status), className)}>{status}</Badge>
}

export function ChangeStatusBadge({ status, className }: { status: ChangeStatus } & PillProps) {
  return <Badge className={cn(changeStatusTone(status), className)}>{status}</Badge>
}

export function RiskBadge({ risk, className }: { risk: RiskLevel } & PillProps) {
  return <Badge className={cn(riskTone(risk), className)}>{risk} risk</Badge>
}

export function AssetStatusBadge({ status, className }: { status: AssetStatus } & PillProps) {
  return <Badge className={cn(assetStatusTone(status), className)}>{status}</Badge>
}

export function SlaBadge({
  state,
  slaDueAt,
  className,
}: { state: SlaState; slaDueAt: string } & PillProps) {
  return (
    <Badge
      className={cn(
        'font-medium tabular-nums',
        slaTone(state),
        state === 'breaching' && 'animate-pulse',
        className,
      )}
    >
      {slaLabel(state, slaDueAt)}
    </Badge>
  )
}
