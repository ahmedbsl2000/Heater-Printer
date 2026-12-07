"use client";
import { useState } from "react";
import Link from "next/link";
import { useI18n } from "./Providers";
import { Menu, X, Sun, Moon, Globe, Phone, ShoppingBag } from "lucide-react";
import { t as translations } from "@/lib/i18n";

export function Header({ phone }: { phone: string }) {
  const { lang, setLang, theme, toggleTheme, T } = useI18n();
  const [open, setOpen] = useState(false);

  const nav = [
    { href: "#products", label: T.products },
    { href: "#collections", label: T.collections },
    { href: "#ideas", label: T.ideas },
    { href: "#videos", label: T.videos },
    { href: "#contact", label: T.contact },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] glass">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-brand-700 dark:text-brand-400">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <ShoppingBag size={18} />
          </span>
          <span className="leading-tight">
            <span className="block text-sm sm:text-base">{T.brand}</span>
            <span className="block text-[10px] font-medium text-[var(--muted)] -mt-0.5">{T.brandSub}</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="px-3 py-2 text-sm font-medium text-[var(--muted)] hover:text-brand-600 transition">
              {n.label}
            </a>
          ))}
          <Link href="/track" className="px-3 py-2 text-sm font-medium text-[var(--muted)] hover:text-brand-600 transition">{T.track}</Link>
        </nav>

        <div className="flex items-center gap-2">
          <a href={`tel:+213${phone.replace(/^0/, "")}`} className="hidden lg:inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 dark:text-brand-400 mr-1">
            <Phone size={15} /> <span dir="ltr">{phone}</span>
          </a>
          <button
            onClick={() => setLang(lang === "ar" ? "fr" : "ar")}
            className="btn-ghost !px-3 !py-2 text-xs font-bold border border-[var(--border)]"
            aria-label="Switch language"
            title={lang === "ar" ? "Français" : "العربية"}
          >
            <Globe size={15} />
            {lang === "ar" ? "FR" : "عربي"}
          </button>
          <button onClick={toggleTheme} className="btn-ghost !px-3 !py-2 border border-[var(--border)]" aria-label="Toggle theme">
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => setOpen(!open)} className="md:hidden btn-ghost !px-2 !py-2 border border-[var(--border)]" aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--card)]">
          <div className="container-shell py-3 flex flex-col">
            {nav.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium hover:text-brand-600">
                {n.label}
              </a>
            ))}
            <Link href="/track" onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium hover:text-brand-600">{T.track}</Link>
            <a href={`tel:+213${phone.replace(/^0/, "")}`} className="py-2.5 text-sm font-semibold text-brand-600" dir="ltr">{phone}</a>
          </div>
        </div>
      )}
    </header>
  );
}
