import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type KpiTileProps = {
  label: string
  value: number | string
  hint?: string
  to: string
  icon: LucideIcon
  emphasis?: 'default' | 'alert'
}

export function KpiTile({ label, value, hint, to, icon: Icon, emphasis = 'default' }: KpiTileProps) {
  return (
    <Link
      to={to}
      className={cn(
        'group relative flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <Icon
          className={cn(
            'size-4',
            emphasis === 'alert' ? 'text-destructive' : 'text-muted-foreground',
          )}
          aria-hidden
        />
      </div>
      <div className="space-y-1">
        <p
          className={cn(
            'font-heading text-3xl font-semibold tabular-nums tracking-tight',
            emphasis === 'alert' ? 'text-destructive' : 'text-foreground',
          )}
        >
          {value}
        </p>
        {hint ? (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            {hint}
            <ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
          </p>
        ) : null}
      </div>
    </Link>
  )
}
