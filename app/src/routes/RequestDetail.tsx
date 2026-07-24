import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ArrowLeft, CheckCircle2, CircleAlert, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { PriorityBadge, RequestStatusBadge } from '@/components/badges'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useCatalog, useDataActions, useRequest } from '@/data'
import { agentName, makeTimelineEntry } from '@/lib/domain'
import { CURRENT_AGENT_ID } from '@/lib/seed'
import type { RequestStatus } from '@/lib/types'

const NEXT_STATUSES: Record<RequestStatus, RequestStatus[]> = {
  Submitted: ['Approved', 'Rejected'],
  Approved: ['In Fulfillment'],
  'In Fulfillment': ['Fulfilled'],
  Fulfilled: ['Closed'],
  Closed: [],
  Rejected: [],
}

export default function RequestDetail() {
  const { id } = useParams()
  const request = useRequest(id)
  const catalog = useCatalog()
  const { updateRequest } = useDataActions()
  const navigate = useNavigate()

  if (!request) {
    return (
      <div className="space-y-6">
        <BackLink />
        <EmptyState
          icon={CircleAlert}
          title="Request not found"
          description="This request may have been closed or the link is out of date."
          action={<Button onClick={() => navigate('/requests')}>Back to requests</Button>}
        />
      </div>
    )
  }

  const cat = catalog.find((c) => c.key === request.catalogType)
  const next = NEXT_STATUSES[request.status]

  function advance(to: RequestStatus) {
    if (!request) return
    const assign = to === 'Approved' ? { assigneeId: request.assigneeId ?? CURRENT_AGENT_ID } : {}
    updateRequest(
      request.id,
      { status: to, ...assign },
      makeTimelineEntry('status', CURRENT_AGENT_ID, `Request ${to.toLowerCase()}.`),
    )
    toast.success(`Request ${to}`)
  }

  return (
    <div className="space-y-6">
      <BackLink />
      <PageHeader
        title={request.title}
        description={`${request.id} · ${cat?.name ?? request.catalogType} · ${format(new Date(request.createdAt), 'MMM d, yyyy')}`}
        actions={
          <div className="flex items-center gap-2">
            <PriorityBadge priority={request.priority} />
            <RequestStatusBadge status={request.status} />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Details</CardTitle></CardHeader>
            <CardContent><p className="text-sm leading-relaxed text-foreground">{request.details}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Fulfillment timeline</CardTitle></CardHeader>
            <CardContent>
              <ol className="space-y-4">
                {[...request.timeline].reverse().map((t) => (
                  <li key={t.id} className="flex gap-3">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                    <div className="space-y-0.5">
                      <p className="text-sm text-foreground">{t.message}</p>
                      <p className="text-xs text-muted-foreground">{agentName(t.actorId)} · {format(new Date(t.at), 'MMM d, HH:mm')}</p>
                    </div>
                  </li>
                ))}
              </ol>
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
                    {to === 'Approved' ? 'Approve request' : to === 'Rejected' ? 'Reject request' : `Move to ${to}`}
                  </Button>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No further actions — this request is {request.status.toLowerCase()}.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Info</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row label="Requester" value={request.requester} />
              <Separator />
              <Row label="Assignee" value={<AgentChip agentId={request.assigneeId} />} />
              <Separator />
              <Row label="Target SLA" value={`${cat?.defaultSlaHours ?? 24}h`} />
              <Separator />
              <Row label="Updated" value={format(new Date(request.updatedAt), 'MMM d, HH:mm')} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> Back to requests
    </Link>
  )
}
