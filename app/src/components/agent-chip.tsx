import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { agentById } from '@/lib/domain'
import { cn } from '@/lib/utils'

export function AgentChip({ agentId, className }: { agentId?: string; className?: string }) {
  const agent = agentById(agentId)
  if (!agent) {
    return <span className={cn('text-sm text-muted-foreground', className)}>Unassigned</span>
  }
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <Avatar className="size-6">
        <AvatarFallback className="bg-secondary text-[0.65rem] font-semibold text-secondary-foreground">
          {agent.avatarInitials}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-sm text-foreground">{agent.name}</span>
    </span>
  )
}
