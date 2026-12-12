import { SiteFooter } from '@/components/store/site-footer'
import { SiteHeader } from '@/components/store/site-header'
import { WhatsappFloat } from '@/components/store/whatsapp-float'
import { getDictionary } from '@/lib/i18n'
import { getLang, getPublicSettings } from '@/lib/queries'

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [lang, settings] = await Promise.all([getLang(), getPublicSettings()])
  const t = getDictionary(lang)
  const brand = (lang === 'ar' ? settings.store_name_ar : settings.store_name_fr).split(' - ')[0]
  return (
    <>
      <SiteHeader brand={brand} />
      <main className="min-h-[70vh]">{children}</main>
      <SiteFooter t={t} lang={lang} settings={settings} />
      <WhatsappFloat number={settings.whatsapp_number} label={t.whatsappFloat} text={t.whatsappHello} />
    </>
  )
}
