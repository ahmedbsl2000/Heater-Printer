-- SBA Print Studio - PostgreSQL schema (Supabase / Netlify DB / any Postgres)
-- Run via /admin/settings "Initialize & Seed Database" or psql

CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  store_name_ar VARCHAR(255) DEFAULT 'ستوديو الطباعة الحرارية - سيدي بلعباس',
  store_name_fr VARCHAR(255) DEFAULT 'Studio d''impression thermique - Sidi Bel Abbès',
  location_ar VARCHAR(255) DEFAULT 'سيدي بلعباس، الجزائر',
  location_fr VARCHAR(255) DEFAULT 'Sidi Bel Abbès, Algérie',
  phone VARCHAR(30) DEFAULT '0674473811',
  whatsapp VARCHAR(30) DEFAULT '0674473811',
  owner_email VARCHAR(255) DEFAULT 'ahmedbousahla@gmail.com',
  admin_notification_email VARCHAR(255) DEFAULT 'ahmedbousahla@gmail.com',
  payment_method_ar VARCHAR(255) DEFAULT 'الدفع عند الاستلام فقط (COD)',
  payment_method_fr VARCHAR(255) DEFAULT 'Paiement à la livraison uniquement (COD)',
  currency_ar VARCHAR(10) DEFAULT 'دج',
  currency_fr VARCHAR(10) DEFAULT 'DA',
  logo_url TEXT DEFAULT '',
  hero_title_ar TEXT DEFAULT 'اطبع فكرتك… واهديها لمن تحب',
  hero_title_fr TEXT DEFAULT 'Imprimez votre idée… offrez-la avec style',
  hero_sub_ar TEXT DEFAULT 'مكبس حراري 5 في 1 لطباعة الأكواب، التيشيرتات، الكاسكيطات والمزيد. ارفع شعارك، اختر منتجك، واطلب الآن والدفع عند الاستلام.',
  hero_sub_fr TEXT DEFAULT 'Presse thermique 5-en-1 pour mugs, t-shirts, casquettes et plus. Téléchargez votre logo, choisissez votre produit et commandez en COD.',
  about_ar TEXT DEFAULT 'ورشة محلية في سيدي بلعباس متخصصة في الطباعة الحرارية بجودة عالية. نساعد الأفراد، الفرق، والمحال التجارية على تحويل أفكارهم إلى منتجات مطبوعة مميزة.',
  about_fr TEXT DEFAULT 'Atelier local à Sidi Bel Abbès spécialisé dans l''impression thermique de qualité. Nous aidons les particuliers, les équipes et les commerces à transformer leurs idées en produits imprimés.',
  facebook_url TEXT DEFAULT '',
  instagram_url TEXT DEFAULT '',
  tiktok_url TEXT DEFAULT '',
  cloudinary_cloud_name VARCHAR(255) DEFAULT '',
  cloudinary_upload_preset VARCHAR(255) DEFAULT '',
  discord_webhook_url TEXT DEFAULT '',
  smtp_host VARCHAR(255) DEFAULT 'smtp.gmail.com',
  smtp_port INTEGER DEFAULT 587,
  smtp_user VARCHAR(255) DEFAULT '',
  smtp_pass VARCHAR(255) DEFAULT '',
  smtp_from_email VARCHAR(255) DEFAULT '',
  smtp_secure BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wilayas (
  id SERIAL PRIMARY KEY,
  code VARCHAR(2) UNIQUE NOT NULL,
  name_ar VARCHAR(100) NOT NULL,
  name_fr VARCHAR(100) NOT NULL,
  delivery_home INTEGER NOT NULL DEFAULT 800,
  delivery_desk INTEGER NOT NULL DEFAULT 500,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(100) UNIQUE NOT NULL,
  name_ar VARCHAR(150) NOT NULL,
  name_fr VARCHAR(150) NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(150) UNIQUE NOT NULL,
  name_ar VARCHAR(200) NOT NULL,
  name_fr VARCHAR(200) NOT NULL,
  description_ar TEXT DEFAULT '',
  description_fr TEXT DEFAULT '',
  category_slug VARCHAR(100) DEFAULT 'personal',
  base_price INTEGER NOT NULL,
  pack5_price INTEGER NOT NULL,
  production_cost INTEGER NOT NULL DEFAULT 0,
  image_url TEXT DEFAULT '',
  mockup_type VARCHAR(50) DEFAULT 'mug',
  colors JSONB DEFAULT '["#ffffff","#000000","#1e3a8a","#dc2626"]'::jsonb,
  sizes JSONB DEFAULT '["Standard"]'::jsonb,
  allow_logo BOOLEAN DEFAULT TRUE,
  allow_text BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promo_collections (
  id SERIAL PRIMARY KEY,
  title_ar VARCHAR(255) NOT NULL,
  title_fr VARCHAR(255) NOT NULL,
  description_ar TEXT DEFAULT '',
  description_fr TEXT DEFAULT '',
  product_slug VARCHAR(150) REFERENCES products(slug) ON DELETE SET NULL,
  min_qty INTEGER NOT NULL DEFAULT 5,
  original_total INTEGER NOT NULL,
  promo_total INTEGER NOT NULL,
  badge_ar VARCHAR(100) DEFAULT 'عرض خاص',
  badge_fr VARCHAR(100) DEFAULT 'Offre spéciale',
  image_url TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code VARCHAR(30) UNIQUE NOT NULL,
  customer_name VARCHAR(200) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(255) DEFAULT '',
  wilaya_code VARCHAR(2) NOT NULL,
  wilaya_name VARCHAR(100) NOT NULL,
  commune VARCHAR(150) NOT NULL,
  delivery_type VARCHAR(20) NOT NULL DEFAULT 'home',
  address TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  subtotal INTEGER NOT NULL DEFAULT 0,
  discount INTEGER NOT NULL DEFAULT 0,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  product_name_ar VARCHAR(200) NOT NULL,
  product_name_fr VARCHAR(200) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price INTEGER NOT NULL,
  line_total INTEGER NOT NULL,
  color VARCHAR(50) DEFAULT '',
  size VARCHAR(50) DEFAULT '',
  custom_text TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  mockup_snapshot TEXT DEFAULT '',
  production_cost INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  email VARCHAR(255) DEFAULT '',
  subject VARCHAR(255) DEFAULT '',
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_messages_status ON contact_messages(status);

CREATE TABLE IF NOT EXISTS videos (
  id SERIAL PRIMARY KEY,
  title_ar VARCHAR(255) NOT NULL,
  title_fr VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  kind VARCHAR(20) DEFAULT 'link',
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

