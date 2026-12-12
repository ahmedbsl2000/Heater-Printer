'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Languages, Menu, Moon, PackageSearch, ShoppingBag, Sun, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/components/providers/cart-provider'
import { useLang } from '@/components/providers/lang-provider'

function toggleTheme() {
  const root = document.documentElement
  const dark = !root.classList.contains('dark')
  root.classList.toggle('dark', dark)
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {}
}

export function SiteHeader({ brand }: { brand: string }) {
  const { t, lang, setLang, pending } = useLang()
  const { count, ready } = useCart()
  const [open, setOpen] = useState(false)

  const links = [
    { href: '/#products', label: t.nav.products },
    { href: '/#promos', label: t.nav.promos },
    { href: '/#gallery', label: t.nav.gallery },
    { href: '/#videos', label: t.nav.videos },
    { href: '/#contact', label: t.nav.contact },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2 font-bold" onClick={() => setOpen(false)}>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-black text-primary-foreground">
            5in1
          </span>
          <span className="truncate text-sm leading-tight sm:text-base">{brand}</span>
        </Link>

        <nav aria-label={t.nav.menu} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
            disabled={pending}
            aria-label={t.nav.switchLang}
            className="gap-1.5"
          >
            <Languages className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.switchLang}</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={t.nav.theme}>
            <Sun className="hidden size-4 dark:block" aria-hidden="true" />
            <Moon className="size-4 dark:hidden" aria-hidden="true" />
          </Button>
          <Link
            href="/track"
            aria-label={t.nav.track}
            className="hidden size-9 items-center justify-center rounded-md text-foreground hover:bg-muted sm:flex"
          >
            <PackageSearch className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/cart"
            className="relative flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span className="tabular min-w-5 rounded-full bg-accent px-1.5 text-center text-xs font-bold text-accent-foreground">
              {ready ? count : 0}
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={t.nav.menu}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label={t.nav.menu} className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col px-4 py-2">
            {[...links, { href: '/track', label: t.nav.track }].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 text-base font-medium hover:bg-muted"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
