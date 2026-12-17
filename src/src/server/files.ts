/**
 * Les justificatifs (PDF, photos, documents) sont stockés dans la base Neon, table `fichiers`, et servis par
 * /api/fichier/<id>. Limite : 4 Mo par fichier (la limite d'une requête vers une fonction Vercel est 4,5 Mo).
 */

export const MAX_BYTES = 4 * 1024 * 1024

const EXTENSIONS = new Set([
  'pdf', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif',
  'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp', 'txt', 'csv',
])

/** Les types affichés dans le navigateur ; les autres se téléchargent. */
const INLINE = /^(application\/pdf|image\/(jpeg|png|webp|gif))$/

export function isAllowed(name: string): boolean {
  const extension = name.split('.').pop()?.toLowerCase() ?? ''
  return EXTENSIONS.has(extension)
}

export function isInline(type: string): boolean {
  return INLINE.test(type)
}

async function sql(query: string, params: unknown[] = []): Promise<Record<string, string | null>[]> {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!url) throw new Error('DATABASE_URL est absente.')
  const response = await fetch(`https://${new URL(url).hostname}/sql`, {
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
  const json = (await response.json()) as { rows?: Record<string, string | null>[] }
  return json.rows ?? []
}

let ready: Promise<void> | null = null

function ensureTable(): Promise<void> {
  ready ??= sql(
    `create table if not exists fichiers (
       id text primary key,
       nom text not null,
       type text not null,
       taille integer not null,
       data text not null,
       created_at timestamptz not null default now()
     )`,
  )
    .then(() => undefined)
    .catch((error) => {
      ready = null
      throw error
    })
  return ready
}

export async function saveFile(file: File): Promise<{ id: string }> {
  await ensureTable()
  const id = crypto.randomUUID()
  const bytes = Buffer.from(await file.arrayBuffer())
  await sql(
    `insert into fichiers (id, nom, type, taille, data) values ($1, $2, $3, $4, $5)`,
    [id, file.name, file.type || 'application/octet-stream', bytes.length, bytes.toString('base64')],
  )
  return { id }
}

export async function readFile(
  id: string,
): Promise<{ nom: string; type: string; bytes: Buffer } | null> {
  await ensureTable()
  const rows = await sql(`select nom, type, data from fichiers where id = $1`, [id])
  const row = rows[0]
  if (!row) return null
  return {
    nom: row.nom ?? 'fichier',
    type: row.type ?? 'application/octet-stream',
    bytes: Buffer.from(row.data ?? '', 'base64'),
  }
}
