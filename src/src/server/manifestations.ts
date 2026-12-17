import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { defineMutation, defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { fieldText } from '#/lib/field-text.ts'
import { dateText, linkId } from '#/lib/field-values.ts'

/**
 * The manifestations table as the app reads and writes it: its fields, its query and its mutations, the
 * server functions every view calls, and the one row shape they all hold a manifestation in. A view
 * imports what it shows from here and declares no query or write of its own, so a field added to
 * manifestations is added here first — FIELDS or the extras, the query, the mutations, the validators —
 * and then shown where it belongs.
 *
 * The query also reads the roles a board's card shows: the owner, the due date, the priority, the
 * records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
 * status and the extras.
 */

export const FIELDS = {
  title: { name: 'nomDeLaManifestation', id: '7YelN' } as const,
  recordKey: null as { name: never; id: never } | null,
  recordCreated: null as { name: never; id: never } | null,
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
  id: 'readManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  fields: {
    nomDeLaManifestation: '7YelN',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export const createMutation = defineMutation({
  id: 'addManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  operation: 'create',
  fields: {
    nomDeLaManifestation: '7YelN',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export const updateMutation = defineMutation({
  id: 'updateManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  operation: 'update',
  fields: {
    nomDeLaManifestation: '7YelN',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export const deleteMutation = defineMutation({
  id: 'deleteManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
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
  // Load more sends `nextOffset` back as is: a row position, also as a numeric string, or the
  // datasource's own cursor, which is any other string.
  offset: z.union([z.coerce.number().int().min(0), z.string()]).optional(),
  /** A board column's choice id: only the rows with that status, a column's page at a time. */
  column: z.string().optional(),
})

/** One page of manifestations, or of one board column, filtered and sorted as the list's search params say. */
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
    list = list.orderBy((q) => q[FIELDS.title.name].asc)
    const { records, total, nextOffset } = await list
    return { records, total, nextOffset }
  })

/**
 * One manifestation by its id, or null when there is none. Given the list's search params, it is null too when
 * they leave the manifestation out: a board reads an edited card this way to learn whether it still belongs.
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
    return await list
  })

/** A manifestation as the datasource answers with it. */
export type Loaded = NonNullable<Awaited<ReturnType<typeof loadRecord>>>

/** A manifestation as every view holds it: the title as text, the status as its choice id, each field as its control takes it. */
export type Row = {
  id: string
  title: string
  status: string | null
  /** The key the datasource names it by, as BUG-12, when it computes one; '' otherwise. A board's card has none. */
  recordKey?: string
  /** When it was made, with a created-at stamp; null otherwise. A board's card has none. */
  recordCreated?: string | null
}

/** What a save changed on a row: the shape a drawer's `onSaved` hands the view behind it. */
export type Patch = Partial<Omit<Row, 'id'>>

/** A manifestation as read, as a row. */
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
  }
}

/** Makes a manifestation, and answers with it as read. */
export const createItem = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      title: z.string().trim().min(1, 'A name is required'),
      status: z.string().nullable(),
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
      title: z.string().trim().min(1, 'A name is required').optional(),
      status: z.string().nullable().optional(),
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
