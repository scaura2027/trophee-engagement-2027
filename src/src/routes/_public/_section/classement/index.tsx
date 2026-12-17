import { useEffect, useRef, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  definePage,
  formatNumber,
  guardRoute,
  pageHead,
  useFormatting,
} from '#/vendor/softr/index.js'
import { z } from 'zod'
import { Button } from '#/components/ui/button.tsx'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table.tsx'
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'
import { EmptyState } from '#/components/kit/empty-state.tsx'
import { ListSkeleton } from '#/components/kit/skeletons.tsx'
import { PageHeader } from '#/components/kit/page-header.tsx'
import { SearchBox } from '#/components/kit/search-box.tsx'
import { loadClassement, type ClassementRow } from '#/server/classement.ts'
import { domaineStyle } from '#/lib/domaine-style.ts'
import { cn } from '#/lib/utils.ts'
import { domaineSlug } from '#/server/domaines.ts'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  title: 'Classement | Trophée Engagement',
  description:
    'Le classement général des clubs et des manifestations du Trophée Engagement, points par domaine.',
})

const searchSchema = z.object({
  q: z.string().optional(),
  onglet: z.enum(['clubs', 'manifestations']).catch('clubs'),
})

const identitySchema = z.object({
  type: z.enum(['club', 'manifestation']),
  id: z.string(),
  name: z.string(),
})

type Identity = z.infer<typeof identitySchema>

function readIdentity(): Identity | null {
  try {
    const raw = window.localStorage.getItem('trophee-identite')
    if (raw === null) return null
    const parsed = identitySchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export const Route = createFileRoute('/_public/_section/classement/')({
  validateSearch: searchSchema,
  beforeLoad: guardRoute(pageSettings),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) => loadClassement({ data: { q: deps.q } }),
  head: pageHead(pageSettings),
  pendingComponent: () => <ListSkeleton shape="table" rows={6} />,
  errorComponent: () => (
    <EmptyState
      title="Classement indisponible"
      description="Le classement n'a pas pu être chargé. Réessayez dans un instant."
    />
  ),
  component: ClassementPage,
})

function ClassementPage() {
  const data = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  const formatting = useFormatting()
  const [identity, setIdentity] = useState<Identity | null>(null)
  const opened = useRef(false)

  useEffect(() => {
    setIdentity(readIdentity())
  }, [])

  useEffect(() => {
    if (identity === null || opened.current) return
    opened.current = true
    const tab = identity.type === 'club' ? 'clubs' : 'manifestations'
    if (tab !== search.onglet) {
      void navigate({
        search: (prev) => ({ ...prev, onglet: tab }),
        replace: true,
      })
    }
  }, [identity, navigate, search.onglet])

  function selectTab(value: unknown) {
    if (value === 'clubs' || value === 'manifestations') {
      void navigate({ search: (prev) => ({ ...prev, onglet: value }) })
    }
  }

  const rows = search.onglet === 'clubs' ? data.clubs : data.manifestations
  const podium =
    search.q === undefined ? rows.filter((row) => row.position <= 3) : []
  const kindLabel = search.onglet === 'clubs' ? 'club' : 'manifestation'
  const isMine = (row: ClassementRow) =>
    identity !== null &&
    identity.id === row.id &&
    identity.type === (search.onglet === 'clubs' ? 'club' : 'manifestation')

  return (
    <div className="space-y-6 py-6">
      <PageHeader
        title="Classement"
        description="Les points de chaque club et de chaque manifestation, à partir des justificatifs validés."
      >
        <Button nativeButton={false} render={<Link to="/selection" />}>
          Déposer mes justificatifs
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/espace" />}
        >
          Mon espace
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        <Tabs value={search.onglet} onValueChange={selectTab}>
          <TabsList>
            <TabsTrigger value="clubs">Clubs</TabsTrigger>
            <TabsTrigger value="manifestations">Manifestations</TabsTrigger>
          </TabsList>
        </Tabs>
        <SearchBox
          value={search.q}
          placeholder={`Rechercher un ${kindLabel}`}
          onApply={(q) =>
            void navigate({ search: (prev) => ({ ...prev, q }), replace: true })
          }
          className="sm:ml-auto"
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title={
            search.q === undefined
              ? `Pas encore de ${kindLabel} classé`
              : 'Aucun résultat'
          }
          description={
            search.q === undefined
              ? "Le classement apparaîtra dès qu'un justificatif sera validé."
              : `Aucun ${kindLabel} ne correspond à « ${search.q} ».`
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">Rang</TableHead>
                <TableHead className="min-w-40">Nom</TableHead>
                <TableHead className="text-right">Total</TableHead>
                {data.domaines.map((domaine) => (
                  <TableHead key={domaine.id} className="text-right">
                    <span
                      aria-hidden
                      className={cn(
                        'mr-1.5 inline-block size-2.5 rounded-full',
                        domaineStyle(domaineSlug(domaine.name)).dot,
                      )}
                    />
                    {domaine.name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(isMine(row) && 'bg-primary/10 font-semibold')}
                >
                  <TableCell className="tabular-nums">{row.position}</TableCell>
                  <TableCell className="whitespace-normal">
                    {row.name}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatNumber(row.total, formatting)}
                  </TableCell>
                  {data.domaines.map((domaine, index) => (
                    <TableCell
                      key={domaine.id}
                      className="text-right tabular-nums"
                    >
                      {formatNumber(row.points[index] ?? 0, formatting)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {podium.length > 0 ? (
        <ol className="grid grid-cols-3 items-end gap-2 sm:gap-4">
          {[2, 1, 3].flatMap((position) =>
            podium
              .filter((row) => row.position === position)
              .map((row) => (
                <li
                  key={row.id}
                  className={cn(
                    'rounded-lg border bg-card p-3 text-center text-card-foreground',
                    position === 1 &&
                      'border-primary bg-primary text-primary-foreground',
                    position === 1 ? 'py-6' : 'py-4',
                  )}
                >
                  <p className="text-xs font-medium opacity-80">{position}</p>
                  <p className="truncate font-semibold">{row.name}</p>
                  <p className="text-2xl font-bold tabular-nums">
                    {formatNumber(row.total, formatting)}
                  </p>
                </li>
              )),
          )}
        </ol>
      ) : null}
    </div>
  )
}
