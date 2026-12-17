import { defineVisibility, isAuthorized } from '#/vendor/softr/index.js'
import type { PageSettings, User } from '#/vendor/softr/index.js'

type NavEntry = {
  to: string
  group?: string
  visibility?: PageSettings['visibility']
}

/**
 * What a signed-in shell shows of its navigation.
 * An item the visitor is not admitted to is left out. The rest keep their order, in one list per
 * group, named by it, the groups in the order of their first items. Items with no group form a group
 * of their own, with no name.
 *
 * `current` is the item the page belongs to: a page under an item is that item's, as a record under
 * its list. When two items match, as a list and its board at `<list>/board`, the longer one is current.
 */
export function navGroups<T extends NavEntry>(
  navigation: ReadonlyArray<T>,
  user: User | null,
  pathname: string,
): { groups: { name: string | undefined; items: T[] }[]; current: string | undefined } {
  const items = navigation.filter((item) => item.visibility === undefined || isAuthorized(defineVisibility(item.visibility), { user }))
  const groups = new Map<string | undefined, T[]>()
  for (const item of items) groups.set(item.group, [...(groups.get(item.group) ?? []), item])

  const matches = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`))
  const current = items.filter((item) => matches(item.to)).sort((a, b) => b.to.length - a.to.length)[0]?.to
  return { groups: [...groups].map(([name, entries]) => ({ name, items: entries })), current }
}
