import { addDays, addHours, subDays, subHours } from 'date-fns'
import type {
  Agent,
  Asset,
  Change,
  Incident,
  Problem,
  ServiceRequest,
  TimelineEntry,
} from './types'

const now = () => new Date()
const iso = (d: Date) => d.toISOString()

export const AGENTS: Agent[] = [
  { id: 'ag-1', name: 'Maya Chen', email: 'maya.chen@acme.io', avatarInitials: 'MC', role: 'Lead', team: 'Service Desk' },
  { id: 'ag-2', name: 'Diego Alvarez', email: 'diego.alvarez@acme.io', avatarInitials: 'DA', role: 'Agent', team: 'Service Desk' },
  { id: 'ag-3', name: 'Priya Nair', email: 'priya.nair@acme.io', avatarInitials: 'PN', role: 'Agent', team: 'Endpoint' },
  { id: 'ag-4', name: 'Tomas Berg', email: 'tomas.berg@acme.io', avatarInitials: 'TB', role: 'Agent', team: 'Network' },
  { id: 'ag-5', name: 'Sara Okoye', email: 'sara.okoye@acme.io', avatarInitials: 'SO', role: 'Lead', team: 'Infrastructure' },
  { id: 'ag-6', name: 'Liam Novak', email: 'liam.novak@acme.io', avatarInitials: 'LN', role: 'Agent', team: 'Endpoint' },
  { id: 'ag-7', name: 'Hana Ito', email: 'hana.ito@acme.io', avatarInitials: 'HI', role: 'Agent', team: 'Identity' },
  { id: 'ag-8', name: 'Owen Reed', email: 'owen.reed@acme.io', avatarInitials: 'OR', role: 'Agent', team: 'Network' },
  { id: 'ag-9', name: 'Grace Kim', email: 'grace.kim@acme.io', avatarInitials: 'GK', role: 'Admin', team: 'Infrastructure' },
  { id: 'ag-10', name: 'Noah Silva', email: 'noah.silva@acme.io', avatarInitials: 'NS', role: 'Agent', team: 'Service Desk' },
]

// The signed-in agent driving "my queue" / assignee defaults.
export const CURRENT_AGENT_ID = 'ag-1'

const REQUESTERS = [
  'Ella Foster', 'Marcus Webb', 'Anaya Patel', 'Ben Carter', 'Sofia Ruiz',
  'Jack Thompson', 'Mei Lin', 'Oscar Diaz', 'Ivy Brooks', 'Ryan Cole',
  'Zoe Adams', 'Felix Yang', 'Nadia Haq', 'Leo Martin', 'Chloe Evans',
]

const pick = <T,>(arr: T[], i: number) => arr[i % arr.length]

function tl(actorId: string, entries: Array<[TimelineEntry['type'], string, Date]>): TimelineEntry[] {
  return entries.map(([type, message, at], i) => ({
    id: `tle-${at.getTime()}-${i}`,
    type,
    actorId,
    message,
    at: iso(at),
  }))
}

type IncidentSeed = {
  summary: string
  category: Incident['category']
  priority: Incident['priority']
  status: Incident['status']
  slaHours: number
}

const INCIDENT_SEEDS: IncidentSeed[] = [
  { summary: 'VPN drops every few minutes for remote staff', category: 'Network', priority: 'P1', status: 'In Progress', slaHours: -1 },
  { summary: 'Outlook not syncing on multiple devices', category: 'Email', priority: 'P2', status: 'In Progress', slaHours: 2 },
  { summary: 'Shared finance drive inaccessible', category: 'Access', priority: 'P2', status: 'New', slaHours: 3 },
  { summary: 'Laptop will not boot after update', category: 'Hardware', priority: 'P2', status: 'On Hold', slaHours: 6 },
  { summary: 'CRM extremely slow during peak hours', category: 'Software', priority: 'P3', status: 'New', slaHours: 20 },
  { summary: 'Printer on 4th floor offline', category: 'Hardware', priority: 'P4', status: 'New', slaHours: 40 },
  { summary: 'MFA prompts not arriving on phone', category: 'Access', priority: 'P1', status: 'New', slaHours: -3 },
  { summary: 'Video calls freezing in Teams', category: 'Software', priority: 'P3', status: 'In Progress', slaHours: 10 },
  { summary: 'Guest Wi-Fi captive portal broken', category: 'Network', priority: 'P3', status: 'Resolved', slaHours: 5 },
  { summary: 'Email attachments over 10MB rejected', category: 'Email', priority: 'P3', status: 'In Progress', slaHours: 14 },
  { summary: 'New starter cannot log in on day one', category: 'Access', priority: 'P1', status: 'Resolved', slaHours: 8 },
  { summary: 'Adobe license deactivated unexpectedly', category: 'Software', priority: 'P3', status: 'Closed', slaHours: 30 },
  { summary: 'Docking station not charging laptop', category: 'Hardware', priority: 'P4', status: 'In Progress', slaHours: 50 },
  { summary: 'Slow file transfer to NAS', category: 'Network', priority: 'P3', status: 'On Hold', slaHours: 18 },
  { summary: 'Spam bypassing email filter', category: 'Email', priority: 'P2', status: 'New', slaHours: 1 },
  { summary: 'Password self-service portal errors', category: 'Access', priority: 'P2', status: 'In Progress', slaHours: 4 },
  { summary: 'Conference room display no signal', category: 'Hardware', priority: 'P4', status: 'Resolved', slaHours: 36 },
  { summary: 'ERP export job failing nightly', category: 'Software', priority: 'P2', status: 'In Progress', slaHours: -2 },
  { summary: 'Two-factor lockout after phone reset', category: 'Access', priority: 'P2', status: 'Resolved', slaHours: 7 },
  { summary: 'Wireless mouse pairing intermittently', category: 'Hardware', priority: 'P4', status: 'Closed', slaHours: 60 },
  { summary: 'Site-to-site tunnel to branch down', category: 'Network', priority: 'P1', status: 'In Progress', slaHours: 1 },
  { summary: 'Calendar invites duplicating', category: 'Email', priority: 'P3', status: 'New', slaHours: 22 },
  { summary: 'Antivirus blocking internal tool', category: 'Software', priority: 'P3', status: 'On Hold', slaHours: 12 },
  { summary: 'External monitor flickering', category: 'Hardware', priority: 'P4', status: 'New', slaHours: 44 },
  { summary: 'SSO to analytics dashboard failing', category: 'Access', priority: 'P2', status: 'In Progress', slaHours: 3 },
  { summary: 'Phishing report from marketing team', category: 'Email', priority: 'P1', status: 'Resolved', slaHours: 9 },
  { summary: 'Disk almost full on build server', category: 'Software', priority: 'P2', status: 'New', slaHours: 5 },
  { summary: 'Keyboard keys sticking on ThinkPad', category: 'Hardware', priority: 'P4', status: 'Closed', slaHours: 70 },
  { summary: 'DNS resolution slow across office', category: 'Network', priority: 'P2', status: 'In Progress', slaHours: 6 },
  { summary: 'Mailbox over quota, cannot send', category: 'Email', priority: 'P3', status: 'Resolved', slaHours: 16 },
]

export function seedIncidents(): Incident[] {
  return INCIDENT_SEEDS.map((s, i) => {
    const created = subDays(subHours(now(), (i % 12) * 3), i % 21)
    const updated = subHours(now(), (i % 9) + 1)
    const slaDueAt = addHours(now(), s.slaHours)
    const id = `INC-${1001 + i}`
    return {
      id,
      summary: s.summary,
      description: `${s.summary}. Reported by ${pick(REQUESTERS, i)}; investigation in progress with reproduction steps attached.`,
      category: s.category,
      priority: s.priority,
      status: s.status,
      slaDueAt: iso(slaDueAt),
      requester: pick(REQUESTERS, i),
      assigneeId: pick(AGENTS, i + 1).id,
      relatedProblemId: i % 7 === 0 ? `PRB-${3001 + (i % 8)}` : undefined,
      relatedCiId: i % 5 === 0 ? `ast-${(i % 24) + 1}` : undefined,
      createdAt: iso(created),
      updatedAt: iso(updated),
      timeline: tl(pick(AGENTS, i + 1).id, [
        ['create', 'Incident created from email intake.', created],
        ['assign', `Assigned to ${pick(AGENTS, i + 1).name}.`, addHours(created, 1)],
        ...(s.status !== 'New'
          ? ([['status', 'Moved to In Progress.', addHours(created, 2)]] as Array<[TimelineEntry['type'], string, Date]>)
          : []),
      ]),
    }
  })
}

const REQUEST_SEEDS: Array<{ catalogType: ServiceRequest['catalogType']; title: string; status: ServiceRequest['status']; priority: ServiceRequest['priority'] }> = [
  { catalogType: 'new-laptop', title: 'MacBook Pro 14" for design hire', status: 'Approved', priority: 'P3' },
  { catalogType: 'access-request', title: 'Access to Salesforce reports', status: 'Submitted', priority: 'P2' },
  { catalogType: 'password-reset', title: 'Reset locked AD account', status: 'Fulfilled', priority: 'P2' },
  { catalogType: 'software-license', title: 'Figma organization seat', status: 'In Fulfillment', priority: 'P3' },
  { catalogType: 'onboarding', title: 'Onboarding: Marketing analyst', status: 'In Fulfillment', priority: 'P2' },
  { catalogType: 'peripheral', title: '27" monitor + USB-C dock', status: 'Submitted', priority: 'P4' },
  { catalogType: 'new-laptop', title: 'Replacement laptop (damaged)', status: 'Approved', priority: 'P2' },
  { catalogType: 'access-request', title: 'GitHub org membership', status: 'Fulfilled', priority: 'P3' },
  { catalogType: 'software-license', title: 'Adobe Creative Cloud license', status: 'Rejected', priority: 'P3' },
  { catalogType: 'password-reset', title: 'VPN certificate re-issue', status: 'Closed', priority: 'P2' },
  { catalogType: 'onboarding', title: 'Onboarding: Backend engineer', status: 'Approved', priority: 'P2' },
  { catalogType: 'peripheral', title: 'Ergonomic keyboard + mouse', status: 'Fulfilled', priority: 'P4' },
  { catalogType: 'access-request', title: 'Finance shared drive access', status: 'Submitted', priority: 'P2' },
  { catalogType: 'software-license', title: 'Zoom Pro upgrade', status: 'In Fulfillment', priority: 'P4' },
  { catalogType: 'new-laptop', title: 'Dev laptop, 64GB RAM', status: 'Submitted', priority: 'P3' },
  { catalogType: 'onboarding', title: 'Onboarding: Sales associate', status: 'Closed', priority: 'P2' },
]

export function seedRequests(): ServiceRequest[] {
  return REQUEST_SEEDS.map((s, i) => {
    const created = subDays(now(), (i % 18) + 1)
    return {
      id: `REQ-${2001 + i}`,
      catalogType: s.catalogType,
      title: s.title,
      details: `${s.title}. Submitted through the service catalog and routed for fulfillment.`,
      status: s.status,
      priority: s.priority,
      requester: pick(REQUESTERS, i + 2),
      assigneeId: s.status === 'Submitted' ? undefined : pick(AGENTS, i).id,
      slaDueAt: iso(addHours(now(), (i % 5) * 12 + 6)),
      createdAt: iso(created),
      updatedAt: iso(subHours(now(), (i % 6) + 1)),
      timeline: tl(pick(AGENTS, i).id, [
        ['create', 'Request submitted via catalog.', created],
      ]),
    }
  })
}

const PROBLEM_SEEDS: Array<{ title: string; status: Problem['status']; priority: Problem['priority']; links: number }> = [
  { title: 'Recurring VPN instability for remote users', status: 'Investigating', priority: 'P1', links: 3 },
  { title: 'Email sync failures across mobile clients', status: 'Known Error', priority: 'P2', links: 2 },
  { title: 'ERP nightly export intermittently failing', status: 'Investigating', priority: 'P2', links: 2 },
  { title: 'MFA push notifications delayed', status: 'Known Error', priority: 'P2', links: 2 },
  { title: 'CRM performance degradation at peak', status: 'Investigating', priority: 'P3', links: 1 },
  { title: 'Guest Wi-Fi portal reliability', status: 'Resolved', priority: 'P3', links: 1 },
  { title: 'Docking station firmware charging bug', status: 'Known Error', priority: 'P4', links: 2 },
  { title: 'DNS latency during business hours', status: 'Investigating', priority: 'P2', links: 1 },
]

export function seedProblems(): Problem[] {
  return PROBLEM_SEEDS.map((s, i) => {
    const created = subDays(now(), (i + 2) * 3)
    const linked = Array.from({ length: s.links }, (_, k) => `INC-${1001 + ((i * 3 + k) % 30)}`)
    return {
      id: `PRB-${3001 + i}`,
      title: s.title,
      description: `${s.title}. Multiple incidents correlated; investigating a common root cause.`,
      rootCause: s.status !== 'Investigating' ? 'Faulty configuration identified in upstream service.' : undefined,
      workaround: s.status === 'Known Error' ? 'Restart the affected client and re-authenticate; escalate if it recurs within 24h.' : undefined,
      status: s.status,
      priority: s.priority,
      ownerId: pick(AGENTS, i).id,
      linkedIncidentIds: linked,
      createdAt: iso(created),
      updatedAt: iso(subDays(now(), i % 4)),
    }
  })
}

const CHANGE_SEEDS: Array<{ title: string; type: Change['type']; risk: Change['risk']; status: Change['status']; inDays: number }> = [
  { title: 'Upgrade core firewall firmware', type: 'Normal', risk: 'High', status: 'Scheduled', inDays: 2 },
  { title: 'Patch email gateway to latest release', type: 'Normal', risk: 'Medium', status: 'Approved', inDays: 4 },
  { title: 'Rotate VPN certificates', type: 'Standard', risk: 'Low', status: 'Scheduled', inDays: 1 },
  { title: 'Migrate file server to new storage', type: 'Normal', risk: 'High', status: 'Pending Approval', inDays: 7 },
  { title: 'Emergency DNS failover reconfiguration', type: 'Emergency', risk: 'High', status: 'Implemented', inDays: -1 },
  { title: 'Update endpoint AV policy baseline', type: 'Standard', risk: 'Low', status: 'Approved', inDays: 3 },
  { title: 'Deploy new SSO identity provider', type: 'Normal', risk: 'Medium', status: 'Draft', inDays: 10 },
  { title: 'Decommission legacy print server', type: 'Standard', risk: 'Low', status: 'Scheduled', inDays: 5 },
  { title: 'Increase NAS capacity', type: 'Normal', risk: 'Medium', status: 'Closed', inDays: -6 },
  { title: 'Roll out OS security update wave', type: 'Normal', risk: 'Medium', status: 'Scheduled', inDays: 6 },
  { title: 'Reconfigure branch site VPN tunnel', type: 'Emergency', risk: 'High', status: 'Rejected', inDays: -2 },
]

export function seedChanges(): Change[] {
  return CHANGE_SEEDS.map((s, i) => {
    const start = addDays(now(), s.inDays)
    return {
      id: `CHG-${4001 + i}`,
      title: s.title,
      description: `${s.title}. Change assessed for risk and scheduled within an approved maintenance window.`,
      type: s.type,
      risk: s.risk,
      status: s.status,
      scheduledStart: iso(start),
      scheduledEnd: iso(addHours(start, 2 + (i % 4))),
      ownerId: pick(AGENTS, i).id,
      createdAt: iso(subDays(now(), (i % 10) + 3)),
      updatedAt: iso(subDays(now(), i % 3)),
    }
  })
}

const ASSET_SEEDS: Array<{ name: string; type: Asset['type']; status: Asset['status']; location: string; specs?: string }> = [
  { name: 'MacBook Pro 14"', type: 'Laptop', status: 'In Use', location: 'HQ - Floor 3', specs: 'M3 Pro, 32GB, 1TB' },
  { name: 'Dell Latitude 7440', type: 'Laptop', status: 'In Use', location: 'HQ - Floor 2', specs: 'i7, 16GB, 512GB' },
  { name: 'ThinkPad X1 Carbon', type: 'Laptop', status: 'In Repair', location: 'IT Bench', specs: 'i7, 16GB, 1TB' },
  { name: 'OptiPlex 7010', type: 'Desktop', status: 'In Use', location: 'HQ - Floor 1', specs: 'i5, 16GB, 512GB' },
  { name: 'Mac mini M2', type: 'Desktop', status: 'In Stock', location: 'Storeroom A', specs: 'M2, 16GB, 512GB' },
  { name: 'PowerEdge R750', type: 'Server', status: 'In Use', location: 'DC Rack 4', specs: '2x Xeon, 256GB, 8TB' },
  { name: 'PowerEdge R650', type: 'Server', status: 'In Use', location: 'DC Rack 5', specs: '2x Xeon, 128GB, 4TB' },
  { name: 'Catalyst 9300 Switch', type: 'Network', status: 'In Use', location: 'DC Rack 2', specs: '48-port, 10GbE uplink' },
  { name: 'Meraki MR46 AP', type: 'Network', status: 'In Use', location: 'HQ - Floor 3', specs: 'Wi-Fi 6' },
  { name: 'FortiGate 100F', type: 'Network', status: 'In Use', location: 'DC Rack 1', specs: 'NGFW' },
  { name: 'Adobe CC License', type: 'Software', status: 'In Use', location: 'Cloud', specs: 'All-apps, 1 seat' },
  { name: 'Figma Org Seat', type: 'Software', status: 'In Use', location: 'Cloud', specs: 'Organization plan' },
  { name: 'iPhone 15', type: 'Mobile', status: 'In Use', location: 'HQ - Floor 2', specs: '256GB' },
  { name: 'iPad Air', type: 'Mobile', status: 'In Stock', location: 'Storeroom B', specs: '128GB, Wi-Fi' },
  { name: 'Surface Laptop 5', type: 'Laptop', status: 'Retired', location: 'Disposal', specs: 'i5, 8GB, 256GB' },
  { name: 'HP EliteBook 840', type: 'Laptop', status: 'In Use', location: 'HQ - Floor 1', specs: 'i7, 16GB, 512GB' },
  { name: 'Dell UltraSharp Monitor', type: 'Desktop', status: 'In Stock', location: 'Storeroom A', specs: '27" 4K' },
  { name: 'Nexus 9500 Switch', type: 'Network', status: 'In Repair', location: 'IT Bench', specs: 'Core switch' },
  { name: 'Zoom Room License', type: 'Software', status: 'In Use', location: 'Cloud', specs: 'Room + Pro' },
  { name: 'Samsung Galaxy S23', type: 'Mobile', status: 'Retired', location: 'Disposal', specs: '128GB' },
  { name: 'Mac Studio', type: 'Desktop', status: 'In Use', location: 'Design Lab', specs: 'M2 Max, 64GB' },
  { name: 'PowerEdge T340', type: 'Server', status: 'In Stock', location: 'Storeroom C', specs: 'Xeon, 64GB' },
  { name: 'Aruba 2930F Switch', type: 'Network', status: 'In Use', location: 'HQ - Floor 2', specs: '24-port' },
  { name: 'Lenovo Yoga 9i', type: 'Laptop', status: 'In Use', location: 'HQ - Floor 3', specs: 'i7, 16GB, 1TB' },
]

export function seedAssets(): Asset[] {
  return ASSET_SEEDS.map((s, i) => ({
    id: `ast-${i + 1}`,
    assetTag: `AST-${String(i + 1).padStart(4, '0')}`,
    name: s.name,
    type: s.type,
    status: s.status,
    ownerId: pick(AGENTS, i).id,
    location: s.location,
    purchasedAt: iso(subDays(now(), (i + 1) * 40)),
    specs: s.specs,
    linkedTicketIds: i % 4 === 0 ? [`INC-${1001 + (i % 30)}`] : [],
  }))
}
