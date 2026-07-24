import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { format, isSameDay } from 'date-fns'
import { CalendarClock, FilterX, GitPullRequestArrow, Search } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { ChangeStatusBadge, RiskBadge } from '@/components/badges'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import { useChanges } from '@/data'
import { CHANGE_STATUSES } from '@/lib/types'
import type { Change } from '@/lib/types'

const ALL = 'all'
const UPCOMING_STATUSES: Change['status'][] = ['Approved', 'Scheduled']

export default function Changes() {
  const changes = useChanges()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(ALL)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return changes.filter((c) => {
      if (q && !c.title.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false
      if (status !== ALL && c.status !== status) return false
      return true
    })
  }, [changes, search, status])

  const upcoming = useMemo(
    () =>
      changes
        .filter((c) => UPCOMING_STATUSES.includes(c.status))
        .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime()),
    [changes],
  )

  const grouped = useMemo(() => {
    const groups: { day: Date; items: Change[] }[] = []
    upcoming.forEach((c) => {
      const start = new Date(c.scheduledStart)
      const last = groups[groups.length - 1]
      if (last && isSameDay(last.day, start)) last.items.push(c)
      else groups.push({ day: start, items: [c] })
    })
    return groups
  }, [upcoming])

  const hasFilters = search || status !== ALL

  return (
    <div className="space-y-6">
      <PageHeader
        title="Changes"
        description="Plan, approve, and schedule change requests against their risk and maintenance windows."
      />

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All changes ({changes.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-52 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search changes" className="pl-9" aria-label="Search changes" />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-48"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All statuses</SelectItem>
                {CHANGE_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters ? (
              <Button variant="ghost" onClick={() => { setSearch(''); setStatus(ALL) }}>
                <FilterX className="size-4" /> Clear
              </Button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={hasFilters ? FilterX : GitPullRequestArrow}
              title={hasFilters ? 'No changes match' : 'No change requests'}
              description={hasFilters ? 'Adjust your filters to see more.' : 'Raised changes will appear here.'}
            />
          ) : (
            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="font-heading">ID</TableHead>
                    <TableHead className="font-heading">Title</TableHead>
                    <TableHead className="font-heading">Type</TableHead>
                    <TableHead className="font-heading">Risk</TableHead>
                    <TableHead className="font-heading">Status</TableHead>
                    <TableHead className="hidden font-heading lg:table-cell">Window</TableHead>
                    <TableHead className="font-heading">Owner</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium tabular-nums text-accent">
                        <Link to={`/changes/${c.id}`} className="hover:underline">{c.id}</Link>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <Link to={`/changes/${c.id}`} className="line-clamp-1 text-foreground hover:underline">{c.title}</Link>
                      </TableCell>
                      <TableCell><Badge className="border-transparent bg-secondary text-secondary-foreground">{c.type}</Badge></TableCell>
                      <TableCell><RiskBadge risk={c.risk} /></TableCell>
                      <TableCell><ChangeStatusBadge status={c.status} /></TableCell>
                      <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground lg:table-cell">
                        {format(new Date(c.scheduledStart), 'MMM d, HH:mm')}
                      </TableCell>
                      <TableCell><AgentChip agentId={c.ownerId} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="mt-6 space-y-6">
          {grouped.length === 0 ? (
            <EmptyState icon={CalendarClock} title="Nothing scheduled" description="Approved and scheduled changes will be grouped by day here." />
          ) : (
            grouped.map((group) => (
              <div key={group.day.toISOString()} className="space-y-3">
                <h2 className="font-heading text-sm font-semibold text-muted-foreground">
                  {format(group.day, 'EEEE, MMM d')}
                </h2>
                <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(20rem,1fr))]">
                  {group.items.map((c) => (
                    <Link key={c.id} to={`/changes/${c.id}`}>
                      <Card className="transition-colors hover:border-primary/40">
                        <CardContent className="space-y-3 pt-5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium tabular-nums text-accent">{c.id}</span>
                            <RiskBadge risk={c.risk} />
                          </div>
                          <p className="line-clamp-2 text-sm font-medium text-foreground">{c.title}</p>
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>{format(new Date(c.scheduledStart), 'HH:mm')}–{format(new Date(c.scheduledEnd), 'HH:mm')}</span>
                            <ChangeStatusBadge status={c.status} />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
