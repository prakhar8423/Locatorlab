import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  ArrowLeft,
  CircleAlert,
  MessageSquarePlus,
  RefreshCw,
} from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { IncidentStatusBadge, PriorityBadge, SlaBadge } from '@/components/badges'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAgents, useDataActions, useIncident } from '@/data'
import {
  agentName,
  incidentSlaState,
  makeTimelineEntry,
} from '@/lib/domain'
import { CURRENT_AGENT_ID } from '@/lib/seed'
import { INCIDENT_STATUSES, PRIORITIES } from '@/lib/types'
import type { IncidentStatus, Priority } from '@/lib/types'

// Allowed forward transitions — no jumping straight from New to Closed.
const NEXT_STATUSES: Record<IncidentStatus, IncidentStatus[]> = {
  New: ['In Progress'],
  'In Progress': ['On Hold', 'Resolved'],
  'On Hold': ['In Progress', 'Resolved'],
  Resolved: ['Closed', 'In Progress'],
  Closed: [],
}

export default function IncidentDetail() {
  const { id } = useParams()
  const incident = useIncident(id)
  const agents = useAgents()
  const { updateIncident } = useDataActions()
  const navigate = useNavigate()
  const [comment, setComment] = useState('')

  if (!incident) {
    return (
      <div className="space-y-6">
        <BackLink />
        <EmptyState
          icon={CircleAlert}
          title="Incident not found"
          description="This incident may have been closed or the link is out of date."
          action={<Button onClick={() => navigate('/incidents')}>Back to incidents</Button>}
        />
      </div>
    )
  }

  const slaState = incidentSlaState(incident.status, incident.slaDueAt)
  const nextOptions = NEXT_STATUSES[incident.status]

  function changeStatus(next: IncidentStatus) {
    if (!incident) return
    const patch: { status: IncidentStatus } = { status: next }
    const message =
      next === 'Resolved'
        ? 'Resolved — resolution note added to worklog.'
        : `Status changed to ${next}.`
    updateIncident(incident.id, patch, makeTimelineEntry('status', CURRENT_AGENT_ID, message))
    toast.success(`Moved to ${next}`)
  }
  function changePriority(next: Priority) {
    if (!incident) return
    updateIncident(
      incident.id,
      { priority: next },
      makeTimelineEntry('priority', CURRENT_AGENT_ID, `Priority set to ${next}.`),
    )
    toast.success(`Priority set to ${next}`)
  }
  function reassign(agentId: string) {
    if (!incident) return
    updateIncident(
      incident.id,
      { assigneeId: agentId },
      makeTimelineEntry('assign', CURRENT_AGENT_ID, `Reassigned to ${agentName(agentId)}.`),
    )
    toast.success(`Assigned to ${agentName(agentId)}`)
  }
  function addComment() {
    if (!incident || !comment.trim()) return
    updateIncident(incident.id, {}, makeTimelineEntry('comment', CURRENT_AGENT_ID, comment.trim()))
    setComment('')
    toast.success('Worklog updated')
  }

  return (
    <div className="space-y-6">
      <BackLink />
      <PageHeader
        title={incident.summary}
        description={`${incident.id} · ${incident.category} · opened ${format(new Date(incident.createdAt), 'MMM d, yyyy')}`}
        actions={
          <div className="flex items-center gap-2">
            <PriorityBadge priority={incident.priority} />
            <IncidentStatusBadge status={incident.status} />
            <SlaBadge state={slaState} slaDueAt={incident.slaDueAt} />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Description</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-foreground">{incident.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Activity timeline</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="worklog">Add worklog comment</Label>
                <Textarea
                  id="worklog"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Note an action, finding, or update…"
                  rows={2}
                />
                <div className="flex justify-end">
                  <Button size="sm" onClick={addComment} disabled={!comment.trim()}>
                    <MessageSquarePlus className="size-4" /> Add note
                  </Button>
                </div>
              </div>
              <Separator />
              <ol className="space-y-4">
                {[...incident.timeline].reverse().map((t) => (
                  <li key={t.id} className="flex gap-3">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm text-foreground">{t.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {agentName(t.actorId)} · {format(new Date(t.at), 'MMM d, HH:mm')}
                      </p>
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
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Advance status</Label>
                {nextOptions.length ? (
                  <div className="flex flex-wrap gap-2">
                    {nextOptions.map((s) => (
                      <Button key={s} size="sm" variant="outline" onClick={() => changeStatus(s)}>
                        <RefreshCw className="size-3.5" /> {s}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">This incident is closed.</p>
                )}
              </div>
              <Separator />
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <Select value={incident.priority} onValueChange={(v) => changePriority(v as Priority)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Assignee</Label>
                <Select value={incident.assigneeId} onValueChange={reassign}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {agents.map((a) => (
                      <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Meta label="Requester" value={incident.requester} />
              <Meta label="Assignee" value={<AgentChip agentId={incident.assigneeId} />} />
              <Meta label="Category" value={incident.category} />
              <Meta label="Updated" value={format(new Date(incident.updatedAt), 'MMM d, HH:mm')} />
              {incident.relatedProblemId ? (
                <Meta
                  label="Related problem"
                  value={
                    <Link to={`/problems/${incident.relatedProblemId}`} className="text-accent hover:underline">
                      {incident.relatedProblemId}
                    </Link>
                  }
                />
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Meta({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/incidents" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> Back to incidents
    </Link>
  )
}
