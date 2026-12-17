import { useActionState } from 'react'
import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { MailCheck } from 'lucide-react'
import { z } from 'zod'
import { definePage, guardRoute, pageHead } from '#/vendor/softr/index.js'
import { auth } from '#/server/sdk-server'
import { AuthCard, StatusCard } from '#/components/auth.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field.tsx'
import { Input } from '#/components/ui/input.tsx'
import { Spinner } from '#/components/ui/spinner.tsx'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  title: 'Mot de passe oublié',
  description: 'Recevez un lien par email pour choisir votre mot de passe.',
})

export const Route = createFileRoute('/_auth/forgot-password')({
  validateSearch: z.object({ email: z.string().optional() }),
  beforeLoad: guardRoute(pageSettings),
  loader: async ({ parentMatchPromise }) => {
    const { loaderData: options } = await parentMatchPromise
    if (!options?.password) throw notFound()
  },
  head: pageHead(pageSettings),
  component: ForgotPassword,
})

const sendResetLink = createServerFn({ method: 'POST' })
  .validator(z.object({ email: z.string() }))
  .handler(async ({ data }) => {
    const result = await auth.requestPasswordReset(data)
    if (!result.success) {
      switch (result.error.code) {
        case 'tooManyAttempts':
          return {
            message: 'Trop de tentatives. Réessayez dans quelques minutes.',
          }
        case 'invalidDetails':
          return { message: 'Adresse email invalide.' }
        default:
          return { message: "Impossible d'envoyer le lien. Réessayez." }
      }
    }
    // The answer is the same whether or not the address has an account.
    return { message: null }
  })

function ForgotPassword() {
  const { email } = Route.useSearch()
  const submit = useServerFn(sendResetLink)
  const [state, action, pending] = useActionState<
    { sent: string | null; error: string | null },
    FormData
  >(
    async (_previous, fields) => {
      const typed = String(fields.get('email'))
      const answer = await submit({ data: { email: typed } })
      if (answer.message !== null) return { sent: null, error: answer.message }
      return { sent: typed, error: null }
    },
    { sent: null, error: null },
  )

  if (state.sent !== null) {
    return (
      <StatusCard
        icon={<MailCheck />}
        title="Vérifiez votre boîte mail"
        description={`Si un compte existe pour ${state.sent}, un lien pour choisir votre mot de passe vient de lui être envoyé.`}
      >
        <Button
          variant="outline"
          className="w-full"
          nativeButton={false}
          render={<Link to="/login" />}
        >
          Retour à la connexion
        </Button>
      </StatusCard>
    )
  }

  return (
    <AuthCard
      title="Définir mon mot de passe"
      description="Indiquez votre adresse email : nous vous envoyons un lien pour choisir votre mot de passe."
    >
      <form action={action}>
        <FieldGroup>
          <Field data-invalid={state.error ? true : undefined}>
            <FieldLabel htmlFor="email">Adresse email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={email}
              autoComplete="email"
              autoFocus
              aria-invalid={state.error ? true : undefined}
              required
            />
            <FieldError>{state.error}</FieldError>
          </Field>
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner data-icon="inline-start" /> : null}
            Envoyer le lien
          </Button>
          <Button
            variant="ghost"
            nativeButton={false}
            render={<Link to="/login" />}
          >
            Retour à la connexion
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
