import { useEffect, useId, useState } from 'react'
import type { FormEvent } from 'react'
import { AttachmentInput } from '#/components/fields/AttachmentInput.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import { Button } from '#/components/ui/button.tsx'
import { Input } from '#/components/ui/input.tsx'
import { Label } from '#/components/ui/label.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { Spinner } from '#/components/ui/spinner.tsx'
import { Textarea } from '#/components/ui/textarea.tsx'
import { useFileUpload } from '#/lib/use-file-upload.ts'
import {
  domainesDepotCreate,
  loadDomaineActions,
  submitDepot,
} from '#/server/domaines.ts'
import type { ActionView, Kind } from '#/server/domaines.ts'

type Action = ActionView

const CONFIRMATION =
  'Votre justificatif a bien été transmis, il sera validé par la Ligue Auvergne Rhône Alpes de triathlon.'

/** The actions of one domain for the visitor's identity, each with its own form to file a Dépôt. */
export function DomaineActions({
  domaineId,
  domaineSlug,
  domaineNom,
  kind,
  identityId,
  identityName,
}: {
  domaineId: string
  domaineSlug: string
  domaineNom: string
  kind: Kind
  identityId: string
  identityName: string
}) {
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'ready'; actions: Action[] }
  >({
    status: 'loading',
  })

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })
    loadDomaineActions({ data: { domaineId, domaineSlug, kind } })
      .then((actions) => {
        if (active) setState({ status: 'ready', actions })
      })
      .catch(() => {
        if (active) setState({ status: 'error' })
      })
    return () => {
      active = false
    }
  }, [domaineId, domaineSlug, kind])

  if (state.status === 'loading') {
    return (
      <div className="grid gap-4" aria-busy="true">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <p role="alert" className="text-sm text-destructive">
        Impossible de charger les actions. Réessayez dans un instant.
      </p>
    )
  }

  if (state.actions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Aucune action pour ce domaine et votre type d'identité pour le moment.
      </p>
    )
  }

  return (
    <div className="grid gap-4">
      {state.actions.map((action) => (
        <ActionCard
          key={action.id}
          action={action}
          kind={kind}
          identityId={identityId}
          identityName={identityName}
          domaineNom={domaineNom}
        />
      ))}
    </div>
  )
}

function ActionCard({
  action,
  kind,
  identityId,
  identityName,
  domaineNom,
}: {
  action: Action
  kind: Kind
  identityId: string
  identityName: string
  domaineNom: string
}) {
  const uid = useId()
  const [nom, setNom] = useState('')
  const [quantite, setQuantite] = useState('')
  const [commentaire, setCommentaire] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fichiers = useFileUpload(domainesDepotCreate)
  const photos = useFileUpload(domainesDepotCreate)

  const points = action.fields.points ?? 0
  const unite = action.fields.unite ?? ''
  const detail = action.fields.detail ?? ''
  const quantiteDemandee = action.fields.quantiteDemandee === true
  const busy = sending || fichiers.isUploading || photos.isUploading

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setSending(true)
    setError(null)
    const parsed = Number.parseInt(quantite, 10)
    const termines = [...fichiers.files, ...photos.files].filter(
      (file) => file.status === 'done',
    )
    if (termines.some((file) => typeof file.url !== 'string' || file.url === '')) {
      setError(
        'L’envoi d’un fichier n’a pas abouti (le serveur de fichiers ne répond pas). Retirez-le puis réessayez, ou contactez la Ligue.',
      )
      setSending(false)
      return
    }
    try {
      await submitDepot({
        data: {
          kind,
          identityId,
          identityName,
          domaineNom,
          actionId: action.id,
          nom,
          quantite: quantiteDemandee && !Number.isNaN(parsed) ? parsed : null,
          commentaire,
          fichiers: fichiers.files.filter((file) => file.status === 'done'),
          photos: photos.files.filter((file) => file.status === 'done'),
        },
      })
      setSent(true)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Le dépôt n’a pas pu être envoyé.',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="grid gap-4 rounded-xl border p-4 sm:p-6">
      <div className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="text-base">
            {points} {unite}
          </Badge>
        </div>
        <h2 className="text-xl font-semibold">
          {action.fields.nomDeLAction ?? ''}
        </h2>
        {detail === '' ? null : (
          <p className="text-sm text-muted-foreground">{detail}</p>
        )}
      </div>

      {sent ? (
        <p role="status" className="text-base font-medium">
          {CONFIRMATION}
        </p>
      ) : (
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label htmlFor={`${uid}-nom`}>Nom et email du déposant</Label>
            <Input
              id={`${uid}-nom`}
              value={nom}
              required
              disabled={sending}
              onChange={(event) => setNom(event.target.value)}
            />
          </div>

          {quantiteDemandee ? (
            <div className="grid gap-2">
              <Label htmlFor={`${uid}-quantite`}>Quantité</Label>
              <Input
                id={`${uid}-quantite`}
                type="number"
                min={1}
                inputMode="numeric"
                value={quantite}
                required
                disabled={sending}
                onChange={(event) => setQuantite(event.target.value)}
              />
            </div>
          ) : null}

          <div className="grid gap-2">
            <Label htmlFor={`${uid}-fichiers`}>Fichiers justificatifs</Label>
            <AttachmentInput
              id={`${uid}-fichiers`}
              multiple
              upload={fichiers}
              disabled={sending}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor={`${uid}-photos`}>Photos justificatives</Label>
            <AttachmentInput
              id={`${uid}-photos`}
              multiple
              upload={photos}
              accept="image/*"
              disabled={sending}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor={`${uid}-commentaire`}>
              Commentaire (facultatif)
            </Label>
            <Textarea
              id={`${uid}-commentaire`}
              value={commentaire}
              disabled={sending}
              onChange={(event) => setCommentaire(event.target.value)}
            />
          </div>

          {error === null ? null : (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {sending ? <Spinner data-icon="inline-start" /> : null}
            Envoyer
          </Button>
        </form>
      )}
    </section>
  )
}
