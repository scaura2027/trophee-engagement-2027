import { Link, createFileRoute } from '@tanstack/react-router'
import { definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'
import { BackLink } from '#/components/kit/back-link.tsx'
import { DomaineActions } from '#/components/domaines-actions.tsx'
import {
  IdentityBar,
  useTropheeIdentity,
} from '#/components/domaines-identity.tsx'
import { domaineStyle } from '#/lib/domaine-style.ts'
import { Button } from '#/components/ui/button.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { domaineSlug, listDomaines } from '#/server/domaines.ts'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  title: "Actions d'un domaine | Trophée Engagement",
  description:
    "Les actions d'un domaine d'engagement du Trophée Engagement et le dépôt de leurs justificatifs à la Ligue Auvergne Rhône Alpes de triathlon.",
})

export const Route = createFileRoute('/_public/_section/domaines/$slug')({
  beforeLoad: guardRoute(pageSettings),
  loader: () => listDomaines(),
  head: (ctx) => {
    const domaine = ctx.loaderData?.find(
      (item) => domaineSlug(item.fields.nom ?? '') === ctx.params.slug,
    )
    return pageHead({
      ...pageSettings,
      title: domaine
        ? `${domaine.fields.nom ?? ''} | Trophée Engagement`
        : pageSettings.title,
    })(ctx)
  },
  pendingComponent: DetailSkeleton,
  errorComponent: () => (
    <p role="alert" className="text-sm text-destructive">
      Impossible de charger ce domaine. Réessayez dans un instant.
    </p>
  ),
  component: DomaineDetailPage,
})

function DetailSkeleton() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-64 w-full" />
    </div>
  )
}

function DomaineDetailPage() {
  const { slug } = Route.useParams()
  const domaines = Route.useLoaderData()
  const identity = useTropheeIdentity()

  if (identity === undefined || identity === null) return <DetailSkeleton />

  const domaine = domaines.find(
    (item) => domaineSlug(item.fields.nom ?? '') === slug,
  )

  if (domaine === undefined) {
    return (
      <div className="grid gap-4">
        <IdentityBar identity={identity} />
        <BackLink to="/domaines">Domaines</BackLink>
        <p className="text-muted-foreground">Ce domaine n'existe pas.</p>
      </div>
    )
  }

  const style = domaineStyle(slug)
  const autres = domaines.filter((item) => item.id !== domaine.id)

  return (
    <div className="grid gap-6">
      <IdentityBar identity={identity} />
      <BackLink to="/domaines">Domaines</BackLink>
      <header className={`grid gap-2 rounded-xl p-5 ${style.fill}`}>
        <h1 className="text-3xl font-bold tracking-tight">
          {domaine.fields.nom ?? ''}
        </h1>
        <p className="max-w-2xl opacity-90">
          Déposez un justificatif pour chaque action réalisée. Il sera validé
          avant d'être comptabilisé.
        </p>
      </header>

      <DomaineActions
        domaineId={domaine.id}
        domaineSlug={slug}
        domaineNom={domaine.fields.nom ?? ''}
        kind={identity.type}
        identityId={identity.id}
        identityName={identity.name}
      />

      {autres.length === 0 ? null : (
        <nav aria-label="Autres domaines" className="grid gap-3 border-t pt-6">
          <h2 className="text-lg font-semibold">Autres domaines</h2>
          <div className="flex flex-wrap gap-2">
            {autres.map((item) => {
              const autreSlug = domaineSlug(item.fields.nom ?? '')
              return (
                <Button
                  key={item.id}
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  render={
                    <Link to="/domaines/$slug" params={{ slug: autreSlug }} />
                  }
                >
                  {item.fields.nom ?? ''}
                </Button>
              )
            })}
          </div>
        </nav>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link to="/espace" />}
        >
          Mon espace
        </Button>
      </div>
    </div>
  )
}
