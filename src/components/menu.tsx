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

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  buttonVariants,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui'
import UserRoleBadge from '@/components/user-role-badge'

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

      <DropdownMenuContent align='end' className='w-72'>
        <div className='flex items-center gap-3 px-2.5 py-2'>
          <Avatar className='size-10'>
            <AvatarImage src={image} alt={name} />
            <AvatarFallback className='text-sm'>
              {name.slice(0, 2).toUpperCase() || 'OP'}
            </AvatarFallback>
          </Avatar>
          <div className='min-w-0 flex-1'>
            <p className='truncate font-medium'>{name}</p>
            <p className='text-muted-foreground truncate text-sm'>{email}</p>
          </div>
          {role && <UserRoleBadge role={role} />}
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href={`/users/${id}`}>
            <UserIcon />
            <span>Profile</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/me/posts'>
            <FileText />
            <span>My posts</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/bookmarks'>
            <Bookmark />
            <span>Bookmarks</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/roadmaps'>
            <Compass />
            <span>Roadmaps</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/snippets'>
            <SquareTerminal />
            <span>Snippet vault</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/newsletter'>
            <Mail />
            <span>Newsletter</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href='/me/settings'>
            <Settings />
            <span>Account settings</span>
          </Link>
        </DropdownMenuItem>
        {role === 'admin' && (
          <DropdownMenuItem asChild>
            <Link href='/admin'>
              <ShieldCheck />
              <span>Admin</span>
            </Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem variant='destructive' onClick={() => signOut()}>
          <LogOut />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default Menu
