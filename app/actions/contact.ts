'use server'

import { after } from 'next/server'
import { sql } from '@/lib/db'
import { isValidAlgerianMobile, normalizePhone } from '@/lib/format'
import { notifyContact } from '@/lib/notify'

export type ContactState = { ok: boolean; error?: 'name' | 'phone' | 'message' | 'server' }

function field(form: FormData, key: string, max: number) {
  return String(form.get(key) ?? '').trim().slice(0, max)
}

export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  if (field(form, 'website', 100)) return { ok: true }

  const name = field(form, 'name', 160)
  const phone = normalizePhone(field(form, 'phone', 30))
  const email = field(form, 'email', 200) || null
  const subject = field(form, 'subject', 200) || null
  const message = field(form, 'message', 3000)

  if (name.length < 2) return { ok: false, error: 'name' }
  if (!isValidAlgerianMobile(phone)) return { ok: false, error: 'phone' }
  if (message.length < 5) return { ok: false, error: 'message' }

  try {
    await sql`INSERT INTO contact_messages (name, phone, email, subject, message) VALUES (${name}, ${phone}, ${email}, ${subject}, ${message})`
  } catch (error) {
    console.error('submitContact failed', error)
    return { ok: false, error: 'server' }
  }

  after(() => notifyContact({ name, phone, email, subject, message }))
  return { ok: true }
}
