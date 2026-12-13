'use client'

import { GlobeIcon, ShieldCheckIcon, StarIcon, UserIcon } from 'lucide-react'

import { Badge } from '@/components/ui'
import { cn } from '@/lib/utils'

type UserRoleBadgeProps = {
  role: string
  className?: string
  compact?: boolean
}

const roleConfig = {
  admin: {
    icon: <ShieldCheckIcon />,
    label: 'Admin',
    className: 'bg-tonal text-tonal-foreground'
  },
  moderator: {
    icon: <StarIcon />,
    label: 'Moderator',
    className: 'bg-muted text-foreground'
  },
  user: {
    icon: <UserIcon />,
    label: 'User',
    className: 'bg-muted text-muted-foreground'
  },
  guest: {
    icon: <GlobeIcon />,
    label: 'Guest',
    className: 'bg-muted text-muted-foreground'
  }
}

const UserRoleBadge = ({ role, className, compact = false }: UserRoleBadgeProps) => {
  const config = Object.hasOwn(roleConfig, role)
    ? roleConfig[role as keyof typeof roleConfig]
    : roleConfig.user

  return (
    <Badge
      aria-label={config.label}
      className={cn(config.className, compact && 'px-2 py-0.5', className)}
    >
      <span className='[&>svg]:size-3'>{config.icon}</span>
      {config.label}
    </Badge>
  )
}

export default UserRoleBadge
