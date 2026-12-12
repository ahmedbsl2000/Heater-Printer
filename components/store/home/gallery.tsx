'use client'

import Link from 'next/link'
import { useState } from 'react'
import { SmartImage } from '@/components/store/smart-image'
import { useLang } from '@/components/providers/lang-provider'
import { cn } from '@/lib/utils'
import type { DesignTemplate, NicheCategory } from '@/lib/types'

const FILTERS: (NicheCategory | 'all')[] = ['all', 'seasonal', 'b2b', 'gifts', 'professions']

export function Gallery({ templates }: { templates: DesignTemplate[] }) {
  const { t, lang } = useLang()
  const [filter, setFilter] = useState<NicheCategory | 'all'>('all')
  const visible = filter === 'all' ? templates : templates.filter((tpl) => tpl.niche_category === filter)

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="gallery-title" className="text-balance text-2xl font-extrabold tracking-tight md:text-3xl">
            {t.gallery.title}
          </h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">{t.gallery.subtitle}</p>
        </div>

        <div role="group" aria-label={t.gallery.title} className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                'h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors',
                filter === f
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              {t.gallery[f]}
            </button>
          ))}
        </div>

        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((tpl) => {
            const title = lang === 'ar' ? tpl.title_ar : tpl.title_fr
            const href = tpl.product_slug ? `/product/${tpl.product_slug}?template=${tpl.id}` : '/#products'
            return (
              <li key={tpl.id}>
                <Link
                  href={href}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card focus-visible:ring-4 focus-visible:ring-ring/40"
                >
                  <div className="relative aspect-square overflow-hidden bg-muted">
                    <SmartImage
                      src={tpl.preview_image_url}
                      alt={title}
                      sizes="(min-width: 1024px) 270px, (min-width: 768px) 33vw, 50vw"
                      className="transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-col gap-1 p-3">
                    <span className="text-[11px] font-semibold text-primary">{t.gallery[tpl.niche_category]}</span>
                    <h3 className="text-sm font-bold leading-snug">{title}</h3>
                    <span className="text-xs font-semibold text-muted-foreground group-hover:text-primary">{t.gallery.use}</span>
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
