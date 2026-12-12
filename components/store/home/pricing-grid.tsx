import Link from 'next/link'
import { SectionHeading } from '@/components/store/section-heading'
import { SmartImage } from '@/components/store/smart-image'
import { formatDZD } from '@/lib/format'
import type { Dictionary } from '@/lib/i18n'
import type { Lang, Product } from '@/lib/types'

export function PricingGrid({ t, lang, products }: { t: Dictionary; lang: Lang; products: Product[] }) {
  return (
    <section id="products" aria-labelledby="products-title" className="scroll-mt-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14">
        <SectionHeading id="products-title" title={t.pricing.title} subtitle={t.pricing.subtitle} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => {
            const name = lang === 'ar' ? p.name_ar : p.name_fr
            const save = (p.single_price_dzd - p.pack5_price_dzd) * 5
            return (
              <li key={p.id} className="flex">
                <Link
                  href={`/product/${p.slug}`}
                  className="group flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground transition-shadow hover:shadow-lg focus-visible:ring-4 focus-visible:ring-ring/40"
                >
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    <SmartImage
                      src={p.image_url}
                      alt={name}
                      sizes="(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw"
                      className="transition-transform duration-300 group-hover:scale-105"
                    />
                    {save > 0 && (
                      <span className="tabular absolute top-3 end-3 rounded-md bg-accent px-2 py-1 text-xs font-bold text-accent-foreground">
                        {t.pricing.save} {formatDZD(save, lang)}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-4">
                    <h3 className="font-bold leading-snug">{name}</h3>
                    <dl className="mt-auto grid grid-cols-2 overflow-hidden rounded-lg border border-border text-center">
                      <div className="flex flex-col gap-0.5 p-2">
                        <dt className="text-xs text-muted-foreground">{t.pricing.single}</dt>
                        <dd className="tabular font-bold">{formatDZD(p.single_price_dzd, lang)}</dd>
                        <dd className="text-[11px] text-muted-foreground">{t.pricing.singleHint}</dd>
                      </div>
                      <div className="flex flex-col gap-0.5 border-s border-border bg-primary/5 p-2">
                        <dt className="text-xs font-semibold text-primary">{t.pricing.pack}</dt>
                        <dd className="tabular font-extrabold text-primary">{formatDZD(p.pack5_price_dzd, lang)}</dd>
                        <dd className="text-[11px] text-muted-foreground">{t.pricing.packHint}</dd>
                      </div>
                    </dl>
                    <span className="flex h-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground group-hover:bg-primary/90">
                      {t.pricing.customize}
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
