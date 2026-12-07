import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action || "init"; // init | seed
    const sql = getDb();

    // Schema
    const schemaStatements: string[] = [
      `CREATE TABLE IF NOT EXISTS store_settings (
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
        facebook_url TEXT DEFAULT '', instagram_url TEXT DEFAULT '', tiktok_url TEXT DEFAULT '',
        cloudinary_cloud_name VARCHAR(255) DEFAULT '', cloudinary_upload_preset VARCHAR(255) DEFAULT '',
        discord_webhook_url TEXT DEFAULT '',
        smtp_host VARCHAR(255) DEFAULT 'smtp.gmail.com', smtp_port INTEGER DEFAULT 587,
        smtp_user VARCHAR(255) DEFAULT '', smtp_pass VARCHAR(255) DEFAULT '', smtp_from_email VARCHAR(255) DEFAULT '', smtp_secure BOOLEAN DEFAULT FALSE,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS wilayas (
        id SERIAL PRIMARY KEY, code VARCHAR(2) UNIQUE NOT NULL, name_ar VARCHAR(100) NOT NULL, name_fr VARCHAR(100) NOT NULL,
        delivery_home INTEGER NOT NULL DEFAULT 800, delivery_desk INTEGER NOT NULL DEFAULT 500, is_active BOOLEAN DEFAULT TRUE
      )`,
      `CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY, slug VARCHAR(100) UNIQUE NOT NULL, name_ar VARCHAR(150) NOT NULL, name_fr VARCHAR(150) NOT NULL, sort_order INTEGER DEFAULT 0
      )`,
      `CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY, slug VARCHAR(150) UNIQUE NOT NULL, name_ar VARCHAR(200) NOT NULL, name_fr VARCHAR(200) NOT NULL,
        description_ar TEXT DEFAULT '', description_fr TEXT DEFAULT '', category_slug VARCHAR(100) DEFAULT 'personal',
        base_price INTEGER NOT NULL, pack5_price INTEGER NOT NULL, production_cost INTEGER NOT NULL DEFAULT 0,
        image_url TEXT DEFAULT '', mockup_type VARCHAR(50) DEFAULT 'mug',
        colors JSONB DEFAULT '["#ffffff","#000000","#1e3a8a","#dc2626"]'::jsonb, sizes JSONB DEFAULT '["Standard"]'::jsonb,
        allow_logo BOOLEAN DEFAULT TRUE, allow_text BOOLEAN DEFAULT TRUE, is_active BOOLEAN DEFAULT TRUE, sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS promo_collections (
        id SERIAL PRIMARY KEY, title_ar VARCHAR(255) NOT NULL, title_fr VARCHAR(255) NOT NULL,
        description_ar TEXT DEFAULT '', description_fr TEXT DEFAULT '', product_slug VARCHAR(150) REFERENCES products(slug) ON DELETE SET NULL,
        min_qty INTEGER NOT NULL DEFAULT 5, original_total INTEGER NOT NULL, promo_total INTEGER NOT NULL,
        badge_ar VARCHAR(100) DEFAULT 'عرض خاص', badge_fr VARCHAR(100) DEFAULT 'Offre spéciale',
        image_url TEXT DEFAULT '', is_active BOOLEAN DEFAULT TRUE, sort_order INTEGER DEFAULT 0, created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY, order_code VARCHAR(30) UNIQUE NOT NULL, customer_name VARCHAR(200) NOT NULL, phone VARCHAR(30) NOT NULL,
        email VARCHAR(255) DEFAULT '', wilaya_code VARCHAR(2) NOT NULL, wilaya_name VARCHAR(100) NOT NULL, commune VARCHAR(150) NOT NULL,
        delivery_type VARCHAR(20) NOT NULL DEFAULT 'home', address TEXT DEFAULT '', notes TEXT DEFAULT '',
        subtotal INTEGER NOT NULL DEFAULT 0, discount INTEGER NOT NULL DEFAULT 0, delivery_fee INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0,
        status VARCHAR(30) NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
        product_name_ar VARCHAR(200) NOT NULL, product_name_fr VARCHAR(200) NOT NULL, quantity INTEGER NOT NULL DEFAULT 1,
        unit_price INTEGER NOT NULL, line_total INTEGER NOT NULL, color VARCHAR(50) DEFAULT '', size VARCHAR(50) DEFAULT '',
        custom_text TEXT DEFAULT '', logo_url TEXT DEFAULT '', mockup_snapshot TEXT DEFAULT '', production_cost INTEGER NOT NULL DEFAULT 0
      )`,
      `CREATE TABLE IF NOT EXISTS contact_messages (
        id SERIAL PRIMARY KEY, name VARCHAR(200) NOT NULL, phone VARCHAR(30) NOT NULL, email VARCHAR(255) DEFAULT '',
        subject VARCHAR(255) DEFAULT '', message TEXT NOT NULL, status VARCHAR(20) DEFAULT 'new', created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS videos (
        id SERIAL PRIMARY KEY, title_ar VARCHAR(255) NOT NULL, title_fr VARCHAR(255) NOT NULL, url TEXT NOT NULL,
        kind VARCHAR(20) DEFAULT 'link', is_active BOOLEAN DEFAULT TRUE, sort_order INTEGER DEFAULT 0, created_at TIMESTAMPTZ DEFAULT NOW()
      )`,
      `CREATE INDEX IF NOT EXISTS idx_orders_code ON orders(order_code)`,
      `CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone)`,
      `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`,
      `CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id)`,
      `CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active)`,
      `CREATE INDEX IF NOT EXISTS idx_messages_status ON contact_messages(status)`,
    ];

    for (const stmt of schemaStatements) {
      await sql.unsafe(stmt);
    }

    // Seed settings
    await sql`INSERT INTO store_settings (id, store_name_ar, store_name_fr, location_ar, location_fr, phone, whatsapp, owner_email, admin_notification_email, payment_method_ar, payment_method_fr, currency_ar, currency_fr, hero_title_ar, hero_title_fr, hero_sub_ar, hero_sub_fr, about_ar, about_fr, smtp_host, smtp_port, smtp_from_email)
      VALUES (1,
        'ستوديو الطباعة الحرارية - سيدي بلعباس', 'Studio d''impression thermique - Sidi Bel Abbès',
        'سيدي بلعباس، الجزائر', 'Sidi Bel Abbès, Algérie',
        '0674473811', '0674473811', 'ahmedbousahla@gmail.com', 'ahmedbousahla@gmail.com',
        'الدفع عند الاستلام فقط (COD) — الدفع نقداً عند استلام طلبيتك ومعاينتها', 'Paiement à la livraison uniquement (COD) — Payez en espèces à la réception',
        'دج', 'DA',
        'اطبع فكرتك… واهديها لمن تحب', 'Imprimez votre idée… offrez-la avec style',
        'مكبس حراري 5 في 1 لطباعة الأكواب، التيشيرتات، الكاسكيطات، المخدات، كفرات الهاتف والمزيد. ارفع شعارك، اختر منتجك، واطلب الآن — الدفع عند الاستلام فقط.',
        'Presse thermique 5-en-1 pour mugs, t-shirts, casquettes, coussins, coques et plus. Téléchargez votre logo, choisissez votre produit et commandez — paiement à la livraison uniquement.',
        'ورشة محلية في سيدي بلعباس متخصصة في الطباعة الحرارية بجودة عالية. نساعد الأفراد، الفرق، والمحال التجارية على تحويل أفكارهم إلى منتجات مطبوعة مميزة بأسعار واضحة وبدون مفاجآت.',
        'Atelier local à Sidi Bel Abbès spécialisé dans l''impression thermique de qualité. Nous aidons les particuliers, les équipes et les commerces à transformer leurs idées en produits imprimés, avec des prix clairs et sans surprises.',
        'smtp.gmail.com', 587, 'ahmedbousahla@gmail.com')
      ON CONFLICT (id) DO NOTHING`;

    // Seed wilayas (58)
    const wilayas = [
      ['01','أدرار','Adrar',900,600],['02','الشلف','Chlef',700,450],['03','الأغواط','Laghouat',800,550],['04','أم البواقي','Oum El Bouaghi',700,450],
      ['05','باتنة','Batna',700,450],['06','بجاية','Béjaïa',700,450],['07','بسكرة','Biskra',800,550],['08','بشار','Béchar',900,650],
      ['09','البليدة','Blida',600,400],['10','البويرة','Bouira',650,450],['11','تمنراست','Tamanrasset',1400,1000],['12','تبسة','Tébessa',800,550],
      ['13','تلمسان','Tlemcen',500,350],['14','تيارت','Tiaret',600,400],['15','تيزي وزو','Tizi Ouzou',700,450],['16','الجزائر','Alger',600,400],
      ['17','الجلفة','Djelfa',750,500],['18','جيجل','Jijel',700,450],['19','سطيف','Sétif',700,450],['20','سعيدة','Saïda',500,350],
      ['21','سكيكدة','Skikda',700,450],['22','سيدي بلعباس','Sidi Bel Abbès',300,200],['23','عنابة','Annaba',750,500],['24','قالمة','Guelma',750,500],
      ['25','قسنطينة','Constantine',700,450],['26','المدية','Médéa',650,450],['27','مستغانم','Mostaganem',500,350],['28','المسيلة',"M'Sila",700,450],
      ['29','معسكر','Mascara',450,300],['30','ورقلة','Ouargla',900,650],['31','وهران','Oran',500,350],['32','البيض','El Bayadh',850,600],
      ['33','إليزي','Illizi',1500,1100],['34','برج بوعريريج','Bordj Bou Arréridj',700,450],['35','بومرداس','Boumerdès',650,450],['36','الطارف','El Tarf',800,550],
      ['37','تندوف','Tindouf',1500,1100],['38','تيسمسيلت','Tissemsilt',650,450],['39','الوادي','El Oued',900,650],['40','خنشلة','Khenchela',800,550],
      ['41','سوق أهراس','Souk Ahras',800,550],['42','تيبازة','Tipaza',600,400],['43','ميلة','Mila',700,450],['44','عين الدفلى','Aïn Defla',650,450],
      ['45','النعامة','Naâma',900,650],['46','عين تموشنت','Aïn Témouchent',450,300],['47','غرداية','Ghardaïa',850,600],['48','غليزان','Relizane',550,380],
      ['49','تيميمون','Timimoun',1100,800],['50','برج باجي مختار','Bordj Badji Mokhtar',1500,1100],['51','أولاد جلال','Ouled Djellal',850,600],['52','بني عباس','Béni Abbès',1200,900],
      ['53','عين صالح','In Salah',1300,950],['54','عين قزام','In Guezzam',1600,1200],['55','تقرت','Touggourt',900,650],['56','جانت','Djanet',1500,1100],
      ['57','المغير',"El M'Ghair",900,650],['58','المنيعة','El Meniaa',950,700],
    ] as const;
    for (const w of wilayas) {
      await sql`INSERT INTO wilayas (code, name_ar, name_fr, delivery_home, delivery_desk) VALUES (${w[0]}, ${w[1]}, ${w[2]}, ${w[3]}, ${w[4]}) ON CONFLICT (code) DO NOTHING`;
    }

    // categories
    const cats = [
      ['personal','هدايا شخصية','Cadeaux personnalisés',1],
      ['apparel','ملابس مطبوعة','Vêtements imprimés',2],
      ['business','شركات وفرق','Business & équipes',3],
      ['accessories','إكسسوارات','Accessoires',4],
    ] as const;
    for (const c of cats) {
      await sql`INSERT INTO categories (slug, name_ar, name_fr, sort_order) VALUES (${c[0]}, ${c[1]}, ${c[2]}, ${c[3]}) ON CONFLICT (slug) DO NOTHING`;
    }

    // products
    const products = [
      ['mug','كوب شخصي','Mug personnalisé','كوب سيراميك عالي الجودة بطباعة حرارية ثابتة. مثالي للهدايا والشركات.','Mug en céramique de haute qualité avec impression thermique durable. Idéal pour cadeaux et entreprises.','personal',1200,950,180,'mug',JSON.stringify(["#ffffff","#000000","#dc2626","#1e40af","#16a34a"]),JSON.stringify(["330ml"]),1],
      ['tshirt','تيشيرت مطبوع','T-shirt imprimé','تيشيرت قطني مريح بطباعة حرارية ألوان ثابتة. مناسب للأفراد والفرق.','T-shirt coton confortable avec impression thermique aux couleurs durables. Pour particuliers et équipes.','apparel',2500,1950,550,'tshirt',JSON.stringify(["#ffffff","#000000","#1e3a8a","#dc2626","#16a34a","#f59e0b"]),JSON.stringify(["S","M","L","XL","XXL"]),2],
      ['cap','كاسكيطة مخصصة','Casquette personnalisée','كاسكيطة أنيقة بطباعة/تطريز حراري لشعارك أو اسمك.','Casquette élégante avec impression thermique de votre logo ou nom.','accessories',1800,1400,340,'cap',JSON.stringify(["#000000","#1e3a8a","#dc2626","#ffffff","#16a34a"]),JSON.stringify(["Réglable"]),3],
      ['cushion','مخدة مطبوعة','Coussin imprimé','مخدة ناعمة بطباعة صورة أو اسم بجودة عالية. هدية مميزة.','Coussin doux imprimé avec photo ou nom en haute qualité. Un cadeau unique.','personal',2800,2200,650,'cushion',JSON.stringify(["#ffffff","#fce7f3","#dbeafe","#fef9c3"]),JSON.stringify(["40x40cm"]),4],
      ['phone-case','كفر هاتف شخصي','Coque téléphone personnalisée','كفر هاتف مقاوم بطباعة حرارية لتصميمك أو شعارك.','Coque de téléphone résistante avec impression thermique de votre design.','accessories',1800,1350,350,'phonecase',JSON.stringify(["#000000","#ffffff","#dc2626","#1e3a8a"]),JSON.stringify(["iPhone","Samsung","Xiaomi","Autre"]),5],
      ['mousepad','ماوس باد مخصص','Tapis de souris personnalisé','ماوس باد مريح بسطح طباعة ممتاز للمكتب أو gaming.','Tapis de souris confortable avec surface d\'impression idéale pour bureau ou gaming.','accessories',1400,1050,250,'mousepad',JSON.stringify(["#000000","#1e293b","#1e3a8a","#dc2626"]),JSON.stringify(["22x18cm","80x30cm XL"]),6],
      ['jersey','تيشيرت فريق كرة','Maillot de football équipe','ماillot رياضي خفيف مخصص للفرق مع الاسم والرقم والشعار.','Maillot sportif léger personnalisé pour équipes avec nom, numéro et logo.','business',3200,2400,700,'jersey',JSON.stringify(["#dc2626","#1e3a8a","#16a34a","#f59e0b","#000000","#ffffff"]),JSON.stringify(["S","M","L","XL","XXL"]),7],
      ['kids','ملابس أطفال مطبوعة','Vêtements enfants imprimés','تيشيرت أطفال قطني ناعم بطباعة آمنة وملونة.','T-shirt enfant en coton doux avec impression sûre et colorée.','apparel',2200,1700,450,'kids',JSON.stringify(["#ffffff","#fce7f3","#dbeafe","#fef9c3","#86efac"]),JSON.stringify(["2-4 ans","4-6 ans","6-8 ans","8-10 ans","10-12 ans"]),8],
    ] as const;
    for (const p of products) {
      await sql`INSERT INTO products (slug,name_ar,name_fr,description_ar,description_fr,category_slug,base_price,pack5_price,production_cost,mockup_type,colors,sizes,sort_order)
        VALUES (${p[0]},${p[1]},${p[2]},${p[3]},${p[4]},${p[5]},${p[6]},${p[7]},${p[8]},${p[9]},${p[10]}::jsonb,${p[11]}::jsonb,${p[12]})
        ON CONFLICT (slug) DO NOTHING`;
    }

    // promos
    const promoCount = await sql`SELECT COUNT(*)::int as c FROM promo_collections`;
    if ((promoCount[0] as any)?.c === 0) {
      await sql`INSERT INTO promo_collections (title_ar,title_fr,description_ar,description_fr,product_slug,min_qty,original_total,promo_total,badge_ar,badge_fr,sort_order) VALUES
        ('باقة 5 أكواب لفريقك','Pack 5 mugs pour votre équipe','5 أكواب مخصصة بشعار شركتك أو فريقك — مثالية للمكاتب والمقاهي.','5 mugs personnalisés avec le logo de votre entreprise ou équipe.','mug',5,6000,4750,'الأكثر طلباً','Le plus demandé',1),
        ('باقة 10 تيشيرتات لفريق/محل','Pack 10 t-shirts équipe/boutique','10 تيشيرتات مطبوعة بشعاركم. وفر أكثر مع سعر الجملة.','10 t-shirts imprimés avec votre logo. Économisez plus.','tshirt',10,25000,19500,'توفير كبير','Grande économie',2),
        ('باقة 5 مايلوت فريق كرة','Pack 5 maillots équipe de foot','5 مايلوتات مخصصة بالأسماء والأرقام لفريقك.','5 maillots personnalisés avec noms et numéros.','jersey',5,16000,12000,'عرض الفرق','Offre équipes',3)`;
    }

    // videos (seed a couple of helpful defaults)
    const vidCount = await sql`SELECT COUNT(*)::int as c FROM videos`;
    if ((vidCount[0] as any)?.c === 0) {
      await sql`INSERT INTO videos (title_ar,title_fr,url,kind,sort_order) VALUES
        ('شاهد عملية الطباعة الحرارية','Découvrez le processus d\'impression thermique','https://www.youtube.com/watch?v=J8d6gYVQ0uU','youtube',1),
        ('أمثلة على منتجات مطبوعة','Exemples de produits imprimés','https://www.youtube.com/watch?v=9No-FiEInLA','youtube',2)`;
    }

    return NextResponse.json({ ok: true, message: "Database initialized and seeded successfully." });
  } catch (e: any) {
    console.error("Init DB error", e);
    return NextResponse.json({ error: e?.message || "Init failed" }, { status: 500 });
  }
}

