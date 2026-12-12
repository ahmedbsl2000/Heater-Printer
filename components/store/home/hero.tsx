import Image from 'next/image'
import Link from 'next/link'
import { Banknote, Truck, UserRoundX } from 'lucide-react'
import { CropFrame } from '@/components/store/crop-frame'
import type { Dictionary } from '@/lib/i18n'

export function Hero({ t }: { t: Dictionary }) {
  const trust = [
    { icon: Banknote, label: t.hero.cod },
    { icon: Truck, label: t.hero.delivery },
    { icon: UserRoundX, label: t.hero.noAccount },
  ]
  return (
    <section aria-labelledby="hero-title" className="border-b border-border">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 md:grid-cols-2 md:py-16">
        <div className="flex flex-col gap-6">
          <p className="w-fit rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-primary">
            {t.hero.eyebrow}
          </p>
          <h1 id="hero-title" className="text-balance text-3xl font-black leading-tight tracking-tight md:text-5xl">
            {t.hero.title}
          </h1>
          <p className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">{t.hero.subtitle}</p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="#products"
              className="inline-flex h-12 items-center rounded-lg bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90"
            >
              {t.hero.cta}
            </Link>
            <Link
              href="#promos"
              className="inline-flex h-12 items-center rounded-lg border border-border bg-card px-6 font-bold hover:bg-muted"
            >
              {t.hero.ctaSecondary}
            </Link>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            {trust.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <Icon className="size-4 text-success" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <CropFrame>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
            <Image
              src="/images/hero-press.png"
              alt="مكبس حراري 5 في 1 مع أكواب وتيشيرتات مطبوعة — Presse thermique 5 en 1"
              fill
              priority
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-cover"
            />
            <div className="absolute bottom-3 start-3 flex max-w-[85%] items-center gap-3 rounded-lg bg-card/95 px-4 py-3 text-card-foreground shadow-md backdrop-blur">
              <Banknote className="size-7 shrink-0 text-success" aria-hidden="true" />
              <div className="flex flex-col">
                <span className="text-sm font-extrabold">{t.hero.cod}</span>
                <span className="text-xs text-muted-foreground">{t.hero.codSub}</span>
              </div>
            </div>
          </div>
        </CropFrame>
      </div>
    </section>
  )
}
