import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const COOKIE = 'admin_session'
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7

function secret() {
  const password = process.env.ADMIN_PASSWORD
  if (!password) return null
  return createHash('sha256').update(`heat-press-admin:${password}`).digest()
}

function sign(payload: string, key: Buffer) {
  return createHmac('sha256', key).update(payload).digest('hex')
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  return ab.length === bb.length && timingSafeEqual(ab, bb)
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD)
}

export function verifyPassword(candidate: string) {
  const password = process.env.ADMIN_PASSWORD
  if (!password) return false
  const a = createHash('sha256').update(candidate).digest('hex')
  const b = createHash('sha256').update(password).digest('hex')
  return safeEqual(a, b)
}

export async function createAdminSession() {
  const key = secret()
  if (!key) return
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS
  const value = `${expires}.${sign(String(expires), key)}`
  const isDev = process.env.NODE_ENV === 'development'
  const store = await cookies()
  store.set(COOKIE, value, {
    httpOnly: true,
    secure: true,
    sameSite: isDev ? 'none' : 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  })
}

export async function destroyAdminSession() {
  const store = await cookies()
  store.delete(COOKIE)
}

export async function isAdmin() {
  const key = secret()
  if (!key) return false
  const store = await cookies()
  const value = store.get(COOKIE)?.value
  if (!value) return false
  const [expires, signature] = value.split('.')
  if (!expires || !signature) return false
  if (Number(expires) < Date.now() / 1000) return false
  return safeEqual(signature, sign(expires, key))
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login')
}
