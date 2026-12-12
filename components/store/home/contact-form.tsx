'use client'

import { useActionState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLang } from '@/components/providers/lang-provider'
import { submitContact, type ContactState } from '@/app/actions/contact'

const inputClass =
  'h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive'

export function ContactForm() {
  const { t } = useLang()
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { ok: false })

  if (state.ok) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle2 className="size-10 text-success" aria-hidden="true" />
        <p className="font-semibold">{t.contact.sent}</p>
      </div>
    )
  }

  const errorText =
    state.error === 'name'
      ? t.cart.errors.name
      : state.error === 'phone'
        ? t.cart.errors.phone
        : state.error === 'message'
          ? t.contact.message
          : state.error === 'server'
            ? t.cart.errors.server
            : null

  return (
    <form action={action} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5" noValidate>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.contact.name}
          <input name="name" required autoComplete="name" className={inputClass} aria-invalid={state.error === 'name'} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.contact.phone}
          <input
            name="phone"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            dir="ltr"
            placeholder="06XXXXXXXX"
            className={inputClass}
            aria-invalid={state.error === 'phone'}
          />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.contact.email}
          <input name="email" type="email" autoComplete="email" dir="ltr" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.contact.subject}
          <select name="subject" className={inputClass} defaultValue={t.contact.subjects[0]}>
            {t.contact.subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t.contact.message}
        <textarea
          name="message"
          required
          rows={4}
          className={`${inputClass} h-auto py-2 leading-relaxed`}
          aria-invalid={state.error === 'message'}
        />
      </label>
      {errorText && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {errorText}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="h-11 font-bold">
        {pending ? t.contact.sending : t.contact.send}
      </Button>
    </form>
  )
}
