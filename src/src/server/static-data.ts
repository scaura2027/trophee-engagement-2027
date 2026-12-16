import { STATIC_CLUBS } from '#/data/clubs.ts'
import { STATIC_MANIFESTATIONS } from '#/data/manifestations.ts'

/**
 * Les clubs et les manifestations de la saison, tels que la FFTRI les a exportés. Ils servent quand la
 * base Softr ne répond pas ou ne contient encore rien, pour que les listes et les classements ne
 * restent jamais vides.
 */

export type StaticEntity = { id: string; name: string; detail: string | null }

function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export function staticEntities(kind: 'club' | 'manifestation'): StaticEntity[] {
  if (kind === 'club') {
    return STATIC_CLUBS.map((club) => ({
      id: club.id,
      name: club.name,
      detail: [club.codePostal, club.ville].filter(Boolean).join(' ') || null,
    }))
  }
  return STATIC_MANIFESTATIONS.map((m) => ({
    id: m.id,
    name: m.name,
    detail: [m.ville, m.dateDebut].filter(Boolean).join(' · ') || null,
  }))
}

export function searchStatic(
  kind: 'club' | 'manifestation',
  term: string,
  offset: number | null,
  pageSize = 50,
) {
  const needle = fold(term.trim())
  const all = staticEntities(kind).filter(
    (entity) => needle === '' || fold(entity.name).includes(needle),
  )
  const start = offset ?? 0
  const slice = all.slice(start, start + pageSize)
  return {
    options: slice.map((entity) => ({ id: entity.id, label: entity.name })),
    nextOffset: start + pageSize < all.length ? start + pageSize : null,
  }
}
