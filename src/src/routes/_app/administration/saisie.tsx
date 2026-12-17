import { useEffect, useId, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'
import { CircleCheck } from 'lucide-react'
import { toast } from 'sonner'
import { AttachmentInput } from '#/components/fields/AttachmentInput.tsx'
import { PageHeader } from '#/components/kit/page-header.tsx'
import { SelectionPicker } from '#/components/SelectionPicker.tsx'
import type { SelectionOption } from '#/components/SelectionPicker.tsx'
import { useFileUpload } from '#/lib/use-file-upload.ts'
import { Alert, AlertDescription, AlertTitle } from '#/components/ui/alert.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import { Button } from '#/components/ui/button.tsx'
import { Card, CardContent } from '#/components/ui/card.tsx'
import { Input } from '#/components/ui/input.tsx'
import { Label } from '#/components/ui/label.tsx'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'
import { Spinner } from '#/components/ui/spinner.tsx'
import { Tabs, TabsList, TabsTrigger } from '#/components/ui/tabs.tsx'
import { Textarea } from '#/components/ui/textarea.tsx'
import {
  adminDepotCreate,
  adminLoadActions,
  adminSaisieDepot,
} from '#/server/administration.ts'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['LOGGED_IN_USERS'] },
  title: 'Administration – Saisie pour un club',
})

export const Route = createFileRoute('/_app/administration/saisie')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  component: SaisiePage,
})

type Kind = 'club' | 'manifestation'
type Action = Awaited<ReturnType<typeof adminLoadActions>>[number]

function SaisiePage() {
  const [kind, setKind] = useState<Kind>('club')
  const [identity, setIdentity] = useState<SelectionOption | null>(null)
  // Bumped after each saved deposit: the action part of the form starts again, the club stays.
  const [round, setRound] = useState(0)
  const [done, setDone] = useState<{ name: string; points: number } | null>(
    null,
  )

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-4">
      <PageHeader
        title="Saisie pour un club"
        description="Remplissez un dépôt à la place d’un club ou d’une manifestation. Il est enregistré directement comme validé : les points sont comptés tout de suite."
      />

      <Card>
        <CardContent className="grid gap-5">
          <div className="grid gap-2">
            <Label>Je saisis pour</Label>
            <Tabs
              value={kind}
              onValueChange={(value) => {
                if (value === 'club' || value === 'manifestation') {
                  setKind(value)
                  setIdentity(null)
                  setDone(null)
                }
              }}
            >
              <TabsList>
                <TabsTrigger value="club">Un club</TabsTrigger>
                <TabsTrigger value="manifestation">
                  Une manifestation
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <SelectionPicker
            key={kind}
            id="saisie-identite"
            label={kind === 'club' ? 'Club' : 'Manifestation'}
            kind={kind}
            selected={identity}
            onSelect={(option) => {
              setIdentity(option)
              setDone(null)
            }}
          />
        </CardContent>
      </Card>

      {done === null ? null : (
        <Alert>
          <CircleCheck />
          <AlertTitle>Dépôt enregistré et validé</AlertTitle>
          <AlertDescription>
            {done.points} point{done.points > 1 ? 's' : ''} comptabilisé
            {done.points > 1 ? 's' : ''} pour {done.name}.
          </AlertDescription>
        </Alert>
      )}

      {identity === null ? null : (
        <SaisieForm
          key={`${kind}-${identity.value}-${round}`}
          kind={kind}
          identity={identity}
          onSaved={(result) => {
            setDone(result)
            setRound((current) => current + 1)
          }}
        />
      )}
    </div>
  )
}

function SaisieForm({
  kind,
  identity,
  onSaved,
}: {
  kind: Kind
  identity: SelectionOption
  onSaved: (result: { name: string; points: number }) => void
}) {
  const uid = useId()
  const [actions, setActions] = useState<Action[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [quantite, setQuantite] = useState('')
  const [commentaire, setCommentaire] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fichiers = useFileUpload(adminDepotCreate)
  const photos = useFileUpload(adminDepotCreate)

  useEffect(() => {
    let active = true
    adminLoadActions({ data: { kind } })
      .then((result) => {
        if (active) setActions(result)
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
    return () => {
      active = false
    }
  }, [kind])

  const groups = useMemo(() => {
    const byDomaine = new Map<string, Action[]>()
    for (const action of actions ?? []) {
      byDomaine.set(action.domaine, [
        ...(byDomaine.get(action.domaine) ?? []),
        action,
      ])
    }
    return [...byDomaine.entries()]
  }, [actions])

  const items = (actions ?? []).map((action) => ({
    value: action.id,
    label: `${action.nom} (${action.points} pt${action.points > 1 ? 's' : ''}${action.unite === '' ? '' : ` ${action.unite}`})`,
  }))
  const action = (actions ?? []).find((item) => item.id === actionId) ?? null
  const parsed = Number.parseInt(quantite, 10)
  const quantiteValide = !Number.isNaN(parsed) && parsed >= 1
  const total =
    action === null
      ? 0
      : action.points * (action.quantiteDemandee && quantiteValide ? parsed : 1)
  const busy = sending || fichiers.isUploading || photos.isUploading

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || action === null) return
    if (action.quantiteDemandee && !quantiteValide) {
      setError('Indiquez la quantité (un nombre entier à partir de 1).')
      return
    }
    setSending(true)
    setError(null)
    try {
      const result = await adminSaisieDepot({
        data: {
          kind,
          identityId: identity.value,
          actionId: action.id,
          quantite: action.quantiteDemandee ? parsed : null,
          commentaire,
          fichiers: fichiers.files.filter((file) => file.status === 'done'),
          photos: photos.files.filter((file) => file.status === 'done'),
        },
      })
      toast('Dépôt enregistré et validé')
      onSaved(result)
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Le dépôt n’a pas pu être enregistré. Réessayez.',
      )
      setSending(false)
    }
  }

  if (loadError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Impossible de charger les actions. Rechargez la page dans un instant.
      </p>
    )
  }

  if (actions === null) {
    return (
      <div className="grid gap-3" aria-busy="true">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  return (
    <Card>
      <CardContent>
        <form className="grid gap-5" onSubmit={onSubmit}>
          <div className="grid gap-2">
            <Label htmlFor={`${uid}-action`}>
              <span>
                Action du challenge
                <span aria-hidden="true" className="text-destructive">
                  {' '}
                  *
                </span>
                <span className="sr-only"> (obligatoire)</span>
              </span>
            </Label>
            <Select
              items={items}
              value={actionId}
              onValueChange={(value) => {
                setActionId(value)
                setError(null)
              }}
            >
              <SelectTrigger id={`${uid}-action`} className="w-full">
                <SelectValue placeholder="Choisissez une action" />
              </SelectTrigger>
              <SelectContent>
                {groups.map(([domaine, list]) => (
                  <SelectGroup key={domaine}>
                    <SelectLabel>{domaine}</SelectLabel>
                    {list.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.nom} ({item.points} pt{item.points > 1 ? 's' : ''}
                        {item.unite === '' ? '' : ` ${item.unite}`})
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ))}
              </SelectContent>
            </Select>
            {action === null || action.detail === '' ? null : (
              <p className="text-sm text-muted-foreground">{action.detail}</p>
            )}
          </div>

          {action === null ? null : (
            <>
              {action.quantiteDemandee ? (
                <div className="grid gap-2">
                  <Label htmlFor={`${uid}-quantite`}>
                    <span>
                      Quantité ou valeur à saisir
                      <span aria-hidden="true" className="text-destructive">
                        {' '}
                        *
                      </span>
                      <span className="sr-only"> (obligatoire)</span>
                    </span>
                  </Label>
                  <Input
                    id={`${uid}-quantite`}
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={quantite}
                    disabled={sending}
                    onChange={(event) => setQuantite(event.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    {action.unite === ''
                      ? 'Les points sont multipliés par cette quantité.'
                      : `Unité : ${action.unite}. Les points sont multipliés par cette quantité.`}
                  </p>
                </div>
              ) : null}

              <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
                <Badge>
                  {total} point{total > 1 ? 's' : ''}
                </Badge>
                <span className="text-muted-foreground">
                  seront comptés pour {identity.label}
                </span>
              </div>

              <div className="grid gap-2">
                <Label htmlFor={`${uid}-fichiers`}>
                  Fichiers justificatifs (facultatif)
                </Label>
                <AttachmentInput
                  id={`${uid}-fichiers`}
                  multiple
                  upload={fichiers}
                  disabled={sending}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor={`${uid}-photos`}>
                  Photos justificatives (facultatif)
                </Label>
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
            </>
          )}

          {error === null ? null : (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy || action === null}
          >
            {sending ? <Spinner data-icon="inline-start" /> : null}
            Enregistrer et valider
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
