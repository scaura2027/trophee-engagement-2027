import { Fragment, useEffect, useRef } from 'react'
import {
  Link,
  createFileRoute,
  redirect,
  useLocation,
} from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { definePage, guardRoute, pageHead, useCurrentUser } from '#/vendor/softr/index.js'
import type { PageSettings } from '#/vendor/softr/index.js'
import { auth } from '#/server/sdk-server'
import {
  LogOut,
  Globe,
  ClipboardCheck,
  PenLine,
  ListChecks,
  Users,
  CalendarDays,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { navGroups } from '#/components/kit/nav-items.ts'
import {
  NavigationProgress,
  PageOutlet,
} from '#/components/kit/navigation-progress.tsx'
import { SkipLink } from '#/components/kit/skip-link.tsx'
import { ThemeSwitch } from '#/components/kit/theme-switch.tsx'
import { initials } from '#/components/kit/initials.ts'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu.tsx'
import { Separator } from '#/components/ui/separator.tsx'
import { APP_HOME, APP_NAME } from '#/lib/app.ts'
import { AppLogo } from '#/components/AppLogo.tsx'

/**
 * The signed-in shell as a masthead: a bar at the top of the page, which stays there while the page
 * scrolls. It holds the app's logo and name, which link to the home page, then one tab per page
 * with the current one marked, and the visitor's photo on the right. Without a photo, or while it
 * loads, their initials show instead. The photo opens a menu holding their name and email,
 * a theme switch, their settings and Sign out.
 *
 * Tabs suit a menu of about six pages. A longer one scrolls sideways. On a phone the tabs move to a row
 * under the logo and scroll sideways, and the current tab scrolls into view.
 *
 * There is no label row in a masthead. An item with a group stays next to the others of its group, with
 * a thin divider between groups, and the groups keep the order of their first items.
 *
 * The menu is typed against the route tree, so an item pointing at a page the app does not have is a
 * type error rather than a dead link. Sign out ends every session the visitor has in this app, then
 * lands on the login page.
 *
 * An item with a badge shows it as a pill after its label, for example a count of open records. The
 * shell reads no data, so no item has a badge until the app sets one.
 *
 * An item with a visibility shows only to the visitors it admits. Give it the same rule as the page's
 * route, so no one sees a link to a page that refuses them. Hiding the link restricts nothing: the
 * route's own rule does.
 *
 * The theme switch is not a menu item, so a click changes the theme and keeps the menu open.
 */

type NavItem = {
  to: NonNullable<LinkProps['to']>
  label: string
  icon: LucideIcon
  badge?: number
  group?: string
  visibility?: PageSettings['visibility']
}

const NAVIGATION: ReadonlyArray<NavItem> = [
  { to: '/administration', label: 'Validation', icon: ClipboardCheck },
  { to: '/administration/saisie', label: 'Saisie', icon: PenLine },
  { to: '/administration/actions', label: 'Actions', icon: ListChecks },
  { to: '/administration/clubs', label: 'Clubs', icon: Users },
  {
    to: '/administration/manifestations',
    label: 'Manifestations',
    icon: CalendarDays,
  },
]

const pageSettings = definePage({
  visibility: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const signOut = createServerFn({ method: 'POST' }).handler(async () => {
  await auth.signOut()
  throw redirect({ to: '/login', search: { signedOut: true } })
})

export const Route = createFileRoute('/_app')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  component: AppShell,
})

function AppShell() {
  return (
    <div className="flex min-h-svh flex-col">
      <NavigationProgress />
      <SkipLink labels={{ link: 'Aller au contenu' }} />
      <Masthead />
      <main
        id="main-content"
        tabIndex={-1}
        className="@container/main mx-auto flex w-full max-w-screen-2xl flex-1 flex-col gap-4 p-4 outline-none md:p-8"
      >
        <PageOutlet />
      </main>
    </div>
  )
}

function Masthead() {
  const { pathname } = useLocation()
  const user = useCurrentUser()
  const { groups, current } = navGroups(NAVIGATION, user, pathname)
  const tabs = useRef<HTMLElement>(null)

  // The row scrolls on a phone, so a page opened by a link brings its tab into view. `nearest` on both axes
  // moves only the row, never the page.
  useEffect(() => {
    tabs.current
      ?.querySelector('[data-active]')
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest' })
  }, [current])

  return (
    <header
      data-kit="app-masthead"
      className="sticky top-0 z-40 border-b bg-background"
    >
      <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center gap-x-6 px-4 md:px-8">
        {/* The brand links home. Its label keeps the name. h-14 is the masthead's height, as the tabs row below it wraps. */}
        <Link
          to={APP_HOME}
          aria-label={APP_NAME}
          title={APP_NAME}
          className="flex h-14 min-w-0 items-center gap-3 text-sm"
        >
          <AppLogo withName size="lg" />
        </Link>
        {/* The scrollbar hides on a phone, where a swipe scrolls the row; a desktop keeps it. */}
        <nav
          ref={tabs}
          aria-label="Administration"
          className="order-last flex w-full items-center gap-1 overflow-x-auto pb-2 max-md:[scrollbar-width:none] md:order-none md:w-auto md:min-w-0 md:flex-1 md:pb-0"
        >
          {groups.map(({ name, items }, index) => (
            <Fragment key={name ?? ''}>
              {index > 0 && (
                <Separator orientation="vertical" className="mx-1" />
              )}
              {items.map((item) => (
                <Button
                  key={item.to}
                  variant={item.to === current ? 'secondary' : 'ghost'}
                  data-active={item.to === current || undefined}
                  aria-current={item.to === current ? 'page' : undefined}
                  nativeButton={false}
                  // `current` decides which item is open, so the router's own prefix match stays off.
                  render={<Link to={item.to} activeOptions={{ exact: true }} />}
                  className="shrink-0"
                >
                  <item.icon />
                  {item.label}
                  {item.badge !== undefined && (
                    <Badge variant="outline">{item.badge}</Badge>
                  )}
                </Button>
              ))}
            </Fragment>
          ))}
        </nav>
        <div className="ml-auto">
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

function UserAvatar() {
  const user = useCurrentUser()

  return (
    <Avatar>
      <AvatarImage src={user?.avatarUrl ?? undefined} alt="" />
      <AvatarFallback>
        {initials(user?.fullName.trim() || user?.email || 'Connecté')}
      </AvatarFallback>
    </Avatar>
  )
}

function UserMenu() {
  const user = useCurrentUser()
  const submitSignOut = useServerFn(signOut)
  // A visitor with no name shows their email instead, once.
  const fullName = user?.fullName.trim()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon-lg" aria-label="Mon compte" />
        }
      >
        <UserAvatar />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-56">
        <div className="flex items-center gap-3 px-1.5 py-2">
          <UserAvatar />
          <div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">
              {fullName || user?.email || 'Connecté'}
            </span>
            {fullName ? (
              <span className="truncate text-xs text-muted-foreground">
                {user?.email}
              </span>
            ) : null}
          </div>
        </div>
        <DropdownMenuSeparator />
        {/* The same inset as the menu items below, so the icon and the label line up with theirs. */}
        <ThemeSwitch
          className="px-1.5"
          labels={{
            title: 'Thème',
            system: 'Comme mon appareil',
            light: 'Clair',
            dark: 'Sombre',
          }}
        />
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link to="/" />}>
          <Globe />
          Voir le site public
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => void submitSignOut()}>
          <LogOut />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
