import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { definePage, FormattedDate, guardRoute, pageHead } from '#/vendor/softr/index.js'
import { Badge } from '#/components/ui/badge.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table.tsx'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '#/components/ui/tabs.tsx'
import { espaceClassement, espaceMonEspace } from '#/server/espace.ts'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  title: 'Mon espace | Trophée Engagement',
  description:
    'Vos points, vos dépôts et le classement en direct du Trophée Engagement.',
})

const IDENTITE_CLE = 'trophee-identite'

type Identite = { type: 'club' | 'manifestation'; id: string; name: string }
type Ligne = { id: string; name: string; total: number }
type Bilan = {
  total: number
  domaines: { id: string; nom: string; total: number }[]
  depots: {
    id: string
    action: string
    quantite: number | null
    date: string | null
    statut: string
    commentaire: string
  }[]
}
type EtatBilan =
  | { statut: 'chargement' }
  | { statut: 'erreur' }
  | { statut: 'pret'; bilan: Bilan }

export const Route = createFileRoute('/_public/_section/espace/')({
  beforeLoad: guardRoute(pageSettings),
  loader: () => espaceClassement(),
  head: pageHead(pageSettings),
  pendingComponent: EspaceSkeleton,
  errorComponent: () => (
    <p className="text-muted-foreground">
      Le classement n'a pas pu être chargé. Rechargez la page dans un instant.
    </p>
  ),
  component: EspacePage,
})

function lireIdentite(): Identite | null {
  const brut = window.localStorage.getItem(IDENTITE_CLE)
  if (brut === null) return null
  try {
    const valeur = JSON.parse(brut) as Partial<Identite>
    if (
      (valeur.type === 'club' || valeur.type === 'manifestation') &&
      typeof valeur.id === 'string' &&
      typeof valeur.name === 'string'
    ) {
      return { type: valeur.type, id: valeur.id, name: valeur.name }
    }
    return null
  } catch {
    return null
  }
}

function varianteStatut(statut: string) {
  if (statut === 'Validée') return 'default'
  if (statut === 'Refusée') return 'destructive'
  return 'secondary'
}

function EspaceSkeleton() {
  return (
    <div className="flex flex-col gap-6 py-8">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  )
}

function EspacePage() {
  const classement = Route.useLoaderData()
  const [identite, setIdentite] = useState<Identite | null | undefined>(
    undefined,
  )

  useEffect(() => {
    setIdentite(lireIdentite())
  }, [])

  return (
    <div className="flex flex-col gap-10 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
          Mon espace
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Suivez les points de votre club ou de votre manifestation et le
          classement en direct.
        </p>
      </div>

      {identite === undefined ? <EspaceSkeleton /> : null}
      {identite === null ? <AucunChoix /> : null}
      {identite ? <MonBilan identite={identite} /> : null}

      <Classement
        lignesClubs={classement.clubs}
        lignesManifestations={classement.manifestations}
        identite={identite ?? null}
      />
    </div>
  )
}

function AucunChoix() {
  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-4 p-6">
        <p className="text-xl font-bold">
          Choisissez votre club ou votre manifestation pour suivre vos points.
        </p>
        <Button
          size="lg"
          nativeButton={false}
          render={<Link to="/selection" />}
        >
          Choisir mon club ou ma manifestation
        </Button>
      </CardContent>
    </Card>
  )
}

function MonBilan({ identite }: { identite: Identite }) {
  const [etat, setEtat] = useState<EtatBilan>({ statut: 'chargement' })

  useEffect(() => {
    let annule = false
    setEtat({ statut: 'chargement' })
    espaceMonEspace({ data: { type: identite.type, id: identite.id } })
      .then((bilan) => {
        if (!annule) setEtat({ statut: 'pret', bilan })
      })
      .catch(() => {
        if (!annule) setEtat({ statut: 'erreur' })
      })
    return () => {
      annule = true
    }
  }, [identite.type, identite.id])

  if (etat.statut === 'chargement') return <EspaceSkeleton />

  if (etat.statut === 'erreur') {
    return (
      <p className="text-muted-foreground">
        Vos points n'ont pas pu être chargés. Rechargez la page.
      </p>
    )
  }

  const { bilan } = etat
  return (
    <section className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardDescription>
              {identite.type === 'club' ? 'Votre club' : 'Votre manifestation'}
            </CardDescription>
            <CardTitle className="text-2xl">{identite.name}</CardTitle>
          </div>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link to="/selection" />}
          >
            Changer
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          <CardDescription>Total de vos points</CardDescription>
          <p className="text-6xl font-extrabold text-primary">{bilan.total}</p>
        </CardContent>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {bilan.domaines.map((domaine) => (
          <Card key={domaine.id}>
            <CardContent className="flex flex-col gap-1 p-5">
              <p className="text-sm font-semibold text-muted-foreground">
                {domaine.nom}
              </p>
              <p className="text-4xl font-extrabold text-primary">
                {domaine.total}
              </p>
              <p className="text-sm text-muted-foreground">points</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-xl">Vos dépôts</CardTitle>
          <Button
            size="sm"
            nativeButton={false}
            render={<Link to="/domaines" />}
          >
            Déposer une action
          </Button>
        </CardHeader>
        <CardContent>
          {bilan.depots.length === 0 ? (
            <p className="text-muted-foreground">
              Aucun dépôt pour l'instant. Déposez votre première action pour
              marquer des points.
            </p>
          ) : (
            <ul className="flex flex-col divide-y">
              {bilan.depots.map((depot) => (
                <li
                  key={depot.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="font-semibold">{depot.action}</p>
                    <p className="text-sm text-muted-foreground">
                      {depot.quantite !== null
                        ? `Quantité : ${depot.quantite} · `
                        : null}
                      <FormattedDate value={depot.date} dateStyle="medium" />
                    </p>
                    {depot.commentaire !== '' ? (
                      <p className="text-sm">{depot.commentaire}</p>
                    ) : null}
                  </div>
                  <Badge variant={varianteStatut(depot.statut)}>
                    {depot.statut}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

function Classement({
  lignesClubs,
  lignesManifestations,
  identite,
}: {
  lignesClubs: Ligne[]
  lignesManifestations: Ligne[]
  identite: Identite | null
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">Classement en direct</h2>
      <Tabs defaultValue="clubs">
        <TabsList>
          <TabsTrigger value="clubs">Clubs</TabsTrigger>
          <TabsTrigger value="manifestations">Manifestations</TabsTrigger>
        </TabsList>
        <TabsContent value="clubs">
          <TableauClassement
            lignes={lignesClubs}
            type="club"
            identite={identite}
          />
        </TabsContent>
        <TabsContent value="manifestations">
          <TableauClassement
            lignes={lignesManifestations}
            type="manifestation"
            identite={identite}
          />
        </TabsContent>
      </Tabs>
    </section>
  )
}

function TableauClassement({
  lignes,
  type,
  identite,
}: {
  lignes: Ligne[]
  type: 'club' | 'manifestation'
  identite: Identite | null
}) {
  if (lignes.length === 0) {
    return (
      <p className="py-6 text-muted-foreground">
        Aucun classement pour le moment.
      </p>
    )
  }

  const estMoi = (id: string) =>
    identite !== null && identite.type === type && identite.id === id
  const position = lignes.findIndex((ligne) => estMoi(ligne.id)) + 1

  return (
    <div className="flex flex-col gap-3">
      {position > 0 ? (
        <p className="font-semibold">
          Vous êtes n° {position} sur {lignes.length}.
        </p>
      ) : null}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Rang</TableHead>
            <TableHead>Nom</TableHead>
            <TableHead className="text-right">Points</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lignes.map((ligne, index) => (
            <TableRow
              key={ligne.id}
              data-state={estMoi(ligne.id) ? 'selected' : undefined}
            >
              <TableCell className="font-bold">{index + 1}</TableCell>
              <TableCell>
                {ligne.name}
                {estMoi(ligne.id) ? <Badge className="ml-2">Vous</Badge> : null}
              </TableCell>
              <TableCell className="text-right text-lg font-extrabold text-primary">
                {ligne.total}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
