import { SectionHeading } from '@/components/store/section-heading'
import { SmartImage } from '@/components/store/smart-image'
import { AddBundleButton } from '@/components/store/home/add-bundle-button'
import { formatDZD } from '@/lib/format'
import type { Dictionary } from '@/lib/i18n'
import type { Lang, Promotion } from '@/lib/types'

export function Promotions({ t, lang, promotions }: { t: Dictionary; lang: Lang; promotions: Promotion[] }) {
  return (
    <section id="promos" aria-labelledby="promos-title" className="scroll-mt-20 border-y border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14">
        <SectionHeading id="promos-title" title={t.promos.title} subtitle={t.promos.subtitle} />
        {promotions.length === 0 ? (
          <p className="text-muted-foreground">{t.promos.empty}</p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {promotions.map((promo) => {
              const title = lang === 'ar' ? promo.title_ar : promo.title_fr
              const badge = lang === 'ar' ? promo.badge_ar : promo.badge_fr
              return (
                <li key={promo.id} className="flex flex-col gap-5 rounded-xl border border-border bg-background p-5 sm:flex-row">
                  <div className="flex shrink-0 gap-2 sm:flex-col">
                    {promo.items.slice(0, 3).map((item) => (
                      <div key={item.product_id} className="relative size-20 overflow-hidden rounded-lg bg-muted">
                        <SmartImage src={item.image_url} alt="" sizes="80px" />
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-1 flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-destructive px-2 py-0.5 text-xs font-bold text-primary-foreground">
                        -{promo.discount_percentage}% {t.promos.off}
                      </span>
                      {badge && (
                        <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">{badge}</span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold leading-snug">{title}</h3>
                    <div className="flex flex-col gap-1 text-sm">
                      <span className="font-semibold text-muted-foreground">{t.promos.includes}:</span>
                      <ul className="flex flex-col gap-0.5">
                        {promo.items.map((item) => (
                          <li key={item.product_id}>
                            <span className="tabular font-bold">{item.quantity}×</span> {lang === 'ar' ? item.name_ar : item.name_fr}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-2">
                      <p className="flex items-baseline gap-2">
                        <span className="tabular text-2xl font-black text-primary">{formatDZD(promo.promo_price_dzd, lang)}</span>
                        <s className="tabular text-sm text-muted-foreground">{formatDZD(promo.original_total_dzd, lang)}</s>
                      </p>
                      <AddBundleButton promotionId={promo.id} />
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
