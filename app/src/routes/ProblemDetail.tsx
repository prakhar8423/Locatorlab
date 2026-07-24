import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ArrowLeft, CircleAlert, Lightbulb, Link2Off } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { IncidentStatusBadge, PriorityBadge, ProblemStatusBadge } from '@/components/badges'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useDataActions, useIncidents, useProblem } from '@/data'
import { PROBLEM_STATUSES } from '@/lib/types'
import type { ProblemStatus } from '@/lib/types'

export default function ProblemDetail() {
  const { id } = useParams()
  const problem = useProblem(id)
  const incidents = useIncidents()
  const { updateProblem } = useDataActions()
  const navigate = useNavigate()

  if (!problem) {
    return (
      <div className="space-y-6">
        <BackLink />
        <EmptyState
          icon={CircleAlert}
          title="Problem not found"
          description="This problem record is unavailable."
          action={<Button onClick={() => navigate('/problems')}>Back to problems</Button>}
        />
      </div>
    )
  }

  const linked = incidents.filter((i) => problem.linkedIncidentIds.includes(i.id))
  const isKnownError = problem.status === 'Known Error'

  function setStatus(next: ProblemStatus) {
    if (!problem) return
    updateProblem(problem.id, { status: next })
    toast.success(`Problem marked ${next}`)
  }
  function unlink(incidentId: string) {
    if (!problem) return
    updateProblem(problem.id, {
      linkedIncidentIds: problem.linkedIncidentIds.filter((x) => x !== incidentId),
    })
    toast.success(`Unlinked ${incidentId}`)
  }

  return (
    <div className="space-y-6">
      <BackLink />
      <PageHeader
        title={problem.title}
        description={`${problem.id} · opened ${format(new Date(problem.createdAt), 'MMM d, yyyy')}`}
        actions={
          <div className="flex items-center gap-2">
            <PriorityBadge priority={problem.priority} />
            <ProblemStatusBadge status={problem.status} />
          </div>
        }
      />

      {isKnownError && problem.workaround ? (
        <Card className="border-[color-mix(in_oklab,var(--destructive)_35%,var(--border))]">
          <CardContent className="flex gap-3 pt-6">
            <Lightbulb className="mt-0.5 size-5 shrink-0 text-[var(--chart-3)]" aria-hidden />
            <div>
              <p className="font-heading font-semibold text-foreground">Known error — workaround available</p>
              <p className="mt-1 text-sm text-foreground">{problem.workaround}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Investigation</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="mb-1 font-medium text-foreground">Description</p>
                <p className="leading-relaxed text-muted-foreground">{problem.description}</p>
              </div>
              <div>
                <p className="mb-1 font-medium text-foreground">Root cause</p>
                <p className="leading-relaxed text-muted-foreground">{problem.rootCause ?? 'Under investigation.'}</p>
              </div>
              <div>
                <p className="mb-1 font-medium text-foreground">Workaround</p>
                <p className="leading-relaxed text-muted-foreground">{problem.workaround ?? 'None documented yet.'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Linked incidents ({linked.length})</CardTitle></CardHeader>
            <CardContent>
              {linked.length ? (
                <ul className="divide-y divide-border">
                  {linked.map((i) => (
                    <li key={i.id} className="flex items-center gap-3 py-3">
                      <Link to={`/incidents/${i.id}`} className="font-medium tabular-nums text-accent hover:underline">{i.id}</Link>
                      <span className="line-clamp-1 flex-1 text-sm text-foreground">{i.summary}</span>
                      <IncidentStatusBadge status={i.status} />
                      <Button size="icon" variant="ghost" onClick={() => unlink(i.id)} aria-label={`Unlink ${i.id}`}>
                        <Link2Off className="size-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState icon={Link2Off} title="No linked incidents" description="Link incidents to correlate them with this problem." />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="font-heading text-base">Manage</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1.5">
                <p className="font-medium text-foreground">Status</p>
                <Select value={problem.status} onValueChange={(v) => setStatus(v as ProblemStatus)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROBLEM_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Owner</span>
                <AgentChip agentId={problem.ownerId} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/problems" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" /> Back to problems
    </Link>
  )
}
