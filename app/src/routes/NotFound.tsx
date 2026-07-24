import { useNavigate } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto max-w-lg py-16">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you were looking for doesn't exist or has moved."
        action={<Button onClick={() => navigate('/')}>Back to overview</Button>}
      />
    </div>
  )
}
