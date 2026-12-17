import { useEffect, useState } from 'react'
import type { ComponentProps } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import type { LinkProps } from '@tanstack/react-router'
import { definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'
import { ArrowRight, Menu } from 'lucide-react'
import {
  NavigationProgress,
  PageOutlet,
} from '#/components/kit/navigation-progress.tsx'
import { SkipLink } from '#/components/kit/skip-link.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '#/components/ui/sheet.tsx'
import { AppLogo } from '#/components/AppLogo.tsx'
import { APP_NAME } from '#/lib/app.ts'

/**
 * The layout of a website nobody signs in to. Pages go under src/routes/_public/, and the landing page at
 * src/routes/_public/index.tsx takes '/'.
 *
 * The header stays at the top while the page scrolls, and shows its border only after the page moves.
 * It holds the site's logo and name, the links in NAVIGATION, and the button of HEADER_ACTION when it is set.
 * A long name is cut to one line. A hover shows the full name.
 *
 * On a phone or a tablet the links move into a menu behind a button, and the action button stays in the
 * header. With no links there is no menu.
 *
 * The footer holds the details in FOOTER_DETAILS, then the logo and name, the tagline and a copyright line.
 */

const APP_TAGLINE = 'Justificatifs et classement'

const FOOTER_LINE =
  'Trophée Engagement 2027 – Ligue Auvergne Rhône Alpes de triathlon'

type NavItem = {
  label: string
  to: NonNullable<LinkProps['to']>
  /** The id of a section on the page `to` names. The link scrolls to that section. */
  hash?: string
}

/**
 * The pages and landing-page sections the header links to, in order. A page is { label, to }.
 * A section is { label, to: '/', hash }, and its element has that id.
 */
const NAVIGATION: ReadonlyArray<NavItem> = [
  { label: 'Accueil', to: '/' },
  { label: 'Mon espace', to: '/espace' },
  { label: 'Classement', to: '/classement' },
]

/**
 * The one thing the site most wants a visitor to do, as a button at the end of the header, such as
 * { label: 'Book a table', to: '/', hash: 'contact' }. Null when the site has no such action.
 */
const HEADER_ACTION: NavItem | null = { label: 'Déposer', to: '/selection' }

type FooterDetail = {
  label: string
  /** A line break in the value starts a new line, as in an address. */
  value: string
  /** A mailto: link for an email, a tel: link for a phone, or the address of a map. */
  href?: string
}

/**
 * The facts a visitor looks for at the bottom of a page, in order, such as the address, the email and the
 * opening hours. With none, the footer is one row.
 */
const FOOTER_DETAILS: ReadonlyArray<FooterDetail> = []

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export const Route = createFileRoute('/_public')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  component: PublicSite,
})

function PublicSite() {
  const scrolled = useScrolled()

  return (
    <div className="flex min-h-svh flex-col">
      <NavigationProgress />
      <SkipLink labels={{ link: 'Aller au contenu' }} />
      {/* The fill is part clear on purpose: the page shows through the blur as it scrolls under the header. */}
      <header
        data-scrolled={scrolled || undefined}
        className="sticky top-0 z-40 border-b border-transparent bg-background/85 backdrop-blur-md transition-[border-color,box-shadow] data-scrolled:border-border data-scrolled:shadow-xs"
      >
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center gap-3 px-4 lg:gap-8">
          <Brand />
          <div className="ml-auto flex shrink-0 items-center gap-3 lg:gap-8">
            {NAVIGATION.length > 0 ? (
              <nav
                aria-label="Navigation principale"
                className="hidden items-center gap-7 text-base whitespace-nowrap lg:flex"
              >
                {NAVIGATION.map((item) => (
                  <NavLink
                    key={`${item.to}#${item.hash ?? ''}`}
                    item={item}
                    className="font-semibold text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-foreground"
                  />
                ))}
              </nav>
            ) : null}
            <div className="flex items-center gap-2 empty:hidden">
              {HEADER_ACTION !== null ? (
                <Button
                  size="lg"
                  nativeButton={false}
                  render={
                    <Link
                      to={HEADER_ACTION.to}
                      hash={HEADER_ACTION.hash}
                      hashScrollIntoView={{
                        behavior: 'smooth',
                        block: 'start',
                      }}
                    />
                  }
                >
                  {HEADER_ACTION.label}
                  <ArrowRight
                    data-icon="inline-end"
                    className="max-sm:hidden motion-safe:transition-transform motion-safe:group-hover/button:translate-x-0.5"
                  />
                </Button>
              ) : null}
              {NAVIGATION.length > 0 ? <MobileMenu /> : null}
            </div>
          </div>
        </div>
      </header>
      {/* A link to an element with an id stops it below the sticky header, h-16. This wins over a scroll-mt-* on the element. */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 outline-none [&_[id]]:scroll-mt-20"
      >
        <PageOutlet />
      </main>
      <footer className="border-t bg-muted">
        {FOOTER_DETAILS.length > 0 ? (
          <dl className="mx-auto flex w-full max-w-6xl flex-wrap gap-x-12 gap-y-4 px-4 pt-8 text-sm">
            {FOOTER_DETAILS.map((detail) => (
              <div key={detail.label}>
                <dt className="font-medium">{detail.label}</dt>
                <dd className="mt-1 whitespace-pre-line text-muted-foreground">
                  {detail.href !== undefined ? (
                    <a
                      href={detail.href}
                      className="transition-colors hover:text-foreground"
                    >
                      {detail.value}
                    </a>
                  ) : (
                    detail.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <Brand />
            <p className="text-sm text-muted-foreground empty:hidden sm:border-l sm:pl-4">
              {APP_TAGLINE}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">{FOOTER_LINE}</p>
        </div>
      </footer>
    </div>
  )
}

function Brand() {
  return (
    <Link
      to="/"
      title={APP_NAME}
      className="min-w-0 font-heading text-base font-bold tracking-wide uppercase sm:text-2xl"
    >
      <AppLogo withName size="lg" className="[&_img]:h-16 [&_img]:w-auto" />
    </Link>
  )
}

/**
 * A link to a page, or to a section on it. A section link is current only while the address names it.
 * It passes any other prop to the link, so a Button can render it.
 */
function NavLink({
  item,
  ...props
}: { item: NavItem } & Omit<ComponentProps<'a'>, 'href' | 'children'>) {
  return (
    <Link
      to={item.to}
      hash={item.hash}
      hashScrollIntoView={{ behavior: 'smooth', block: 'start' }}
      activeOptions={{
        exact: item.to === '/',
        includeHash: item.hash !== undefined,
      }}
      {...props}
    >
      {item.label}
    </Link>
  )
}

function MobileMenu() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Ouvrir le menu"
            className="lg:hidden"
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{APP_NAME}</SheetTitle>
        </SheetHeader>
        <nav
          aria-label="Navigation principale"
          className="flex flex-col gap-1 px-2"
        >
          {NAVIGATION.map((item) => (
            <Button
              key={`${item.to}#${item.hash ?? ''}`}
              variant="ghost"
              size="lg"
              className="justify-start text-base data-[status=active]:bg-accent data-[status=active]:text-accent-foreground"
              nativeButton={false}
              render={<NavLink item={item} />}
              onClick={() => setOpen(false)}
            />
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

/** Whether the page has scrolled away from its top. False on the server, and on the first render. */
function useScrolled(): boolean {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 0)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return scrolled
}
