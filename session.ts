import { deleteCookie, getCookie, setCookie } from '@tanstack/react-start/server'

/**
 * Session de l'administrateur : un cookie signé (HMAC-SHA256) avec SESSION_SECRET. Le mot de passe attendu
 * est ADMIN_PASSWORD. ADMIN_EMAIL, si elle existe, restreint la connexion à cette adresse.
 */

const COOKIE = 'trophee_session'
const MAX_AGE = 60 * 60 * 24 * 7
const encoder = new TextEncoder()

function secret(): string {
  const value = process.env.SESSION_SECRET
  if (!value) throw new Error('SESSION_SECRET est absente.')
  return value
}

async function hmac(text: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(text))
  return Array.from(new Uint8Array(signature), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function emailAllowed(email: string): boolean {
  const wanted = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  return !wanted || email.trim().toLowerCase() === wanted
}

export async function checkPassword(password: string): Promise<boolean> {
  const expected = process.env.ADMIN_PASSWORD
  if (!expected) return false
  return safeEqual(await hmac(`pw:${password}`), await hmac(`pw:${expected}`))
}

export async function createSession(email: string): Promise<void> {
  const payload = Buffer.from(
    JSON.stringify({ e: email.trim().toLowerCase(), x: Date.now() + MAX_AGE * 1000 }),
    'utf8',
  ).toString('base64url')
  const signature = await hmac(payload)
  setCookie(COOKIE, `${payload}.${signature}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  })
}

export function endSession(): void {
  deleteCookie(COOKIE, { path: '/' })
}

/** L'adresse de l'administrateur connecté, ou null. */
export async function sessionEmail(): Promise<string | null> {
  const raw = getCookie(COOKIE)
  if (!raw) return null
  const [payload, signature] = raw.split('.')
  if (!payload || !signature) return null
  if (!safeEqual(await hmac(payload), signature)) return null
  try {
    const { e, x } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    return typeof e === 'string' && typeof x === 'number' && x > Date.now() ? e : null
  } catch {
    return null
  }
}
