import type { Lang } from './types'

export function formatNumber(value: number) {
  return new Intl.NumberFormat('fr-FR').format(value).replace(/\u202f|\u00a0/g, ',')
}

export function formatDZD(value: number, lang: Lang) {
  return `${formatNumber(value)} ${lang === 'ar' ? 'دج' : 'DA'}`
}

export function formatDate(value: string | Date, lang: Lang = 'fr') {
  const d = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'fr-DZ', {
    dateStyle: 'medium',
    timeStyle: 'short',
    numberingSystem: 'latn',
  }).format(d)
}

export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, '')
  const intl = digits.startsWith('0') ? `213${digits.slice(1)}` : digits
  return `https://wa.me/${intl}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}

export function normalizePhone(raw: string) {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('213')) digits = `0${digits.slice(3)}`
  return digits
}

export function isValidAlgerianMobile(raw: string) {
  return /^0[567]\d{8}$/.test(normalizePhone(raw))
}

export function pick<T extends Record<string, unknown>>(row: T, field: string, lang: Lang): string {
  return (row[`${field}_${lang}`] as string) ?? (row[`${field}_ar`] as string) ?? ''
}
