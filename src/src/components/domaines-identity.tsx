import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { z } from 'zod'
import { Button } from '#/components/ui/button.tsx'

const IDENTITY_KEY = 'trophee-identite'

const IdentitySchema = z.object({
  type: z.enum(['club', 'manifestation']),
  id: z.string(),
  name: z.string(),
})

export type TropheeIdentity = z.infer<typeof IdentitySchema>

function readIdentity(): TropheeIdentity | null {
  try {
    const parsed = IdentitySchema.safeParse(
      JSON.parse(window.localStorage.getItem(IDENTITY_KEY) ?? 'null'),
    )
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

/**
 * The identity picked on /selection. Undefined until the browser has read it, null when none is stored,
 * and then the visitor goes to /selection.
 */
export function useTropheeIdentity(): TropheeIdentity | null | undefined {
  const navigate = useNavigate()
  const [identity, setIdentity] = useState<TropheeIdentity | null | undefined>(
    undefined,
  )

  useEffect(() => {
    const stored = readIdentity()
    setIdentity(stored)
    if (stored === null) void navigate({ to: '/selection' })
  }, [navigate])

  return identity
}

/** The line at the top of the page: who the visitor files for, and a way to change it. */
export function IdentityBar({ identity }: { identity: TropheeIdentity }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b py-3">
      <p className="text-sm">
        Vous déposez pour :{' '}
        <span className="font-semibold">{identity.name}</span>
      </p>
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link to="/selection" />}
      >
        Changer
      </Button>
    </div>
  )
}
