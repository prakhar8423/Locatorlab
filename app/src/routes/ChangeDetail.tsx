import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ArrowLeft, CheckCircle2, CircleAlert, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { ChangeStatusBadge, RiskBadge } from '@/components/badges'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useChange, useDataActions } from '@/data'
import type { ChangeStatus } from '@/lib/types'

const NEXT_STATUSES: Record<ChangeStatus, ChangeStatus[]> = {
  Draft: ['Pending Approval'],
  'Pending Approval': ['Approved', 'Rejected'],
  Approved: ['Scheduled'],
  Scheduled: ['Implemented'],
  Implemented: ['Closed'],
  Closed: [],
  Rejected: [],
}

export default function ChangeDetail() {
  const { id } = useParams()
  const change = useChange(id)
  const { updateChange } = useDataActions()
  const navigate = useNavigate()

  if (!change) {
    return (
      <div className="space-y-6">
        <BackLink />
        <EmptyState
          icon={CircleAlert}
          title="Change not found"
          description="This change request is unavailable."
          action={<Button onClick={() => navigate('/changes')}>Back to changes</Button>}
        />
      </div>
    )
  }

  const next = NEXT_STATUSES[change.status]

  function advance(to: ChangeStatus) {
    if (!change) return
    updateChange(change.id, { status: to })
    toast.success(`Change moved to ${to}`)
  }

  return (
    <div className="space-y-6">
      <BackLink />
      <PageHeader
        title={change.title}
        description={`${change.id} · ${change.type} change`}
        actions={
          <div className="flex items-center gap-2">
            <RiskBadge risk={change.risk} />
            <ChangeStatusBadge status={change.status} />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Change plan</CardTitle></CardHeader>
            <CardContent><p className="text-sm leading-relaxed text-foreground">{change.description}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Maintenance window</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Start</p>
                <p className="font-medium text-foreground">{format(new Date(change.scheduledStart), 'EEE MMM d, HH:mm')}</p>
              </div>
              <div>
                <p className="text-muted-foreground">End</p>
                <p className="font-medium text-foreground">{format(new Date(change.scheduledEnd), 'EEE MMM d, HH:mm')}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Actions</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {next.length ? (
                next.map((to) => (
                  <Button
                    key={to}
                    className="w-full justify-start"
                    variant={to === 'Rejected' ? 'outline' : 'default'}
                    onClick={() => advance(to)}
                  >
                    {to === 'Rejected' ? <XCircle className="size-4" /> : <CheckCircle2 className="size-4" />}
                    {to === 'Approved' ? 'Approve' : to === 'Rejected' ? 'Reject' : `Move to ${to}`}
                  </Button>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No further actions — this change is {change.status.toLowerCase()}.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Info</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Type</span><Badge className="border-transparent bg-secondary text-secondary-foreground">{change.type}</Badge></div>
              <Separator />
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Risk</span><RiskBadge risk={change.risk} /></div>
              <Separator />
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Owner</span><AgentChip agentId={change.ownerId} /></div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/changes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> Back to changes
    </Link>
  )
}
