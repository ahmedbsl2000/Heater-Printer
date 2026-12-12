import { cache } from 'react'
import { cookies } from 'next/headers'
import { sql } from './db'
import type {
  DesignTemplate,
  Lang,
  Product,
  Promotion,
  PublicSettings,
  StoreSettings,
  Video,
} from './types'

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name_ar: 'ستوديو الطباعة الحرارية - سيدي بلعباس',
  store_name_fr: 'Studio Impression Thermique - Sidi Bel Abbès',
  city_ar: 'سيدي بلعباس، الجزائر',
  city_fr: 'Sidi Bel Abbès, Algérie',
  phone_number: '0674473811',
  whatsapp_number: '213674473811',
  owner_email: 'ahmedbousahla@gmail.com',
  discord_webhook_url: null,
  discord_enabled: true,
  smtp_host: 'smtp.gmail.com',
  smtp_port: 465,
  smtp_user: 'ahmedbousahla@gmail.com',
  smtp_pass: null,
  smtp_from_email: 'ahmedbousahla@gmail.com',
  admin_notification_email: 'ahmedbousahla@gmail.com',
  smtp_enabled: true,
  free_shipping_threshold_dzd: 10000,
}

export const getLang = cache(async (): Promise<Lang> => {
  const store = await cookies()
  return store.get('lang')?.value === 'fr' ? 'fr' : 'ar'
})

export const getSettings = cache(async (): Promise<StoreSettings> => {
  try {
    const rows = await sql`SELECT * FROM store_settings WHERE id = 1`
    if (!rows[0]) return DEFAULT_SETTINGS
    const merged = { ...DEFAULT_SETTINGS }
    for (const [key, value] of Object.entries(rows[0])) {
      if (value !== null && key in merged) (merged as Record<string, unknown>)[key] = value
    }
    return merged
  } catch (error) {
    console.error('getSettings failed', error)
    return DEFAULT_SETTINGS
  }
})

export async function getPublicSettings(): Promise<PublicSettings> {
  const s = await getSettings()
  return {
    store_name_ar: s.store_name_ar,
    store_name_fr: s.store_name_fr,
    city_ar: s.city_ar,
    city_fr: s.city_fr,
    phone_number: s.phone_number,
    whatsapp_number: s.whatsapp_number,
    owner_email: s.owner_email,
    free_shipping_threshold_dzd: s.free_shipping_threshold_dzd,
  }
}

export const getProducts = cache(async (includeInactive = false): Promise<Product[]> => {
  try {
    const rows = includeInactive
      ? await sql`SELECT * FROM products ORDER BY sort_order, id`
      : await sql`SELECT * FROM products WHERE is_active ORDER BY sort_order, id`
    return rows as unknown as Product[]
  } catch (error) {
    console.error('getProducts failed', error)
    return []
  }
})

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts()
  return products.find((p) => p.slug === slug) ?? null
}

export const getPromotions = cache(async (includeInactive = false): Promise<Promotion[]> => {
  try {
    const rows = await sql`
      SELECT p.*,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', pi.product_id,
              'quantity', pi.quantity,
              'name_ar', pr.name_ar,
              'name_fr', pr.name_fr,
              'image_url', pr.image_url,
              'single_price_dzd', pr.single_price_dzd,
              'production_cost_dzd', pr.production_cost_dzd
            ) ORDER BY pi.id
          ) FILTER (WHERE pi.id IS NOT NULL AND pr.id IS NOT NULL),
          '[]'
        ) AS items
      FROM promotions p
      LEFT JOIN promotion_items pi ON pi.promotion_id = p.id
      LEFT JOIN products pr ON pr.id = pi.product_id
      WHERE ${includeInactive} OR p.is_active
      GROUP BY p.id
      ORDER BY p.id`
    return rows as unknown as Promotion[]
  } catch (error) {
    console.error('getPromotions failed', error)
    return []
  }
})

export const getTemplates = cache(async (includeInactive = false): Promise<DesignTemplate[]> => {
  try {
    const rows = await sql`SELECT * FROM design_templates WHERE ${includeInactive} OR is_active ORDER BY id`
    return rows as unknown as DesignTemplate[]
  } catch (error) {
    console.error('getTemplates failed', error)
    return []
  }
})

export const getVideos = cache(async (includeInactive = false): Promise<Video[]> => {
  try {
    const rows = await sql`SELECT * FROM videos WHERE ${includeInactive} OR is_active ORDER BY created_at DESC`
    return rows as unknown as Video[]
  } catch (error) {
    console.error('getVideos failed', error)
    return []
  }
})
