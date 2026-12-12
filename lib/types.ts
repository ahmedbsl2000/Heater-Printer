export type Lang = 'ar' | 'fr'

export type ColorOption = { ar: string; fr: string; hex: string }

export type Product = {
  id: number
  slug: string
  name_ar: string
  name_fr: string
  description_ar: string | null
  description_fr: string | null
  category: string
  single_price_dzd: number
  pack5_price_dzd: number
  production_cost_dzd: number
  available_colors: ColorOption[]
  available_sizes: string[]
  image_url: string | null
  is_active: boolean
  sort_order: number
}

export type PromotionItem = {
  product_id: number
  quantity: number
  name_ar: string
  name_fr: string
  image_url: string | null
  single_price_dzd: number
  production_cost_dzd: number
}

export type Promotion = {
  id: number
  title_ar: string
  title_fr: string
  badge_ar: string | null
  badge_fr: string | null
  original_total_dzd: number
  promo_price_dzd: number
  discount_percentage: number
  is_active: boolean
  items: PromotionItem[]
}

export type NicheCategory = 'seasonal' | 'b2b' | 'gifts' | 'professions'

export type DesignTemplate = {
  id: number
  title_ar: string
  title_fr: string
  niche_category: NicheCategory
  preview_image_url: string | null
  product_slug: string | null
  is_active: boolean
}

export type VideoPlatform = 'youtube' | 'tiktok' | 'instagram' | 'mp4'

export type Video = {
  id: number
  title_ar: string
  title_fr: string
  video_url: string
  thumbnail_url: string | null
  platform: VideoPlatform
  is_active: boolean
}

export type StoreSettings = {
  store_name_ar: string
  store_name_fr: string
  city_ar: string
  city_fr: string
  phone_number: string
  whatsapp_number: string
  owner_email: string
  discord_webhook_url: string | null
  discord_enabled: boolean
  smtp_host: string
  smtp_port: number
  smtp_user: string
  smtp_pass: string | null
  smtp_from_email: string
  admin_notification_email: string
  smtp_enabled: boolean
  free_shipping_threshold_dzd: number
}

export type PublicSettings = Pick<
  StoreSettings,
  | 'store_name_ar'
  | 'store_name_fr'
  | 'city_ar'
  | 'city_fr'
  | 'phone_number'
  | 'whatsapp_number'
  | 'owner_email'
  | 'free_shipping_threshold_dzd'
>

export const ORDER_STATUSES = ['pending', 'printing', 'shipped', 'delivered', 'cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type DeliveryType = 'home' | 'desk'

export type CartItem = {
  key: string
  kind: 'product' | 'promotion'
  productId?: number
  promotionId?: number
  color?: string
  size?: string
  customText?: string
  logoUrl?: string
  quantity: number
}

export type Order = {
  id: number
  order_code: string
  customer_name: string
  phone: string
  wilaya_code: number
  wilaya_name: string
  commune: string
  address: string | null
  delivery_type: DeliveryType
  notes: string | null
  subtotal_dzd: number
  discount_dzd: number
  delivery_fee_dzd: number
  total_dzd: number
  production_cost_dzd: number
  status: OrderStatus
  lang: Lang
  created_at: string
}

export type OrderItem = {
  id: number
  order_id: number
  item_name_ar: string
  item_name_fr: string
  color: string | null
  size: string | null
  custom_text: string | null
  logo_url: string | null
  quantity: number
  unit_price_dzd: number
  line_total_dzd: number
  unit_cost_dzd: number
}

export type ContactMessage = {
  id: number
  name: string
  phone: string
  email: string | null
  subject: string | null
  message: string
  is_read: boolean
  created_at: string
}
