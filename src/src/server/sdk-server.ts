/**
 * Remplacement local de l'entrée serveur du SDK : les données viennent de Postgres (store.ts)
 * et la connexion de session.ts. Les fichiers serveur de l'appli n'ont pas changé.
 */
import { ds as store, type StoreRecord } from './store.ts'
import type { ds as sdkDs } from '#/vendor/softr/server.js'
import {
  checkPassword,
  createSession,
  emailAllowed,
  endSession,
  sessionEmail,
  validEmail,
} from './session.ts'

/* ------------------------------------------------------------------ */
/* ds                                                                   */
/* ------------------------------------------------------------------ */

/** `defineQuery` du SDK enveloppe la définition dans `resource` : on la déballe. */
function norm(definition: any): any {
  if (definition && definition.resource) {
    return {
      id: definition.id,
      datasourceId: definition.resource.datasourceId,
      fields: definition.resource.fields ?? {},
      operation: definition.resource.operation,
    }
  }
  return definition
}

/** Une requête réservée aux personnes connectées refuse les visiteurs sans session. */
async function guard(definition: any): Promise<void> {
  const types: string[] = definition?.permissions?.userGroupTypes ?? []
  if (types.includes('NON_LOGGED_IN_USERS')) return
  if ((await sessionEmail()) === null) throw new Error('Connexion requise.')
}

/** Un constructeur de requête dont chaque enchaînement reste protégé : la vérification a lieu à l'exécution. */
function guarded(definition: any, builder: any): any {
  return new Proxy(builder, {
    get(target, key) {
      if (key === 'then') {
        return (resolve: any, reject: any) =>
          guard(definition)
            .then(() => target)
            .then(resolve, reject)
      }
      const value = target[key]
      if (typeof value !== 'function') return value
      return (...args: unknown[]) => {
        const out = value.apply(target, args)
        return out && typeof out.then === 'function' ? guarded(definition, out) : out
      }
    },
  })
}

type ServerDataSource = Pick<
  typeof sdkDs,
  'list' | 'get' | 'export' | 'options' | 'choices' | 'delete'
> & {
  create: (...args: Parameters<typeof sdkDs.create>) => Promise<StoreRecord>
  update: (...args: Parameters<typeof sdkDs.update>) => Promise<StoreRecord>
}

export const ds: ServerDataSource = {
  list: (d: any) => guarded(d, store.list(norm(d))),
  get: (d: any, args: { id: string }) => guarded(d, store.get(norm(d), args)),
  export: (d: any) => guarded(d, store.list(norm(d))),
  async options(d: any, args: any) {
    await guard(d)
    return store.options(norm(d), args)
  },
  async choices(d: any, alias: string) {
    await guard(d)
    return store.choices(norm(d), alias)
  },
  async create(d: any, args: any) {
    await guard(d)
    const record = await store.create(norm(d), args)
    if (!record) throw new Error('L’enregistrement créé est introuvable.')
    return record
  },
  async update(d: any, args: any) {
    await guard(d)
    const record = await store.update(norm(d), args)
    if (!record) throw new Error('L’enregistrement modifié est introuvable.')
    return record
  },
  async delete(d: any, args: any) {
    await guard(d)
    return store.delete(norm(d), args)
  },
}

/* ------------------------------------------------------------------ */
/* auth : un seul compte, l'administrateur de la Ligue                  */
/* ------------------------------------------------------------------ */

const fail = (code: string) => ({ success: false as const, error: { code } })

const authMethods: Record<string, (args?: any) => Promise<any>> = {
  async signInMethod({ email }: { email: string }) {
    if (!validEmail(email)) return fail('invalidDetails')
    if (!emailAllowed(email)) {
      return { success: true, data: { account: 'none', methods: [], passwordSet: false } }
    }
    return { success: true, data: { account: 'active', methods: ['password'], passwordSet: true } }
  },
  async signIn({ email, password }: { email: string; password: string }) {
    if (!validEmail(email) || !emailAllowed(email) || !(await checkPassword(password))) {
      return fail('invalidCredentials')
    }
    await createSession(email)
    return { success: true, data: { status: 'signedIn' } }
  },
  async signOut() {
    endSession()
    return { success: true, data: null }
  },
}

/** Toute autre méthode du SDK (code par email, Google, mot de passe oublié…) répond « non activé ». */
export const auth: any = new Proxy(authMethods, {
  get(target, key) {
    if (typeof key !== 'string' || key === 'then') return undefined
    return target[key] ?? (async () => fail('notEnabled'))
  },
})

/* ------------------------------------------------------------------ */
/* Le reste du SDK serveur, que l'appli n'utilise pas ou pas encore     */
/* ------------------------------------------------------------------ */

function unavailable(name: string): any {
  return new Proxy(
    {},
    {
      get(_, key) {
        if (typeof key !== 'string' || key === 'then') return undefined
        return async () => {
          throw new Error(`${name}.${key} n'est plus disponible.`)
        }
      },
    },
  )
}

export class AiError extends Error {}
export class EmailError extends Error {}
export const ai = unavailable('ai')
export const email = unavailable('email')
export const integration = unavailable('integration')
export const workflow = unavailable('workflow')
export const recordImage = unavailable('recordImage')
export const upload = unavailable('upload')

export const robotsTxt = (..._args: unknown[]) => () =>
  new Response('User-agent: *\nAllow: /\nDisallow: /administration\n', {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })

export const sitemapXml = (..._args: unknown[]) => async () =>
  new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
    { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  )
