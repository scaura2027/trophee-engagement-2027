import { Link, createFileRoute } from '@tanstack/react-router'
import { definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'
import {
  IdentityBar,
  useTropheeIdentity,
} from '#/components/domaines-identity.tsx'
import { domaineStyle } from '#/lib/domaine-style.ts'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { domaineSlug, listDomaines } from '#/server/domaines.ts'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  title: "Domaines d'engagement | Trophée Engagement",
  description:
    "Choisissez un domaine d'engagement et déposez vos justificatifs pour le Trophée Engagement de la Ligue Auvergne Rhône Alpes de triathlon.",
})

export const Route = createFileRoute('/_public/_section/domaines/')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  loader: () => listDomaines(),
  pendingComponent: DomainesSkeleton,
  errorComponent: () => (
    <p role="alert" className="text-sm text-destructive">
      Impossible de charger les domaines. Réessayez dans un instant.
    </p>
  ),
  component: DomainesPage,
})

function DomainesSkeleton() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  )
}

function DomainesPage() {
  const domaines = Route.useLoaderData()
  const identity = useTropheeIdentity()

  if (identity === undefined) return <DomainesSkeleton />
  if (identity === null) return null

  return (
    <div className="grid gap-6">
      <IdentityBar identity={identity} />
      <header className="grid gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Choisissez un domaine
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Chaque domaine regroupe des actions qui rapportent des points à votre
          club ou à votre manifestation.
        </p>
      </header>
      {domaines.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Aucun domaine pour le moment.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {domaines.map((domaine) => (
            <DomaineTile key={domaine.id} nom={domaine.fields.nom ?? ''} />
          ))}
        </div>
      )}
    </div>
  )
}

function DomaineTile({ nom }: { nom: string }) {
  const slug = domaineSlug(nom)
  const tile = domaineStyle(slug)
  const Icon = tile.icon
  return (
    <Link
      to="/domaines/$slug"
      params={{ slug }}
      className={`flex min-h-40 flex-col justify-between gap-6 rounded-xl p-6 ${tile.fill}`}
    >
      <Icon className="size-12" aria-hidden />
      <span className="text-2xl font-bold">{nom}</span>
    </Link>
  )
}
