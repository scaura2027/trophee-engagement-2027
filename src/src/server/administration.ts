import { createServerFn } from '@tanstack/react-start'
import { defineMutation, defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { z } from 'zod'

/**
 * Everything the administration pages read and write for deposits: the list to validate, the two
 * buttons that change a status, and the entry form the Ligue fills in for a club. Every read and write
 * here is declared for signed-in visitors only, and the app has a single account, the Ligue's
 * administrator, with sign-up closed.
 */

// Choice ids of Dépôts "Statut" and Actions "Cible", from the generated table docs.
const STATUTS = {
  attente: '92b71f6b-f9fe-41c0-8922-5cfeb1613aeb',
  validee: '4beedeb6-18fb-4143-bf5e-d8b42b76b7b1',
  refusee: '11800e22-5f3a-4a05-ab6f-1fff62ea555e',
} as const

type StatutKey = keyof typeof STATUTS

const CIBLE_CLUB = '24f12e08-d643-4d59-a641-410080ea08b4'
const CIBLE_ORGANISATION = 'a9d5ef07-dd3e-4785-9a0f-20691aee6ca3'
const CIBLE_LES_DEUX = '2e9b7a1c-6da8-44b5-a746-80a2dd482c08'

const KindSchema = z.enum(['club', 'manifestation'])

const CIBLES_PAR_TYPE: Record<z.infer<typeof KindSchema>, string[]> = {
  club: [CIBLE_CLUB, CIBLE_LES_DEUX],
  manifestation: [CIBLE_ORGANISATION, CIBLE_LES_DEUX],
}

export const PAGE_SIZE_DEPOTS = 20

const adminDepots = defineQuery({
  id: 'adminDepots',
  datasourceId: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  fields: {
    nomDuDeposant: 'Z57s0',
    action: 'OpwtR',
    club: '7rOts',
    manifestation: 'VUDDr',
    statut: 'p3Bok',
    fichiers: '6DJs7',
    photos: '8nqw3',
    commentaire: 'BlYR5',
    quantite: 'dcp0F',
    date: 'f6JRJ',
    created: 'uPtJu',
    pointsAction: 'Z8NLC',
    domaine: 'sYw6Y',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const adminDepotStatut = defineMutation({
  id: 'adminDepotStatut',
  datasourceId: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  operation: 'update',
  fields: { statut: 'p3Bok' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export const adminDepotCreate = defineMutation({
  id: 'adminDepotCreate',
  datasourceId: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  operation: 'create',
  fields: {
    nomDuDeposant: 'Z57s0',
    action: 'OpwtR',
    club: '7rOts',
    manifestation: 'VUDDr',
    statut: 'p3Bok',
    fichiers: '6DJs7',
    photos: '8nqw3',
    commentaire: 'BlYR5',
    quantite: 'dcp0F',
    date: 'f6JRJ',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const adminActions = defineQuery({
  id: 'adminActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  fields: {
    nom: 'p38La',
    domaine: 'b7nPo',
    points: 'MkihX',
    cible: 'Qhw5i',
    ordre: 'L4c28',
    unite: 'f4ec2',
    quantiteDemandee: 'MMzmB',
    detail: 'akTge',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const adminDomaines = defineQuery({
  id: 'adminDomaines',
  datasourceId: '27f12a61-5d8e-4d71-a720-9b252710e64e',
  fields: { nom: 'XzmXB', ordre: 'NkfQO' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const adminClubs = defineQuery({
  id: 'adminClubs',
  datasourceId: '629e8687-b347-4f49-ac99-6bd700a447a5',
  fields: { nom: 'HkMRN' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const adminManifestations = defineQuery({
  id: 'adminManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  fields: { nom: '7YelN' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const ListSchema = z.object({
  statut: z.enum(['attente', 'validee', 'refusee', 'tous']),
  page: z.number().int().min(1),
})

export type DepotFile = {
  id: string
  filename: string
  type: string
  url: string
}

function statutOf(id: string | undefined): StatutKey {
  if (id === STATUTS.validee) return 'validee'
  if (id === STATUTS.refusee) return 'refusee'
  return 'attente'
}

/** One page of deposits, newest first, with the number of deposits in each status for the tabs. */
export const adminListDepots = createServerFn()
  .validator(ListSchema)
  .handler(async ({ data }) => {
    let list = ds
      .list(adminDepots)
      .orderBy((q) => q.created.desc)
      .limit(PAGE_SIZE_DEPOTS)
      .offset((data.page - 1) * PAGE_SIZE_DEPOTS)
    if (data.statut !== 'tous') {
      const wanted = STATUTS[data.statut]
      list = list.where((q) => q.statut.is(wanted))
    }
    const [page, attente, validee, refusee] = await Promise.all([
      list,
      ds
        .list(adminDepots)
        .where((q) => q.statut.is(STATUTS.attente))
        .limit(1),
      ds
        .list(adminDepots)
        .where((q) => q.statut.is(STATUTS.validee))
        .limit(1),
      ds
        .list(adminDepots)
        .where((q) => q.statut.is(STATUTS.refusee))
        .limit(1),
    ])
    const toFiles = (
      files: ReadonlyArray<{
        id?: string | null
        filename?: string | null
        type?: string | null
        url: string
      }> | null,
    ): DepotFile[] =>
      (files ?? []).map((file) => ({
        id: file.id ?? file.url,
        filename: file.filename ?? 'fichier',
        type: file.type ?? '',
        url: file.url,
      }))
    return {
      total: page.total,
      counts: {
        attente: attente.total,
        validee: validee.total,
        refusee: refusee.total,
      },
      depots: page.records.map((record) => {
        const quantite = record.fields.quantite
        return {
          id: record.id,
          deposant: record.fields.nomDuDeposant ?? '',
          action: record.fields.action?.label ?? '',
          domaine: record.fields.domaine?.label ?? '',
          kind: record.fields.club === null ? 'manifestation' : 'club',
          identite:
            record.fields.club?.label ??
            record.fields.manifestation?.label ??
            '',
          statut: statutOf(record.fields.statut?.id),
          quantite,
          points: (record.fields.pointsAction ?? 0) * (quantite ?? 1),
          commentaire: record.fields.commentaire ?? '',
          date: record.fields.date ?? record.fields.created,
          fichiers: toFiles(record.fields.fichiers),
          photos: toFiles(record.fields.photos),
        }
      }),
    }
  })

/** Validates or refuses one deposit. Only the administrator's session reaches the mutation. */
export const adminSetDepotStatut = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      recordId: z.string().min(1),
      statut: z.enum(['validee', 'refusee']),
    }),
  )
  .handler(async ({ data }) => {
    const depot = await ds.get(adminDepots, { id: data.recordId })
    if (depot === null) throw new Error("Ce dépôt n'existe plus.")
    await ds.update(adminDepotStatut, {
      id: data.recordId,
      data: { statut: { id: STATUTS[data.statut] } },
    })
    return { ok: true as const }
  })

/** The actions an identity of this kind can file for, with their domain, in the challenge's order. */
export const adminLoadActions = createServerFn()
  .validator(z.object({ kind: KindSchema }))
  .handler(async ({ data }) => {
    const [actions, domaines] = await Promise.all([
      ds.export(adminActions),
      ds.export(adminDomaines),
    ])
    const ordreDomaine = new Map(
      domaines.records.map((record) => [record.id, record.fields.ordre ?? 0]),
    )
    return actions.records
      .filter((action) =>
        CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? ''),
      )
      .map((action) => ({
        id: action.id,
        nom: action.fields.nom ?? '',
        domaine: action.fields.domaine?.label ?? '',
        domaineOrdre: ordreDomaine.get(action.fields.domaine?.id ?? '') ?? 0,
        ordre: action.fields.ordre ?? 0,
        points: action.fields.points ?? 0,
        unite: action.fields.unite ?? '',
        quantiteDemandee: action.fields.quantiteDemandee === true,
        detail: action.fields.detail ?? '',
      }))
      .sort((a, b) => a.domaineOrdre - b.domaineOrdre || a.ordre - b.ordre)
  })

const AttachmentSchema = z.object({
  url: z.string(),
  filename: z.string().nullish(),
  id: z.string().nullish(),
  type: z.string().nullish(),
})

const SaisieSchema = z.object({
  kind: KindSchema,
  identityId: z.string().min(1),
  actionId: z.string().min(1),
  quantite: z.number().int().nullable(),
  commentaire: z.string(),
  fichiers: z.array(AttachmentSchema),
  photos: z.array(AttachmentSchema),
})

/**
 * Files a deposit on behalf of a club or an event. The status is set here to "Validée": the points count
 * at once, and nothing is left for the club to do.
 */
export const adminSaisieDepot = createServerFn({ method: 'POST' })
  .validator(SaisieSchema)
  .handler(async ({ data }) => {
    const identity =
      data.kind === 'club'
        ? await ds.get(adminClubs, { id: data.identityId })
        : await ds.get(adminManifestations, { id: data.identityId })
    if (identity === null)
      throw new Error("Ce club ou cette manifestation n'existe pas.")

    const action = await ds.get(adminActions, { id: data.actionId })
    if (action === null) throw new Error("Cette action n'existe pas.")
    if (!CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? '')) {
      throw new Error('Cette action ne concerne pas ce type de participant.')
    }

    const quantite =
      action.fields.quantiteDemandee === true ? data.quantite : null
    if (
      action.fields.quantiteDemandee === true &&
      (quantite === null || quantite < 1)
    ) {
      throw new Error('Indiquez la quantité demandée.')
    }

    await ds.create(adminDepotCreate, {
      data: {
        nomDuDeposant: 'Saisie par la Ligue',
        action: { id: data.actionId },
        ...(data.kind === 'club'
          ? { club: { id: data.identityId } }
          : { manifestation: { id: data.identityId } }),
        statut: { id: STATUTS.validee },
        fichiers: data.fichiers,
        photos: data.photos,
        commentaire: data.commentaire,
        quantite,
        date: new Date().toISOString(),
      },
    })
    return {
      name: identity.fields.nom ?? '',
      points: (action.fields.points ?? 0) * (quantite ?? 1),
    }
  })
