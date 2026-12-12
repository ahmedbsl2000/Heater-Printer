'use client'

import { createContext, useCallback, useContext, useMemo, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { dictionaries, type Dictionary } from '@/lib/i18n'
import type { Lang } from '@/lib/types'

type LangContextValue = {
  lang: Lang
  t: Dictionary
  setLang: (lang: Lang) => void
  pending: boolean
}

const LangContext = createContext<LangContextValue | null>(null)

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const setLang = useCallback(
    (next: Lang) => {
      const secure = window.location.protocol === 'https:'
      document.cookie = `lang=${next}; path=/; max-age=31536000; ${secure ? 'SameSite=None; Secure' : 'SameSite=Lax'}`
      try {
        localStorage.setItem('lang', next)
      } catch {}
      document.documentElement.lang = next
      document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
      startTransition(() => router.refresh())
    },
    [router],
  )

  const value = useMemo(() => ({ lang, t: dictionaries[lang], setLang, pending }), [lang, setLang, pending])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}
