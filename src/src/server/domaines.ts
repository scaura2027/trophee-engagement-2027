import { createServerFn } from '@tanstack/react-start'
import { defineMutation, defineQuery } from '@softr/sdk'
import { ds } from '@softr/sdk/server'
import { z } from 'zod'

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

/** The domains, in their display order. */
export const listDomaines = createServerFn().handler(async () => {
  const result = await ds
    .list(domainesList)
    .orderBy((q) => q.ordre.asc)
    .limit(100)
  return result.records
})

/** The actions of one domain that the identity's kind may file for, in their display order. */
export const loadDomaineActions = createServerFn()
  .validator(z.object({ domaineId: z.string(), kind: KindSchema }))
  .handler(async ({ data }) => {
    const result = await ds
      .list(domainesActions)
      .where((q) => q.domaine.isOneOf([data.domaineId]))
      .orderBy((q) => q.ordreDAffichage.asc)
      .limit(100)
    return result.records.filter((action) =>
      CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? ''),
    )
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

    const action = await ds.get(domainesActions, { id: data.actionId })
    if (action === null) throw new Error("Cette action n'existe pas.")
    if (!CIBLES_PAR_TYPE[data.kind].includes(action.fields.cible?.id ?? '')) {
      throw new Error("Cette action ne concerne pas l'identité choisie.")
    }

    const quantite =
      action.fields.quantiteDemandee === true ? data.quantite : null
    if (
      action.fields.quantiteDemandee === true &&
      (quantite === null || quantite < 1)
    ) {
      throw new Error('Indiquez la quantité demandée.')
    }

    await ds.create(domainesDepotCreate, {
      data: {
        nomDuDeposant: nom,
        action: { id: data.actionId },
        ...(data.kind === 'club'
          ? { club: { id: data.identityId } }
          : { manifestation: { id: data.identityId } }),
        statut: { id: STATUT_EN_ATTENTE },
        fichiersJustificatifs: data.fichiers,
        photosJustificatives: data.photos,
        commentaire: data.commentaire,
        quantite,
        date: new Date().toISOString(),
      },
    })
    return { ok: true as const }
  })
