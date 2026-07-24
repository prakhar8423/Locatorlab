import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Moon, Search, Sun, UserCog } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useApplyTheme } from '@/lib/use-theme'
import { useUiStore } from '@/lib/ui-store'
import { agentById } from '@/lib/domain'
import { CURRENT_AGENT_ID } from '@/lib/seed'
import { useAssets, useChanges, useIncidents, useProblems, useRequests } from '@/data'
import { INCIDENT_STATUSES } from '@/lib/types'
import type { IncidentStatus } from '@/lib/types'
import { SidebarNav } from './sidebar-nav'

const OPEN_INCIDENT_STATUSES: IncidentStatus[] = INCIDENT_STATUSES.filter(
  (s) => s !== 'Resolved' && s !== 'Closed',
)

function useNavCounts() {
  const incidents = useIncidents()
  const requests = useRequests()
  const problems = useProblems()
  const changes = useChanges()
  const assets = useAssets()
  return {
    incidents: incidents.filter((i) => OPEN_INCIDENT_STATUSES.includes(i.status)).length,
    requests: requests.filter((r) => r.status !== 'Closed' && r.status !== 'Rejected').length,
    problems: problems.filter((p) => p.status !== 'Resolved').length,
    changes: changes.filter((c) => c.status !== 'Closed' && c.status !== 'Rejected').length,
    assets: assets.length,
  }
}

function Topbar() {
  const theme = useApplyTheme()
  const toggleTheme = useUiStore((s) => s.toggleTheme)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const agent = agentById(CURRENT_AGENT_ID)

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/incidents?q=${encodeURIComponent(q)}` : '/incidents')
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur md:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 bg-sidebar p-4">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <MobileNav />
        </SheetContent>
      </Sheet>

      <form onSubmit={handleSearch} className="relative hidden max-w-md flex-1 sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search incidents by ID or summary…"
          className="pl-9"
          aria-label="Search incidents"
        />
      </form>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 gap-2 px-2">
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                  {agent?.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium sm:inline">{agent?.name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>
              <p className="font-medium">{agent?.name}</p>
              <p className="text-xs font-normal text-muted-foreground">{agent?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserCog className="size-4" /> Preferences
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/login')}>
              <LogOut className="size-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

function MobileNav() {
  const counts = useNavCounts()
  return <SidebarNav counts={counts} />
}

function DesktopSidebar() {
  const counts = useNavCounts()
  return (
    <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar p-4 md:block">
      <div className="sticky top-4">
        <SidebarNav counts={counts} />
      </div>
    </aside>
  )
}

export function AppShell() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <DesktopSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
