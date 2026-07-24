import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { FilterX, Inbox, Search } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { CreateIncidentDialog } from '@/components/create-incident-dialog'
import { IncidentStatusBadge, PriorityBadge, SlaBadge } from '@/components/badges'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAgents, useDataActions, useIncidents } from '@/data'
import { agentName, incidentSlaState, makeTimelineEntry, PRIORITY_RANK } from '@/lib/domain'
import { CURRENT_AGENT_ID } from '@/lib/seed'
import { INCIDENT_CATEGORIES, INCIDENT_STATUSES, PRIORITIES } from '@/lib/types'
import type { Incident } from '@/lib/types'

const ALL = 'all'
type SortKey = 'updated' | 'priority' | 'sla'

function matchesSla(inc: Incident, slaFilter: string): boolean {
  if (slaFilter === ALL) return true
  const state = incidentSlaState(inc.status, inc.slaDueAt)
  if (slaFilter === 'risk') return state === 'breaching' || state === 'at-risk'
  return state === slaFilter
}

export default function Incidents() {
  const incidents = useIncidents()
  const agents = useAgents()
  const { updateIncident } = useDataActions()
  const [params, setParams] = useSearchParams()

  const [search, setSearch] = useState(params.get('q') ?? '')
  const [status, setStatus] = useState(params.get('status') ?? ALL)
  const [priority, setPriority] = useState(ALL)
  const [assignee, setAssignee] = useState(params.get('mine') === '1' ? CURRENT_AGENT_ID : ALL)
  const [category, setCategory] = useState(ALL)
  const [sla, setSla] = useState(params.get('sla') ?? ALL)
  const [sort, setSort] = useState<SortKey>('updated')
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const rows = incidents.filter((i) => {
      if (q && !i.summary.toLowerCase().includes(q) && !i.id.toLowerCase().includes(q)) return false
      if (status !== ALL && i.status !== status) return false
      if (priority !== ALL && i.priority !== priority) return false
      if (assignee !== ALL && i.assigneeId !== assignee) return false
      if (category !== ALL && i.category !== category) return false
      if (!matchesSla(i, sla)) return false
      return true
    })
    return rows.sort((a, b) => {
      if (sort === 'priority') return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
      if (sort === 'sla') return new Date(a.slaDueAt).getTime() - new Date(b.slaDueAt).getTime()
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  }, [incidents, search, status, priority, assignee, category, sla, sort])

  const hasFilters =
    search || status !== ALL || priority !== ALL || assignee !== ALL || category !== ALL || sla !== ALL

  function clearFilters() {
    setSearch('')
    setStatus(ALL)
    setPriority(ALL)
    setAssignee(ALL)
    setCategory(ALL)
    setSla(ALL)
    setParams({})
  }

  function toggleAll() {
    setSelected((prev) =>
      prev.size === filtered.length ? new Set() : new Set(filtered.map((i) => i.id)),
    )
  }
  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function bulkReassign(agentId: string) {
    selected.forEach((id) =>
      updateIncident(
        id,
        { assigneeId: agentId },
        makeTimelineEntry('assign', CURRENT_AGENT_ID, `Reassigned to ${agentName(agentId)}.`),
      ),
    )
    toast.success(`Reassigned ${selected.size} incident(s) to ${agentName(agentId)}`)
    setSelected(new Set())
  }
  function bulkStatus(next: string) {
    selected.forEach((id) =>
      updateIncident(
        id,
        { status: next as Incident['status'] },
        makeTimelineEntry('status', CURRENT_AGENT_ID, `Status changed to ${next}.`),
      ),
    )
    toast.success(`Updated ${selected.size} incident(s) to ${next}`)
    setSelected(new Set())
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Incidents"
        description="Triage, assign, and drive incidents to resolution against their SLA."
        actions={<CreateIncidentDialog />}
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID or summary"
            className="pl-9"
            aria-label="Search incidents"
          />
        </div>
        <FilterSelect label="Status" value={status} onChange={setStatus} options={INCIDENT_STATUSES} />
        <FilterSelect label="Priority" value={priority} onChange={setPriority} options={PRIORITIES} />
        <FilterSelect label="Category" value={category} onChange={setCategory} options={INCIDENT_CATEGORIES} />
        <Select value={assignee} onValueChange={setAssignee}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Assignee" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All assignees</SelectItem>
            {agents.map((a) => (
              <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sla} onValueChange={setSla}>
          <SelectTrigger className="w-36"><SelectValue placeholder="SLA" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Any SLA</SelectItem>
            <SelectItem value="risk">At risk / breaching</SelectItem>
            <SelectItem value="on-track">On track</SelectItem>
            <SelectItem value="met">Met</SelectItem>
            <SelectItem value="breached">Breached</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="updated">Sort: Updated</SelectItem>
            <SelectItem value="priority">Sort: Priority</SelectItem>
            <SelectItem value="sla">Sort: SLA due</SelectItem>
          </SelectContent>
        </Select>
        {hasFilters ? (
          <Button variant="ghost" onClick={clearFilters}>
            <FilterX className="size-4" /> Clear
          </Button>
        ) : null}
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span className="tabular-nums">{filtered.length} of {incidents.length} incidents</span>
      </div>

      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-muted/50 px-4 py-2.5">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <Select onValueChange={bulkReassign}>
            <SelectTrigger className="h-8 w-44"><SelectValue placeholder="Reassign to…" /></SelectTrigger>
            <SelectContent>
              {agents.map((a) => (
                <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select onValueChange={bulkStatus}>
            <SelectTrigger className="h-8 w-40"><SelectValue placeholder="Set status…" /></SelectTrigger>
            <SelectContent>
              {INCIDENT_STATUSES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear selection</Button>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={FilterX}
            title="No incidents match these filters"
            description="Try widening your search or clearing filters to see the full queue."
            action={<Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
          />
        ) : (
          <EmptyState
            icon={Inbox}
            title="Your queue is clear"
            description="No incidents right now. New reports will land here automatically."
            action={<CreateIncidentDialog />}
          />
        )
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="w-10">
                  <Checkbox
                    checked={selected.size === filtered.length && filtered.length > 0}
                    onCheckedChange={toggleAll}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="font-heading">ID</TableHead>
                <TableHead className="font-heading">Summary</TableHead>
                <TableHead className="font-heading">Priority</TableHead>
                <TableHead className="font-heading">Status</TableHead>
                <TableHead className="font-heading">SLA</TableHead>
                <TableHead className="font-heading">Assignee</TableHead>
                <TableHead className="hidden font-heading lg:table-cell">Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((i) => {
                const state = incidentSlaState(i.status, i.slaDueAt)
                return (
                  <TableRow key={i.id} className="group">
                    <TableCell>
                      <Checkbox
                        checked={selected.has(i.id)}
                        onCheckedChange={() => toggleOne(i.id)}
                        aria-label={`Select ${i.id}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium tabular-nums text-accent">
                      <Link to={`/incidents/${i.id}`} className="hover:underline">{i.id}</Link>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <Link to={`/incidents/${i.id}`} className="line-clamp-1 text-foreground hover:underline">
                        {i.summary}
                      </Link>
                      <span className="text-xs text-muted-foreground">{i.category}</span>
                    </TableCell>
                    <TableCell><PriorityBadge priority={i.priority} /></TableCell>
                    <TableCell><IncidentStatusBadge status={i.status} /></TableCell>
                    <TableCell><SlaBadge state={state} slaDueAt={i.slaDueAt} /></TableCell>
                    <TableCell><AgentChip agentId={i.assigneeId} /></TableCell>
                    <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground lg:table-cell">
                      {format(new Date(i.updatedAt), 'MMM d, HH:mm')}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: readonly string[]
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-36"><SelectValue placeholder={label} /></SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {label.toLowerCase()}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
