import { createServerFn } from '@tanstack/react-start'
import { defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { z } from 'zod'
import { staticEntities } from '#/server/static-data.ts'

const VALIDEE = '4beedeb6-18fb-4143-bf5e-d8b42b76b7b1'

export const classementClubs = defineQuery({
  id: 'classementClubs',
  datasourceId: '629e8687-b347-4f49-ac99-6bd700a447a5',
  fields: {
    nomDuClub: 'HkMRN',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export const classementManifestations = defineQuery({
  id: 'classementManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  fields: {
    nomDeLaManifestation: '7YelN',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export const classementDomaines = defineQuery({
  id: 'classementDomaines',
  datasourceId: '27f12a61-5d8e-4d71-a720-9b252710e64e',
  fields: {
    nom: 'XzmXB',
    ordre: 'NkfQO',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export const classementDepots = defineQuery({
  id: 'classementDepots',
  datasourceId: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  fields: {
    club: '7rOts',
    manifestation: 'VUDDr',
    statut: 'p3Bok',
    quantit: 'dcp0F',
    pointsDeLAction: 'Z8NLC',
    domaine: 'sYw6Y',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export type ClassementDomaine = { id: string; name: string }

export type ClassementRow = {
  id: string
  name: string
  total: number
  position: number
  /** Points per domain, in the order of `domaines`. */
  points: number[]
}

export type ClassementData = {
  domaines: ClassementDomaine[]
  clubs: ClassementRow[]
  manifestations: ClassementRow[]
}

type Entity = { id: string; name: string }
type Credit = { entityId: string; domaineId: string; points: number }

function rank(
  entities: Entity[],
  credits: Credit[],
  domaineIds: string[],
  q: string,
): ClassementRow[] {
  const totals = new Map<string, { total: number; points: number[] }>()
  for (const entity of entities) {
    totals.set(entity.id, { total: 0, points: domaineIds.map(() => 0) })
  }
  for (const credit of credits) {
    const entry = totals.get(credit.entityId)
    if (entry === undefined) continue
    entry.total += credit.points
    const index = domaineIds.indexOf(credit.domaineId)
    if (index !== -1)
      entry.points[index] = (entry.points[index] ?? 0) + credit.points
  }
  const all = entities
    .map((entity) => {
      const entry = totals.get(entity.id)
      return {
        id: entity.id,
        name: entity.name,
        total: entry?.total ?? 0,
        points: entry?.points ?? domaineIds.map(() => 0),
      }
    })
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, 'fr'))
  const ranked = all.map((row) => ({
    ...row,
    position: 1 + all.filter((other) => other.total > row.total).length,
  }))
  const needle = q.trim().toLocaleLowerCase('fr')
  if (needle === '') return ranked
  return ranked.filter((row) =>
    row.name.toLocaleLowerCase('fr').includes(needle),
  )
}

const DOMAINES_PAR_DEFAUT: ClassementDomaine[] = [
  { id: 'paratriathlon', name: 'Paratriathlon' },
  { id: 'feminisation', name: 'Féminisation' },
  { id: 'developpement-durable', name: 'Développement Durable' },
  { id: 'arbitrage', name: 'Arbitrage' },
]

/** Lit la base Softr ; si elle ne répond pas, on garde la page vivante avec les données de secours. */
async function lireOuNull<T>(nom: string, lecture: () => Promise<T>) {
  try {
    return await lecture()
  } catch (error) {
    console.error(`[classement] lecture « ${nom} » impossible`, error)
    return null
  }
}

export const loadClassement = createServerFn()
  .validator(z.object({ q: z.string().optional() }))
  .handler(async ({ data }): Promise<ClassementData> => {
    const [domaines, clubs, manifestations, depots] = await Promise.all([
      lireOuNull('domaines', () => ds.export(classementDomaines)),
      lireOuNull('clubs', () => ds.export(classementClubs)),
      lireOuNull('manifestations', () => ds.export(classementManifestations)),
      lireOuNull('depots', () =>
        ds.export(classementDepots).where((q) => q.statut.is(VALIDEE)),
      ),
    ])

    const sortedDomaines: ClassementDomaine[] =
      domaines !== null && domaines.records.length > 0
        ? [...domaines.records]
            .sort((a, b) => (a.fields.ordre ?? 0) - (b.fields.ordre ?? 0))
            .map((domaine) => ({
              id: domaine.id,
              name: domaine.fields.nom ?? '',
            }))
        : DOMAINES_PAR_DEFAUT
    const domaineIds = sortedDomaines.map((domaine) => domaine.id)

    const clubCredits: Credit[] = []
    const manifestationCredits: Credit[] = []
    for (const depot of depots?.records ?? []) {
      const points =
        (depot.fields.pointsDeLAction ?? 0) * (depot.fields.quantit ?? 1)
      const domaineId = depot.fields.domaine?.id ?? ''
      if (depot.fields.club !== null) {
        clubCredits.push({ entityId: depot.fields.club.id, domaineId, points })
      }
      if (depot.fields.manifestation !== null) {
        manifestationCredits.push({
          entityId: depot.fields.manifestation.id,
          domaineId,
          points,
        })
      }
    }

    const clubEntities: Entity[] =
      clubs !== null && clubs.records.length > 0
        ? clubs.records.map((club) => ({
            id: club.id,
            name: club.fields.nomDuClub ?? '',
          }))
        : staticEntities('club').map(({ id, name }) => ({ id, name }))
    const manifestationEntities: Entity[] =
      manifestations !== null && manifestations.records.length > 0
        ? manifestations.records.map((manifestation) => ({
            id: manifestation.id,
            name: manifestation.fields.nomDeLaManifestation ?? '',
          }))
        : staticEntities('manifestation').map(({ id, name }) => ({
            id,
            name,
          }))

    const q = data.q ?? ''
    return {
      domaines: sortedDomaines,
      clubs: rank(clubEntities, clubCredits, domaineIds, q),
      manifestations: rank(
        manifestationEntities,
        manifestationCredits,
        domaineIds,
        q,
      ),
    }
  })
