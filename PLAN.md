# PLAN — Servicedesk

## APP
- Name: Servicedesk
- An internal IT Service Management (ITSM) console where support agents and admins
  triage incidents, fulfill service requests, and track problems, changes, and the
  asset/CI inventory — with priority, status, SLA, and assignee tracking throughout.
- Target users: IT support agents (L1/L2), team leads, and IT admins working an
  internal helpdesk all day.
- Primary device: desktop-first (dense operational console), responsive down to
  tablet/mobile (sidebar collapses, tables become stacked cards).

## FEATURES

1. **Overview dashboard**
   - Operational landing page. Shows KPI tiles (Open incidents, Breaching SLA within
     4h, Awaiting my action, Resolved today, Change approvals pending), a 14-day
     ticket-volume area chart (created vs resolved), a priority breakdown donut, a
     status breakdown bar, an SLA-compliance gauge, and a "Recent activity" feed.
   - Acceptance: every tile derives from live seed data; clicking a tile deep-links to
     the relevant filtered queue (e.g. "Breaching SLA" → Incidents filtered
     `sla=breaching`). Charts use `var(--chart-1..5)`. Loading shows skeletons; if a
     dataset is empty the chart region shows a labeled empty state, not a blank box.

2. **Incident management**
   - Primary queue: a searchable, filterable, sortable table of incidents with columns
     ID, Summary, Priority, Status, SLA (countdown/breach badge), Assignee, Category,
     Updated. Filters: status, priority, assignee, category, SLA state; free-text
     search over ID + summary. Sort by Updated/Priority/SLA. Bulk-select to reassign
     or change status.
   - Create incident via a dialog: summary (required), description, category, priority,
     requester, assignee. Validate summary non-empty and priority selected.
   - Acceptance: filters + search compose (AND) and reflect a result count; empty
     filter result shows a "No incidents match these filters — Clear filters" state;
     creating an incident prepends it to the queue and toasts success.

3. **Incident detail & lifecycle**
   - Detail view: header (ID, summary, priority, status, SLA), metadata panel
     (requester, assignee, category, created/updated, related problem/CI), a
     description block, and a chronological **activity timeline** combining status
     changes, reassignments, and worklog comments.
   - Actions: change status (New → In Progress → On Hold → Resolved → Closed),
     reassign, change priority, add a worklog comment. Each action appends a timeline
     entry.
   - Acceptance: status transitions follow the allowed order (no skipping to Closed
     from New); resolving prompts a resolution note; every action updates "Updated"
     and toasts.

4. **Service request catalog & fulfillment**
   - A catalog grid of request types (New laptop, Software license, Access request,
     Password reset, Onboarding, Monitor/peripheral) each with icon, description, and
     default SLA. Submitting one opens a request with a fulfillment lifecycle
     (Submitted → Approved → In Fulfillment → Fulfilled → Closed; or Rejected).
   - A requests queue mirrors the incident queue (table, filters, search) but keyed to
     request status and catalog type.
   - Acceptance: catalog items open a prefilled create dialog; approval/reject actions
     are available on pending requests; the queue filters by type and status.

5. **Problem management**
   - Table of problems with ID, Title, Status (Investigating / Known Error / Resolved),
     Priority, Linked incidents count, Owner. Detail view shows root-cause notes, a
     workaround field, known-error toggle, and the list of linked incidents.
   - Acceptance: a problem can link/unlink incidents; marking Known Error surfaces the
     workaround prominently; linked-incident count stays consistent with links.

6. **Change management**
   - Table of change requests with ID, Title, Type (Standard/Normal/Emergency), Risk
     (Low/Medium/High), Status (Draft → Pending Approval → Approved → Scheduled →
     Implemented → Closed; or Rejected), Scheduled window, Owner. An "Upcoming
     changes" view groups approved/scheduled changes by date.
   - Acceptance: approve/reject moves status appropriately; risk drives a colored risk
     badge; scheduled changes appear in the upcoming view ordered by window start.

7. **Assets / CIs**
   - Configuration-item inventory table: Asset tag, Name, Type (Laptop/Desktop/Server/
     Network/Software/Mobile), Status (In Use / In Stock / In Repair / Retired), Owner,
     Location, Linked tickets. Detail drawer shows specs and related incidents/changes.
   - Acceptance: filter by type and status; free-text search over tag/name/owner;
     linked-ticket links navigate to the relevant record.

8. **Global search, filters & shared UI**
   - Persistent left sidebar nav with active-route highlight and per-section open
     counts. Topbar with global search, dark-mode toggle, and current-user menu.
   - Acceptance: filter/selection UI state persists in a zustand store; sidebar
     collapses on narrow viewports.

## SCREENS
- **Login** (`/login`) — internal sign-in: email + password, product lockup, error
  state on bad credentials, loading state on submit.
- **Overview** (`/`) — KPI tiles, charts, recent activity, "my queue" list. Empty
  state per widget if no data.
- **Incidents** (`/incidents`) — queue table + filter bar + create dialog. Empty
  states: no incidents at all ("Your queue is clear") vs no filter matches.
- **Incident detail** (`/incidents/:id`) — header, metadata, description, timeline,
  action bar. Not-found state for a bad id.
- **Service Requests** (`/requests`) — catalog grid + tab to requests queue. Empty
  state for the queue.
- **Request detail** (`/requests/:id`) — request info, approval actions, timeline.
- **Problems** (`/problems`) — table + detail (`/problems/:id`) with linked incidents.
- **Changes** (`/changes`) — table + "Upcoming" view + detail (`/changes/:id`).
- **Assets** (`/assets`) — inventory table + detail drawer. Empty + no-match states.
- **Not found** — friendly 404 within the app shell.
- Every table view: loading = skeleton rows; error = inline retry message; empty =
  designed illustration/copy; data = dense rows.

## DATA MODEL & STATE
- **PERSISTENCE: local** — all data lives in the browser via localStorage, managed
  through zustand + the app's data hooks in `src/data/`. Seed on first load. No
  backend.
- **AUTH: login** — the app is an internal per-agent tool with assignees and a
  current user, so it has a sign-in page. (Data is still local; auth here only drives
  building the `/login` route.)

Entities (localStorage shapes; string unions via `as const`, never `enum`):
- **Incident**: id (`INC-1001`), summary, description, category (Hardware/Software/
  Network/Access/Email/Other), priority (P1/P2/P3/P4), status (New/In Progress/On
  Hold/Resolved/Closed), slaDueAt (ISO), slaState (on-track/at-risk/breaching/met/
  breached, derived), requester, assigneeId, relatedProblemId?, relatedCiId?,
  createdAt, updatedAt, timeline: Array<{ id, type (status/assign/comment/priority),
  actorId, message, at }>.
- **ServiceRequest**: id (`REQ-2001`), catalogType (see catalog list), title,
  details, status (Submitted/Approved/In Fulfillment/Fulfilled/Closed/Rejected),
  priority, requester, assigneeId?, slaDueAt, createdAt, updatedAt, timeline[].
- **CatalogItem**: key, name, description, icon, category, defaultPriority, defaultSlaHours.
- **Problem**: id (`PRB-3001`), title, description, rootCause?, workaround?, status
  (Investigating/Known Error/Resolved), priority, ownerId, linkedIncidentIds[],
  createdAt, updatedAt.
- **Change**: id (`CHG-4001`), title, description, type (Standard/Normal/Emergency),
  risk (Low/Medium/High), status (Draft/Pending Approval/Approved/Scheduled/
  Implemented/Closed/Rejected), scheduledStart, scheduledEnd, ownerId, createdAt,
  updatedAt.
- **Asset (CI)**: id, assetTag (`AST-0001`), name, type (Laptop/Desktop/Server/
  Network/Software/Mobile), status (In Use/In Stock/In Repair/Retired), ownerId,
  location, purchasedAt, specs?, linkedTicketIds[].
- **Agent (user)**: id, name, email, avatarInitials, role (Agent/Lead/Admin), team.

Seed data (realistic + plentiful):
- ~10 agents across teams; **28+ incidents** spanning all priorities/statuses and a
  spread of SLA states (some breaching, some at-risk, some met) with staggered
  created/updated dates over the last ~3 weeks; **16+ service requests** across all
  catalog types and statuses; **8+ problems** with linked incidents; **10+ changes**
  across types/risks/statuses with realistic scheduled windows; **24+ assets** across
  types/statuses/owners. Dates via date-fns; IDs sequential per prefix. Enough that
  every table, chart, and KPI reads as a live system, never stub rows.

## COMPONENTS (shadcn/ui)
- **Layout/nav**: Sidebar, Separator, Avatar, DropdownMenu, Button, Tooltip, Sheet
  (mobile nav + asset drawer).
- **Tables/queues**: Table, Badge (priority/status/SLA/risk pills), Input (search),
  Select + Popover/Command (filters), Checkbox (bulk select), Pagination.
- **Detail/forms**: Card, Tabs, Dialog (create), Textarea, Label, Form controls,
  Skeleton (loading), Sonner toasts, AlertDialog (destructive confirms).
- **Dashboard**: Card, recharts (Area, Bar, Pie/donut, RadialBar gauge) via
  `var(--chart-1..5)`, Progress.
- **Feedback/states**: Skeleton, Badge, Empty-state component (shared, in
  `src/components/`).

## DESIGN SYSTEM

### Design spec
- **Color mode**: light default, full dark mode via `.dark`. Scene: an agent triages
  incident queues for long stretches in an open-plan office; light keeps dense tables
  crisp and broadly readable, while a genuine dark mode serves NOC/after-hours shifts.
  Both token sets shipped; default is light.
- **Color strategy**: restrained (product register) — near-neutral surfaces let the
  teal-green primary and strict semantic status colors carry all meaning. Accent
  (indigo-blue) is reserved for links/info and secondary emphasis; color is never
  decoration.
- **Palette (OKLCH)** — one brand hue (~168, operational teal-green = "systems
  healthy"); neutrals carry a faint teal tint (~185, chroma ≤0.018):
  - background `oklch(1 0 0)`, card `oklch(0.995 0.003 185)`, foreground
    `oklch(0.22 0.018 185)`, muted-foreground `oklch(0.52 0.016 185)`,
    border `oklch(0.915 0.006 185)`.
  - primary `oklch(0.52 0.11 168)` with `oklch(0.99 0.01 168)` foreground (white text
    on the teal fill).
  - accent (info/links) `oklch(0.55 0.13 258)` indigo-blue — distinct in hue AND
    lightness from primary.
- **Semantic colors** (mapped to real status): priority P1 = destructive red
  `oklch(0.55 0.2 25)`, P2 = amber `oklch(0.72 0.15 75)`, P3 = teal-green primary,
  P4 = muted slate. Status: New = accent blue, In Progress = amber, On Hold = slate,
  Resolved/Fulfilled/Met = success green `oklch(0.58 0.13 150)`, Closed = muted,
  Breached/Rejected = destructive red. Change risk: Low = green, Medium = amber,
  High = red. SLA: on-track green, at-risk amber, breaching red (pulse), met green.
- **Contrast (WCAG AA)**: foreground on background ≈ 15:1; muted-foreground on
  background ≥ 4.6:1 (bumped toward ink to avoid washed-out gray). White text on
  primary/success/destructive/accent fills verified AA; dark text only on pale amber
  chips (use a darkened amber foreground on light amber backgrounds).
- **Font**: **Archivo** (grotesque display) for headings, section titles, KPI numbers,
  and table headers — engineered, slightly condensed, precise. **Public Sans**
  (civic-reliable humanist sans) for body, table cells, and forms; comfortable dense,
  strong tabular figures for SLA/counts. Contrast axis: grotesque display + humanist
  body. Neither is a default-reflex pairing.
- **Layout**: persistent left **sidebar** (sections + open counts) + topbar (global
  search, dark toggle, user menu); dense content zone with generous table rows but
  tight vertical rhythm. Dark mode swaps tokens via `.dark`, never per-component
  overrides. Mobile: sidebar → Sheet, tables → stacked cards.
- **Corner radius**: `0.375rem` — crisp, slightly softened. Fits an operational tool:
  precise and orderly without feeling harsh or toy-like.
- Avoids AI tells: pure-white bg (no cream/sand), teal-green (not cyan-on-dark), no
  purple gradients, no gradient text, no colored side-stripe card borders; status
  meaning via full badges/hairline borders + icon, never left stripes.

### theme.json
Written at workspace root (sibling of PLAN.md). `mode: light`; fonts Archivo (heading)
+ Public Sans (body) via Google css2; both `light` and `dark` token sets map every
required token in OKLCH with `radius: 0.375rem`, matching this spec.

## NOTES
- Resolved ambiguities (user declined questions; defaults applied): audience = IT
  support agents/admins (internal helpdesk); modules = Overview, Incidents, Service
  Requests, Problems, Changes, Assets/CIs; priority + SLA/status/assignee tracking
  throughout; standard auth; professional palette (teal-green ops).
- PERSISTENCE local + AUTH login: login is a UI gate over locally-seeded data; a
  fixed current agent drives "my queue"/assignee defaults.
- Non-goals for v1: real email/notifications, true multi-tenant RBAC enforcement,
  automation/workflow rules engine, and reporting export. SLA states are derived from
  `slaDueAt` vs now at render; no background timers beyond a light interval to refresh
  countdowns.
- Domain vocabulary preserved: Incident, Service Request, Problem, Change, CI/Asset,
  SLA, Priority (P1–P4).
