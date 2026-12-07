export type StoreSettings = {
  id: number;
  store_name_ar: string;
  store_name_fr: string;
  location_ar: string;
  location_fr: string;
  phone: string;
  whatsapp: string;
  owner_email: string;
  admin_notification_email: string;
  payment_method_ar: string;
  payment_method_fr: string;
  currency_ar: string;
  currency_fr: string;
  logo_url: string;
  hero_title_ar: string;
  hero_title_fr: string;
  hero_sub_ar: string;
  hero_sub_fr: string;
  about_ar: string;
  about_fr: string;
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
  cloudinary_cloud_name: string;
  cloudinary_upload_preset: string;
  discord_webhook_url: string;
  smtp_host: string;
  smtp_port: number;
  smtp_user: string;
  smtp_pass: string;
  smtp_from_email: string;
  smtp_secure: boolean;
};

export type Wilaya = {
  id: number;
  code: string;
  name_ar: string;
  name_fr: string;
  delivery_home: number;
  delivery_desk: number;
  is_active: boolean;
};

export type Product = {
  id: number;
  slug: string;
  name_ar: string;
  name_fr: string;
  description_ar: string;
  description_fr: string;
  category_slug: string;
  base_price: number;
  pack5_price: number;
  production_cost: number;
  image_url: string;
  mockup_type: string;
  colors: string[];
  sizes: string[];
  allow_logo: boolean;
  allow_text: boolean;
  is_active: boolean;
  sort_order: number;
};

export type PromoCollection = {
  id: number;
  title_ar: string;
  title_fr: string;
  description_ar: string;
  description_fr: string;
  product_slug: string | null;
  min_qty: number;
  original_total: number;
  promo_total: number;
  badge_ar: string;
  badge_fr: string;
  image_url: string;
  is_active: boolean;
  sort_order: number;
};

export type OrderItem = {
  id?: number;
  order_id?: number;
  product_id: number | null;
  product_name_ar: string;
  product_name_fr: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  color: string;
  size: string;
  custom_text: string;
  logo_url: string;
  mockup_snapshot?: string;
  production_cost: number;
};

export type Order = {
  id: number;
  order_code: string;
  customer_name: string;
  phone: string;
  email: string;
  wilaya_code: string;
  wilaya_name: string;
  commune: string;
  delivery_type: "home" | "desk";
  address: string;
  notes: string;
  subtotal: number;
  discount: number;
  delivery_fee: number;
  total: number;
  status: "pending" | "printing" | "shipped" | "delivered" | "cancelled";
  created_at: string;
  items?: OrderItem[];
};

export type ContactMessage = {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "replied";
  created_at: string;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  store_name_ar: "ستوديو الطباعة الحرارية - سيدي بلعباس",
  store_name_fr: "Studio d'impression thermique - Sidi Bel Abbès",
  location_ar: "سيدي بلعباس، الجزائر",
  location_fr: "Sidi Bel Abbès, Algérie",
  phone: "0674473811",
  whatsapp: "0674473811",
  owner_email: "ahmedbousahla@gmail.com",
  admin_notification_email: "ahmedbousahla@gmail.com",
  payment_method_ar: "الدفع عند الاستلام فقط (COD) — الدفع نقداً عند استلام طلبيتك ومعاينتها",
  payment_method_fr: "Paiement à la livraison uniquement (COD) — Payez en espèces à la réception",
  currency_ar: "دج",
  currency_fr: "DA",
  logo_url: "",
  hero_title_ar: "اطبع فكرتك… واهديها لمن تحب",
  hero_title_fr: "Imprimez votre idée… offrez-la avec style",
  hero_sub_ar: "مكبس حراري 5 في 1 لطباعة الأكواب، التيشيرتات، الكاسكيطات، المخدات، كفرات الهاتف والمزيد. ارفع شعارك، اختر منتجك، واطلب الآن — الدفع عند الاستلام فقط.",
  hero_sub_fr: "Presse thermique 5-en-1 pour mugs, t-shirts, casquettes, coussins, coques et plus. Téléchargez votre logo, choisissez votre produit et commandez — paiement à la livraison uniquement.",
  about_ar: "ورشة محلية في سيدي بلعباس متخصصة في الطباعة الحرارية بجودة عالية. نساعد الأفراد، الفرق، والمحال التجارية على تحويل أفكارهم إلى منتجات مطبوعة مميزة بأسعار واضحة وبدون مفاجآت.",
  about_fr: "Atelier local à Sidi Bel Abbès spécialisé dans l'impression thermique de qualité. Nous aidons les particuliers, les équipes et les commerces à transformer leurs idées en produits imprimés, avec des prix clairs et sans surprises.",
  facebook_url: "",
  instagram_url: "",
  tiktok_url: "",
  cloudinary_cloud_name: "",
  cloudinary_upload_preset: "",
  discord_webhook_url: "",
  smtp_host: "smtp.gmail.com",
  smtp_port: 587,
  smtp_user: "",
  smtp_pass: "",
  smtp_from_email: "",
  smtp_secure: false,
};
export type VideoItem = {
  id: number;
  title_ar: string;
  title_fr: string;
  url: string; // youtube/tiktok/instagram/mp4
  kind: "youtube" | "mp4" | "link";
  is_active: boolean;
  sort_order: number;
};
