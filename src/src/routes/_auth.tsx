import { Link, createFileRoute } from '@tanstack/react-router'
import { Compass } from 'lucide-react'
import {
  AuthSettingsProvider,
  definePage,
  guardRoute,
  pageHead,
} from '#/vendor/softr/index.js'
import { APP_HOME } from '#/lib/app.ts'
import { AUTH_OPTIONS } from '#/lib/app-context.ts'
import { AuthShell } from '#/components/AuthShell.tsx'
import {
  NavigationProgress,
  PageOutlet,
} from '#/components/kit/navigation-progress.tsx'
import { Button } from '#/components/ui/button.tsx'
import { StatusCard } from '#/components/auth.tsx'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  searchEngineIndexing: false,
})

export const Route = createFileRoute('/_auth')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  loader: () => AUTH_OPTIONS,
  staleTime: 60_000,
  component: AuthLayout,
  notFoundComponent: AuthNotFound,
})

function AuthLayout() {
  const authSettings = Route.useLoaderData()
  // The bar also shows after a sign-in, while the page the visitor goes to loads.
  return (
    <>
      <NavigationProgress />
      <AuthShell>
        <AuthSettingsProvider value={authSettings}>
          <PageOutlet />
        </AuthSettingsProvider>
      </AuthShell>
    </>
  )
}

function AuthNotFound() {
  return (
    <AuthShell>
      <StatusCard
        icon={<Compass />}
        title="Page not found"
        description="This page may have moved or never existed"
      >
        <Button
          className="w-full"
          nativeButton={false}
          render={<Link to={APP_HOME} />}
        >
          Go to home page
        </Button>
      </StatusCard>
    </AuthShell>
  )
}
