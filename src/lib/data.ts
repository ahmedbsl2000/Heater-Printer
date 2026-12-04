import { getDb } from "./db";
import { DEFAULT_SETTINGS, type StoreSettings, type Product, type PromoCollection, type Wilaya, type Order, type OrderItem, type ContactMessage } from "./types";

function safeJson<T>(v: any, fallback: T): T {
  if (v == null) return fallback;
  if (Array.isArray(v) || typeof v === "object") return v as T;
  try { return JSON.parse(v); } catch { return fallback; }
}

const FALLBACK_PRODUCTS: Product[] = [
  { id:1, slug:"mug", name_ar:"كوب شخصي", name_fr:"Mug personnalisé", description_ar:"كوب سيراميك عالي الجودة بطباعة حرارية ثابتة. مثالي للهدايا والشركات.", description_fr:"Mug en céramique de haute qualité avec impression thermique durable.", category_slug:"personal", base_price:1200, pack5_price:950, production_cost:180, image_url:"", mockup_type:"mug", colors:["#ffffff","#000000","#dc2626","#1e40af","#16a34a"], sizes:["330ml"], allow_logo:true, allow_text:true, is_active:true, sort_order:1 },
  { id:2, slug:"tshirt", name_ar:"تيشيرت مطبوع", name_fr:"T-shirt imprimé", description_ar:"تيشيرت قطني مريح بطباعة حرارية ألوان ثابتة. مناسب للأفراد والفرق.", description_fr:"T-shirt coton confortable avec impression thermique durable.", category_slug:"apparel", base_price:2500, pack5_price:1950, production_cost:550, image_url:"", mockup_type:"tshirt", colors:["#ffffff","#000000","#1e3a8a","#dc2626","#16a34a","#f59e0b"], sizes:["S","M","L","XL","XXL"], allow_logo:true, allow_text:true, is_active:true, sort_order:2 },
  { id:3, slug:"cap", name_ar:"كاسكيطة مخصصة", name_fr:"Casquette personnalisée", description_ar:"كاسكيطة أنيقة بطباعة حرارية لشعارك أو اسمك.", description_fr:"Casquette élégante avec impression thermique de votre logo.", category_slug:"accessories", base_price:1800, pack5_price:1400, production_cost:340, image_url:"", mockup_type:"cap", colors:["#000000","#1e3a8a","#dc2626","#ffffff","#16a34a"], sizes:["Réglable"], allow_logo:true, allow_text:true, is_active:true, sort_order:3 },
  { id:4, slug:"cushion", name_ar:"مخدة مطبوعة", name_fr:"Coussin imprimé", description_ar:"مخدة ناعمة بطباعة صورة أو اسم بجودة عالية. هدية مميزة.", description_fr:"Coussin doux imprimé avec photo ou nom en haute qualité.", category_slug:"personal", base_price:2800, pack5_price:2200, production_cost:650, image_url:"", mockup_type:"cushion", colors:["#ffffff","#fce7f3","#dbeafe","#fef9c3"], sizes:["40x40cm"], allow_logo:true, allow_text:true, is_active:true, sort_order:4 },
  { id:5, slug:"phone-case", name_ar:"كفر هاتف شخصي", name_fr:"Coque téléphone personnalisée", description_ar:"كفر هاتف مقاوم بطباعة حرارية لتصميمك أو شعارك.", description_fr:"Coque de téléphone résistante avec impression thermique.", category_slug:"accessories", base_price:1800, pack5_price:1350, production_cost:350, image_url:"", mockup_type:"phonecase", colors:["#000000","#ffffff","#dc2626","#1e3a8a"], sizes:["iPhone","Samsung","Xiaomi","Autre"], allow_logo:true, allow_text:true, is_active:true, sort_order:5 },
  { id:6, slug:"mousepad", name_ar:"ماوس باد مخصص", name_fr:"Tapis de souris personnalisé", description_ar:"ماوس باد مريح بسطح طباعة ممتاز للمكتب أو gaming.", description_fr:"Tapis de souris confortable, idéal bureau ou gaming.", category_slug:"accessories", base_price:1400, pack5_price:1050, production_cost:250, image_url:"", mockup_type:"mousepad", colors:["#000000","#1e293b","#1e3a8a","#dc2626"], sizes:["22x18cm","80x30cm XL"], allow_logo:true, allow_text:true, is_active:true, sort_order:6 },
  { id:7, slug:"jersey", name_ar:"تيشيرت فريق كرة", name_fr:"Maillot de football équipe", description_ar:"ماillot رياضي خفيف مخصص للفرق مع الاسم والرقم والشعار.", description_fr:"Maillot sportif léger personnalisé pour équipes.", category_slug:"business", base_price:3200, pack5_price:2400, production_cost:700, image_url:"", mockup_type:"jersey", colors:["#dc2626","#1e3a8a","#16a34a","#f59e0b","#000000","#ffffff"], sizes:["S","M","L","XL","XXL"], allow_logo:true, allow_text:true, is_active:true, sort_order:7 },
  { id:8, slug:"kids", name_ar:"ملابس أطفال مطبوعة", name_fr:"Vêtements enfants imprimés", description_ar:"تيشيرت أطفال قطني ناعم بطباعة آمنة وملونة.", description_fr:"T-shirt enfant en coton doux avec impression sûre et colorée.", category_slug:"apparel", base_price:2200, pack5_price:1700, production_cost:450, image_url:"", mockup_type:"kids", colors:["#ffffff","#fce7f3","#dbeafe","#fef9c3","#86efac"], sizes:["2-4 ans","4-6 ans","6-8 ans","8-10 ans","10-12 ans"], allow_logo:true, allow_text:true, is_active:true, sort_order:8 },
];

const FALLBACK_WILAYAS: Wilaya[] = [
  {id:1,code:"01",name_ar:"أدرار",name_fr:"Adrar",delivery_home:900,delivery_desk:600,is_active:true},
  {id:2,code:"02",name_ar:"الشلف",name_fr:"Chlef",delivery_home:700,delivery_desk:450,is_active:true},
  {id:3,code:"03",name_ar:"الأغواط",name_fr:"Laghouat",delivery_home:800,delivery_desk:550,is_active:true},
  {id:4,code:"04",name_ar:"أم البواقي",name_fr:"Oum El Bouaghi",delivery_home:700,delivery_desk:450,is_active:true},
  {id:5,code:"05",name_ar:"باتنة",name_fr:"Batna",delivery_home:700,delivery_desk:450,is_active:true},
  {id:6,code:"06",name_ar:"بجاية",name_fr:"Béjaïa",delivery_home:700,delivery_desk:450,is_active:true},
  {id:7,code:"07",name_ar:"بسكرة",name_fr:"Biskra",delivery_home:800,delivery_desk:550,is_active:true},
  {id:8,code:"08",name_ar:"بشار",name_fr:"Béchar",delivery_home:900,delivery_desk:650,is_active:true},
  {id:9,code:"09",name_ar:"البليدة",name_fr:"Blida",delivery_home:600,delivery_desk:400,is_active:true},
  {id:10,code:"10",name_ar:"البويرة",name_fr:"Bouira",delivery_home:650,delivery_desk:450,is_active:true},
  {id:11,code:"11",name_ar:"تمنراست",name_fr:"Tamanrasset",delivery_home:1400,delivery_desk:1000,is_active:true},
  {id:12,code:"12",name_ar:"تبسة",name_fr:"Tébessa",delivery_home:800,delivery_desk:550,is_active:true},
  {id:13,code:"13",name_ar:"تلمسان",name_fr:"Tlemcen",delivery_home:500,delivery_desk:350,is_active:true},
  {id:14,code:"14",name_ar:"تيارت",name_fr:"Tiaret",delivery_home:600,delivery_desk:400,is_active:true},
  {id:15,code:"15",name_ar:"تيزي وزو",name_fr:"Tizi Ouzou",delivery_home:700,delivery_desk:450,is_active:true},
  {id:16,code:"16",name_ar:"الجزائر",name_fr:"Alger",delivery_home:600,delivery_desk:400,is_active:true},
  {id:17,code:"17",name_ar:"الجلفة",name_fr:"Djelfa",delivery_home:750,delivery_desk:500,is_active:true},
  {id:18,code:"18",name_ar:"جيجل",name_fr:"Jijel",delivery_home:700,delivery_desk:450,is_active:true},
  {id:19,code:"19",name_ar:"سطيف",name_fr:"Sétif",delivery_home:700,delivery_desk:450,is_active:true},
  {id:20,code:"20",name_ar:"سعيدة",name_fr:"Saïda",delivery_home:500,delivery_desk:350,is_active:true},
  {id:21,code:"21",name_ar:"سكيكدة",name_fr:"Skikda",delivery_home:700,delivery_desk:450,is_active:true},
  {id:22,code:"22",name_ar:"سيدي بلعباس",name_fr:"Sidi Bel Abbès",delivery_home:300,delivery_desk:200,is_active:true},
  {id:23,code:"23",name_ar:"عنابة",name_fr:"Annaba",delivery_home:750,delivery_desk:500,is_active:true},
  {id:24,code:"24",name_ar:"قالمة",name_fr:"Guelma",delivery_home:750,delivery_desk:500,is_active:true},
  {id:25,code:"25",name_ar:"قسنطينة",name_fr:"Constantine",delivery_home:700,delivery_desk:450,is_active:true},
  {id:26,code:"26",name_ar:"المدية",name_fr:"Médéa",delivery_home:650,delivery_desk:450,is_active:true},
  {id:27,code:"27",name_ar:"مستغانم",name_fr:"Mostaganem",delivery_home:500,delivery_desk:350,is_active:true},
  {id:28,code:"28",name_ar:"المسيلة",name_fr:"M'Sila",delivery_home:700,delivery_desk:450,is_active:true},
  {id:29,code:"29",name_ar:"معسكر",name_fr:"Mascara",delivery_home:450,delivery_desk:300,is_active:true},
  {id:30,code:"30",name_ar:"ورقلة",name_fr:"Ouargla",delivery_home:900,delivery_desk:650,is_active:true},
  {id:31,code:"31",name_ar:"وهران",name_fr:"Oran",delivery_home:500,delivery_desk:350,is_active:true},
  {id:32,code:"32",name_ar:"البيض",name_fr:"El Bayadh",delivery_home:850,delivery_desk:600,is_active:true},
  {id:33,code:"33",name_ar:"إليزي",name_fr:"Illizi",delivery_home:1500,delivery_desk:1100,is_active:true},
  {id:34,code:"34",name_ar:"برج بوعريريج",name_fr:"Bordj Bou Arréridj",delivery_home:700,delivery_desk:450,is_active:true},
  {id:35,code:"35",name_ar:"بومرداس",name_fr:"Boumerdès",delivery_home:650,delivery_desk:450,is_active:true},
  {id:36,code:"36",name_ar:"الطارف",name_fr:"El Tarf",delivery_home:800,delivery_desk:550,is_active:true},
  {id:37,code:"37",name_ar:"تندوف",name_fr:"Tindouf",delivery_home:1500,delivery_desk:1100,is_active:true},
  {id:38,code:"38",name_ar:"تيسمسيلت",name_fr:"Tissemsilt",delivery_home:650,delivery_desk:450,is_active:true},
  {id:39,code:"39",name_ar:"الوادي",name_fr:"El Oued",delivery_home:900,delivery_desk:650,is_active:true},
  {id:40,code:"40",name_ar:"خنشلة",name_fr:"Khenchela",delivery_home:800,delivery_desk:550,is_active:true},
  {id:41,code:"41",name_ar:"سوق أهراس",name_fr:"Souk Ahras",delivery_home:800,delivery_desk:550,is_active:true},
  {id:42,code:"42",name_ar:"تيبازة",name_fr:"Tipaza",delivery_home:600,delivery_desk:400,is_active:true},
  {id:43,code:"43",name_ar:"ميلة",name_fr:"Mila",delivery_home:700,delivery_desk:450,is_active:true},
  {id:44,code:"44",name_ar:"عين الدفلى",name_fr:"Aïn Defla",delivery_home:650,delivery_desk:450,is_active:true},
  {id:45,code:"45",name_ar:"النعامة",name_fr:"Naâma",delivery_home:900,delivery_desk:650,is_active:true},
  {id:46,code:"46",name_ar:"عين تموشنت",name_fr:"Aïn Témouchent",delivery_home:450,delivery_desk:300,is_active:true},
  {id:47,code:"47",name_ar:"غرداية",name_fr:"Ghardaïa",delivery_home:850,delivery_desk:600,is_active:true},
  {id:48,code:"48",name_ar:"غليزان",name_fr:"Relizane",delivery_home:550,delivery_desk:380,is_active:true},
  {id:49,code:"49",name_ar:"تيميمون",name_fr:"Timimoun",delivery_home:1100,delivery_desk:800,is_active:true},
  {id:50,code:"50",name_ar:"برج باجي مختار",name_fr:"Bordj Badji Mokhtar",delivery_home:1500,delivery_desk:1100,is_active:true},
  {id:51,code:"51",name_ar:"أولاد جلال",name_fr:"Ouled Djellal",delivery_home:850,delivery_desk:600,is_active:true},
  {id:52,code:"52",name_ar:"بني عباس",name_fr:"Béni Abbès",delivery_home:1200,delivery_desk:900,is_active:true},
  {id:53,code:"53",name_ar:"عين صالح",name_fr:"In Salah",delivery_home:1300,delivery_desk:950,is_active:true},
  {id:54,code:"54",name_ar:"عين قزام",name_fr:"In Guezzam",delivery_home:1600,delivery_desk:1200,is_active:true},
  {id:55,code:"55",name_ar:"تقرت",name_fr:"Touggourt",delivery_home:900,delivery_desk:650,is_active:true},
  {id:56,code:"56",name_ar:"جانت",name_fr:"Djanet",delivery_home:1500,delivery_desk:1100,is_active:true},
  {id:57,code:"57",name_ar:"المغير",name_fr:"El M'Ghair",delivery_home:900,delivery_desk:650,is_active:true},
  {id:58,code:"58",name_ar:"المنيعة",name_fr:"El Meniaa",delivery_home:950,delivery_desk:700,is_active:true},
];

const FALLBACK_PROMOS: PromoCollection[] = [
  {id:1,title_ar:"باقة 5 أكواب لفريقك",title_fr:"Pack 5 mugs pour votre équipe",description_ar:"5 أكواب مخصصة بشعار شركتك أو فريقك — مثالية للمكاتب والمقاهي.",description_fr:"5 mugs personnalisés avec le logo de votre entreprise ou équipe.",product_slug:"mug",min_qty:5,original_total:6000,promo_total:4750,badge_ar:"الأكثر طلباً",badge_fr:"Le plus demandé",image_url:"",is_active:true,sort_order:1},
  {id:2,title_ar:"باقة 10 تيشيرتات لفريق/محل",title_fr:"Pack 10 t-shirts équipe/boutique",description_ar:"10 تيشيرتات مطبوعة بشعاركم. وفر أكثر مع سعر الجملة.",description_fr:"10 t-shirts imprimés avec votre logo. Économisez plus.",product_slug:"tshirt",min_qty:10,original_total:25000,promo_total:19500,badge_ar:"توفير كبير",badge_fr:"Grande économie",image_url:"",is_active:true,sort_order:2},
  {id:3,title_ar:"باقة 5 مايلوت فريق كرة",title_fr:"Pack 5 maillots équipe de foot",description_ar:"5 مايلوتات مخصصة بالأسماء والأرقام لفريقك.",description_fr:"5 maillots personnalisés avec noms et numéros.",product_slug:"jersey",min_qty:5,original_total:16000,promo_total:12000,badge_ar:"عرض الفرق",badge_fr:"Offre équipes",image_url:"",is_active:true,sort_order:3},
];

export async function getSettings(): Promise<StoreSettings> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM store_settings WHERE id = 1 LIMIT 1`;
    if (rows.length) return rows[0] as StoreSettings;
  } catch {}
  return DEFAULT_SETTINGS;
}

export async function getProducts(): Promise<Product[]> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM products WHERE is_active = true ORDER BY sort_order ASC, id ASC`;
    if (rows.length) return rows.map((r: any) => ({ ...r, colors: safeJson(r.colors, ["#ffffff"]), sizes: safeJson(r.sizes, ["Standard"]) })) as Product[];
  } catch {}
  return FALLBACK_PRODUCTS;
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM products ORDER BY sort_order ASC, id ASC`;
    if (rows.length) return rows.map((r: any) => ({ ...r, colors: safeJson(r.colors, ["#ffffff"]), sizes: safeJson(r.sizes, ["Standard"]) })) as Product[];
  } catch {}
  return FALLBACK_PRODUCTS;
}

export async function getPromos(): Promise<PromoCollection[]> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM promo_collections WHERE is_active = true ORDER BY sort_order ASC, id ASC`;
    if (rows.length) return rows as PromoCollection[];
  } catch {}
  return FALLBACK_PROMOS;
}

export async function getWilayas(): Promise<Wilaya[]> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM wilayas WHERE is_active = true ORDER BY code ASC`;
    if (rows.length) return rows as Wilaya[];
  } catch {}
  return FALLBACK_WILAYAS;
}

export async function getOrderByCodeAndPhone(code: string, phone: string): Promise<(Order & { items: OrderItem[] }) | null> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM orders WHERE UPPER(order_code) = ${code.toUpperCase()} AND phone = ${phone} LIMIT 1`;
    if (!rows.length) return null;
    const order = rows[0] as Order;
    const items = await sql`SELECT * FROM order_items WHERE order_id = ${order.id} ORDER BY id ASC`;
    return { ...order, items: items as OrderItem[] };
  } catch { return null; }
}

export async function getOrderById(id: number): Promise<(Order & { items: OrderItem[] }) | null> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM orders WHERE id = ${id} LIMIT 1`;
    if (!rows.length) return null;
    const order = rows[0] as Order;
    const items = await sql`SELECT * FROM order_items WHERE order_id = ${order.id} ORDER BY id ASC`;
    return { ...order, items: items as OrderItem[] };
  } catch { return null; }
}

export async function getOrders(): Promise<Order[]> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 200`;
    return rows as Order[];
  } catch { return []; }
}

export async function getMessages(): Promise<ContactMessage[]> {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200`;
    return rows as ContactMessage[];
  } catch { return []; }
}
