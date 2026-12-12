import Link from 'next/link'
import { Banknote, Mail, MapPin, Phone } from 'lucide-react'
import type { Dictionary } from '@/lib/i18n'
import type { Lang, PublicSettings } from '@/lib/types'

export function SiteFooter({ t, lang, settings }: { t: Dictionary; lang: Lang; settings: PublicSettings }) {
  const name = lang === 'ar' ? settings.store_name_ar : settings.store_name_fr
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div className="flex flex-col gap-3">
          <p className="text-lg font-bold">{name}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t.footer.tagline}</p>
        </div>
        <ul className="flex flex-col gap-3 text-sm">
          <li className="flex items-center gap-2">
            <Phone className="size-4 text-primary" aria-hidden="true" />
            <a href={`tel:${settings.phone_number}`} className="tabular hover:underline" dir="ltr">
              {settings.phone_number}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <Mail className="size-4 text-primary" aria-hidden="true" />
            <a href={`mailto:${settings.owner_email}`} className="hover:underline">
              {settings.owner_email}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            <span>{lang === 'ar' ? settings.city_ar : settings.city_fr}</span>
          </li>
        </ul>
        <div className="flex flex-col gap-3 text-sm">
          <p className="font-semibold">{t.footer.payment}</p>
          <p className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
            <Banknote className="size-5 text-success" aria-hidden="true" />
            <span className="font-medium">{t.hero.cod}</span>
          </p>
          <Link href="/track" className="text-primary hover:underline">
            {t.nav.track}
          </Link>
        </div>
      </div>
      <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {name} — {t.footer.rights}
      </p>
    </footer>
  )
}
