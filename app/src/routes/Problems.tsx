import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FilterX, Search, ShieldAlert } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { PriorityBadge, ProblemStatusBadge } from '@/components/badges'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { useProblems } from '@/data'
import { PROBLEM_STATUSES } from '@/lib/types'

const ALL = 'all'

export default function Problems() {
  const problems = useProblems()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(ALL)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return problems.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q) && !p.id.toLowerCase().includes(q)) return false
      if (status !== ALL && p.status !== status) return false
      return true
    })
  }, [problems, search, status])

  const hasFilters = search || status !== ALL

  return (
    <div className="space-y-6">
      <PageHeader
        title="Problems"
        description="Root-cause investigations that group recurring incidents into a single known error."
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search problems" className="pl-9" aria-label="Search problems" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-48"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {PROBLEM_STATUSES.map((s) => (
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
          icon={hasFilters ? FilterX : ShieldAlert}
          title={hasFilters ? 'No problems match' : 'No open problems'}
          description={hasFilters ? 'Adjust your filters to see more.' : 'Correlated incidents will surface as problems here.'}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="font-heading">ID</TableHead>
                <TableHead className="font-heading">Title</TableHead>
                <TableHead className="font-heading">Status</TableHead>
                <TableHead className="font-heading">Priority</TableHead>
                <TableHead className="font-heading">Linked</TableHead>
                <TableHead className="font-heading">Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium tabular-nums text-accent">
                    <Link to={`/problems/${p.id}`} className="hover:underline">{p.id}</Link>
                  </TableCell>
                  <TableCell className="max-w-md">
                    <Link to={`/problems/${p.id}`} className="line-clamp-1 text-foreground hover:underline">{p.title}</Link>
                  </TableCell>
                  <TableCell><ProblemStatusBadge status={p.status} /></TableCell>
                  <TableCell><PriorityBadge priority={p.priority} /></TableCell>
                  <TableCell className="tabular-nums text-sm text-muted-foreground">{p.linkedIncidentIds.length} incidents</TableCell>
                  <TableCell><AgentChip agentId={p.ownerId} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
