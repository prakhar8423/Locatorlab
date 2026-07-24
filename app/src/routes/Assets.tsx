import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { Boxes, FilterX, Search } from 'lucide-react'
import { PageHeader } from '@/components/page-header'
import { EmptyState } from '@/components/empty-state'
import { AgentChip } from '@/components/agent-chip'
import { AssetStatusBadge } from '@/components/badges'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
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
import { useAssets } from '@/data'
import { ASSET_STATUSES, ASSET_TYPES } from '@/lib/types'
import type { Asset } from '@/lib/types'

const ALL = 'all'

export default function Assets() {
  const assets = useAssets()
  const [search, setSearch] = useState('')
  const [type, setType] = useState(ALL)
  const [status, setStatus] = useState(ALL)
  const [selected, setSelected] = useState<Asset | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return assets.filter((a) => {
      if (
        q &&
        !a.name.toLowerCase().includes(q) &&
        !a.assetTag.toLowerCase().includes(q) &&
        !a.location.toLowerCase().includes(q)
      )
        return false
      if (type !== ALL && a.type !== type) return false
      if (status !== ALL && a.status !== status) return false
      return true
    })
  }, [assets, search, type, status])

  const hasFilters = search || type !== ALL || status !== ALL

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assets & CIs"
        description="The configuration-item inventory — hardware, software, and the tickets attached to each."
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by tag, name, or location" className="pl-9" aria-label="Search assets" />
        </div>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All types</SelectItem>
            {ASSET_TYPES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {ASSET_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters ? (
          <Button variant="ghost" onClick={() => { setSearch(''); setType(ALL); setStatus(ALL) }}>
            <FilterX className="size-4" /> Clear
          </Button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={hasFilters ? FilterX : Boxes}
          title={hasFilters ? 'No assets match' : 'No assets tracked'}
          description={hasFilters ? 'Adjust your filters to see more of the inventory.' : 'Configuration items will appear here.'}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="font-heading">Tag</TableHead>
                <TableHead className="font-heading">Name</TableHead>
                <TableHead className="font-heading">Type</TableHead>
                <TableHead className="font-heading">Status</TableHead>
                <TableHead className="hidden font-heading md:table-cell">Owner</TableHead>
                <TableHead className="hidden font-heading lg:table-cell">Location</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((a) => (
                <TableRow
                  key={a.id}
                  onClick={() => setSelected(a)}
                  className="cursor-pointer"
                >
                  <TableCell className="font-medium tabular-nums text-foreground">{a.assetTag}</TableCell>
                  <TableCell className="text-foreground">{a.name}</TableCell>
                  <TableCell><Badge className="border-transparent bg-secondary text-secondary-foreground">{a.type}</Badge></TableCell>
                  <TableCell><AssetStatusBadge status={a.status} /></TableCell>
                  <TableCell className="hidden md:table-cell"><AgentChip agentId={a.ownerId} /></TableCell>
                  <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">{a.location}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-md">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle className="font-heading">{selected.name}</SheetTitle>
                <SheetDescription>{selected.assetTag} · {selected.type}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 px-4 pb-6 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <AssetStatusBadge status={selected.status} />
                </div>
                <Separator />
                <Detail label="Owner" value={<AgentChip agentId={selected.ownerId} />} />
                <Detail label="Location" value={selected.location} />
                <Detail label="Purchased" value={format(new Date(selected.purchasedAt), 'MMM d, yyyy')} />
                {selected.specs ? <Detail label="Specs" value={selected.specs} /> : null}
                <Separator />
                <div className="space-y-2">
                  <p className="font-medium text-foreground">Linked tickets</p>
                  {selected.linkedTicketIds.length ? (
                    <ul className="space-y-1">
                      {selected.linkedTicketIds.map((tid) => (
                        <li key={tid}>
                          <Link to={`/incidents/${tid}`} className="tabular-nums text-accent hover:underline">{tid}</Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">No tickets linked to this asset.</p>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  )
}
