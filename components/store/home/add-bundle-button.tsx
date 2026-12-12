'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Check, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/components/providers/cart-provider'
import { useLang } from '@/components/providers/lang-provider'

export function AddBundleButton({ promotionId }: { promotionId: number }) {
  const { add } = useCart()
  const { t } = useLang()
  const [added, setAdded] = useState(false)

  if (added) {
    return (
      <Link
        href="/cart"
        className="inline-flex h-10 items-center gap-2 rounded-lg bg-success px-4 text-sm font-bold text-success-foreground"
      >
        <Check className="size-4" aria-hidden="true" />
        {t.product.goCart}
      </Link>
    )
  }

  return (
    <Button
      size="lg"
      className="h-10 gap-2 font-bold"
      onClick={() => {
        add({ kind: 'promotion', promotionId, quantity: 1 })
        setAdded(true)
      }}
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      {t.promos.add}
    </Button>
  )
}
