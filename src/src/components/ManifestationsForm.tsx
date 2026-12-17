import { useEffect, useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { defineMutation, defineQuery } from '#/vendor/softr/index.js'
import { ds } from '#/server/sdk-server'
import { toast } from 'sonner'
import { Button } from '#/components/ui/button.tsx'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog.tsx'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field.tsx'
import { Input } from '#/components/ui/input.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'

/**
 * Create or rename one manifestation: its name is the only field the table has to fill in. Delete is the
 * list's own row menu, through `deleteRecord`.
 */

const recordQuery = defineQuery({
  id: 'formLoadManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  fields: { nomDeLaManifestation: '7YelN' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const createMutation = defineMutation({
  id: 'formCreateManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  operation: 'create',
  fields: { nomDeLaManifestation: '7YelN' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const updateMutation = defineMutation({
  id: 'formUpdateManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  operation: 'update',
  fields: { nomDeLaManifestation: '7YelN' },
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

const deleteMutation = defineMutation({
  id: 'formDeleteManifestations',
  datasourceId: '5d2ac1d9-76c0-413f-9598-f298fe489ba8',
  operation: 'delete',
  permissions: { userGroupTypes: ['LOGGED_IN_USERS'] },
})

export type ManifestationsFormValues = { nomDeLaManifestation: string }

const NameSchema = z.object({
  name: z.string().trim().min(1, 'Indiquez le nom de la manifestation'),
})

const loadName = createServerFn()
  .validator(z.object({ recordId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const record = await ds.get(recordQuery, { id: data.recordId })
    return record === null ? null : (record.fields.nomDeLaManifestation ?? '')
  })

const createRecord = createServerFn({ method: 'POST' })
  .validator(NameSchema)
  .handler(async ({ data }) => {
    return ds.create(createMutation, {
      data: { nomDeLaManifestation: data.name },
    })
  })

const updateRecord = createServerFn({ method: 'POST' })
  .validator(NameSchema.extend({ recordId: z.string().min(1) }))
  .handler(async ({ data }) => {
    return ds.update(updateMutation, {
      id: data.recordId,
      data: { nomDeLaManifestation: data.name },
    })
  })

/** Exported for the list's row menu, whose Delete is this same write. */
export const deleteRecord = createServerFn({ method: 'POST' })
  .validator(z.object({ recordId: z.string().min(1) }))
  .handler(async ({ data }) => {
    await ds.delete(deleteMutation, { id: data.recordId })
  })

type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'create' | 'edit'
  recordId?: string
  defaults?: Partial<ManifestationsFormValues>
  /** Edit only: called with the saved record, instead of reloading the page's data. */
  onSaved?: (record: { id: string }) => void | Promise<void>
  onDeleted?: () => void | Promise<void>
}

export function ManifestationsFormDialog(props: DialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {props.mode === 'create'
              ? 'Nouvelle manifestation'
              : 'Modifier la manifestation'}
          </DialogTitle>
        </DialogHeader>
        {props.open ? (
          <NameForm
            key={`${props.mode}-${props.recordId ?? 'new'}`}
            mode={props.mode}
            recordId={props.recordId}
            initialName={props.defaults?.nomDeLaManifestation ?? ''}
            onClose={() => props.onOpenChange(false)}
            onSaved={props.onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function NameForm({
  mode,
  recordId,
  initialName,
  onClose,
  onSaved,
}: {
  mode: 'create' | 'edit'
  recordId: string | undefined
  initialName: string
  onClose: () => void
  onSaved: DialogProps['onSaved']
}) {
  const router = useRouter()
  const load = useServerFn(loadName)
  const create = useServerFn(createRecord)
  const update = useServerFn(updateRecord)
  const [name, setName] = useState(initialName)
  const [loading, setLoading] = useState(mode === 'edit')
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState('')

  useEffect(() => {
    if (mode !== 'edit' || recordId === undefined) return
    let live = true
    void load({ data: { recordId } })
      .then((current) => {
        if (!live) return
        setName(current ?? '')
        setLoading(false)
      })
      .catch(() => {
        if (!live) return
        setFailure('Impossible de charger cette manifestation.')
        setLoading(false)
      })
    return () => {
      live = false
    }
  }, [mode, recordId, load])

  const missing = name.trim() === ''

  async function submit() {
    setTouched(true)
    if (missing) return
    setSaving(true)
    setFailure('')
    try {
      if (mode === 'edit' && recordId !== undefined) {
        const saved = await update({ data: { recordId, name } })
        toast('Modifications enregistrées')
        onClose()
        if (onSaved === undefined) await router.invalidate()
        else await onSaved(saved)
      } else {
        await create({ data: { name } })
        toast('Manifestation ajoutée')
        onClose()
        await router.invalidate()
      }
    } catch (error) {
      console.error(error)
      setFailure('Impossible d’enregistrer cette manifestation. Réessayez.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Skeleton className="h-24 w-full" />

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void submit()
      }}
    >
      <FieldGroup>
        <Field data-invalid={touched && missing ? true : undefined}>
          <FieldLabel htmlFor="form-nomDeLaManifestation">
            <span>
              Nom de la manifestation
              <span aria-hidden="true" className="text-destructive">
                {' '}
                *
              </span>
              <span className="sr-only"> (obligatoire)</span>
            </span>
          </FieldLabel>
          <Input
            id="form-nomDeLaManifestation"
            value={name}
            autoFocus
            aria-invalid={touched && missing ? true : undefined}
            onBlur={() => setTouched(true)}
            onChange={(event) => setName(event.target.value)}
          />
          {touched && missing ? (
            <FieldError>Indiquez le nom de la manifestation</FieldError>
          ) : null}
        </Field>
        {failure === '' ? null : (
          <p role="alert" className="text-sm text-destructive">
            {failure}
          </p>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" disabled={saving}>
            {saving
              ? 'Enregistrement…'
              : mode === 'create'
                ? 'Ajouter la manifestation'
                : 'Enregistrer'}
          </Button>
        </DialogFooter>
      </FieldGroup>
    </form>
  )
}
