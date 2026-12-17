import { useCallback, useEffect, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { defineMutation, defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog.tsx'
import { ConfirmDialog } from '#/components/kit/confirm-dialog.tsx'
import { EmptyState } from '#/components/kit/empty-state.tsx'
import { APP_HOME } from '#/lib/app.ts'
import { Button } from '#/components/ui/button.tsx'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog.tsx'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { Input } from '#/components/ui/input.tsx'
import { Textarea } from '#/components/ui/textarea.tsx'
import { Checkbox } from '#/components/ui/checkbox.tsx'
import { LinkedRecordPicker } from '#/components/fields/LinkedRecordPicker.tsx'
import { NumberInput } from '#/components/fields/NumberInput.tsx'
import { SelectInput } from '#/components/fields/SelectInput.tsx'
import { fieldText } from '#/lib/field-text.ts'

/**
 * Create or edit one action, every field the table has in one form.
 *
 * Edit loads the record each time it opens. A save writes only the fields that changed. Without
 * `onSaved` it reloads the page's data; with it, the host decides, so a list can swap one row
 * instead of dropping the pages it has loaded. Edit shows Delete only when the host passes
 * `onDeleted`, since the host decides where to go once the record is gone.
 */

const LINK_VALUE = z.object({ id: z.string().min(1), label: z.string() })

/**
 * A choice id as a SELECT write takes it, once it is one of `choices`, the field's own now. Softr adds a
 * choice for an id it does not know, so a stale or forged id is refused rather than written.
 */
function choiceIn(choices: Array<{ id: string }>, id: string): { id: string } {
  if (!choices.some((choice) => choice.id === id))
    throw new Error(`No choice with id "${id}"`)
  return { id }
}

/** Each select's choices as the field holds them now, filled when a form opens: its controls and the text naming an answer read them here. */
const CHOICES: Partial<
  Record<string, Array<{ id: string; label: string; color?: string | null }>>
> = {}

const recordQuery = defineQuery({
  id: 'formLoadActions',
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
    created: 'i0NNb',
    lastModified: 'Oyxkl',
  },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const createMutation = defineMutation({
  id: 'formCreateActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  operation: 'create',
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
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const updateMutation = defineMutation({
  id: 'formUpdateActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  operation: 'update',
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
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const deleteMutation = defineMutation({
  id: 'formDeleteActions',
  datasourceId: 'f2342b63-49bd-4f44-ae34-bf85b6311575',
  operation: 'delete',
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const formSchema = z.object({
  nomDeLAction: z.string().trim().min(1, 'Indiquez le nom de l’action'),
  domaine: z.array(LINK_VALUE).min(1, 'Choisissez un domaine').max(1),
  points: z.number().nullable(),
  cible: z.string().min(1, 'Choisissez la cible'),
  ordreDAffichage: z.number().nullable(),
  unite: z.string(),
  quantiteDemandee: z.boolean(),
  detail: z.string(),
})

export type ActionsFormValues = z.infer<typeof formSchema>

/** The keys an edit may write. A read-only field is never among them. */
const UPDATE_KEYS = [
  'nomDeLAction',
  'domaine',
  'points',
  'cible',
  'ordreDAffichage',
  'unite',
  'quantiteDemandee',
  'detail',
] as const

const EMPTY_VALUES: ActionsFormValues = {
  nomDeLAction: '',
  domaine: [],
  points: null,
  cible: '',
  ordreDAffichage: null,
  unite: '',
  quantiteDemandee: false,
  detail: '',
}

/** Exported for a route that loads the record itself, so the form starts with it. */
export const loadRecord = createServerFn()
  .validator(z.object({ recordId: z.string().min(1) }))
  .handler(async ({ data }) => ds.get(recordQuery, { id: data.recordId }))

/** An empty field is left out, so the server applies its default. */
const createRecord = createServerFn({ method: 'POST' })
  .validator(formSchema)
  .handler(async ({ data: values }) => {
    return ds.create(createMutation, {
      data: {
        ...(values.nomDeLAction === ''
          ? {}
          : { nomDeLAction: values.nomDeLAction }),
        ...(values.domaine[0] === undefined
          ? {}
          : { domaine: { id: values.domaine[0].id } }),
        ...(values.points === null ? {} : { points: values.points }),
        ...(values.cible === ''
          ? {}
          : {
              cible: choiceIn(
                await ds.choices(createMutation, 'cible'),
                values.cible,
              ),
            }),
        ...(values.ordreDAffichage === null
          ? {}
          : { ordreDAffichage: values.ordreDAffichage }),
        ...(values.unite === '' ? {} : { unite: values.unite }),
        ...(values.quantiteDemandee
          ? { quantiteDemandee: values.quantiteDemandee }
          : {}),
        ...(values.detail === '' ? {} : { detail: values.detail }),
      },
    })
  })

/** Only the fields that changed. A cleared one writes null. */
const updateRecord = createServerFn({ method: 'POST' })
  .validator(
    z.object({
      recordId: z.string().min(1),
      values: formSchema,
      dirty: z.array(z.enum(UPDATE_KEYS)),
    }),
  )
  .handler(async ({ data: { recordId, values, dirty } }) => {
    const changed = new Set<string>(dirty)
    return ds.update(updateMutation, {
      id: recordId,
      data: {
        ...(changed.has('nomDeLAction')
          ? {
              nomDeLAction:
                values.nomDeLAction === '' ? null : values.nomDeLAction,
            }
          : {}),
        ...(changed.has('domaine')
          ? {
              domaine:
                values.domaine[0] === undefined
                  ? null
                  : { id: values.domaine[0].id },
            }
          : {}),
        ...(changed.has('points') ? { points: values.points } : {}),
        ...(changed.has('cible')
          ? {
              cible:
                values.cible === ''
                  ? null
                  : choiceIn(
                      await ds.choices(updateMutation, 'cible'),
                      values.cible,
                    ),
            }
          : {}),
        ...(changed.has('ordreDAffichage')
          ? { ordreDAffichage: values.ordreDAffichage }
          : {}),
        ...(changed.has('unite')
          ? { unite: values.unite === '' ? null : values.unite }
          : {}),
        ...(changed.has('quantiteDemandee')
          ? { quantiteDemandee: values.quantiteDemandee }
          : {}),
        ...(changed.has('detail')
          ? { detail: values.detail === '' ? null : values.detail }
          : {}),
      },
    })
  })

/** Exported for a list's row menu, whose Delete is this same write. */
export const deleteRecord = createServerFn({ method: 'POST' })
  .validator(z.object({ recordId: z.string().min(1) }))
  .handler(async ({ data }) => {
    await ds.delete(deleteMutation, { id: data.recordId })
  })

const domaineOptions = defineQuery({
  id: 'formOptionsActionsDomaine',
  datasourceId: '27f12a61-5d8e-4d71-a720-9b252710e64e',
  fields: { label: 'XzmXB' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const domaineSearch = createServerFn()
  .validator(z.object({ query: z.string(), offset: z.number().int().min(0) }))
  .handler(({ data }) =>
    ds.options(domaineOptions, {
      label: 'label',
      term: data.query,
      offset: data.offset,
      limit: 25,
    }),
  )

/** Each select's choices as the field holds them now. */
const loadChoices = createServerFn().handler(async () => ({
  cible: await ds.choices(recordQuery, 'cible'),
}))

export type LoadedRecord = NonNullable<Awaited<ReturnType<typeof loadRecord>>>

function toValues(record: LoadedRecord): ActionsFormValues {
  return {
    nomDeLAction: record.fields.nomDeLAction ?? '',
    domaine:
      record.fields.domaine === null
        ? []
        : [
            {
              id: record.fields.domaine.id,
              label: fieldText(record.fields.domaine.label),
            },
          ],
    points: record.fields.points ?? null,
    cible: record.fields.cible?.id ?? '',
    ordreDAffichage: record.fields.ordreDAffichage ?? null,
    unite: record.fields.unite ?? '',
    quantiteDemandee: record.fields.quantiteDemandee,
    detail: record.fields.detail ?? '',
  }
}

/**
 * The words of the create form's submit and its dialog's title, for a page that names its action its own way.
 * Edit keeps its own words, since a host often mounts one dialog for both.
 */
export type ActionsFormLabels = {
  /** The dialog's title. "New action" when left out. */
  title?: string
  /** The submit. "Create action" when left out. */
  submit?: string
  /** The submit while it saves. "Creating…" when left out. */
  pending?: string
}

type FormProps = {
  mode: 'create' | 'edit'
  /** Create only: words for this page only. Pass them here, so the other pages with this form keep theirs. */
  labels?: ActionsFormLabels
  /** Edit mode needs this or `loaded`. */
  recordId?: string
  /** Edit only: the record a route loader already read, so the form does not read it again. */
  loaded?: LoadedRecord
  /** Values to start from: over the empty form on create. On edit, set over the record's and saved as changes. */
  defaults?: Partial<ActionsFormValues>
  /** Called with the saved record instead of reloading the page's data. */
  onSaved?: (record: { id: string }) => void | Promise<void>
  /** Edit only: shows Delete, and is called once the record is gone, so the host can leave. */
  onDeleted?: () => void | Promise<void>
  /** The field the form scrolls to and focuses once it shows, such as the note a move asks for. */
  focusField?: keyof ActionsFormValues
  /** Shows Cancel when given. */
  onCancel?: () => void
  /** Tells a host when there is something to lose, for a discard prompt. */
  onDirtyChange?: (dirty: boolean) => void
  /** Set by the dialog: reload after saving, as a host with no onSaved expects. */
  reloadWhenSaved?: boolean
}

export function ActionsForm(props: FormProps) {
  const router = useRouter()
  const load = useServerFn(loadRecord)
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'missing' }
    | { status: 'failed' }
    | { status: 'ready'; record: LoadedRecord | null }
  >(
    props.mode === 'create'
      ? { status: 'ready', record: null }
      : props.loaded === undefined
        ? { status: 'loading' }
        : { status: 'ready', record: props.loaded },
  )
  // Bumped by Try again, so the read runs again for the same record.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (props.mode !== 'edit' || props.loaded !== undefined) return
    if (props.recordId === undefined)
      throw new Error(
        'ActionsForm: edit mode needs a recordId or a loaded record',
      )
    let live = true
    setState({ status: 'loading' })
    void load({ data: { recordId: props.recordId } })
      .then((record) => {
        if (live)
          setState(
            record === null
              ? { status: 'missing' }
              : { status: 'ready', record },
          )
      })
      .catch(() => {
        if (live) setState({ status: 'failed' })
      })
    return () => {
      live = false
    }
  }, [props.mode, props.recordId, props.loaded, load, attempt])

  if (state.status === 'loading') return <FormSkeleton />
  if (state.status === 'failed') {
    return (
      <EmptyState
        title="Impossible de charger cette action"
        description="Réessayez dans un instant."
      >
        <Button
          variant="outline"
          onClick={() => setAttempt((count) => count + 1)}
        >
          Réessayer
        </Button>
      </EmptyState>
    )
  }
  if (state.status === 'missing') {
    return (
      <EmptyState
        title="Cette action est introuvable"
        description="Elle a peut-être été supprimée."
      >
        {/* A standalone page has no onCancel, so Close goes back to where the visitor came from, or home. */}
        <Button
          variant="outline"
          onClick={
            props.onCancel ??
            (() =>
              router.history.canGoBack()
                ? router.history.back()
                : void router.navigate({ to: APP_HOME }))
          }
        >
          Fermer
        </Button>
      </EmptyState>
    )
  }
  return <FormBody {...props} record={state.record} />
}

/** One row per field, while an edit loads its record. */
function FormSkeleton() {
  return (
    <div className="space-y-4" aria-busy>
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-14 w-full" />
    </div>
  )
}

function FormBody({
  mode,
  labels = {},
  defaults,
  onSaved,
  onDeleted,
  onCancel,
  onDirtyChange,
  reloadWhenSaved,
  focusField,
  record,
}: FormProps & { record: LoadedRecord | null }) {
  const router = useRouter()
  const create = useServerFn(createRecord)
  const update = useServerFn(updateRecord)
  const remove = useServerFn(deleteRecord)
  const [deleting, setDeleting] = useState(false)
  const domaineSearchFn = useServerFn(domaineSearch)
  const domaineLoad = useCallback(
    (query: string, offset: number) =>
      domaineSearchFn({ data: { query, offset } }),
    [domaineSearchFn],
  )
  const loadChoicesFn = useServerFn(loadChoices)
  const [ready, setReady] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const initial: ActionsFormValues =
    record === null
      ? { ...EMPTY_VALUES, ...defaults }
      : { ...toValues(record), ...defaults }

  const form = useForm({
    defaultValues: initial,
    validators: { onSubmit: formSchema, onBlur: formSchema },
    onSubmit: async ({ value, formApi }) => {
      setErrorMsg('')
      if (
        record === null &&
        value.nomDeLAction.trim() === '' &&
        value.domaine[0] === undefined &&
        value.points === null &&
        value.cible === '' &&
        value.ordreDAffichage === null &&
        value.unite.trim() === '' &&
        !value.quantiteDemandee &&
        value.detail.trim() === ''
      ) {
        setErrorMsg('Renseignez au moins un champ')
        return
      }
      try {
        let saved: { id: string }
        if (record === null) {
          saved = await create({ data: value })
        } else {
          const dirty = UPDATE_KEYS.filter(
            (key) =>
              formApi.getFieldMeta(key)?.isDirty === true ||
              (defaults !== undefined && key in defaults),
          )
          // Nothing changed, so there is nothing to write.
          saved =
            dirty.length === 0
              ? record
              : await update({
                  data: { recordId: record.id, values: value, dirty },
                })
        }
        toast(record === null ? 'Action ajoutée' : 'Modifications enregistrées')
        if (onSaved === undefined || reloadWhenSaved === true)
          await router.invalidate()
        if (onSaved !== undefined) await onSaved(saved)
      } catch (err) {
        // A refusal of the app's own checks is written for the visitor, so it shows. An SDK failure starts with
        // "datasource " and is for developers: the visitor reads a plain line, and the console keeps the cause.
        console.error(err)
        const message = err instanceof Error ? err.message : ''
        setErrorMsg(
          message === '' || message.startsWith('datasource ')
            ? `Impossible d’enregistrer cette action. Réessayez.`
            : message,
        )
      }
    },
  })
  useEffect(() => {
    void loadChoicesFn()
      .then((next) => {
        Object.assign(CHOICES, next)
      })
      .catch(() => toast.error('Impossible de charger les choix'))
      .finally(() => setReady(true))
  }, [loadChoicesFn])
  if (!ready) return <FormSkeleton />

  async function confirmDelete(recordId: string) {
    // Delete only shows when the host passed onDeleted.
    if (onDeleted === undefined)
      throw new Error('confirmDelete needs onDeleted')
    setDeleting(true)
    try {
      await remove({ data: { recordId } })
    } catch {
      setDeleting(false)
      toast.error('Impossible de supprimer cette action')
      return
    }
    // The record is gone. Deleting… stays while the host leaves the page.
    try {
      await onDeleted()
      toast('Action supprimée')
    } catch {
      setDeleting(false)
      toast.error('Action supprimée, mais la page n’a pas pu se fermer')
    }
  }

  const pendingText =
    mode === 'create' ? (labels.pending ?? 'Ajout…') : 'Enregistrement…'
  const submitText =
    mode === 'create' ? (labels.submit ?? 'Ajouter l’action') : 'Enregistrer'

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <form.Subscribe selector={(formState) => formState.isDirty}>
        {(dirty) => (
          <DirtyReporter dirty={dirty} onDirtyChange={onDirtyChange} />
        )}
      </form.Subscribe>
      {focusField === undefined ? null : <FocusOnShow field={focusField} />}
      <form.Subscribe selector={(formState) => formState.isSubmitting}>
        {(submitting) => (
          <fieldset disabled={submitting} className="space-y-6">
            <FieldGroup>
              <form.Field name="nomDeLAction">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="form-nomDeLAction">
                        Nom de l'action{' '}
                        <span aria-hidden="true" className="text-destructive">
                          *
                        </span>
                        <span className="sr-only">(obligatoire)</span>
                      </FieldLabel>
                      <Input
                        type="text"
                        id="form-nomDeLAction"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="domaine">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="form-domaine">
                        Domaine{' '}
                        <span aria-hidden="true" className="text-destructive">
                          *
                        </span>
                        <span className="sr-only">(obligatoire)</span>
                      </FieldLabel>
                      <LinkedRecordPicker
                        id="form-domaine"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        multiple={false}
                        searchable={true}
                        load={domaineLoad}
                        onChange={(next) => field.handleChange(next)}
                      />
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="points">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="form-points">
                        Points{' '}
                        <span aria-hidden="true" className="text-destructive">
                          *
                        </span>
                        <span className="sr-only">(obligatoire)</span>
                      </FieldLabel>
                      <NumberInput
                        id="form-points"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        precision={0}
                        onChange={(next) => field.handleChange(next)}
                      />
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="cible">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="form-cible">
                        Cible{' '}
                        <span aria-hidden="true" className="text-destructive">
                          *
                        </span>
                        <span className="sr-only">(obligatoire)</span>
                      </FieldLabel>
                      <SelectInput
                        id="form-cible"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        options={CHOICES.cible ?? []}
                        clearable={true}
                        onChange={(next) => field.handleChange(next)}
                      />
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="ordreDAffichage">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="form-ordreDAffichage">
                        Ordre d'affichage
                      </FieldLabel>
                      <NumberInput
                        id="form-ordreDAffichage"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        precision={0}
                        onChange={(next) => field.handleChange(next)}
                      />
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="unite">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="form-unite">Unité</FieldLabel>
                      <Input
                        type="text"
                        id="form-unite"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="quantiteDemandee">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id="form-quantiteDemandee"
                          checked={field.state.value}
                          onBlur={field.handleBlur}
                          aria-invalid={invalid}
                          onCheckedChange={(checked) =>
                            field.handleChange(checked === true)
                          }
                        />
                        <FieldLabel htmlFor="form-quantiteDemandee">
                          Quantité demandée
                        </FieldLabel>
                      </div>
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="detail">
                {(field) => {
                  const invalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={invalid}>
                      <FieldLabel htmlFor="form-detail">Détail</FieldLabel>
                      <Textarea
                        id="form-detail"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                      />
                      {invalid ? (
                        <FieldError errors={field.state.meta.errors} />
                      ) : null}
                    </Field>
                  )
                }}
              </form.Field>
            </FieldGroup>
            <FieldError>{errorMsg}</FieldError>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
              {record === null || onDeleted === undefined ? null : (
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        className="text-destructive sm:mr-auto"
                        disabled={deleting}
                      />
                    }
                  >
                    {deleting ? 'Suppression…' : 'Supprimer'}
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Supprimer cette action ?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Cette action sera supprimée définitivement.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={() => void confirmDelete(record.id)}
                      >
                        Supprimer
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              {onCancel === undefined ? null : (
                <Button type="button" variant="outline" onClick={onCancel}>
                  Annuler
                </Button>
              )}
              <Button type="submit" disabled={submitting}>
                {submitting ? pendingText : submitText}
              </Button>
            </div>
          </fieldset>
        )}
      </form.Subscribe>
    </form>
  )
}

/**
 * Scrolls to `field` and puts the cursor in it once the form's inputs are on the page. A control drawn as a
 * group has an id on its label only, so its first input takes the focus.
 */
function FocusOnShow({ field }: { field: keyof ActionsFormValues }) {
  useEffect(() => {
    const target =
      document.getElementById(`form-${field}`) ??
      document
        .getElementById(`form-${field}-label`)
        ?.parentElement?.querySelector<HTMLElement>('input, textarea, button')
    target?.scrollIntoView({ block: 'center' })
    target?.focus()
  }, [field])
  return null
}

function DirtyReporter({
  dirty,
  onDirtyChange,
}: {
  dirty: boolean
  onDirtyChange?: (dirty: boolean) => void
}) {
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange])
  return null
}

/** The form in a centred dialog. Closing with unsaved changes asks first. Delete closes it before the host's onDeleted. */
export function ActionsFormDialog({
  open,
  onOpenChange,
  onDeleted,
  ...props
}: Omit<FormProps, 'onCancel' | 'onDirtyChange' | 'reloadWhenSaved'> & {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [dirty, setDirty] = useState(false)
  const [confirming, setConfirming] = useState(false)

  function requestClose() {
    if (dirty) setConfirming(true)
    else onOpenChange(false)
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}
      >
        <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {props.mode === 'create'
                ? (props.labels?.title ?? 'Nouvelle action')
                : 'Modifier l’action'}
            </DialogTitle>
          </DialogHeader>
          {open ? (
            <ActionsForm
              {...props}
              onDirtyChange={setDirty}
              onCancel={requestClose}
              reloadWhenSaved={props.onSaved === undefined}
              onSaved={async (record) => {
                setDirty(false)
                // Close first, then onSaved. A board drop waiting on this form is cleared by onSaved before the close re-renders,
                // so the close does not cancel it.
                onOpenChange(false)
                await props.onSaved?.(record)
              }}
              onDeleted={
                onDeleted &&
                (async () => {
                  setDirty(false)
                  onOpenChange(false)
                  await onDeleted()
                })
              }
            />
          ) : null}
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Abandonner les modifications ?"
        description="Ce que vous avez saisi sera perdu."
        confirmLabel="Abandonner"
        cancelLabel="Continuer à modifier"
        onConfirm={() => {
          setConfirming(false)
          setDirty(false)
          onOpenChange(false)
        }}
      />
    </>
  )
}
