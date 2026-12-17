import { useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'
import {
  SelectionPicker,
  type SelectionOption,
} from '#/components/SelectionPicker.tsx'
import { Button } from '#/components/ui/button.tsx'
import { Separator } from '#/components/ui/separator.tsx'
import { Skeleton } from '#/components/ui/skeleton.tsx'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  title: 'Trophée Engagement | Sélection',
  description:
    'Choisissez votre club ou votre manifestation pour déposer vos actions au Trophée Engagement.',
})

const IDENTITY_KEY = 'trophee-identite'

type Identity = { type: 'club' | 'manifestation'; id: string; name: string }

function parseIdentity(raw: string | null): Identity | null {
  if (raw === null) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return null
    if (!('type' in value && 'id' in value && 'name' in value)) return null
    const { type, id, name } = value
    if (type !== 'club' && type !== 'manifestation') return null
    if (typeof id !== 'string' || typeof name !== 'string') return null
    return { type, id, name }
  } catch {
    return null
  }
}

export const Route = createFileRoute('/_public/_section/selection/')({
  beforeLoad: guardRoute(pageSettings),
  head: pageHead(pageSettings),
  component: SelectionPage,
})

function SelectionPage() {
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const [stored, setStored] = useState<Identity | null>(null)
  const [club, setClub] = useState<SelectionOption | null>(null)
  const [manifestation, setManifestation] = useState<SelectionOption | null>(
    null,
  )
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStored(parseIdentity(window.localStorage.getItem(IDENTITY_KEY)))
    setReady(true)
  }, [])

  function pickClub(option: SelectionOption | null) {
    setClub(option)
    if (option !== null) setManifestation(null)
    setError(null)
  }

  function pickManifestation(option: SelectionOption | null) {
    setManifestation(option)
    if (option !== null) setClub(null)
    setError(null)
  }

  function submit() {
    const identity: Identity | null = club
      ? { type: 'club', id: club.value, name: club.label }
      : manifestation
        ? {
            type: 'manifestation',
            id: manifestation.value,
            name: manifestation.label,
          }
        : null
    if (identity === null) {
      setError('Choisissez votre club ou votre manifestation avant de valider.')
      return
    }
    window.localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity))
    navigate({ to: '/domaines' })
  }

  return (
    <div className="flex flex-col gap-8 py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-primary sm:text-4xl">
          Trophée Engagement
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Choisissez votre club ou votre manifestation pour déposer vos actions.
        </p>
      </header>

      {!ready ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : stored !== null ? (
        <section className="flex flex-col gap-4 rounded-xl border bg-card p-6 text-card-foreground">
          <p className="text-lg">
            Vous déposez pour :{' '}
            <strong className="text-primary">{stored.name}</strong>
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              render={<Link to="/domaines" />}
              nativeButton={false}
            >
              Continuer
            </Button>
            <Button size="lg" variant="outline" onClick={() => setStored(null)}>
              Changer
            </Button>
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-6 rounded-xl border bg-card p-6 text-card-foreground">
          <SelectionPicker
            id="selection-club"
            label="Sélectionnez votre club"
            kind="club"
            selected={club}
            onSelect={pickClub}
          />
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Separator className="flex-1" />
            <span>ou</span>
            <Separator className="flex-1" />
          </div>
          <SelectionPicker
            id="selection-manifestation"
            label="Ou sélectionnez votre manifestation"
            kind="manifestation"
            selected={manifestation}
            onSelect={pickManifestation}
          />
          {error !== null ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button size="lg" className="w-full" onClick={submit}>
            Valider
          </Button>
        </section>
      )}
    </div>
  )
}
