-- Seed data (idempotent). Prices from "أول بيعة في 7 أيام", niches from "100 فكرة تصميم مربحة".

INSERT INTO store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO products (slug, name_ar, name_fr, description_ar, description_fr, category, single_price_dzd, pack5_price_dzd, production_cost_dzd, available_colors, available_sizes, image_url, sort_order) VALUES
('custom-mug', 'كوب شخصي', 'Mug personnalisé', 'كوب سيراميك أبيض مطبوع بالحرارة، ألوان ثابتة لا تزول مع الغسل. مثالي للهدايا والشركات.', 'Mug en céramique blanc imprimé par sublimation, couleurs durables au lavage. Idéal pour cadeaux et entreprises.', 'gifts', 1200, 950, 180, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"},{"ar":"أسود سحري","fr":"Noir magique","hex":"#1F2023"},{"ar":"داخل أحمر","fr":"Intérieur rouge","hex":"#C8312B"}]', '["330 ml"]', '/images/products/mug.png', 1),
('printed-tshirt', 'تيشيرت مطبوع', 'T-shirt imprimé', 'تيشيرت قطن مريح بطباعة عالية الجودة لشعارك أو صورتك أو عبارتك المفضلة.', 'T-shirt en coton confortable avec impression haute qualité de votre logo, photo ou phrase.', 'apparel', 2500, 1950, 550, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"},{"ar":"أسود","fr":"Noir","hex":"#1F2023"},{"ar":"كحلي","fr":"Bleu marine","hex":"#1E2A4A"},{"ar":"أحمر","fr":"Rouge","hex":"#B3261E"},{"ar":"رمادي","fr":"Gris","hex":"#9A9DA3"}]', '["S","M","L","XL","XXL"]', '/images/products/tshirt.png', 2),
('custom-cap', 'كاسكيطة مخصصة', 'Casquette personnalisée', 'كاسكيطة قابلة للتعديل بطباعة شعار أو اسم على الواجهة الأمامية.', 'Casquette réglable avec logo ou nom imprimé sur la face avant.', 'apparel', 1800, 1400, 340, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"},{"ar":"أسود","fr":"Noir","hex":"#1F2023"},{"ar":"كحلي","fr":"Bleu marine","hex":"#1E2A4A"}]', '["Standard"]', '/images/products/cap.png', 3),
('printed-cushion', 'مخدة مطبوعة', 'Coussin imprimé', 'مخدة ساتان ناعمة بطباعة صورة عائلية أو تصميم مناسبة، مع الحشوة.', 'Coussin satiné doux imprimé avec photo de famille ou design d''occasion, garnissage inclus.', 'gifts', 2800, 2200, 650, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"}]', '["40×40 cm","45×45 cm"]', '/images/products/cushion.png', 4),
('phone-case', 'كفر هاتف شخصي', 'Coque de téléphone', 'كفر هاتف بطباعة صورتك أو اسمك. اكتب نوع هاتفك بدقة في خانة الملاحظة.', 'Coque imprimée avec votre photo ou nom. Indiquez le modèle exact de votre téléphone.', 'gifts', 1800, 1350, 350, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"}]', '["iPhone","Samsung","Xiaomi / Redmi","Oppo","Autre / أخرى"]', '/images/products/phone-case.png', 5),
('custom-mousepad', 'ماوس باد مخصص', 'Tapis de souris', 'ماوس باد بقاعدة مطاطية مانعة للانزلاق وسطح طباعة كامل.', 'Tapis de souris antidérapant avec surface entièrement imprimée.', 'b2b', 1400, 1050, 250, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"}]', '["22×18 cm","30×25 cm","80×30 cm"]', '/images/products/mousepad.png', 6),
('football-jersey', 'تيشيرت فريق كرة', 'Maillot de football', 'قميص رياضي بطباعة كاملة: الاسم، الرقم وشعار الفريق. مثالي لفرق الأحياء والمدارس.', 'Maillot sport en sublimation totale : nom, numéro et logo d''équipe. Parfait pour clubs de quartier.', 'teams', 3200, 2400, 700, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"},{"ar":"أخضر","fr":"Vert","hex":"#1E7A46"},{"ar":"أحمر","fr":"Rouge","hex":"#B3261E"},{"ar":"أزرق","fr":"Bleu","hex":"#2457C5"}]', '["S","M","L","XL","XXL"]', '/images/products/jersey.png', 7),
('kids-clothes', 'ملابس أطفال مطبوعة', 'Vêtements enfants', 'ملابس أطفال قطنية ناعمة باسم الطفل أو صورته، مثالية للأعياد والمناسبات.', 'Vêtements enfants en coton doux avec prénom ou photo, parfaits pour l''Aïd et les fêtes.', 'apparel', 2200, 1700, 450, '[{"ar":"أبيض","fr":"Blanc","hex":"#FFFFFF"},{"ar":"وردي","fr":"Rose","hex":"#F2B8C6"},{"ar":"أزرق فاتح","fr":"Bleu ciel","hex":"#A9CBEF"}]', '["0-12 mois","2-3 ans","4-5 ans","6-7 ans","8-10 ans"]', '/images/products/kids.png', 8)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO promotions (id, title_ar, title_fr, badge_ar, badge_fr, original_total_dzd, promo_price_dzd, discount_percentage)
SELECT * FROM (VALUES
  (1, 'باقة العائلة: 5 تيشيرتات متطابقة', 'Pack Famille : 5 t-shirts assortis', 'الأكثر طلباً', 'Le plus demandé', 12500, 9500, 24),
  (2, 'باقة الشركات: 10 أكواب بشعارك', 'Pack Entreprise : 10 mugs à votre logo', 'للشركات', 'Pro', 12000, 8900, 26),
  (3, 'باقة الفريق: 10 أقمصة كرة', 'Pack Équipe : 10 maillots de foot', 'فرق الأحياء', 'Clubs', 32000, 22000, 31),
  (4, 'باقة رمضان: 3 أكواب + 2 مخدات', 'Pack Ramadan : 3 mugs + 2 coussins', 'موسمي', 'Saison', 9200, 6900, 25)
) AS v(id, title_ar, title_fr, badge_ar, badge_fr, original_total_dzd, promo_price_dzd, discount_percentage)
WHERE NOT EXISTS (SELECT 1 FROM promotions);

SELECT setval(pg_get_serial_sequence('promotions', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM promotions), 1));

INSERT INTO promotion_items (promotion_id, product_id, quantity)
SELECT v.promotion_id, p.id, v.quantity FROM (VALUES
  (1, 'printed-tshirt', 5),
  (2, 'custom-mug', 10),
  (3, 'football-jersey', 10),
  (4, 'custom-mug', 3),
  (4, 'printed-cushion', 2)
) AS v(promotion_id, slug, quantity)
JOIN products p ON p.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM promotion_items)
AND EXISTS (SELECT 1 FROM promotions WHERE id = v.promotion_id);

INSERT INTO design_templates (title_ar, title_fr, niche_category, preview_image_url, product_slug)
SELECT * FROM (VALUES
  ('أكواب ومخدات رمضان', 'Mugs & coussins Ramadan', 'seasonal', '/images/templates/ramadan.png', 'custom-mug'),
  ('ملابس أطفال العيد', 'Tenues enfants de l''Aïd', 'seasonal', '/images/templates/eid-kids.png', 'kids-clothes'),
  ('هدايا عيد الأم', 'Cadeaux fête des mères', 'seasonal', '/images/templates/family-mug.png', 'printed-cushion'),
  ('هدايا النجاح المدرسي', 'Cadeaux de réussite scolaire', 'seasonal', '/images/products/tshirt.png', 'printed-tshirt'),
  ('يونيفورم شركات مخصص', 'Uniformes d''entreprise', 'b2b', '/images/templates/company.png', 'printed-tshirt'),
  ('أكواب بشعار الشركات', 'Mugs au logo d''entreprise', 'b2b', '/images/products/mug.png', 'custom-mug'),
  ('تيشيرتات فرق رياضية محلية', 'Maillots d''équipes locales', 'b2b', '/images/templates/football-team.png', 'football-jersey'),
  ('تيشيرتات افتتاح المحلات', 'T-shirts d''inauguration', 'b2b', '/images/products/cap.png', 'custom-cap'),
  ('كوب بصورة العائلة', 'Mug photo de famille', 'gifts', '/images/templates/family-mug.png', 'custom-mug'),
  ('مخدة بصورة شخصية', 'Coussin photo personnalisé', 'gifts', '/images/products/cushion.png', 'printed-cushion'),
  ('تصاميم لها / له', 'Duo Elle / Lui', 'gifts', '/images/products/tshirt.png', 'printed-tshirt'),
  ('منتجات بصورة الحيوانات الأليفة', 'Photo de votre animal', 'gifts', '/images/products/phone-case.png', 'phone-case'),
  ('حلاق وصالونات', 'Barbiers & salons', 'professions', '/images/templates/barber-cafe.png', 'printed-tshirt'),
  ('عاشق القهوة', 'Amoureux du café', 'professions', '/images/products/mug.png', 'custom-mug'),
  ('مبرمج وألعاب إلكترونية', 'Développeurs & gamers', 'professions', '/images/products/mousepad.png', 'custom-mousepad'),
  ('مطعم ومخبز', 'Restaurants & boulangeries', 'professions', '/images/templates/company.png', 'printed-tshirt')
) AS v(title_ar, title_fr, niche_category, preview_image_url, product_slug)
WHERE NOT EXISTS (SELECT 1 FROM design_templates);
