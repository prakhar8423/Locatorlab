import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { format, addHours } from 'date-fns'
import * as Icons from 'lucide-react'
import { FilterX, Inbox, Search } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { PriorityBadge, RequestStatusBadge } from '@/components/badges'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { useCatalog, useDataActions, useRequests } from '@/data'
import { makeTimelineEntry, nextId } from '@/lib/domain'
import { CURRENT_AGENT_ID } from '@/lib/seed'
import { REQUEST_STATUSES } from '@/lib/types'
import type { CatalogItem } from '@/lib/types'

const ALL = 'all'

function CatalogIcon({ name, className }: { name: string; className?: string }) {
  const Cmp = (Icons as unknown as Record<string, Icons.LucideIcon>)[name] ?? Icons.Package
  return <Cmp className={className} aria-hidden />
}

export default function Requests() {
  const catalog = useCatalog()
  const requests = useRequests()
  const { addRequest } = useDataActions()
  const [params] = useSearchParams()
  const [tab, setTab] = useState(params.get('tab') ?? 'catalog')
  const [active, setActive] = useState<CatalogItem | null>(null)
  const [title, setTitle] = useState('')
  const [details, setDetails] = useState('')
  const [requester, setRequester] = useState('')

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(ALL)
  const [type, setType] = useState(ALL)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return requests
      .filter((r) => {
        if (q && !r.title.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q)) return false
        if (status !== ALL && r.status !== status) return false
        if (type !== ALL && r.catalogType !== type) return false
        return true
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [requests, search, status, type])

  const hasFilters = search || status !== ALL || type !== ALL

  function openCatalog(item: CatalogItem) {
    setActive(item)
    setTitle(item.name)
    setDetails('')
    setRequester('')
  }

  function submitRequest(e: React.FormEvent) {
    e.preventDefault()
    if (!active || !title.trim()) return
    const id = nextId('REQ', requests.map((r) => r.id))
    const nowIso = new Date().toISOString()
    addRequest({
      id,
      catalogType: active.key,
      title: title.trim(),
      details: details.trim() || active.description,
      status: 'Submitted',
      priority: active.defaultPriority,
      requester: requester.trim() || 'Internal',
      slaDueAt: addHours(new Date(), active.defaultSlaHours).toISOString(),
      createdAt: nowIso,
      updatedAt: nowIso,
      timeline: [makeTimelineEntry('create', CURRENT_AGENT_ID, `Request ${id} submitted via catalog.`)],
    })
    toast.success(`${id} submitted`, { description: title.trim() })
    setActive(null)
    setTab('queue')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service requests"
        description="Order from the catalog and track fulfillment from submission to close."
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="catalog">Catalog</TabsTrigger>
          <TabsTrigger value="queue">Request queue ({requests.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog" className="mt-6">
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(17rem,1fr))]">
            {catalog.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => openCatalog(item)}
                className="group flex flex-col gap-3 rounded-lg border border-border bg-card p-5 text-left transition-colors hover:border-primary/40"
              >
                <span className="flex size-10 items-center justify-center rounded-md bg-muted text-primary">
                  <CatalogIcon name={item.icon} className="size-5" />
                </span>
                <div className="space-y-1">
                  <p className="font-heading font-semibold text-foreground">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
                <span className="mt-auto text-xs font-medium text-muted-foreground">
                  Target SLA · {item.defaultSlaHours}h
                </span>
              </button>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="queue" className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-52 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search requests" className="pl-9" aria-label="Search requests" />
            </div>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All types</SelectItem>
                {catalog.map((c) => (
                  <SelectItem key={c.key} value={c.key}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-44"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All statuses</SelectItem>
                {REQUEST_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasFilters ? (
              <Button variant="ghost" onClick={() => { setSearch(''); setStatus(ALL); setType(ALL) }}>
                <FilterX className="size-4" /> Clear
              </Button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={hasFilters ? FilterX : Inbox}
              title={hasFilters ? 'No requests match' : 'No requests yet'}
              description={hasFilters ? 'Adjust your filters to see more results.' : 'Submitted requests from the catalog will appear here.'}
            />
          ) : (
            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="font-heading">ID</TableHead>
                    <TableHead className="font-heading">Title</TableHead>
                    <TableHead className="font-heading">Type</TableHead>
                    <TableHead className="font-heading">Priority</TableHead>
                    <TableHead className="font-heading">Status</TableHead>
                    <TableHead className="font-heading">Assignee</TableHead>
                    <TableHead className="hidden font-heading lg:table-cell">Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => {
                    const cat = catalog.find((c) => c.key === r.catalogType)
                    return (
                      <TableRow key={r.id}>
                        <TableCell className="font-medium tabular-nums text-accent">
                          <Link to={`/requests/${r.id}`} className="hover:underline">{r.id}</Link>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <Link to={`/requests/${r.id}`} className="line-clamp-1 text-foreground hover:underline">{r.title}</Link>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{cat?.name ?? r.catalogType}</TableCell>
                        <TableCell><PriorityBadge priority={r.priority} /></TableCell>
                        <TableCell><RequestStatusBadge status={r.status} /></TableCell>
                        <TableCell><AgentChip agentId={r.assigneeId} /></TableCell>
                        <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground lg:table-cell">
                          {format(new Date(r.updatedAt), 'MMM d, HH:mm')}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">{active?.name}</DialogTitle>
            <DialogDescription>{active?.description}</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitRequest} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="req-title">Title</Label>
              <Input id="req-title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="req-details">Details</Label>
              <Textarea id="req-details" value={details} onChange={(e) => setDetails(e.target.value)} rows={3} placeholder="Any specifics for the fulfillment team" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="req-requester">Requester</Label>
              <Input id="req-requester" value={requester} onChange={(e) => setRequester(e.target.value)} placeholder="Who is this for" />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setActive(null)}>Cancel</Button>
              <Button type="submit" disabled={!title.trim()}>Submit request</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
