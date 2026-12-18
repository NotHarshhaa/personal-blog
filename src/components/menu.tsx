'use client'

import type { User } from '@/db/schema'

import {
  Bookmark,
  Compass,
  FileText,
  LogOut,
  Mail,
  Settings,
  ShieldCheck,
  SquareTerminal,
  UserIcon
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

import { Avatar, AvatarFallback, AvatarImage, buttonVariants } from '@/components/ui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import UserRoleBadge from '@/components/user-role-badge'
import { cn } from '@/lib/utils'

/**
 * Hovering focuses an item, so the site-wide focus ring would show up under the mouse. The row's
 * background marks it instead, for mouse and keyboard alike.
 */
const itemClass =
  'min-h-11 gap-3 rounded-md px-4 font-medium outline-hidden! transition-colors data-[highlighted]:bg-[color-mix(in_oklab,var(--primary)_8%,var(--card))]'

type MenuProps = {
  user: User | null
}

const Menu = ({ user }: MenuProps) => {
  const pathname = usePathname()

  if (!user) {
    return (
      <Link
        href={`/login?redirect=${encodeURIComponent(pathname)}`}
        className={buttonVariants({ className: 'rounded-full' })}
      >
        Log in
      </Link>
    )
  }

  const { id, email, role, name, image: rawImage } = user
  const image = rawImage ?? ''

  const links = [
    { href: `/users/${id}`, label: 'Profile', icon: UserIcon },
    { href: '/me/posts', label: 'My posts', icon: FileText },
    { href: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
    { href: '/roadmaps', label: 'Roadmaps', icon: Compass },
    { href: '/snippets', label: 'Snippet vault', icon: SquareTerminal },
    { href: '/newsletter', label: 'Newsletter', icon: Mail },
    { href: '/me/settings', label: 'Account settings', icon: Settings },
    ...(role === 'admin' ? [{ href: '/admin', label: 'Admin', icon: ShieldCheck }] : [])
  ]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type='button'
          aria-label='User menu'
          className='flex size-11 cursor-pointer items-center justify-center rounded-full'
        >
          <Avatar className='size-9'>
            <AvatarImage src={image} alt={name} />
            <AvatarFallback className='bg-muted'>
              <UserIcon className='size-4' />
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align='end'
        sideOffset={8}
        className='bg-muted w-80 space-y-1.5 rounded-[2.125rem] border-0'
      >
        <div className='bg-card flex items-center gap-3 rounded-2xl px-4 py-3'>
          <Avatar className='size-11'>
            <AvatarImage src={image} alt='' />
            <AvatarFallback className='bg-tonal text-tonal-foreground text-sm font-medium'>
              {name.slice(0, 2).toUpperCase() || 'OP'}
            </AvatarFallback>
          </Avatar>
          <div className='min-w-0 flex-1'>
            <div className='flex items-center justify-between gap-2'>
              <p className='truncate font-semibold'>{name}</p>
              {role && <UserRoleBadge role={role} compact />}
            </div>
            <p className='text-muted-foreground truncate text-sm'>{email}</p>
          </div>
        </div>

        <DropdownMenuGroup className='group-list'>
          {links.map(({ href, label, icon: Icon }) => (
            <DropdownMenuItem
              key={href}
              asChild
              className={cn(
                itemClass,
                'aria-[current=page]:bg-tonal aria-[current=page]:text-tonal-foreground aria-[current=page]:data-[highlighted]:bg-[color-mix(in_oklab,var(--primary)_14%,var(--tonal))]'
              )}
            >
              <Link href={href} aria-current={pathname === href ? 'page' : undefined}>
                <Icon />
                <span>{label}</span>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuGroup className='group-list'>
          <DropdownMenuItem variant='destructive' className={itemClass} onClick={() => signOut()}>
            <LogOut />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default Menu
