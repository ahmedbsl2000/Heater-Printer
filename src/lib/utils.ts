import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDA(amount: number, lang: "ar" | "fr") {
  const n = Math.round(amount).toLocaleString("fr-DZ");
  return lang === "ar" ? `${n} دج` : `${n} DA`;
}

export function waLink(phone: string, text?: string) {
  const p = phone.replace(/\D/g, "");
  const full = p.startsWith("213") ? p : `213${p.replace(/^0/, "")}`;
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${full}${q}`;
}

export function telLink(phone: string) {
  return `tel:+213${phone.replace(/\D/g, "").replace(/^0/, "")}`;
}

export function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function orderCode() {
  const d = new Date();
  const y = d.getFullYear().toString().slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `CMD-${y}${m}${day}-${rand}`;
}

export function isValidDzPhone(phone: string) {
  return /^(0)(5|6|7)[0-9]{8}$/.test(phone.replace(/\s/g, ""));
}

export function statusColor(status: string) {
  switch (status) {
    case "pending": return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
    case "printing": return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
    case "shipped": return "bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300";
    case "delivered": return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
    case "cancelled": return "bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300";
    default: return "bg-slate-100 text-slate-800";
  }
}
