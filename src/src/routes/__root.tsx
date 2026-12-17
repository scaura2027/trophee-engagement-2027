import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import {
  definePage,
  pageHead,
  SoftrProvider,
  TemplateDemoBanner,
  useFormatting,
  DefaultErrorOverlay,
} from '#/vendor/softr/index.js'
import type { SoftrContext } from '#/vendor/softr/index.js'

import { APP_NAME } from '#/lib/app.ts'
import { getAppContext } from '#/lib/app-context.ts'
import { NotFound } from '#/components/NotFound.tsx'
import { OfflineBadge } from '#/components/OfflineBadge.tsx'
import { ThemeProvider } from '#/components/ThemeProvider.tsx'
import { Toaster } from '#/components/ui/sonner.tsx'
import appCss from '../styles.css?url'
import '#/softr-fields.ts'

const pageSettings = definePage({})

export const Route = createRootRouteWithContext<SoftrContext>()({
  beforeLoad: async () => await getAppContext(),
  errorComponent: ({ error, reset }) => (
    <DefaultErrorOverlay error={error} reset={reset} />
  ),
  notFoundComponent: NotFound,
  head: (ctx) => {
    const page = pageHead(pageSettings)(ctx)
    return {
      meta: [
        {
          charSet: 'utf-8',
        },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1',
        },
        {
          title: APP_NAME,
        },
        // Link previews name the site and read every page as a website. A page's own tags come after these.
        {
          property: 'og:site_name',
          content: APP_NAME,
        },
        {
          property: 'og:type',
          content: 'website',
        },
        {
          name: 'twitter:card',
          content: 'summary',
        },
        ...page.meta,
      ],
      links: [
        {
          rel: 'preconnect',
          href: 'https://fonts.googleapis.com',
        },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossOrigin: 'anonymous',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,800&display=swap',
        },
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        {
          rel: 'stylesheet',
          href: appCss,
        },
        ...page.links,
      ],
    }
  },
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const { language, rtl } = useFormatting()

  return (
    <html
      lang={language}
      dir={rtl ? 'rtl' : 'ltr'}
      className="overscroll-y-none"
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased [overflow-wrap:anywhere]">
        <SoftrProvider>
          <ThemeProvider>
            <TemplateDemoBanner />
            {children}
            <OfflineBadge />
            <Toaster />
          </ThemeProvider>
        </SoftrProvider>
        <Scripts />
      </body>
    </html>
  )
}
