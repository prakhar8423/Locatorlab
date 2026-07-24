import {
  Boxes,
  GitPullRequestArrow,
  LayoutDashboard,
  LifeBuoy,
  ShieldAlert,
  Ticket,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  countKey?: 'incidents' | 'requests' | 'problems' | 'changes' | 'assets'
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', to: '/', icon: LayoutDashboard },
  { label: 'Incidents', to: '/incidents', icon: Ticket, countKey: 'incidents' },
  { label: 'Service Requests', to: '/requests', icon: LifeBuoy, countKey: 'requests' },
  { label: 'Problems', to: '/problems', icon: ShieldAlert, countKey: 'problems' },
  { label: 'Changes', to: '/changes', icon: GitPullRequestArrow, countKey: 'changes' },
  { label: 'Assets', to: '/assets', icon: Boxes, countKey: 'assets' },
]
