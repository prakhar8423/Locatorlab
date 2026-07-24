import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { format, isToday, subDays } from 'date-fns'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlarmClockOff,
  CalendarClock,
  CheckCircle2,
  Inbox,
  Ticket,
} from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { KpiTile } from '@/components/kpi-tile'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { useChanges, useIncidents } from '@/data'
import { incidentSlaState } from '@/lib/domain'
import { CURRENT_AGENT_ID } from '@/lib/seed'
import { INCIDENT_STATUSES, PRIORITIES } from '@/lib/types'
import type { Incident, IncidentStatus } from '@/lib/types'

const CHART_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']
const VOLUME_DAYS = 14
const OPEN_STATUSES: IncidentStatus[] = INCIDENT_STATUSES.filter(
  (s) => s !== 'Resolved' && s !== 'Closed',
)

function useDashboard(incidents: Incident[]) {
  return useMemo(() => {
    const open = incidents.filter((i) => OPEN_STATUSES.includes(i.status))
    const breaching = incidents.filter((i) => {
      const s = incidentSlaState(i.status, i.slaDueAt)
      return s === 'breaching' || s === 'at-risk'
    })
    const mine = open.filter((i) => i.assigneeId === CURRENT_AGENT_ID)
    const resolvedToday = incidents.filter(
      (i) => (i.status === 'Resolved' || i.status === 'Closed') && isToday(new Date(i.updatedAt)),
    )

    const volume = Array.from({ length: VOLUME_DAYS }, (_, idx) => {
      const day = subDays(new Date(), VOLUME_DAYS - 1 - idx)
      const key = format(day, 'yyyy-MM-dd')
      const created = incidents.filter((i) => format(new Date(i.createdAt), 'yyyy-MM-dd') === key).length
      const resolved = incidents.filter(
        (i) =>
          (i.status === 'Resolved' || i.status === 'Closed') &&
          format(new Date(i.updatedAt), 'yyyy-MM-dd') === key,
      ).length
      return { label: format(day, 'MMM d'), created, resolved }
    })

    const byPriority = PRIORITIES.map((p) => ({
      name: p,
      value: incidents.filter((i) => i.priority === p).length,
    })).filter((d) => d.value > 0)

    const byStatus = INCIDENT_STATUSES.map((s) => ({
      name: s,
      value: incidents.filter((i) => i.status === s).length,
    }))

    const resolvedCount = incidents.filter((i) => {
      const s = incidentSlaState(i.status, i.slaDueAt)
      return s === 'met' || s === 'breached'
    })
    const metCount = incidents.filter((i) => incidentSlaState(i.status, i.slaDueAt) === 'met').length
    const compliance = resolvedCount.length ? Math.round((metCount / resolvedCount.length) * 100) : 100

    const recent = [...incidents]
      .flatMap((i) => i.timeline.map((t) => ({ ...t, incidentId: i.id, summary: i.summary })))
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 8)

    return {
      openCount: open.length,
      breachingCount: breaching.length,
      mineCount: mine.length,
      resolvedTodayCount: resolvedToday.length,
      volume,
      byPriority,
      byStatus,
      compliance,
      recent,
    }
  }, [incidents])
}

export default function Overview() {
  const incidents = useIncidents()
  const changes = useChanges()
  const d = useDashboard(incidents)
  const pendingApprovals = changes.filter((c) => c.status === 'Pending Approval').length

  return (
    <div className="space-y-8">
      <PageHeader
        title="Operations overview"
        description="Live health of the service desk — queues, SLA risk, and recent activity across every channel."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiTile label="Open incidents" value={d.openCount} hint="View queue" to="/incidents" icon={Ticket} />
        <KpiTile
          label="SLA at risk"
          value={d.breachingCount}
          hint="Breaching soon"
          to="/incidents?sla=risk"
          icon={AlarmClockOff}
          emphasis="alert"
        />
        <KpiTile label="Awaiting my action" value={d.mineCount} hint="My queue" to="/incidents?mine=1" icon={Inbox} />
        <KpiTile label="Resolved today" value={d.resolvedTodayCount} hint="Great work" to="/incidents?status=Resolved" icon={CheckCircle2} />
        <KpiTile
          label="Change approvals"
          value={pendingApprovals}
          hint="Pending review"
          to="/changes"
          icon={CalendarClock}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-heading text-base">Ticket volume · last 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={d.volume} margin={{ left: -18, right: 8, top: 4 }}>
                <defs>
                  <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" interval={1} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" allowDecimals={false} width={32} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--popover)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    fontSize: 12,
                    color: 'var(--popover-foreground)',
                  }}
                />
                <Area type="monotone" dataKey="created" name="Created" stroke="var(--chart-1)" fill="url(#gCreated)" strokeWidth={2} />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="var(--chart-2)" fill="url(#gResolved)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">SLA compliance</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="flex items-baseline gap-2">
              <span className="font-heading text-5xl font-semibold tabular-nums text-foreground">{d.compliance}%</span>
              <span className="text-sm text-muted-foreground">of closed within SLA</span>
            </div>
            <Progress value={d.compliance} />
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">By priority</p>
              {d.byPriority.length ? (
                <div className="space-y-2">
                  {d.byPriority.map((p, i) => (
                    <div key={p.name} className="flex items-center gap-3 text-sm">
                      <span className="w-6 font-medium text-muted-foreground">{p.name}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(p.value / incidents.length) * 100}%`,
                            background: CHART_COLORS[i % CHART_COLORS.length],
                          }}
                        />
                      </div>
                      <span className="w-6 text-right tabular-nums text-muted-foreground">{p.value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No incidents to break down.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">Priority mix</CardTitle>
          </CardHeader>
          <CardContent>
            {d.byPriority.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={d.byPriority} dataKey="value" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={2} stroke="var(--card)">
                    {d.byPriority.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'var(--popover)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)',
                      fontSize: 12,
                      color: 'var(--popover-foreground)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState icon={Ticket} title="No incidents" description="Priority breakdown appears once incidents exist." />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">Status breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={d.byStatus} margin={{ left: -22, right: 8, top: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={10} stroke="var(--muted-foreground)" interval={0} angle={-12} textAnchor="end" height={44} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="var(--muted-foreground)" allowDecimals={false} width={28} />
                <Tooltip
                  cursor={{ fill: 'var(--muted)' }}
                  contentStyle={{
                    background: 'var(--popover)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    fontSize: 12,
                    color: 'var(--popover-foreground)',
                  }}
                />
                <Bar dataKey="value" name="Incidents" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            {d.recent.length ? (
              <ol className="space-y-4">
                {d.recent.map((r) => (
                  <li key={r.id} className="flex gap-3">
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-sm text-foreground">{r.message}</p>
                      <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Link to={`/incidents/${r.incidentId}`} className="font-medium text-accent hover:underline">
                          {r.incidentId}
                        </Link>
                        · {format(new Date(r.at), 'MMM d, HH:mm')}
                      </p>
                    </div>
                    <AgentChip agentId={r.actorId} className="ml-auto hidden shrink-0 xl:flex" />
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState icon={Inbox} title="Nothing yet" description="Activity from incidents will show up here." />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
