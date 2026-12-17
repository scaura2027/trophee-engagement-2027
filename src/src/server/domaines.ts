import { createServerFn } from '@tanstack/react-start'
import { defineMutation, defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { z } from 'zod'
import {
  STATIC_ACTIONS,
  STATIC_DOMAINES,
  isStaticId,
  staticActionsFor,
} from '#/data/reglement-actions.ts'

// Choice ids of Actions "Cible" and Dépôts "Statut", from the generated table docs.
const CIBLE_CLUB = '24f12e08-d643-4d59-a641-410080ea08b4'
const CIBLE_ORGANISATION = 'a9d5ef07-dd3e-4785-9a0f-20691aee6ca3'
const CIBLE_LES_DEUX = '2e9b7a1c-6da8-44b5-a746-80a2dd482c08'
const STATUT_EN_ATTENTE = '92b71f6b-f9fe-41c0-8922-5cfeb1613aeb'

const KindSchema = z.enum(['club', 'manifestation'])
export type Kind = z.infer<typeof KindSchema>

const CIBLES_PAR_TYPE: Record<Kind, string[]> = {
  club: [CIBLE_CLUB, CIBLE_LES_DEUX],
  manifestation: [CIBLE_ORGANISATION, CIBLE_LES_DEUX],
}

/** The address segment of a domain, from its name: "Développement Durable" reads developpement-durable. */
export function domaineSlug(nom: string): string {
  return nom
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const domainesList = defineQuery({
  id: 'domainesList',
  datasourceId: '27f12a61-5d8e-4d71-a720-9b252710e64e',
  fields: { nom: 'XzmXB', ordre: 'NkfQO' },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

const domainesActions = defineQuery({
  id: 'domainesActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  fields: {
    nomDeLAction: 'p38La',
    domaine: 'b7nPo',
    points: 'MkihX',
    cible: 'Qhw5i',
    ordreDAffichage: 'L4c28',
    unite: 'f4ec2',
    quantiteDemandee: 'MMzmB',
    detail: 'akTge',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export const domainesDepotCreate = defineMutation({
  id: 'domainesDepotCreate',
  datasourceId: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  operation: 'create',
  fields: {
    nomDuDeposant: 'Z57s0',
    action: 'OpwtR',
    club: '7rOts',
    manifestation: 'VUDDr',
    statut: 'p3Bok',
    fichiersJustificatifs: '6DJs7',
    photosJustificatives: '8nqw3',
    commentaire: 'BlYR5',
    quantite: 'dcp0F',
    date: 'f6JRJ',
  },
  permissions: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
})

export type DomaineView = { id: string; fields: { nom: string | null } }

/** The domains, in their display order. Si la base est vide ou illisible, les 4 domaines du règlement. */
export const listDomaines = createServerFn().handler(
  async (): Promise<DomaineView[]> => {
    try {
      const result = await ds
        .list(domainesList)
        .orderBy((q) => q.ordre.asc)
        .limit(100)
      if (result.records.length > 0) {
        return result.records.map((record) => ({
          id: record.id,
          fields: { nom: record.fields.nom ?? null },
        }))
      }
    } catch (error) {
      console.error('[domaines] lecture Softr impossible', error)
    }
    return STATIC_DOMAINES.map((domaine) => ({
      id: `dom-${domaine.slug}`,
      fields: { nom: domaine.nom },
    }))
  },
)

export type ActionView = {
  id: string
  fields: {
    nomDeLAction: string | null
    points: number | null
    unite: string | null
    detail: string | null
    quantiteDemandee: boolean | null
  }
}

/** The actions of one domain that the identity's kind may file for, in their display order. */
export const loadDomaineActions = createServerFn()
  .validator(
    z.object({
      domaineId: z.string(),
      domaineSlug: z.string(),
      kind: KindSchema,
    }),
  )
  .handler(async ({ data }): Promise<ActionView[]> => {
    if (!isStaticId(data.domaineId)) {
      try {
        const result = await ds
          .list(domainesActions)
          .where((q) => q.domaine.isOneOf([data.domaineId]))
          .orderBy((q) => q.ordreDAffichage.asc)
          .limit(100)
        const records = result.records.filter((action) =>
          CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? ''),
        )
        if (records.length > 0) {
          return records.map((record) => ({
            id: record.id,
            fields: {
              nomDeLAction: record.fields.nomDeLAction ?? null,
              points: record.fields.points ?? null,
              unite:
                record.fields.unite == null ? null : String(record.fields.unite),
              detail: record.fields.detail ?? null,
              quantiteDemandee: record.fields.quantiteDemandee ?? null,
            },
          }))
        }
      } catch (error) {
        console.error('[domaines] lecture des actions impossible', error)
      }
    }
    // Table « Actions » vide ou illisible : les actions du règlement.
    return staticActionsFor(data.domaineSlug, data.kind).map((action) => ({
      id: action.id,
      fields: {
        nomDeLAction: action.nom,
        points: action.points,
        unite: action.unite,
        detail: action.detail === '' ? null : action.detail,
        quantiteDemandee: action.quantiteDemandee,
      },
    }))
  })

const AttachmentSchema = z.object({
  url: z.string(),
  filename: z.string().nullish(),
  id: z.string().nullish(),
  type: z.string().nullish(),
})

const SubmitSchema = z.object({
  kind: KindSchema,
  identityId: z.string().min(1),
  actionId: z.string().min(1),
  nom: z.string(),
  identityName: z.string().default(''),
  domaineNom: z.string().default(''),
  quantite: z.number().int().nullable(),
  commentaire: z.string(),
  fichiers: z.array(AttachmentSchema),
  photos: z.array(AttachmentSchema),
})

/** Files one Dépôt for an action. The action and its Cible are checked here, and the status is set here. */
export const submitDepot = createServerFn({ method: 'POST' })
  .validator(SubmitSchema)
  .handler(async ({ data }) => {
    const nom = data.nom.trim()
    if (nom === '') throw new Error('Indiquez votre nom et votre email.')

    const staticAction = STATIC_ACTIONS.find((item) => item.id === data.actionId)
    let actionNom = ''
    let cibleOk = false
    let quantiteDemandee = false
    if (staticAction !== undefined) {
      actionNom = staticAction.nom
      cibleOk = staticAction.cible === data.kind
      quantiteDemandee = staticAction.quantiteDemandee
    } else {
      const action = await ds.get(domainesActions, { id: data.actionId })
      if (action === null) throw new Error("Cette action n'existe pas.")
      actionNom = action.fields.nomDeLAction ?? ''
      cibleOk = CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? '')
      quantiteDemandee = action.fields.quantiteDemandee === true
    }
    if (!cibleOk) {
      throw new Error("Cette action ne concerne pas l'identité choisie.")
    }

    const quantite = quantiteDemandee ? data.quantite : null
    if (quantiteDemandee && (quantite === null || quantite < 1)) {
      throw new Error('Indiquez la quantité demandée.')
    }

    // Les identifiants « statiques » (liste FFTRI, règlement) n'existent pas dans la base Softr : on ne
    // peut pas les lier. Dans ce cas la Ligue retrouve le club et l'action dans le commentaire du dépôt.
    const lienAction = !isStaticId(data.actionId)
    const lienIdentite = !isStaticId(data.identityId)
    const rappel = [
      lienIdentite ? '' : `${data.kind === 'club' ? 'Club' : 'Manifestation'} : ${data.identityName}`,
      lienAction ? '' : `Action : ${actionNom}`,
      lienAction ? '' : `Domaine : ${data.domaineNom}`,
    ].filter((line) => line !== '')
    const commentaire =
      rappel.length === 0
        ? data.commentaire
        : `[${rappel.join(' | ')}]\n${data.commentaire}`.trim()

    try {
      await ds.create(domainesDepotCreate, {
        data: {
          nomDuDeposant: nom,
          ...(lienAction ? { action: { id: data.actionId } } : {}),
          ...(lienIdentite
            ? data.kind === 'club'
              ? { club: { id: data.identityId } }
              : { manifestation: { id: data.identityId } }
            : {}),
          statut: { id: STATUT_EN_ATTENTE },
          fichiersJustificatifs: data.fichiers,
          photosJustificatives: data.photos,
          commentaire,
          quantite,
          date: new Date().toISOString(),
        },
      })
    } catch (error) {
      console.error('[depot] création impossible', error)
      throw new Error(
        'Le dépôt n’a pas pu être enregistré. Réessayez, ou contactez la Ligue si le problème continue.',
      )
    }
    return { ok: true as const }
  })
