import { createServerFn } from '@tanstack/react-start'
import { initialSoftrContext } from '#/vendor/softr/index.js'

/** Les façons de se connecter : seulement l'email et le mot de passe de l'administrateur. */
export const AUTH_OPTIONS = {
  password: true,
  emailCode: false,
  magicLink: false,
  google: null,
  sso: null,
  signUp: false,
  strongPasswords: false,
}

/** Le contexte de chaque page : le visiteur (l'administrateur connecté, ou personne) et la mise en forme. */
export const getAppContext = createServerFn({ method: 'GET' }).handler(async () => {
  const { sessionEmail } = await import('#/server/session.ts')
  const { getRequestUrl } = await import('@tanstack/react-start/server')
  const email = await sessionEmail()
  const base = initialSoftrContext()
  const { origin } = getRequestUrl({ xForwardedProto: true })
  return {
    ...base,
    formatting: { ...base.formatting, language: 'fr' },
    origin,
    user:
      email === null
        ? null
        : {
            id: 'administrateur',
            email,
            fullName: 'Administrateur Ligue',
            avatarUrl: null,
            avatarEditable: false,
            properties: {},
            userGroupIds: [] as never[],
          },
  }
})
