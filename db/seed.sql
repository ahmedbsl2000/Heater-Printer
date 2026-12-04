-- Seed data for SBA Print Studio
-- Store settings (owner pre-seeded)
INSERT INTO store_settings (
  id, store_name_ar, store_name_fr, location_ar, location_fr, phone, whatsapp, owner_email, admin_notification_email,
  payment_method_ar, payment_method_fr, currency_ar, currency_fr,
  hero_title_ar, hero_title_fr, hero_sub_ar, hero_sub_fr, about_ar, about_fr,
  smtp_host, smtp_port, smtp_from_email
) VALUES (
  1,
  'ستوديو الطباعة الحرارية - سيدي بلعباس',
  'Studio d''impression thermique - Sidi Bel Abbès',
  'سيدي بلعباس، الجزائر',
  'Sidi Bel Abbès, Algérie',
  '0674473811',
  '0674473811',
  'ahmedbousahla@gmail.com',
  'ahmedbousahla@gmail.com',
  'الدفع عند الاستلام فقط (COD) — الدفع نقداً عند استلام طلبيتك ومعاينتها',
  'Paiement à la livraison uniquement (COD) — Payez en espèces à la réception',
  'دج',
  'DA',
  'اطبع فكرتك… واهديها لمن تحب',
  'Imprimez votre idée… offrez-la avec style',
  'مكبس حراري 5 في 1 لطباعة الأكواب، التيشيرتات، الكاسكيطات، المخدات، كفرات الهاتف والمزيد. ارفع شعارك، اختر منتجك، واطلب الآن — الدفع عند الاستلام فقط.',
  'Presse thermique 5-en-1 pour mugs, t-shirts, casquettes, coussins, coques et plus. Téléchargez votre logo, choisissez votre produit et commandez — paiement à la livraison uniquement.',
  'ورشة محلية في سيدي بلعباس متخصصة في الطباعة الحرارية بجودة عالية. نساعد الأفراد، الفرق، والمحال التجارية على تحويل أفكارهم إلى منتجات مطبوعة مميزة بأسعار واضحة وبدون مفاجآت.',
  'Atelier local à Sidi Bel Abbès spécialisé dans l''impression thermique de qualité. Nous aidons les particuliers, les équipes et les commerces à transformer leurs idées en produits imprimés, avec des prix clairs et sans surprises.',
  'smtp.gmail.com',
  587,
  'ahmedbousahla@gmail.com'
) ON CONFLICT (id) DO UPDATE SET
  phone = EXCLUDED.phone,
  whatsapp = EXCLUDED.whatsapp,
  owner_email = EXCLUDED.owner_email,
  admin_notification_email = EXCLUDED.admin_notification_email,
  location_ar = EXCLUDED.location_ar,
  location_fr = EXCLUDED.location_fr;

-- 58 Algerian Wilayas (Sidi Bel Abbes code 22 is local base)
INSERT INTO wilayas (code, name_ar, name_fr, delivery_home, delivery_desk) VALUES
('01','أدرار','Adrar',900,600),
('02','الشلف','Chlef',700,450),
('03','الأغواط','Laghouat',800,550),
('04','أم البواقي','Oum El Bouaghi',700,450),
('05','باتنة','Batna',700,450),
('06','بجاية','Béjaïa',700,450),
('07','بسكرة','Biskra',800,550),
('08','بشار','Béchar',900,650),
('09','البليدة','Blida',600,400),
('10','البويرة','Bouira',650,450),
('11','تمنراست','Tamanrasset',1400,1000),
('12','تبسة','Tébessa',800,550),
('13','تلمسان','Tlemcen',500,350),
('14','تيارت','Tiaret',600,400),
('15','تيزي وزو','Tizi Ouzou',700,450),
('16','الجزائر','Alger',600,400),
('17','الجلفة','Djelfa',750,500),
('18','جيجل','Jijel',700,450),
('19','سطيف','Sétif',700,450),
('20','سعيدة','Saïda',500,350),
('21','سكيكدة','Skikda',700,450),
('22','سيدي بلعباس','Sidi Bel Abbès',300,200),
('23','عنابة','Annaba',750,500),
('24','قالمة','Guelma',750,500),
('25','قسنطينة','Constantine',700,450),
('26','المدية','Médéa',650,450),
('27','مستغانم','Mostaganem',500,350),
('28','المسيلة','M''Sila',700,450),
('29','معسكر','Mascara',450,300),
('30','ورقلة','Ouargla',900,650),
('31','وهران','Oran',500,350),
('32','البيض','El Bayadh',850,600),
('33','إليزي','Illizi',1500,1100),
('34','برج بوعريريج','Bordj Bou Arréridj',700,450),
('35','بومرداس','Boumerdès',650,450),
('36','الطارف','El Tarf',800,550),
('37','تندوف','Tindouf',1500,1100),
('38','تيسمسيلت','Tissemsilt',650,450),
('39','الوادي','El Oued',900,650),
('40','خنشلة','Khenchela',800,550),
('41','سوق أهراس','Souk Ahras',800,550),
('42','تيبازة','Tipaza',600,400),
('43','ميلة','Mila',700,450),
('44','عين الدفلى','Aïn Defla',650,450),
('45','النعامة','Naâma',900,650),
('46','عين تموشنت','Aïn Témouchent',450,300),
('47','غرداية','Ghardaïa',850,600),
('48','غليزان','Relizane',550,380),
('49','تيميمون','Timimoun',1100,800),
('50','برج باجي مختار','Bordj Badji Mokhtar',1500,1100),
('51','أولاد جلال','Ouled Djellal',850,600),
('52','بني عباس','Béni Abbès',1200,900),
('53','عين صالح','In Salah',1300,950),
('54','عين قزام','In Guezzam',1600,1200),
('55','تقرت','Touggourt',900,650),
('56','جانت','Djanet',1500,1100),
('57','المغير','El M''Ghair',900,650),
('58','المنيعة','El Meniaa',950,700)
ON CONFLICT (code) DO NOTHING;

-- Categories
INSERT INTO categories (slug, name_ar, name_fr, sort_order) VALUES
('personal','هدايا شخصية','Cadeaux personnalisés',1),
('apparel','ملابس مطبوعة','Vêtements imprimés',2),
('business','شركات وفرق','Business & équipes',3),
('accessories','إكسسوارات','Accessoires',4)
ON CONFLICT (slug) DO NOTHING;

-- 8 Products (exact prices from spec)
INSERT INTO products (slug, name_ar, name_fr, description_ar, description_fr, category_slug, base_price, pack5_price, production_cost, mockup_type, colors, sizes, sort_order) VALUES
('mug','كوب شخصي','Mug personnalisé','كوب سيراميك عالي الجودة بطباعة حرارية ثابتة. مثالي للهدايا والشركات.','Mug en céramique de haute qualité avec impression thermique durable. Idéal pour cadeaux et entreprises.','personal',1200,950,180,'mug','["#ffffff","#000000","#dc2626","#1e40af","#16a34a"]'::jsonb,'["330ml"]'::jsonb,1),
('tshirt','تيشيرت مطبوع','T-shirt imprimé','تيشيرت قطني مريح بطباعة حرارية ألوان ثابتة. مناسب للأفراد والفرق.','T-shirt coton confortable avec impression thermique aux couleurs durables. Pour particuliers et équipes.','apparel',2500,1950,550,'tshirt','["#ffffff","#000000","#1e3a8a","#dc2626","#16a34a","#f59e0b"]'::jsonb,'["S","M","L","XL","XXL"]'::jsonb,2),
('cap','كاسكيطة مخصصة','Casquette personnalisée','كاسكيطة أنيقة بطباعة/تطريز حراري لشعارك أو اسمك.','Casquette élégante avec impression thermique de votre logo ou nom.','accessories',1800,1400,340,'cap','["#000000","#1e3a8a","#dc2626","#ffffff","#16a34a"]'::jsonb,'["Réglable"]'::jsonb,3),
('cushion','مخدة مطبوعة','Coussin imprimé','مخدة ناعمة بطباعة صورة أو اسم بجودة عالية. هدية مميزة.','Coussin doux imprimé avec photo ou nom en haute qualité. Un cadeau unique.','personal',2800,2200,650,'cushion','["#ffffff","#fce7f3","#dbeafe","#fef9c3"]'::jsonb,'["40x40cm"]'::jsonb,4),
('phone-case','كفر هاتف شخصي','Coque téléphone personnalisée','كفر هاتف مقاوم بطباعة حرارية لتصميمك أو شعارك.','Coque de téléphone résistante avec impression thermique de votre design.','accessories',1800,1350,350,'phonecase','["#000000","#ffffff","#dc2626","#1e3a8a"]'::jsonb,'["iPhone","Samsung","Xiaomi","Autre"]'::jsonb,5),
('mousepad','ماوس باد مخصص','Tapis de souris personnalisé','ماوس باد مريح بسطح طباعة ممتاز للمكتب أو gaming.','Tapis de souris confortable avec surface d''impression idéale pour bureau ou gaming.','accessories',1400,1050,250,'mousepad','["#000000","#1e293b","#1e3a8a","#dc2626"]'::jsonb,'["22x18cm","80x30cm XL"]'::jsonb,6),
('jersey','تيشيرت فريق كرة','Maillot de football équipe','ماillot رياضي خفيف مخصص للفرق مع الاسم والرقم والشعار.','Maillot sportif léger personnalisé pour équipes avec nom, numéro et logo.','business',3200,2400,700,'jersey','["#dc2626","#1e3a8a","#16a34a","#f59e0b","#000000","#ffffff"]'::jsonb,'["S","M","L","XL","XXL"]'::jsonb,7),
('kids','ملابس أطفال مطبوعة','Vêtements enfants imprimés','تيشيرت أطفال قطني ناعم بطباعة آمنة وملونة.','T-shirt enfant en coton doux avec impression sûre et colorée.','apparel',2200,1700,450,'kids','["#ffffff","#fce7f3","#dbeafe","#fef9c3","#86efac"]'::jsonb,'["2-4 ans","4-6 ans","6-8 ans","8-10 ans","10-12 ans"]'::jsonb,8)
ON CONFLICT (slug) DO NOTHING;

-- 3 Promo collections (5+ bundles)
INSERT INTO promo_collections (title_ar, title_fr, description_ar, description_fr, product_slug, min_qty, original_total, promo_total, badge_ar, badge_fr, sort_order) VALUES
('باقة 5 أكواب لفريقك','Pack 5 mugs pour votre équipe','5 أكواب مخصصة بشعار شركتك أو فريقك — مثالية للمكاتب والمقاهي.','5 mugs personnalisés avec le logo de votre entreprise ou équipe — parfait pour bureaux et cafés.','mug',5,6000,4750,'الأكثر طلباً','Le plus demandé',1),
('باقة 10 تيشيرتات لفريق/محل','Pack 10 t-shirts équipe/boutique','10 تيشيرتات مطبوعة بشعاركم. وفر أكثر مع سعر الجملة.','10 t-shirts imprimés avec votre logo. Économisez plus avec le prix de gros.','tshirt',10,25000,19500,'توفير كبير','Grande économie',2),
('باقة 5 مايلوت فريق كرة','Pack 5 maillots équipe de foot','5 مايلوتات مخصصة بالأسماء والأرقام لفريقك.','5 maillots personnalisés avec noms et numéros pour votre équipe.','jersey',5,16000,12000,'عرض الفرق','Offre équipes',3)
ON CONFLICT DO NOTHING;
