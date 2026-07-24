import { NavLink } from 'react-router-dom'
import { Activity } from 'lucide-react'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './nav-config'

type Counts = Record<string, number>

export function SidebarNav({
  counts,
  onNavigate,
}: {
  counts: Counts
  onNavigate?: () => void
}) {
  return (
    <div className="flex h-full flex-col gap-6">
      <div className="flex items-center gap-2.5 px-2">
        <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Activity className="size-5" aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="font-heading text-sm font-semibold text-sidebar-foreground">Servicedesk</p>
          <p className="text-xs text-muted-foreground">IT Service Management</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const count = item.countKey ? counts[item.countKey] : undefined
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                )
              }
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              <span className="flex-1 truncate">{item.label}</span>
              {typeof count === 'number' ? (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
                  {count}
                </span>
              ) : null}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
