'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { MAX_LINE_QTY } from '@/lib/pricing'
import type { CartItem } from '@/lib/types'

type CartContextValue = {
  items: CartItem[]
  count: number
  ready: boolean
  add: (item: Omit<CartItem, 'key'>) => void
  updateQty: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'hp-cart-v1'

function clampQty(q: number) {
  return Math.min(MAX_LINE_QTY, Math.max(1, Math.floor(q) || 1))
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {}
  }, [items, ready])

  const add = useCallback((item: Omit<CartItem, 'key'>) => {
    setItems((prev) => [...prev, { ...item, quantity: clampQty(item.quantity), key: crypto.randomUUID() }])
  }, [])

  const updateQty = useCallback((key: string, quantity: number) => {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: clampQty(quantity) } : i)))
  }, [])

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({ items, count: items.reduce((s, i) => s + i.quantity, 0), ready, add, updateQty, remove, clear }),
    [items, ready, add, updateQty, remove, clear],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
