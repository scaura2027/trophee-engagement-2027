import { createServerFn, createServerOnlyFn } from '@tanstack/react-start'
import { defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { z } from 'zod'

const STATUT_VALIDEE = '4beedeb6-18fb-4143-bf5e-d8b42b76b7b1'

const espaceScoreDepots = defineQuery({
  id: 'espaceScoreDepots',
  datasourceId: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  fields: {
    statut: 'p3Bok',
    club: '7rOts',
    manifestation: 'VUDDr',
    domaine: 'sYw6Y',
    pointsAction: 'Z8NLC',
    quantite: 'dcp0F',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

const espaceMesDepots = defineQuery({
  id: 'espaceMesDepots',
  datasourceId: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  fields: {
    action: 'OpwtR',
    quantite: 'dcp0F',
    date: 'f6JRJ',
    statut: 'p3Bok',
    commentaire: 'BlYR5',
    club: '7rOts',
    manifestation: 'VUDDr',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

const espaceClubs = defineQuery({
  id: 'espaceClubs',
  datasourceId: '629e8687-b347-4f49-ac99-6bd700a447a5',
  fields: {
    nomDuClub: 'HkMRN',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

const espaceManifestations = defineQuery({
  id: 'espaceManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  fields: {
    nomDeLaManifestation: '7YelN',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

const espaceDomaines = defineQuery({
  id: 'espaceDomaines',
  datasourceId: '27f12a61-5d8e-4d71-a720-9b252710e64e',
  fields: {
    nom: 'XzmXB',
    ordre: 'NkfQO',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

type Scored = {
  club: string | null
  manifestation: string | null
  domaine: string | null
  points: number
}

// Validée deposits only, each scored as Points de l'action × (Quantité, or 1 when empty).
const readValidatedDepots = createServerOnlyFn(async (): Promise<Scored[]> => {
  const { records } = await ds
    .export(espaceScoreDepots)
    .where((q) => q.statut.is(STATUT_VALIDEE))
  return records.map((record) => ({
    club: record.fields.club?.id ?? null,
    manifestation: record.fields.manifestation?.id ?? null,
    domaine: record.fields.domaine?.id ?? null,
    points: (record.fields.pointsAction ?? 0) * (record.fields.quantite ?? 1),
  }))
})

function totalsBy(rows: Scored[], key: 'club' | 'manifestation' | 'domaine') {
  const totals = new Map<string, number>()
  for (const row of rows) {
    const id = row[key]
    if (id !== null) totals.set(id, (totals.get(id) ?? 0) + row.points)
  }
  return totals
}

type Ligne = { id: string; name: string; total: number }

function classer(lignes: Ligne[]): Ligne[] {
  return lignes.sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name),
  )
}

export const espaceClassement = createServerFn().handler(async () => {
  const depots = await readValidatedDepots()
  const clubs = await ds.export(espaceClubs)
  const manifestations = await ds.export(espaceManifestations)
  const clubTotals = totalsBy(depots, 'club')
  const manifestationTotals = totalsBy(depots, 'manifestation')
  return {
    clubs: classer(
      clubs.records.map((r) => ({
        id: r.id,
        name: r.fields.nomDuClub ?? '',
        total: clubTotals.get(r.id) ?? 0,
      })),
    ),
    manifestations: classer(
      manifestations.records.map((r) => ({
        id: r.id,
        name: r.fields.nomDeLaManifestation ?? '',
        total: manifestationTotals.get(r.id) ?? 0,
      })),
    ),
  }
})

export const espaceMonEspace = createServerFn()
  .validator(
    z.object({ type: z.enum(['club', 'manifestation']), id: z.string() }),
  )
  .handler(async ({ data }) => {
    const depots = await readValidatedDepots()
    const key = data.type === 'club' ? 'club' : 'manifestation'
    const mine = depots.filter((d) => d[key] === data.id)
    const domaines = await ds.export(espaceDomaines).orderBy((q) => q.ordre.asc)
    const domaineTotals = totalsBy(mine, 'domaine')
    const { records } = await ds
      .export(espaceMesDepots)
      .where((q) =>
        data.type === 'club'
          ? q.club.isOneOf([data.id])
          : q.manifestation.isOneOf([data.id]),
      )
      .orderBy((q) => q.date.desc)
    return {
      total: mine.reduce((sum, d) => sum + d.points, 0),
      domaines: domaines.records.map((r) => ({
        id: r.id,
        nom: r.fields.nom ?? '',
        total: domaineTotals.get(r.id) ?? 0,
      })),
      depots: records.map((r) => ({
        id: r.id,
        action: r.fields.action?.label ?? '',
        quantite: r.fields.quantite,
        date: r.fields.date,
        statut: r.fields.statut?.label ?? '',
        commentaire: r.fields.commentaire ?? '',
      })),
    }
  })
