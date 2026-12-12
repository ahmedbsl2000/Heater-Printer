-- Heat Press Studio (Sidi Bel Abbès) — PostgreSQL schema (Supabase)
-- Safe to run multiple times. Each statement ends with a semicolon at end of line.

CREATE TABLE IF NOT EXISTS store_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  store_name_ar VARCHAR(200) DEFAULT 'ستوديو الطباعة الحرارية - سيدي بلعباس',
  store_name_fr VARCHAR(200) DEFAULT 'Studio Impression Thermique - Sidi Bel Abbès',
  city_ar VARCHAR(200) DEFAULT 'سيدي بلعباس، الجزائر',
  city_fr VARCHAR(200) DEFAULT 'Sidi Bel Abbès, Algérie',
  phone_number VARCHAR(30) DEFAULT '0674473811',
  whatsapp_number VARCHAR(30) DEFAULT '213674473811',
  owner_email VARCHAR(200) DEFAULT 'ahmedbousahla@gmail.com',
  discord_webhook_url TEXT,
  discord_enabled BOOLEAN DEFAULT true,
  smtp_host VARCHAR(200) DEFAULT 'smtp.gmail.com',
  smtp_port INTEGER DEFAULT 465,
  smtp_user VARCHAR(200) DEFAULT 'ahmedbousahla@gmail.com',
  smtp_pass VARCHAR(500),
  smtp_from_email VARCHAR(200) DEFAULT 'ahmedbousahla@gmail.com',
  admin_notification_email VARCHAR(200) DEFAULT 'ahmedbousahla@gmail.com',
  smtp_enabled BOOLEAN DEFAULT true,
  free_shipping_threshold_dzd INTEGER DEFAULT 10000,
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT store_settings_singleton CHECK (id = 1)
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(80) UNIQUE NOT NULL,
  name_ar VARCHAR(160) NOT NULL,
  name_fr VARCHAR(160) NOT NULL,
  description_ar TEXT,
  description_fr TEXT,
  category VARCHAR(40) DEFAULT 'apparel',
  single_price_dzd INTEGER NOT NULL,
  pack5_price_dzd INTEGER NOT NULL,
  production_cost_dzd INTEGER NOT NULL DEFAULT 0,
  available_colors JSONB DEFAULT '[]'::jsonb,
  available_sizes JSONB DEFAULT '[]'::jsonb,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promotions (
  id SERIAL PRIMARY KEY,
  title_ar VARCHAR(200) NOT NULL,
  title_fr VARCHAR(200) NOT NULL,
  badge_ar VARCHAR(80),
  badge_fr VARCHAR(80),
  original_total_dzd INTEGER NOT NULL DEFAULT 0,
  promo_price_dzd INTEGER NOT NULL,
  discount_percentage INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promotion_items (
  id SERIAL PRIMARY KEY,
  promotion_id INTEGER NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS design_templates (
  id SERIAL PRIMARY KEY,
  title_ar VARCHAR(200) NOT NULL,
  title_fr VARCHAR(200) NOT NULL,
  niche_category VARCHAR(40) NOT NULL,
  preview_image_url TEXT,
  product_slug VARCHAR(80),
  is_active BOOLEAN DEFAULT true
);

CREATE TABLE IF NOT EXISTS videos (
  id SERIAL PRIMARY KEY,
  title_ar VARCHAR(200) NOT NULL,
  title_fr VARCHAR(200) NOT NULL,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  platform VARCHAR(20) NOT NULL DEFAULT 'youtube',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_code VARCHAR(20) UNIQUE NOT NULL,
  customer_name VARCHAR(160) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  wilaya_code INTEGER NOT NULL,
  wilaya_name VARCHAR(100) NOT NULL,
  commune VARCHAR(120) NOT NULL,
  address TEXT,
  delivery_type VARCHAR(10) NOT NULL DEFAULT 'home',
  notes TEXT,
  subtotal_dzd INTEGER NOT NULL DEFAULT 0,
  discount_dzd INTEGER NOT NULL DEFAULT 0,
  delivery_fee_dzd INTEGER NOT NULL DEFAULT 0,
  total_dzd INTEGER NOT NULL DEFAULT 0,
  production_cost_dzd INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  lang VARCHAR(2) DEFAULT 'ar',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER,
  promotion_id INTEGER,
  item_name_ar VARCHAR(200) NOT NULL,
  item_name_fr VARCHAR(200) NOT NULL,
  color VARCHAR(80),
  size VARCHAR(80),
  custom_text TEXT,
  logo_url TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price_dzd INTEGER NOT NULL DEFAULT 0,
  line_total_dzd INTEGER NOT NULL DEFAULT 0,
  unit_cost_dzd INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(200),
  subject VARCHAR(200),
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS orders_code_phone_idx ON orders (order_code, phone);

CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status, created_at DESC);

CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items (order_id);
