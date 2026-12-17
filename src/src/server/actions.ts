import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { defineMutation, defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { fieldText } from '#/lib/field-text.ts'
import {
  dateText,
  idsOf,
  linkId,
  linksOf,
  numberOf,
} from '#/lib/field-values.ts'

/**
 * The actions table as the app reads and writes it: its fields, its query and its mutations, the
 * server functions every view calls, and the one row shape they all hold a action in. A view
 * imports what it shows from here and declares no query or write of its own, so a field added to
 * actions is added here first — FIELDS or the extras, the query, the mutations, the validators —
 * and then shown where it belongs.
 *
 * The query also reads the roles a board's card shows: the owner, the due date, the priority, the
 * records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
 * status and the extras.
 */

export const FIELDS = {
  title: { name: "Nom de l'action", id: 'p38La' } as const,
  recordKey: null as { name: never; id: never } | null,
  recordCreated: { name: 'Created', id: 'i0NNb' } as {
    name: 'Created'
    id: 'i0NNb'
  } | null,
  status: null as { name: never; id: never } | null,
  start: null as { name: never; id: never } | null,
  owner: null as { name: never; id: never } | null,
  end: null as { name: never; id: never } | null,
  priority: null as { name: never; id: never } | null,
  belongsTo: null as { name: never; id: never } | null,
  ownerPicture: null as { name: never; id: never } | null,
}

/** Rows per page of a list. */
export const PAGE_SIZE = 50

/** Cards per page of one board column: its first read, and each one it asks for as it scrolls. */
export const COLUMN_PAGE_SIZE = 25

export const itemsQuery = defineQuery({
  id: 'readActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  fields: {
    "Nom de l'action": 'p38La',
    Created: 'i0NNb',
    domaine: 'b7nPo',
    points: 'MkihX',
    cible: 'Qhw5i',
    ordreDAffichage: 'L4c28',
    unite: 'f4ec2',
    quantiteDemandee: 'MMzmB',
    detail: 'akTge',
    created: 'i0NNb',
    lastModified: 'Oyxkl',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export const createMutation = defineMutation({
  id: 'addActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  operation: 'create',
  fields: {
    "Nom de l'action": 'p38La',
    domaine: 'b7nPo',
    points: 'MkihX',
    cible: 'Qhw5i',
    ordreDAffichage: 'L4c28',
    unite: 'f4ec2',
    quantiteDemandee: 'MMzmB',
    detail: 'akTge',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export const updateMutation = defineMutation({
  id: 'updateActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  operation: 'update',
  fields: {
    "Nom de l'action": 'p38La',
    domaine: 'b7nPo',
    points: 'MkihX',
    cible: 'Qhw5i',
    ordreDAffichage: 'L4c28',
    unite: 'f4ec2',
    quantiteDemandee: 'MMzmB',
    detail: 'akTge',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export const deleteMutation = defineMutation({
  id: 'deleteActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  operation: 'delete',
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

/**
 * What each control picks from, by field: the status's and every SELECT's choices as the field holds them
 * now, and the rows each linked field can point at. Read once by a page and handed to its controls.
 */
export type Options = Record<
  string,
  Array<{ id: string; label: string; color?: string | null }> | undefined
>

/** The rows Domaine can point at, for the control that sets it. */
const domaineOptionsQuery = defineQuery({
  id: 'readActionsDomaineOptions',
  datasourceId: '27f12a61-5d8e-4d71-a720-9b252710e64e',
  fields: {
    Label: 'XzmXB',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

/**
 * Every list a control picks from, for a loader to hand its page, its drawer and its Add dialog. Choices
 * are read live, so one added in Studio shows without a new build. Each list is a request of its own, so
 * all of them are read at once.
 */
export const loadOptions = createServerFn().handler(
  async (): Promise<Options> => {
    const lists = {
      ...(FIELDS.status
        ? { status: ds.choices(itemsQuery, FIELDS.status.name) }
        : {}),
      // Under the role's field name, so an extra named priority keeps its own.
      ...(FIELDS.priority
        ? {
            [FIELDS.priority.name]: ds.choices(
              itemsQuery,
              FIELDS.priority.name,
            ),
          }
        : {}),
      domaine: ds
        .options(domaineOptionsQuery, { label: 'Label', limit: 200 })
        .then((page) => page.options),
      cible: ds.choices(itemsQuery, 'cible'),
    }
    return Object.fromEntries(
      await Promise.all(
        Object.entries(lists).map(
          async ([key, list]) => [key, await list] as const,
        ),
      ),
    )
  },
)

/**
 * A choice id as a SELECT write takes it, once it is one of `choices`, the field's own now. Softr adds a
 * choice for an id it does not know, so a stale or forged id is refused rather than written.
 */
export function choiceIn(
  choices: Array<{ id: string }>,
  id: string,
): { id: string } {
  if (!choices.some((choice) => choice.id === id))
    throw new Error(`No choice with id "${id}"`)
  return { id }
}

/** What the list reads with: each of its search params, where to start, and the one board column it reads, if any. */
export const ListFilters = z.object({
  q: z.string().optional(),
  status: z.string().optional(),
  sort: z.string().optional(),
  dir: z.enum(['asc', 'desc']).optional(),
  domaine: z.string().optional(),
  cible: z.string().optional(),
  // Load more sends `nextOffset` back as is: a row position, also as a numeric string, or the
  // datasource's own cursor, which is any other string.
  offset: z.union([z.coerce.number().int().min(0), z.string()]).optional(),
  /** A board column's choice id: only the rows with that status, a column's page at a time. */
  column: z.string().optional(),
})

/** One page of actions, or of one board column, filtered and sorted as the list's search params say. */
export const listItems = createServerFn()
  .validator(ListFilters)
  // The call whole, not its data alone: a Mine filter reads the visitor off `call.context`.
  .handler(async (call) => {
    const { data } = call
    // Declared inside the handler, never beside it: a function at module level that calls `ds` stays in the
    // browser bundle with its server-only import, and the build refuses the page.
    let list = ds
      .list(itemsQuery)
      .limit(data.column === undefined ? PAGE_SIZE : COLUMN_PAGE_SIZE)
      .offset(data.offset ?? null)
    const search = data.q
    if (search !== undefined && search !== '') {
      list = list.where((q) => q[FIELDS.title.name].contains(search))
    }
    const domaineIds = idsOf(data.domaine)
    if (domaineIds.length > 0) {
      list = list.where((q) => q['domaine'].isOneOf(domaineIds))
    }
    const cibleIds = idsOf(data.cible)
    if (cibleIds.length > 0) {
      list = list.where((q) => q['cible'].isOneOf(cibleIds))
    }
    if (data.sort !== undefined) {
      const { sort, dir } = data
      list = list.orderBy((q) => {
        // A stale URL can name a field the query no longer has, so the lookup is one that can miss.
        const field = (q as Partial<typeof q>)[sort as keyof typeof q]
        // Unknown field (stale URL): fall back to title sort rather than crashing.
        if (!field)
          return dir === 'desc'
            ? q[FIELDS.title.name].desc
            : q[FIELDS.title.name].asc
        return dir === 'desc' ? field.desc : field.asc
      })
    }
    list = list.orderBy((q) => q['ordreDAffichage'].asc)
    const { records, total, nextOffset } = await list
    return { records, total, nextOffset }
  })

/**
 * One action by its id, or null when there is none. Given the list's search params, it is null too when
 * they leave the action out: a board reads an edited card this way to learn whether it still belongs.
 */
export const loadRecord = createServerFn()
  .validator(ListFilters.extend({ recordId: z.string() }))
  .handler(async (call) => {
    const { data } = call
    let list = ds.get(itemsQuery, { id: data.recordId })
    const search = data.q
    if (search !== undefined && search !== '') {
      list = list.where((q) => q[FIELDS.title.name].contains(search))
    }
    const domaineIds = idsOf(data.domaine)
    if (domaineIds.length > 0) {
      list = list.where((q) => q['domaine'].isOneOf(domaineIds))
    }
    const cibleIds = idsOf(data.cible)
    if (cibleIds.length > 0) {
      list = list.where((q) => q['cible'].isOneOf(cibleIds))
    }
    return await list
  })

/** A action as the datasource answers with it. */
export type Loaded = NonNullable<Awaited<ReturnType<typeof loadRecord>>>

/** A action as every view holds it: the title as text, the status as its choice id, each field as its control takes it. */
export type Row = {
  id: string
  title: string
  status: string | null
  /** The key the datasource names it by, as BUG-12, when it computes one; '' otherwise. A board's card has none. */
  recordKey?: string
  /** When it was made, with a created-at stamp; null otherwise. A board's card has none. */
  recordCreated?: string | null
  domaine: { id: string; label: string } | null
  points: number | null
  cible: { id: string; label: string } | null
  ordreDAffichage: number | null
  unite: string
  quantiteDemandee: boolean
  detail: string
  lastModified?: unknown
}

/** What a save changed on a row: the shape a drawer's `onSaved` hands the view behind it. */
export type Patch = Partial<Omit<Row, 'id'>>

/** A action as read, as a row. */
export function toRow(record: Loaded): Row {
  return {
    id: record.id,
    title: fieldText(record.fields[FIELDS.title.name]),
    status: FIELDS.status ? linkId(record.fields[FIELDS.status.name]) : null,
    recordKey: FIELDS.recordKey
      ? fieldText(record.fields[FIELDS.recordKey.name])
      : '',
    recordCreated: FIELDS.recordCreated
      ? dateText(record.fields[FIELDS.recordCreated.name])
      : null,
    domaine: linksOf(record.fields['domaine'])[0] ?? null,
    points: numberOf(record.fields['points']),
    cible: linksOf(record.fields['cible'])[0] ?? null,
    ordreDAffichage: numberOf(record.fields['ordreDAffichage']),
    unite: fieldText(record.fields['unite']),
    quantiteDemandee: record.fields['quantiteDemandee'] === true,
    detail: fieldText(record.fields['detail']),
    lastModified: record.fields['lastModified'],
  }
}

/** Makes a action, and answers with it as read. */
export const createItem = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      title: z.string().trim().min(1, 'Indiquez le nom de l’action'),
      status: z.string().nullable(),
      domaine: z.string().nullable().optional(),
      points: z.number().nullable().optional(),
      cible: z.string().nullable().optional(),
      ordreDAffichage: z.number().nullable().optional(),
      unite: z.string().optional(),
      quantiteDemandee: z.boolean().optional(),
      detail: z.string().optional(),
    }),
  )
  .handler(async (call) => {
    const { data } = call
    const status = FIELDS.status
    const created = await ds.create(createMutation, {
      data: {
        [FIELDS.title.name]: data.title,
        ...(status && data.status !== null
          ? {
              [status.name]: choiceIn(
                await ds.choices(createMutation, status.name),
                data.status,
              ),
            }
          : {}),
        ...(data.domaine === undefined
          ? {}
          : { domaine: data.domaine === null ? null : { id: data.domaine } }),
        ...(data.points === undefined ? {} : { points: data.points }),
        ...(data.cible === undefined
          ? {}
          : {
              cible:
                data.cible === null
                  ? null
                  : choiceIn(
                      await ds.choices(createMutation, 'cible'),
                      data.cible,
                    ),
            }),
        ...(data.ordreDAffichage === undefined
          ? {}
          : { ordreDAffichage: data.ordreDAffichage }),
        ...(data.unite === undefined ? {} : { unite: data.unite }),
        ...(data.quantiteDemandee === undefined
          ? {}
          : { quantiteDemandee: data.quantiteDemandee }),
        ...(data.detail === undefined ? {} : { detail: data.detail }),
      },
    })
    return created
  })

/**
 * Writes the fields given and leaves the rest: one field from a drawer, the whole form from an Edit
 * dialog, the status from a board's move. Each value is checked by its field's own rule.
 */
export const updateItem = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      recordId: z.string(),
      title: z.string().trim().min(1, 'Indiquez le nom de l’action').optional(),
      status: z.string().nullable().optional(),
      domaine: z.string().nullable().optional(),
      points: z.number().nullable().optional(),
      cible: z.string().nullable().optional(),
      ordreDAffichage: z.number().nullable().optional(),
      unite: z.string().optional(),
      quantiteDemandee: z.boolean().optional(),
      detail: z.string().optional(),
    }),
  )
  .handler(async (call) => {
    const { data } = call
    const status = FIELDS.status
    const updated = await ds.update(updateMutation, {
      id: data.recordId,
      data: {
        ...(data.title === undefined
          ? {}
          : { [FIELDS.title.name]: data.title }),
        ...(status && data.status !== undefined
          ? {
              [status.name]:
                data.status === null
                  ? null
                  : choiceIn(
                      await ds.choices(updateMutation, status.name),
                      data.status,
                    ),
            }
          : {}),
        ...(data.domaine === undefined
          ? {}
          : { domaine: data.domaine === null ? null : { id: data.domaine } }),
        ...(data.points === undefined ? {} : { points: data.points }),
        ...(data.cible === undefined
          ? {}
          : {
              cible:
                data.cible === null
                  ? null
                  : choiceIn(
                      await ds.choices(updateMutation, 'cible'),
                      data.cible,
                    ),
            }),
        ...(data.ordreDAffichage === undefined
          ? {}
          : { ordreDAffichage: data.ordreDAffichage }),
        ...(data.unite === undefined ? {} : { unite: data.unite }),
        ...(data.quantiteDemandee === undefined
          ? {}
          : { quantiteDemandee: data.quantiteDemandee }),
        ...(data.detail === undefined ? {} : { detail: data.detail }),
      },
    })
    return updated
  })

export const removeItem = createServerFn({ method: 'POST' })
  .validator(z.object({ recordId: z.string() }))
  .handler(async (call) => {
    const { data } = call
    await ds.delete(deleteMutation, { id: data.recordId })
  })
