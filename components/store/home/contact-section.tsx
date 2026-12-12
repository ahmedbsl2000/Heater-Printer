import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { SectionHeading } from '@/components/store/section-heading'
import { ContactForm } from '@/components/store/home/contact-form'
import { whatsappLink } from '@/lib/format'
import type { Dictionary } from '@/lib/i18n'
import type { Lang, PublicSettings } from '@/lib/types'

export function ContactSection({ t, lang, settings }: { t: Dictionary; lang: Lang; settings: PublicSettings }) {
  const channels = [
    { icon: Phone, label: t.contact.call, value: settings.phone_number, href: `tel:${settings.phone_number}`, ltr: true },
    {
      icon: MessageCircle,
      label: t.contact.whatsapp,
      value: settings.phone_number,
      href: whatsappLink(settings.whatsapp_number, t.whatsappHello),
      ltr: true,
      external: true,
    },
    { icon: Mail, label: t.contact.mail, value: settings.owner_email, href: `mailto:${settings.owner_email}`, ltr: true },
    { icon: MapPin, label: t.contact.location, value: lang === 'ar' ? settings.city_ar : settings.city_fr },
  ]
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-5">
        <div className="flex flex-col gap-6 md:col-span-2">
          <SectionHeading id="contact-title" title={t.contact.title} subtitle={t.contact.subtitle} />
          <ul className="flex flex-col gap-3">
            {channels.map(({ icon: Icon, label, value, href, ltr, external }) => {
              const content = (
                <>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-xs text-muted-foreground">{label}</span>
                    <span className="truncate font-semibold" dir={ltr ? 'ltr' : undefined}>
                      {value}
                    </span>
                  </span>
                </>
              )
              return (
                <li key={label}>
                  {href ? (
                    <a
                      href={href}
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 hover:bg-muted"
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
        <div className="md:col-span-3">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
