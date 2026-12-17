import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { FormattedDate, definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'
import {
  CircleCheck,
  CircleX,
  Clock,
  ExternalLink,
  FileText,
} from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '#/components/kit/empty-state.tsx'
import { PageHeader } from '#/components/kit/page-header.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import { Button } from '#/components/ui/button.tsx'
import { Card, CardContent } from '#/components/ui/card.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { domaineStyle } from '#/lib/domaine-style.ts'
import { cn } from '#/lib/utils.ts'
import {
  PAGE_SIZE_DEPOTS,
  adminListDepots,
  adminSetDepotStatut,
} from '#/server/administration.ts'
import type { DepotFile } from '#/server/administration.ts'
import { domaineSlug } from '#/server/domaines.ts'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['LOGGED_IN_USERS'] },
  title: 'Administration – Validation des dépôts',
})

const STATUT_TABS = [
  { value: 'attente', label: 'En attente' },
  { value: 'validee', label: 'Validés' },
  { value: 'refusee', label: 'Refusés' },
  { value: 'tous', label: 'Tous' },
] as const

type Statut = 'attente' | 'validee' | 'refusee'

export const Route = createFileRoute('/_app/administration/')({
  validateSearch: z.object({
    statut: z.enum(['attente', 'validee', 'refusee', 'tous']).catch('attente'),
    page: z.number().int().min(1).catch(1),
  }),
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  loaderDeps: ({ search }) => ({ statut: search.statut, page: search.page }),
  loader: ({ deps }) => adminListDepots({ data: deps }),
  pendingComponent: ValidationSkeleton,
  errorComponent: () => (
    <EmptyState
      title="Impossible de charger les dépôts"
      description="Rechargez la page dans un instant."
    />
  ),
  component: ValidationPage,
})

function ValidationSkeleton() {
  return (
    <div className="grid gap-4" aria-busy="true">
      <Skeleton className="h-10 w-72" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  )
}

function ValidationPage() {
  const loaded = Route.useLoaderData()
  const { statut, page } = Route.useSearch()
  const setStatut = useServerFn(adminSetDepotStatut)
  const [base, setBase] = useState(loaded)
  const [changes, setChanges] = useState<Record<string, Statut>>({})
  const [busy, setBusy] = useState<string | null>(null)

  // A new read of the list drops the changes made on the previous one.
  if (loaded !== base) {
    setBase(loaded)
    setChanges({})
  }

  const counts = { ...loaded.counts }
  for (const depot of loaded.depots) {
    const now = changes[depot.id]
    if (now !== undefined && now !== depot.statut) {
      counts[depot.statut] -= 1
      counts[now] += 1
    }
  }

  const visible = loaded.depots.filter((depot) => {
    const now = changes[depot.id] ?? depot.statut
    return statut === 'tous' || now === statut
  })

  async function decide(
    id: string,
    identite: string,
    next: 'validee' | 'refusee',
  ) {
    const previous = changes[id]
    setChanges((current) => ({ ...current, [id]: next }))
    setBusy(id)
    try {
      await setStatut({ data: { recordId: id, statut: next } })
      toast(
        next === 'validee'
          ? `Dépôt validé : les points sont comptés pour ${identite}.`
          : 'Dépôt refusé : aucun point n’est compté.',
      )
    } catch (error) {
      console.error(error)
      setChanges((current) => {
        const copy = { ...current }
        if (previous === undefined) delete copy[id]
        else copy[id] = previous
        return copy
      })
      toast.error('Le statut n’a pas pu être modifié. Réessayez.')
    } finally {
      setBusy(null)
    }
  }

  const pageCount = Math.max(1, Math.ceil(loaded.total / PAGE_SIZE_DEPOTS))

  return (
    <div className="grid gap-4">
      <PageHeader
        title="Administration"
        description="Validez ou refusez les dépôts envoyés par les clubs et les organisateurs. Seuls les dépôts validés comptent dans les points et le classement."
      />

      <nav aria-label="Statut des dépôts" className="flex flex-wrap gap-2">
        {STATUT_TABS.map((tab) => {
          const count = tab.value === 'tous' ? null : counts[tab.value]
          return (
            <Button
              key={tab.value}
              size="lg"
              variant={statut === tab.value ? 'default' : 'outline'}
              nativeButton={false}
              render={
                <Link
                  to="/administration"
                  search={{ statut: tab.value, page: 1 }}
                />
              }
            >
              {tab.label}
              {count === null ? null : (
                <Badge variant={statut === tab.value ? 'secondary' : 'outline'}>
                  {count}
                </Badge>
              )}
            </Button>
          )
        })}
      </nav>

      {visible.length === 0 ? (
        <EmptyState
          title={
            statut === 'attente'
              ? 'Aucun dépôt en attente'
              : 'Aucun dépôt dans cette liste'
          }
          description={
            statut === 'attente'
              ? 'Les dépôts envoyés par les clubs apparaîtront ici, à valider ou à refuser.'
              : 'Changez de statut pour voir les autres dépôts.'
          }
        />
      ) : (
        <ul className="grid gap-4">
          {visible.map((depot) => {
            const now = changes[depot.id] ?? depot.statut
            const style = domaineStyle(domaineSlug(depot.domaine))
            return (
              <li key={depot.id}>
                <Card>
                  <CardContent className="grid gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="grid gap-1">
                        <p className="text-lg leading-tight font-semibold">
                          {depot.identite}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {depot.kind === 'club' ? 'Club' : 'Manifestation'} ·
                          envoyé par {depot.deposant || '—'}
                          {depot.date === null ? null : (
                            <>
                              {' '}
                              le{' '}
                              <FormattedDate
                                value={depot.date}
                                dateStyle="medium"
                              />
                            </>
                          )}
                        </p>
                      </div>
                      <StatutBadge statut={now} />
                    </div>

                    <div className="grid gap-1 rounded-lg bg-muted p-3">
                      <p className="flex items-center gap-2 font-medium">
                        <span
                          aria-hidden
                          className={cn(
                            'inline-block size-2.5 shrink-0 rounded-full',
                            style.dot,
                          )}
                        />
                        {depot.action}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {depot.domaine}
                        {depot.quantite === null
                          ? ''
                          : ` · quantité : ${depot.quantite}`}{' '}
                        ·{' '}
                        <span className="font-semibold text-foreground tabular-nums">
                          {depot.points} point{depot.points > 1 ? 's' : ''}
                        </span>
                      </p>
                    </div>

                    {depot.commentaire === '' ? null : (
                      <p className="text-sm whitespace-pre-line">
                        {depot.commentaire}
                      </p>
                    )}

                    <Justificatifs
                      fichiers={depot.fichiers}
                      photos={depot.photos}
                    />

                    <div className="flex flex-wrap gap-2">
                      {now === 'validee' ? null : (
                        <Button
                          size="lg"
                          disabled={busy === depot.id}
                          onClick={() =>
                            void decide(depot.id, depot.identite, 'validee')
                          }
                        >
                          <CircleCheck />
                          Valider
                        </Button>
                      )}
                      {now === 'refusee' ? null : (
                        <Button
                          size="lg"
                          variant="outline"
                          className="text-destructive"
                          disabled={busy === depot.id}
                          onClick={() =>
                            void decide(depot.id, depot.identite, 'refusee')
                          }
                        >
                          <CircleX />
                          Refuser
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      {pageCount > 1 ? (
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="outline"
            disabled={page <= 1}
            nativeButton={false}
            render={
              <Link
                to="/administration"
                search={{ statut, page: Math.max(1, page - 1) }}
              />
            }
          >
            Précédent
          </Button>
          <p className="text-sm text-muted-foreground">
            Page {page} sur {pageCount}
          </p>
          <Button
            variant="outline"
            disabled={page >= pageCount}
            nativeButton={false}
            render={
              <Link
                to="/administration"
                search={{ statut, page: Math.min(pageCount, page + 1) }}
              />
            }
          >
            Suivant
          </Button>
        </div>
      ) : null}
    </div>
  )
}

function StatutBadge({ statut }: { statut: Statut }) {
  if (statut === 'validee') {
    return (
      <Badge>
        <CircleCheck />
        Validée
      </Badge>
    )
  }
  if (statut === 'refusee') {
    return (
      <Badge variant="destructive">
        <CircleX />
        Refusée
      </Badge>
    )
  }
  return (
    <Badge variant="secondary">
      <Clock />
      En attente
    </Badge>
  )
}

function Justificatifs({
  fichiers,
  photos,
}: {
  fichiers: DepotFile[]
  photos: DepotFile[]
}) {
  if (fichiers.length === 0 && photos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">Aucun justificatif joint.</p>
    )
  }
  return (
    <div className="grid gap-3">
      {fichiers.length === 0 ? null : (
        <div className="grid gap-2">
          <p className="text-sm font-medium">Fichiers justificatifs</p>
          <div className="flex flex-wrap gap-2">
            {fichiers.map((file) => (
              <Button
                key={file.id}
                variant="outline"
                nativeButton={false}
                render={<a href={file.url} target="_blank" rel="noreferrer" />}
              >
                <FileText />
                <span className="max-w-48 truncate">{file.filename}</span>
                <ExternalLink />
              </Button>
            ))}
          </div>
        </div>
      )}
      {photos.length === 0 ? null : (
        <div className="grid gap-2">
          <p className="text-sm font-medium">Photos justificatives</p>
          <div className="flex flex-wrap gap-2">
            {photos.map((file) => (
              <a
                key={file.id}
                href={file.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Ouvrir ${file.filename}`}
                className="block overflow-hidden rounded-lg border"
              >
                <img
                  src={file.url}
                  alt={file.filename}
                  loading="lazy"
                  className="size-28 object-cover sm:size-36"
                />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
