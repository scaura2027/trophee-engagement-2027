import { useState } from 'react'
import {
  Link,
  createFileRoute,
  createLink,
  useRouter,
} from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import {
  definePage,
  guardRoute,
  pageHead,
  formatNumber,
  useFormatting,
} from '#/vendor/softr/index.js'
import { ActionsFormDialog, deleteRecord } from '#/components/ActionsForm.tsx'
import type { ActionsFormValues } from '#/components/ActionsForm.tsx'
import { toast } from 'sonner'
import { ConfirmDialog } from '#/components/kit/confirm-dialog.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu.tsx'
import { ChevronDown, ChevronUp, Plus, MoreHorizontal } from 'lucide-react'
import { EmptyState } from '#/components/kit/empty-state.tsx'
import { ListSkeleton } from '#/components/kit/skeletons.tsx'
import { FilterBar } from '#/components/kit/filter-bar.tsx'
import { FilterMenu } from '#/components/kit/filter-menu.tsx'
import { SearchBox } from '#/components/kit/search-box.tsx'
import { PageHeader } from '#/components/kit/page-header.tsx'
import { StatusBadge } from '#/components/kit/status-badge.tsx'
import { ViewToggle } from '#/components/kit/view-toggle.tsx'
import { usePageReload } from '#/components/kit/navigation-progress.tsx'
import { Button } from '#/components/ui/button.tsx'
import { Card } from '#/components/ui/card.tsx'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '#/components/ui/pagination.tsx'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table.tsx'
import { detailHref } from '#/lib/detail-href.ts'
import { fieldText } from '#/lib/field-text.ts'
import { useOverrides } from '#/lib/use-overrides.ts'
import { cn } from '#/lib/utils.ts'
import { idsOf, paramOf } from '#/lib/field-values.ts'
import {
  FIELDS,
  PAGE_SIZE,
  listItems,
  loadOptions,
  loadRecord,
  toRow,
} from '#/server/actions.ts'
import type { Options, Patch, Row } from '#/server/actions.ts'

/**
 * Every record in a table, with the filters a person reaches for first: a search on the title, and —
 * when the inputs for them are given — a status filter. Each one is a URL search param the loader reads
 * and the server function filters on, so a filtered list is shareable and survives a reload, and the
 * rows are the table's own answer rather than one page filtered in the browser.
 *
 * A row opens its record: in place, as `?record=<id>` for the drawer to read, or on a detail
 * page when one exists. The open record is a search param too, so it is not part of what the loader
 * depends on. With a board, `?view=board` shows the rows as a column per status, each read on its own,
 * and a card dragged across writes the status through the entity's own update.
 */

const DETAIL_ROUTE = null as string | null

const HAS_BOARD = false as boolean

const pageSettings = definePage({
  visibility: { userGroupTypes: ['LOGGED_IN_USERS'] },
  title: 'Administration – Actions',
})

type Search = {
  q?: string
  status?: string
  sort?: string
  dir?: 'asc' | 'desc'
  /** The page of rows, from 2 on. */
  page?: number
  domaine?: string
  cible?: string
  /** The board beside the table, on a page that has one. */
  view?: 'board'
  /** The record open in the drawer. */
  record?: string
}

export const Route = createFileRoute('/_app/administration/actions/')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  validateSearch: (search: Record<string, unknown>): Search => ({
    ...(typeof search.q === 'string' && search.q !== '' ? { q: search.q } : {}),
    ...(FIELDS.status &&
    typeof search.status === 'string' &&
    search.status !== ''
      ? { status: search.status }
      : {}),
    ...(typeof search.sort === 'string' && search.sort !== ''
      ? { sort: search.sort }
      : {}),
    ...(search.dir === 'asc' || search.dir === 'desc'
      ? { dir: search.dir }
      : {}),
    ...(typeof search.page === 'number' &&
    Number.isInteger(search.page) &&
    search.page > 1
      ? { page: search.page }
      : {}),
    domaine:
      typeof search.domaine === 'string' && search.domaine !== ''
        ? search.domaine
        : undefined,
    cible:
      typeof search.cible === 'string' && search.cible !== ''
        ? search.cible
        : undefined,
    ...(HAS_BOARD && search.view === 'board' ? { view: 'board' as const } : {}),
    ...(!DETAIL_ROUTE &&
    typeof search.record === 'string' &&
    search.record !== ''
      ? { record: search.record }
      : {}),
  }),
  // Only the filters: opening a record must not re-run the loader.
  loaderDeps: ({ search }) => ({
    q: search.q,
    ...(FIELDS.status ? { status: search.status } : {}),
    domaine: search.domaine,
    cible: search.cible,
    sort: search.sort,
    dir: search.dir,
    page: search.page,
  }),
  loader: async ({ deps }) => {
    try {
      let page = deps.page ?? 1
      // What the status, the filters and the controls pick from, read beside the rows.
      const [first, options] = await Promise.all([
        listItems({ data: { ...deps, offset: (page - 1) * PAGE_SIZE } }),
        loadOptions(),
      ])
      let rows = first
      // A page past the end, from an old link, reads as the first.
      if (rows.records.length === 0 && page > 1) {
        page = 1
        rows = await listItems({ data: { ...deps, offset: 0 } })
      }
      return {
        ...rows,
        page,
        options,
        failed: false,
      }
    } catch (error) {
      // A failed read keeps the page and its filters. The rows say it failed and offer Try again.
      // Every member a read can have is here, so the page reads it as any other.
      // In development the error goes to the dev overlay instead. The dev log records it,
      // and the overlay reads again when AI is done.
      if (import.meta.env.DEV) throw error
      console.error(error)
      const options: Options = {}
      const hidden: string[] = []
      return {
        records: [],
        total: 0,
        nextOffset: null,
        hidden,
        board: null,
        page: 1,
        options,
        failed: true,
      }
    }
  },
  pendingComponent: () => <ListSkeleton shape="table" />,
  // The skeleton is for a page with nothing on it yet. A search or a filter keeps the page as it is,
  // the search box too, so the box does not unmount while the user types.
  pendingMs: Infinity,
  component: ItemsPage,
})

function ItemsPage() {
  // Held whole, not spread: a linked field's options ride here too, and the drawer and the dialog read
  // them off it rather than a binding this page has no other use for.
  const loaded = Route.useLoaderData()
  const { records: initialRecords, total, page } = loaded
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const router = useRouter()
  const overrides = useOverrides<Patch>()
  const [formTarget, setFormTarget] = useState<
    | { mode: 'create'; defaults?: Partial<ActionsFormValues> }
    | { mode: 'edit'; recordId: string }
    | null
  >(null)
  const [fresh, setFresh] = useState<
    Record<string, (typeof initialRecords)[number] | undefined>
  >({})
  const fetchRow = useServerFn(loadRecord)
  async function replaceRow(recordId: string) {
    const record = await fetchRow({ data: { recordId } })
    if (record === null) return void router.invalidate()
    setFresh((current) => ({ ...current, [recordId]: record }))
    overrides.clear(recordId)
  }
  const [deleting, setDeleting] = useState<string | null>(null)
  const [removing, setRemoving] = useState(false)
  const removeFn = useServerFn(deleteRecord)
  async function confirmDelete(recordId: string) {
    setRemoving(true)
    try {
      await removeFn({ data: { recordId } })
    } catch {
      toast.error('Impossible de supprimer cette action')
      return
    } finally {
      setRemoving(false)
    }
    setDeleting(null)
    await reloadPage()
  }
  async function reloadPage() {
    if (allRecords.length > 1 || page === 1) {
      await router.invalidate()
      return
    }
    await navigate({
      search: (prev) => ({
        ...prev,
        page: page === 2 ? undefined : page - 1,
        record: undefined,
      }),
      resetScroll: false,
    })
  }
  const formatting = useFormatting()

  // A new read of the page drops the rows the form re-read before it.
  const [base, setBase] = useState(loaded)
  if (loaded !== base) {
    setBase(loaded)
    setFresh({})
  }

  const allRecords = initialRecords.map((record) => fresh[record.id] ?? record)

  /** One row in the single shape the view, the drawer and a board all read: what the drawer saved over what the loader read. */
  function rowOf(record: (typeof initialRecords)[number]): Row {
    return { ...toRow(record), ...overrides.of(record.id) }
  }

  /** A record's fields as its row shows them: a value the drawer saved in place of the one the loader read. */
  function shownFields(record: (typeof initialRecords)[number]) {
    const pending = overrides.of(record.id)
    return {
      ...record.fields,
      ...(pending?.domaine === undefined ? {} : { domaine: pending.domaine }),
      ...(pending?.points === undefined ? {} : { points: pending.points }),
      ...(pending?.cible === undefined ? {} : { cible: pending.cible }),
      ...(pending?.ordreDAffichage === undefined
        ? {}
        : { ordreDAffichage: pending.ordreDAffichage }),
      ...(pending?.unite === undefined ? {} : { unite: pending.unite }),
      ...(pending?.quantiteDemandee === undefined
        ? {}
        : { quantiteDemandee: pending.quantiteDemandee }),
    }
  }

  /**
   * Opens a row's record on click. Skipped when the click landed on the row's own title link, which
   * already navigates itself, or when it ended a text selection — a plain click after dragging to
   * select text would otherwise still open the record, discarding the selection the drag just made.
   */
  function openRecord(event: React.MouseEvent, id: string) {
    if (window.getSelection()?.toString()) return
    if ((event.target as HTMLElement).closest('a')) return
    if (DETAIL_ROUTE) void navigate({ to: detailHref(DETAIL_ROUTE, id) })
    else
      void navigate({
        search: (prev) => ({ ...prev, record: id }),
        resetScroll: false,
      })
  }

  /**
   * The status badge for a row: a dot in the choice's own color when the field schema recorded
   * one, a plain badge otherwise. `null` when there is no status to show, so the caller supplies
   * its own fallback for that.
   */
  function statusBadge(record: (typeof initialRecords)[number]) {
    if (!FIELDS.status) return null
    const status = rowOf(record).status
    if (status === null) return null
    const choice = loaded.options.status?.find((column) => column.id === status)
    // A choice deleted in Studio since reads as the label the record holds, uncoloured.
    const label = choice?.label ?? fieldText(record.fields[FIELDS.status.name])
    return <StatusBadge label={label} color={choice?.color} />
  }

  function sortBy(field: string) {
    void navigate({
      search: (prev) => ({
        ...prev,
        sort: field,
        dir: prev.sort === field && prev.dir !== 'desc' ? 'desc' : 'asc',
        page: undefined,
      }),
    })
  }

  function sortIndicator(field: string) {
    if (search.sort !== field) return null
    const Icon = search.dir === 'desc' ? ChevronDown : ChevronUp
    return <Icon className="ml-1 inline-block h-3.5 w-3.5 opacity-60" />
  }

  function sortableHeader(field: string, align: 'left' | 'right' = 'left') {
    return {
      className:
        align === 'right'
          ? 'cursor-pointer select-none text-right'
          : 'cursor-pointer select-none',
      tabIndex: 0,
      onClick: () => sortBy(field),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          sortBy(field)
        }
      },
    }
  }

  const isLoading = usePageReload()

  const filtering = [
    search.q,
    search.status,
    search.domaine,
    search.cible,
  ].some((value) => value !== undefined)

  function clearFilters() {
    void navigate({
      search: (prev) => ({
        ...prev,
        q: undefined,
        status: undefined,
        page: undefined,
        domaine: undefined,
        cible: undefined,
      }),
    })
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Actions">
        {HAS_BOARD && (
          <ViewToggle
            shape="table"
            board={search.view === 'board'}
            onChange={(board) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  view: board ? 'board' : undefined,
                }),
              })
            }
          />
        )}
        {!loaded.failed && (
          <Button onClick={() => setFormTarget({ mode: 'create' })}>
            <Plus />
            Ajouter une action
          </Button>
        )}
      </PageHeader>

      <FilterBar
        filtering={filtering}
        pending={isLoading}
        onClear={clearFilters}
      >
        <SearchBox
          value={search.q}
          placeholder="Rechercher une action"
          onApply={(q) =>
            void navigate({
              search: (prev) => ({ ...prev, q, page: undefined }),
            })
          }
        />
        {FIELDS.status && (
          <FilterMenu
            name={FIELDS.status.name}
            options={loaded.options.status ?? []}
            selected={idsOf(search.status)}
            onChange={(ids) =>
              void navigate({
                search: (prev) => ({
                  ...prev,
                  status: paramOf(ids),
                  page: undefined,
                }),
              })
            }
          />
        )}
        <FilterMenu
          name={'Domaine'}
          options={loaded.options.domaine ?? []}
          selected={idsOf(search.domaine)}
          onChange={(ids) =>
            void navigate({
              search: (prev) => ({
                ...prev,
                domaine: paramOf(ids),
                page: undefined,
              }),
            })
          }
        />
        <FilterMenu
          name={'Cible'}
          options={loaded.options.cible ?? []}
          selected={idsOf(search.cible)}
          onChange={(ids) =>
            void navigate({
              search: (prev) => ({
                ...prev,
                cible: paramOf(ids),
                page: undefined,
              }),
            })
          }
        />
      </FilterBar>

      <div
        aria-busy={isLoading}
        className={cn(
          'space-y-4 transition-opacity',
          isLoading && 'pointer-events-none opacity-50',
        )}
      >
        {loaded.failed ? (
          <EmptyState
            title="Impossible de charger les actions"
            description="Vérifiez votre connexion et réessayez."
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => void router.invalidate()}
            >
              Réessayer
            </Button>
          </EmptyState>
        ) : allRecords.length === 0 ? (
          filtering ? (
            <EmptyState
              title="Aucune action ne correspond à ces filtres"
              description="Essayez une autre recherche ou effacez les filtres."
            >
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Effacer les filtres
              </Button>
            </EmptyState>
          ) : (
            <EmptyState
              title="Aucune action pour le moment"
              description="Les actions ajoutées apparaîtront ici."
            />
          )
        ) : search.view === 'board' ? (
          <></>
        ) : (
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead {...sortableHeader(FIELDS.title.name)}>
                    {FIELDS.title.name}
                    {sortIndicator(FIELDS.title.name)}
                  </TableHead>
                  {FIELDS.status && (
                    <TableHead {...sortableHeader(FIELDS.status.name)}>
                      {FIELDS.status.name}
                      {sortIndicator(FIELDS.status.name)}
                    </TableHead>
                  )}
                  <TableHead {...sortableHeader('domaine')}>
                    Domaine{sortIndicator('domaine')}
                  </TableHead>
                  <TableHead {...sortableHeader('points', 'right')}>
                    Points{sortIndicator('points')}
                  </TableHead>
                  <TableHead {...sortableHeader('cible')}>
                    Cible{sortIndicator('cible')}
                  </TableHead>
                  <TableHead {...sortableHeader('ordreDAffichage', 'right')}>
                    {"Ordre d'affichage"}
                    {sortIndicator('ordreDAffichage')}
                  </TableHead>
                  <TableHead {...sortableHeader('unite')}>
                    Unité{sortIndicator('unite')}
                  </TableHead>
                  <TableHead {...sortableHeader('quantiteDemandee')}>
                    Quantité demandée{sortIndicator('quantiteDemandee')}
                  </TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allRecords
                  .map((r) => ({ r, shown: shownFields(r) }))
                  .map(({ r, shown }) => (
                    <TableRow
                      key={r.id}
                      onClick={(event) => openRecord(event, r.id)}
                    >
                      <TableCell>
                        {DETAIL_ROUTE ? (
                          <Link
                            to={detailHref(DETAIL_ROUTE, r.id)}
                            className="font-medium"
                          >
                            {fieldText(r.fields[FIELDS.title.name]) ||
                              'Sans nom'}
                          </Link>
                        ) : (
                          <Link
                            to="."
                            search={(prev) => ({ ...prev, record: r.id })}
                            resetScroll={false}
                            className="font-medium"
                          >
                            {rowOf(r).title || 'Sans nom'}
                          </Link>
                        )}
                      </TableCell>
                      {FIELDS.status && (
                        <TableCell>{statusBadge(r) ?? '—'}</TableCell>
                      )}
                      <TableCell>
                        {fieldText(shown['domaine']) || '—'}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {shown['points'] === null
                          ? '—'
                          : formatNumber(shown['points'], formatting, {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            })}
                      </TableCell>
                      <TableCell>
                        {fieldText(shown['cible']) === '' ? (
                          '—'
                        ) : (
                          <StatusBadge
                            label={fieldText(shown['cible'])}
                            color={
                              loaded.options['cible']?.find(
                                (choice) => choice.id === shown['cible']?.id,
                              )?.color
                            }
                          />
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {shown['ordreDAffichage'] === null
                          ? '—'
                          : formatNumber(shown['ordreDAffichage'], formatting, {
                              minimumFractionDigits: 0,
                              maximumFractionDigits: 0,
                            })}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {fieldText(shown['unite']) || '—'}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {shown['quantiteDemandee'] === true ? 'Oui' : 'Non'}
                      </TableCell>
                      <TableCell
                        className="w-10"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Actions sur la ligne"
                              />
                            }
                          >
                            <MoreHorizontal />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                setFormTarget({ mode: 'edit', recordId: r.id })
                              }
                            >
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleting(r.id)}
                            >
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Card>
        )}
        <Pager page={page} count={Math.ceil(total / PAGE_SIZE)} />
      </div>
      {/* The drawer the rows open renders here — record-drawer, reading the row's search param. Give it
          rowOf's row, loaded.options and overrides.onSaved (also in onWritten, when saved is not undefined, with readBack): each is already the shape its props take, so it
          needs no mapping and no cast. The apply result spells the element out. */}
      <ActionsFormDialog
        open={formTarget !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setFormTarget(null)
        }}
        mode={formTarget?.mode ?? 'create'}
        recordId={formTarget?.mode === 'edit' ? formTarget.recordId : undefined}
        defaults={
          formTarget?.mode === 'create' ? formTarget.defaults : undefined
        }
        onSaved={
          formTarget?.mode === 'edit'
            ? (record) => replaceRow(record.id)
            : undefined
        }
        onDeleted={() => reloadPage()}
      />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setDeleting(null)
        }}
        title="Supprimer cette action ?"
        description="Cette action sera supprimée définitivement."
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        pending={removing}
        onConfirm={() => {
          if (deleting !== null) void confirmDelete(deleting)
        }}
      />
    </div>
  )
}

const PageLink = createLink(PaginationLink)
const PreviousLink = createLink(PaginationPrevious)
const NextLink = createLink(PaginationNext)

/**
 * Previous, the page numbers and Next, each a link to its `?page=` on the current route, so a page can
 * be shared and back works. A phone shows the current page alone between Previous and Next. One page
 * needs no pager.
 */
function Pager({ page, count }: { page: number; count: number }) {
  if (count <= 1) return null
  // Generic over the route's own search, so the link type-checks on any route, with a page param or not.
  const at =
    (n: number) =>
    <TSearch extends object>(prev: TSearch) => ({
      ...prev,
      page: n === 1 ? undefined : n,
    })
  return (
    <Pagination data-kit="pager">
      <PaginationContent>
        <PaginationItem>
          {/* Previous on the first page and Next on the last read as turned off, as a disabled button does. No variant gives it to a link. */}
          <PreviousLink
            text="Précédent"
            to="."
            search={at(Math.max(page - 1, 1))}
            aria-disabled={page === 1}
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
            tabIndex={page === 1 ? -1 : undefined}
          />
        </PaginationItem>
        {pageNumbers(page, count).map((n, i) =>
          n === null ? (
            <PaginationItem key={`gap-${i}`} className="hidden sm:block">
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem
              key={n}
              className={n === page ? undefined : 'hidden sm:block'}
            >
              <PageLink to="." search={at(n)} isActive={n === page}>
                {n}
              </PageLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <NextLink
            text="Suivant"
            to="."
            search={at(Math.min(page + 1, count))}
            aria-disabled={page === count}
            className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
            tabIndex={page === count ? -1 : undefined}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

/** The pages the pager names: the first, the last and the ones beside the current, a gap as null. */
function pageNumbers(page: number, count: number): Array<number | null> {
  const shown = [...new Set([1, page - 1, page, page + 1, count])]
    .filter((n) => n >= 1 && n <= count)
    .sort((a, b) => a - b)
  return shown.flatMap((n, i) =>
    n - (shown[i - 1] ?? n - 1) > 1 ? [null, n] : [n],
  )
}
