/**
 * Implémente defineQuery, defineMutation et ds sur Postgres (Neon), sans dépendance de base de données :
 * la base est appelée par HTTP (protocole SQL de Neon) avec fetch.
 *
 * Une seule table `records` : une ligne par enregistrement, ses champs en JSON, indexés par l'identifiant
 * de champ d'origine (XzmXB, p38La…). Les listes sont petites (clubs, manifestations, actions, dépôts) :
 * les filtres et les tris se font en mémoire, ce qui évite d'écrire du SQL par champ.
 */
import { STATIC_CLUBS } from '#/data/clubs.ts'
import { STATIC_MANIFESTATIONS } from '#/data/manifestations.ts'
import { STATIC_ACTIONS, STATIC_DOMAINES } from '#/data/reglement-actions.ts'

/* ------------------------------------------------------------------ */
/* Accès à la base                                                      */
/* ------------------------------------------------------------------ */

type Row = Record<string, string | null>

async function sql(query: string, params: unknown[] = []): Promise<Row[]> {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!url) throw new Error('DATABASE_URL est absente.')
  const host = new URL(url).hostname
  const response = await fetch(`https://${host}/sql`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': url,
      'Neon-Raw-Text-Output': 'true',
      'Neon-Array-Mode': 'false',
    },
    body: JSON.stringify({ query, params }),
  })
  if (!response.ok) {
    throw new Error(`Base de données : ${response.status} ${await response.text()}`)
  }
  const json = (await response.json()) as { rows?: Row[] }
  return json.rows ?? []
}

/* ------------------------------------------------------------------ */
/* Schéma des tables (repris de la base Softr)                          */
/* ------------------------------------------------------------------ */

export const DS = {
  domaines: '27f12a61-5d8e-4d71-a720-9b252710e64e',
  manifestations: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  clubs: '629e8687-b347-4f49-ac99-6bd700a447a5',
  depots: '64556f7b-8c6f-4717-ba50-b931a6101b02',
  actions: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
} as const

/** Le champ qui sert d'étiquette quand une autre table pointe vers celle-ci. */
const LABEL_FIELD: Record<string, string> = {
  [DS.domaines]: 'XzmXB',
  [DS.actions]: 'p38La',
  [DS.clubs]: 'HkMRN',
  [DS.manifestations]: '7YelN',
}

/** Champs qui pointent vers une autre table : champ -> table visée. */
const LINKS: Record<string, Record<string, { to: string; multi: boolean }>> = {
  [DS.actions]: { b7nPo: { to: DS.domaines, multi: false } },
  [DS.depots]: {
    OpwtR: { to: DS.actions, multi: false },
    '7rOts': { to: DS.clubs, multi: false },
    VUDDr: { to: DS.manifestations, multi: false },
  },
}

export const CIBLE_CLUB = '24f12e08-d643-4d59-a641-410080ea08b4'
export const CIBLE_ORGANISATION = 'a9d5ef07-dd3e-4785-9a0f-20691aee6ca3'
export const CIBLE_LES_DEUX = '2e9b7a1c-6da8-44b5-a746-80a2dd482c08'
export const STATUT_EN_ATTENTE = '92b71f6b-f9fe-41c0-8922-5cfeb1613aeb'

type Choice = { id: string; label: string; color: string | null }

const SELECTS: Record<string, Record<string, Choice[]>> = {
  [DS.actions]: {
    Qhw5i: [
      { id: CIBLE_CLUB, label: 'Club', color: '#386af5' },
      { id: CIBLE_ORGANISATION, label: 'Organisation', color: '#8e4ec6' },
      { id: CIBLE_LES_DEUX, label: 'Les deux', color: '#20956f' },
    ],
  },
  [DS.depots]: {
    p3Bok: [
      { id: STATUT_EN_ATTENTE, label: 'En attente', color: '#eab308' },
      { id: '4beedeb6-18fb-4143-bf5e-d8b42b76b7b1', label: 'Validée', color: '#16a34a' },
      { id: '11800e22-5f3a-4a05-ab6f-1fff62ea555e', label: 'Refusée', color: '#e5484d' },
    ],
  },
}

/** Champs « date de création » et « dernière modification » de chaque table. */
const STAMPS: Record<string, { created: string; updated: string }> = {
  [DS.domaines]: { created: 'cUnjt', updated: 'Ps2XZ' },
  [DS.manifestations]: { created: 'YYA8p', updated: 'KA89X' },
  [DS.clubs]: { created: 'sAej4', updated: 'Mgbh3' },
  [DS.depots]: { created: 'uPtJu', updated: 'cwuOx' },
  [DS.actions]: { created: 'i0NNb', updated: 'Oyxkl' },
}

/** Champs calculés des dépôts, lus à travers l'action : domaine (sYw6Y) et points (Z8NLC). */
const DEPOT_LOOKUP_DOMAINE = 'sYw6Y'
const DEPOT_LOOKUP_POINTS = 'Z8NLC'

/* ------------------------------------------------------------------ */
/* Création des tables et première alimentation                         */
/* ------------------------------------------------------------------ */

let ready: Promise<void> | null = null

export function ensureReady(): Promise<void> {
  ready ??= prepare().catch((error) => {
    ready = null
    throw error
  })
  return ready
}

async function prepare(): Promise<void> {
  await sql(
    `create table if not exists records (
       ds text not null,
       id text not null,
       data text not null,
       created_at timestamptz not null default now(),
       updated_at timestamptz not null default now(),
       primary key (ds, id)
     )`,
  )
  const marker = await sql(`select id from records where ds = '_meta' and id = 'seed-v1'`)
  if (marker.length > 0) return

  const rows: Array<[string, string, Record<string, unknown>]> = []
  STATIC_DOMAINES.forEach((domaine, index) => {
    rows.push([DS.domaines, `dom-${domaine.slug}`, { XzmXB: domaine.nom, NkfQO: index + 1 }])
  })
  STATIC_ACTIONS.forEach((action, index) => {
    rows.push([
      DS.actions,
      action.id,
      {
        p38La: action.nom,
        b7nPo: `dom-${action.domaine}`,
        MkihX: action.points,
        Qhw5i: action.cible === 'club' ? CIBLE_CLUB : CIBLE_ORGANISATION,
        L4c28: index + 1,
        f4ec2: action.unite,
        MMzmB: action.quantiteDemandee,
        akTge: action.detail,
      },
    ])
  })
  for (const club of STATIC_CLUBS) rows.push([DS.clubs, club.id, { HkMRN: club.name }])
  for (const manif of STATIC_MANIFESTATIONS) {
    rows.push([DS.manifestations, manif.id, { '7YelN': manif.name }])
  }

  const BATCH = 200
  for (let start = 0; start < rows.length; start += BATCH) {
    const slice = rows.slice(start, start + BATCH)
    const params: unknown[] = []
    const values = slice.map(([ds, id, data], i) => {
      params.push(ds, id, JSON.stringify(data))
      return `($${i * 3 + 1}, $${i * 3 + 2}, $${i * 3 + 3})`
    })
    await sql(
      `insert into records (ds, id, data) values ${values.join(', ')} on conflict (ds, id) do nothing`,
      params,
    )
  }
  await sql(`insert into records (ds, id, data) values ('_meta', 'seed-v1', '{}') on conflict do nothing`)
}

/* ------------------------------------------------------------------ */
/* Lecture brute                                                        */
/* ------------------------------------------------------------------ */

type Stored = {
  id: string
  data: Record<string, any>
  created: string
  updated: string
}

const TS = `to_char(%C at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`
const COLUMNS = `id, data, ${TS.replace('%C', 'created_at')} as created, ${TS.replace('%C', 'updated_at')} as updated`

function parse(row: Row): Stored {
  return {
    id: row.id as string,
    data: JSON.parse((row.data as string) ?? '{}'),
    created: row.created as string,
    updated: row.updated as string,
  }
}

async function loadAll(ds: string): Promise<Stored[]> {
  const rows = await sql(
    `select ${COLUMNS} from records where ds = $1 order by created_at, id`,
    [ds],
  )
  return rows.map(parse)
}

async function loadByIds(ds: string, ids: string[]): Promise<Map<string, Stored>> {
  const unique = [...new Set(ids)].filter((id) => id !== '')
  const found = new Map<string, Stored>()
  if (unique.length === 0) return found
  const placeholders = unique.map((_, i) => `$${i + 2}`).join(', ')
  const rows = await sql(
    `select ${COLUMNS} from records where ds = $1 and id in (${placeholders})`,
    [ds, ...unique],
  )
  for (const row of rows) {
    const stored = parse(row)
    found.set(stored.id, stored)
  }
  return found
}

/* ------------------------------------------------------------------ */
/* Définitions de requêtes et de mutations                              */
/* ------------------------------------------------------------------ */

type Definition = {
  id: string
  datasourceId: string
  fields?: Record<string, string>
  operation?: 'create' | 'update' | 'delete'
  permissions?: unknown
}

export function defineQuery<T extends Definition>(definition: T): T {
  return definition
}

export function defineMutation<T extends Definition>(definition: T): T {
  return definition
}

/** Un enregistrement tel que l'appli le lit : { id, fields: { alias: valeur } }. */
export type StoreRecord = { id: string; fields: Record<string, any> }

/** Transforme les lignes brutes en enregistrements, en résolvant les liens, les choix et les champs calculés. */
async function toRecords(definition: Definition, stored: Stored[]): Promise<StoreRecord[]> {
  const ds = definition.datasourceId
  const aliases = Object.entries(definition.fields ?? {})
  const links = LINKS[ds] ?? {}
  const selects = SELECTS[ds] ?? {}
  const stamps = STAMPS[ds]

  // 1. Les enregistrements liés dont on a besoin, table par table.
  const wanted = new Map<string, string[]>()
  for (const [, fieldId] of aliases) {
    const link = links[fieldId]
    if (!link) continue
    const ids = stored.flatMap((row) => {
      const value = row.data[fieldId]
      return Array.isArray(value) ? value : value ? [value] : []
    })
    wanted.set(link.to, [...(wanted.get(link.to) ?? []), ...ids])
  }
  const needsLookup =
    ds === DS.depots &&
    aliases.some(([, f]) => f === DEPOT_LOOKUP_DOMAINE || f === DEPOT_LOOKUP_POINTS)
  if (needsLookup) {
    const actionIds = stored.map((row) => row.data.OpwtR).filter(Boolean) as string[]
    wanted.set(DS.actions, [...(wanted.get(DS.actions) ?? []), ...actionIds])
  }
  const targets = new Map<string, Map<string, Stored>>()
  for (const [table, ids] of wanted) targets.set(table, await loadByIds(table, ids))
  if (needsLookup) {
    const actions = targets.get(DS.actions) ?? new Map<string, Stored>()
    const domaineIds = [...actions.values()].map((a) => a.data.b7nPo).filter(Boolean) as string[]
    const known = targets.get(DS.domaines) ?? new Map<string, Stored>()
    const extra = await loadByIds(
      DS.domaines,
      domaineIds.filter((id) => !known.has(id)),
    )
    targets.set(DS.domaines, new Map([...known, ...extra]))
  }

  const linkValue = (table: string, id: string | undefined | null) => {
    if (!id) return null
    const target = targets.get(table)?.get(id)
    if (!target) return null
    const labelField = LABEL_FIELD[table]
    return { id, label: labelField ? (target.data[labelField] ?? '') : '' }
  }

  // 2. Chaque enregistrement, champ par champ.
  return stored.map((row) => {
    const fields: Record<string, any> = {}
    for (const [alias, fieldId] of aliases) {
      const raw = row.data[fieldId]
      const link = links[fieldId]
      if (stamps && fieldId === stamps.created) fields[alias] = row.created
      else if (stamps && fieldId === stamps.updated) fields[alias] = row.updated
      else if (link) {
        fields[alias] = link.multi
          ? (Array.isArray(raw) ? raw : []).map((id: string) => linkValue(link.to, id)).filter(Boolean)
          : linkValue(link.to, raw)
      } else if (selects[fieldId]) {
        const choice = selects[fieldId].find((c) => c.id === raw)
        fields[alias] = choice ?? null
      } else if (ds === DS.depots && fieldId === DEPOT_LOOKUP_DOMAINE) {
        const action = targets.get(DS.actions)?.get(row.data.OpwtR)
        fields[alias] = linkValue(DS.domaines, action?.data.b7nPo)
      } else if (ds === DS.depots && fieldId === DEPOT_LOOKUP_POINTS) {
        const action = targets.get(DS.actions)?.get(row.data.OpwtR)
        fields[alias] = typeof action?.data.MkihX === 'number' ? action.data.MkihX : null
      } else {
        fields[alias] = raw === undefined ? null : raw
      }
    }
    return { id: row.id, fields }
  })
}

/* ------------------------------------------------------------------ */
/* Filtres et tris (en mémoire)                                         */
/* ------------------------------------------------------------------ */

function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

function textOf(value: any): string {
  if (value === null || value === undefined) return ''
  if (Array.isArray(value)) return value.map(textOf).join(' ')
  if (typeof value === 'object') return textOf(value.label ?? value.id ?? '')
  return String(value)
}

function keyOf(value: any): any {
  if (Array.isArray(value)) return value.map(keyOf)
  if (value && typeof value === 'object' && 'id' in value) return value.id
  return value
}

type Predicate = (record: StoreRecord) => boolean
type Sorter = { alias: string; dir: 1 | -1 }

function fieldOps(alias: string) {
  const read = (r: StoreRecord) => r.fields[alias]
  const has = (r: StoreRecord, x: unknown) => {
    const key = keyOf(read(r))
    return Array.isArray(key) ? key.includes(x) : key === x
  }
  const compare = (r: StoreRecord, x: any) => {
    const v = keyOf(read(r))
    if (v === null || v === undefined) return null
    return v < x ? -1 : v > x ? 1 : 0
  }
  const empty = (r: StoreRecord) => {
    const v = read(r)
    return v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0)
  }
  return {
    is: (x: unknown): Predicate => (r) => has(r, x),
    isNot: (x: unknown): Predicate => (r) => !has(r, x),
    isOneOf: (xs: unknown[]): Predicate => (r) => xs.some((x) => has(r, x)),
    isNoneOf: (xs: unknown[]): Predicate => (r) => !xs.some((x) => has(r, x)),
    contains: (s: string): Predicate => (r) => fold(textOf(read(r))).includes(fold(s)),
    doesNotContain: (s: string): Predicate => (r) => !fold(textOf(read(r))).includes(fold(s)),
    startsWith: (s: string): Predicate => (r) => fold(textOf(read(r))).startsWith(fold(s)),
    isEmpty: (): Predicate => empty,
    isNotEmpty: (): Predicate => (r) => !empty(r),
    isTrue: (): Predicate => (r) => read(r) === true,
    isFalse: (): Predicate => (r) => read(r) !== true,
    gt: (x: any): Predicate => (r) => compare(r, x) === 1,
    gte: (x: any): Predicate => (r) => (compare(r, x) ?? -1) >= 0,
    lt: (x: any): Predicate => (r) => compare(r, x) === -1,
    lte: (x: any): Predicate => (r) => {
      const c = compare(r, x)
      return c !== null && c <= 0
    },
    asc: { alias, dir: 1 } as Sorter,
    desc: { alias, dir: -1 } as Sorter,
  }
}

function queryProxy(definition: Definition): any {
  return new Proxy(
    {},
    {
      get: (_, alias) =>
        typeof alias === 'string' && alias in (definition.fields ?? {}) ? fieldOps(alias) : undefined,
    },
  )
}

function sortValue(value: any): any {
  if (value && typeof value === 'object') return value.label ?? value.id ?? null
  return value
}

function compareValues(a: any, b: any): number {
  const x = sortValue(a)
  const y = sortValue(b)
  if (x === null || x === undefined) return y === null || y === undefined ? 0 : 1
  if (y === null || y === undefined) return -1
  if (typeof x === 'number' && typeof y === 'number') return x - y
  if (typeof x === 'boolean' && typeof y === 'boolean') return Number(x) - Number(y)
  return String(x).localeCompare(String(y), 'fr', { numeric: true, sensitivity: 'base' })
}

/* ------------------------------------------------------------------ */
/* ds : l'interface que les fichiers serveur utilisaient               */
/* ------------------------------------------------------------------ */

type ListState = { wheres: Predicate[]; sorts: Sorter[]; limit: number | null; offset: number }
type ListResult = { records: StoreRecord[]; total: number; nextOffset: number | null }

class ListBuilder implements PromiseLike<ListResult> {
  constructor(
    private definition: Definition,
    private state: ListState = { wheres: [], sorts: [], limit: null, offset: 0 },
  ) {}

  private next(patch: Partial<ListState>) {
    return new ListBuilder(this.definition, { ...this.state, ...patch })
  }

  where(build: (q: any) => Predicate) {
    return this.next({ wheres: [...this.state.wheres, build(queryProxy(this.definition))] })
  }

  orderBy(build: (q: any) => Sorter | undefined) {
    const sorter = build(queryProxy(this.definition))
    return sorter ? this.next({ sorts: [...this.state.sorts, sorter] }) : this
  }

  limit(count: number) {
    return this.next({ limit: count })
  }

  offset(position: number | string | null | undefined) {
    const n = Number(position ?? 0)
    return this.next({ offset: Number.isFinite(n) && n > 0 ? n : 0 })
  }

  private async run(): Promise<ListResult> {
    await ensureReady()
    const stored = await loadAll(this.definition.datasourceId)
    let records = await toRecords(this.definition, stored)
    for (const predicate of this.state.wheres) records = records.filter(predicate)
    const { sorts } = this.state
    if (sorts.length > 0) {
      records = [...records].sort((a, b) => {
        for (const { alias, dir } of sorts) {
          const result = compareValues(a.fields[alias], b.fields[alias])
          if (result !== 0) return result * dir
        }
        return 0
      })
    }
    const total = records.length
    const { limit, offset } = this.state
    const page = limit === null ? records.slice(offset) : records.slice(offset, offset + limit)
    const nextOffset = limit !== null && offset + limit < total ? offset + limit : null
    return { records: page, total, nextOffset }
  }

  then<R1 = ListResult, R2 = never>(
    onFulfilled?: ((value: ListResult) => R1 | PromiseLike<R1>) | null,
    onRejected?: ((reason: any) => R2 | PromiseLike<R2>) | null,
  ): Promise<R1 | R2> {
    return this.run().then(onFulfilled, onRejected)
  }
}

class GetBuilder implements PromiseLike<StoreRecord | null> {
  constructor(
    private definition: Definition,
    private id: string,
    private wheres: Predicate[] = [],
  ) {}

  where(build: (q: any) => Predicate) {
    return new GetBuilder(this.definition, this.id, [...this.wheres, build(queryProxy(this.definition))])
  }

  private async run(): Promise<StoreRecord | null> {
    await ensureReady()
    const found = await loadByIds(this.definition.datasourceId, [this.id])
    const row = found.get(this.id)
    if (!row) return null
    const record = (await toRecords(this.definition, [row]))[0]
    if (!record) return null
    return this.wheres.every((predicate) => predicate(record)) ? record : null
  }

  then<R1 = StoreRecord | null, R2 = never>(
    onFulfilled?: ((value: StoreRecord | null) => R1 | PromiseLike<R1>) | null,
    onRejected?: ((reason: any) => R2 | PromiseLike<R2>) | null,
  ): Promise<R1 | R2> {
    return this.run().then(onFulfilled, onRejected)
  }
}

/** Une valeur écrite par l'appli ({ id }, liste de { id }…) telle qu'elle est stockée. */
function toStored(ds: string, fieldId: string, value: any): any {
  const isLink = LINKS[ds]?.[fieldId] !== undefined
  const isSelect = SELECTS[ds]?.[fieldId] !== undefined
  if (isLink || isSelect) {
    if (value === null || value === undefined) return null
    if (Array.isArray(value)) return value.map((entry) => (typeof entry === 'object' ? entry.id : entry))
    return typeof value === 'object' ? value.id : value
  }
  return value === undefined ? null : value
}

function dataFor(definition: Definition, input: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {}
  for (const [alias, value] of Object.entries(input)) {
    const fieldId = definition.fields?.[alias]
    if (fieldId === undefined) throw new Error(`Champ inconnu : ${alias}`)
    out[fieldId] = toStored(definition.datasourceId, fieldId, value)
  }
  return out
}

export const ds = {
  list(definition: Definition) {
    return new ListBuilder(definition)
  },

  get(definition: Definition, args: { id: string }) {
    return new GetBuilder(definition, args.id)
  },

  /** Tous les enregistrements, sans pagination. */
  async export(definition: Definition) {
    const { records } = await new ListBuilder(definition)
    return { records }
  },

  /** Les lignes qu'un champ lié ou une liste de choix propose, filtrées par un terme de recherche. */
  async options(
    definition: Definition,
    args: { label: string; term?: string; offset?: number | string | null; limit?: number },
  ) {
    const needle = fold((args.term ?? '').trim())
    const pageSize = args.limit ?? 50
    const start = Number(args.offset ?? 0) || 0
    const { records } = await new ListBuilder(definition)
    const all = records
      .map((record) => ({ id: record.id, label: textOf(record.fields[args.label]) }))
      .filter((option) => needle === '' || fold(option.label).includes(needle))
    return {
      options: all.slice(start, start + pageSize),
      nextOffset: start + pageSize < all.length ? start + pageSize : null,
    }
  },

  /** Les choix d'un champ à sélection (Cible, Statut). */
  async choices(definition: Definition, alias: string): Promise<Choice[]> {
    const fieldId = definition.fields?.[alias]
    return (fieldId && SELECTS[definition.datasourceId]?.[fieldId]) || []
  },

  async create(definition: Definition, args: { data: Record<string, any> }) {
    await ensureReady()
    const id = crypto.randomUUID()
    await sql(`insert into records (ds, id, data) values ($1, $2, $3)`, [
      definition.datasourceId,
      id,
      JSON.stringify(dataFor(definition, args.data)),
    ])
    const [record] = await toRecords(definition, [
      ...(await loadByIds(definition.datasourceId, [id])).values(),
    ])
    return record
  },

  async update(definition: Definition, args: { id: string; data: Record<string, any> }) {
    await ensureReady()
    const found = await loadByIds(definition.datasourceId, [args.id])
    const current = found.get(args.id)
    if (!current) throw new Error("Cet enregistrement n'existe plus.")
    const merged = { ...current.data, ...dataFor(definition, args.data) }
    await sql(`update records set data = $3, updated_at = now() where ds = $1 and id = $2`, [
      definition.datasourceId,
      args.id,
      JSON.stringify(merged),
    ])
    const [record] = await toRecords(definition, [
      ...(await loadByIds(definition.datasourceId, [args.id])).values(),
    ])
    return record
  },

  async delete(definition: Definition, args: { id: string }) {
    await ensureReady()
    await sql(`delete from records where ds = $1 and id = $2`, [definition.datasourceId, args.id])
  },
}
