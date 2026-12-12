import type { CartItem, DeliveryType, Product, Promotion } from './types'
import { getWilaya } from './wilayas'

export const PACK_THRESHOLD = 5
export const MAX_LINE_QTY = 500

export type PricedLine = {
  item: CartItem
  name_ar: string
  name_fr: string
  image: string | null
  unitPrice: number
  singlePrice: number
  lineTotal: number
  unitCost: number
  packApplied: boolean
}

export type CartPricing = {
  lines: PricedLine[]
  grossTotal: number
  itemsTotal: number
  discount: number
  productionCost: number
}

export function unitPriceFor(product: Product, quantity: number) {
  return quantity >= PACK_THRESHOLD ? product.pack5_price_dzd : product.single_price_dzd
}

export function priceCart(items: CartItem[], products: Product[], promotions: Promotion[]): CartPricing {
  const qtyByProduct = new Map<number, number>()
  for (const item of items) {
    if (item.kind === 'product' && item.productId) {
      qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity)
    }
  }

  const lines: PricedLine[] = []
  for (const item of items) {
    if (item.kind === 'product') {
      const product = products.find((p) => p.id === item.productId)
      if (!product) continue
      const totalQty = qtyByProduct.get(product.id) ?? item.quantity
      const unitPrice = unitPriceFor(product, totalQty)
      lines.push({
        item,
        name_ar: product.name_ar,
        name_fr: product.name_fr,
        image: product.image_url,
        unitPrice,
        singlePrice: product.single_price_dzd,
        lineTotal: unitPrice * item.quantity,
        unitCost: product.production_cost_dzd,
        packApplied: totalQty >= PACK_THRESHOLD,
      })
    } else {
      const promo = promotions.find((p) => p.id === item.promotionId)
      if (!promo) continue
      const unitCost = promo.items.reduce((sum, i) => sum + i.production_cost_dzd * i.quantity, 0)
      lines.push({
        item,
        name_ar: promo.title_ar,
        name_fr: promo.title_fr,
        image: promo.items[0]?.image_url ?? null,
        unitPrice: promo.promo_price_dzd,
        singlePrice: promo.original_total_dzd,
        lineTotal: promo.promo_price_dzd * item.quantity,
        unitCost,
        packApplied: true,
      })
    }
  }

  const grossTotal = lines.reduce((s, l) => s + l.singlePrice * l.item.quantity, 0)
  const itemsTotal = lines.reduce((s, l) => s + l.lineTotal, 0)
  const productionCost = lines.reduce((s, l) => s + l.unitCost * l.item.quantity, 0)
  return { lines, grossTotal, itemsTotal, discount: grossTotal - itemsTotal, productionCost }
}

export function deliveryFee(
  wilayaCode: number | null,
  type: DeliveryType,
  itemsTotal: number,
  freeThreshold: number,
) {
  if (!wilayaCode) return null
  const wilaya = getWilaya(wilayaCode)
  if (!wilaya) return null
  if (freeThreshold > 0 && itemsTotal >= freeThreshold) return 0
  return type === 'desk' ? wilaya.desk : wilaya.home
}

export function discountPercent(original: number, promo: number) {
  if (original <= 0) return 0
  return Math.max(0, Math.round(((original - promo) / original) * 100))
}
