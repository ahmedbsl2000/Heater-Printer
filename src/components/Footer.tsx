"use client";
import Link from "next/link";
import { useI18n } from "./Providers";
import { Phone, Mail, MapPin, MessageCircle, ShoppingBag, Facebook, Instagram } from "lucide-react";
import { waLink, telLink } from "@/lib/utils";
import type { StoreSettings } from "@/lib/types";

export function Footer({ settings }: { settings: StoreSettings }) {
  const { T, lang } = useI18n();
  const name = lang === "ar" ? settings.store_name_ar : settings.store_name_fr;
  const location = lang === "ar" ? settings.location_ar : settings.location_fr;
  const payment = lang === "ar" ? settings.payment_method_ar : settings.payment_method_fr;

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--card)] mt-16">
      <div className="container-shell py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 font-extrabold text-brand-700 dark:text-brand-400 mb-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white"><ShoppingBag size={18} /></span>
            <span>{name}</span>
          </div>
          <p className="text-sm text-[var(--muted)] max-w-md">{T.footerNote}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
            💵 {payment}
          </div>
        </div>
        <div>
          <h4 className="font-bold mb-3">{T.directContact}</h4>
          <ul className="space-y-2.5 text-sm text-[var(--muted)]">
            <li><a className="flex items-center gap-2 hover:text-brand-600" href={telLink(settings.phone)}><Phone size={15} className="text-brand-600" /><span dir="ltr">{settings.phone}</span></a></li>
            <li><a className="flex items-center gap-2 hover:text-brand-600" href={waLink(settings.whatsapp, "مرحبا، أريد الاستفسار عن الطباعة الحرارية")} target="_blank" rel="noreferrer"><MessageCircle size={15} className="text-green-600" />WhatsApp: <span dir="ltr">{settings.whatsapp}</span></a></li>
            <li><a className="flex items-center gap-2 hover:text-brand-600" href={`mailto:${settings.owner_email}`}><Mail size={15} className="text-brand-600" /><span dir="ltr">{settings.owner_email}</span></a></li>
            <li className="flex items-center gap-2"><MapPin size={15} className="text-brand-600" />{location}</li>
          </ul>
          <div className="flex gap-3 mt-4">
            {settings.facebook_url && <a href={settings.facebook_url} target="_blank" rel="noreferrer" className="text-[var(--muted)] hover:text-brand-600"><Facebook size={18} /></a>}
            {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="text-[var(--muted)] hover:text-brand-600"><Instagram size={18} /></a>}
          </div>
        </div>
        <div>
          <h4 className="font-bold mb-3">Links</h4>
          <ul className="space-y-2 text-sm text-[var(--muted)]">
            <li><a href="#products" className="hover:text-brand-600">{T.products}</a></li>
            <li><a href="#collections" className="hover:text-brand-600">{T.collections}</a></li>
            <li><Link href="/track" className="hover:text-brand-600">{T.track}</Link></li>
            <li><Link href="/admin" className="hover:text-brand-600">{T.admin}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[var(--border)] py-4 text-center text-xs text-[var(--muted)]">
        © {new Date().getFullYear()} {name} — {T.allRights}. <span className="mx-1">|</span> <span dir="ltr">{settings.phone}</span> <span className="mx-1">|</span> {location}
      </div>
    </footer>
  );
}
