import { ContactSection } from '@/components/store/home/contact-section'
import { Gallery } from '@/components/store/home/gallery'
import { Hero } from '@/components/store/home/hero'
import { PricingGrid } from '@/components/store/home/pricing-grid'
import { Promotions } from '@/components/store/home/promotions'
import { Videos } from '@/components/store/home/videos'
import { getDictionary } from '@/lib/i18n'
import { getLang, getProducts, getPromotions, getPublicSettings, getTemplates, getVideos } from '@/lib/queries'

export default async function HomePage() {
  const [lang, settings, products, promotions, templates, videos] = await Promise.all([
    getLang(),
    getPublicSettings(),
    getProducts(),
    getPromotions(),
    getTemplates(),
    getVideos(),
  ])
  const t = getDictionary(lang)
  return (
    <>
      <Hero t={t} />
      <PricingGrid t={t} lang={lang} products={products} />
      <Promotions t={t} lang={lang} promotions={promotions} />
      <Gallery templates={templates} />
      <Videos videos={videos} />
      <ContactSection t={t} lang={lang} settings={settings} />
    </>
  )
}
