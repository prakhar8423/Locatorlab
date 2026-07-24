import { useState } from 'react'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import { addHours } from 'date-fns'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAgents, useDataActions, useIncidents } from '@/data'
import { makeTimelineEntry, nextId } from '@/lib/domain'
import { CURRENT_AGENT_ID } from '@/lib/seed'
import { INCIDENT_CATEGORIES, PRIORITIES } from '@/lib/types'
import type { IncidentCategory, Priority } from '@/lib/types'

const DEFAULT_SLA_HOURS = 24

export function CreateIncidentDialog() {
  const incidents = useIncidents()
  const agents = useAgents()
  const { addIncident } = useDataActions()
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState('')
  const [description, setDescription] = useState('')
  const [requester, setRequester] = useState('')
  const [category, setCategory] = useState<IncidentCategory>('Software')
  const [priority, setPriority] = useState<Priority | ''>('')
  const [assigneeId, setAssigneeId] = useState(CURRENT_AGENT_ID)
  const [touched, setTouched] = useState(false)

  const summaryError = !summary.trim()
  const priorityError = !priority

  function reset() {
    setSummary('')
    setDescription('')
    setRequester('')
    setCategory('Software')
    setPriority('')
    setAssigneeId(CURRENT_AGENT_ID)
    setTouched(false)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (summaryError || priorityError) return
    const id = nextId('INC', incidents.map((i) => i.id))
    const nowIso = new Date().toISOString()
    addIncident({
      id,
      summary: summary.trim(),
      description: description.trim() || summary.trim(),
      category,
      priority: priority as Priority,
      status: 'New',
      slaDueAt: addHours(new Date(), DEFAULT_SLA_HOURS).toISOString(),
      requester: requester.trim() || 'Internal',
      assigneeId,
      createdAt: nowIso,
      updatedAt: nowIso,
      timeline: [makeTimelineEntry('create', CURRENT_AGENT_ID, `Incident ${id} created.`)],
    })
    toast.success(`${id} created`, { description: summary.trim() })
    reset()
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" /> New incident
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading">Log a new incident</DialogTitle>
          <DialogDescription>Capture the report and route it to the right agent.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="inc-summary">Summary</Label>
            <Input
              id="inc-summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short description of the issue"
              aria-invalid={touched && summaryError}
            />
            {touched && summaryError ? (
              <p className="text-xs text-destructive">A summary is required.</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="inc-desc">Description</Label>
            <Textarea
              id="inc-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Symptoms, impact, and any steps to reproduce"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger aria-invalid={touched && priorityError}>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {touched && priorityError ? (
                <p className="text-xs text-destructive">Pick a priority.</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as IncidentCategory)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INCIDENT_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="inc-req">Requester</Label>
              <Input
                id="inc-req"
                value={requester}
                onChange={(e) => setRequester(e.target.value)}
                placeholder="Who reported it"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Assignee</Label>
              <Select value={assigneeId} onValueChange={setAssigneeId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create incident</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
