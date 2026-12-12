export type Wilaya = { code: number; ar: string; fr: string; home: number; desk: number }

const ZONE = {
  local: { home: 300, desk: 200 },
  west: { home: 500, desk: 350 },
  center: { home: 650, desk: 400 },
  east: { home: 750, desk: 450 },
  south: { home: 1000, desk: 600 },
  far: { home: 1400, desk: 900 },
} as const

type Zone = keyof typeof ZONE

// Delivery fees are estimates per zone; adjust ZONE values to match your delivery company.
const RAW: [number, string, string, Zone][] = [
  [1, 'أدرار', 'Adrar', 'south'],
  [2, 'الشلف', 'Chlef', 'center'],
  [3, 'الأغواط', 'Laghouat', 'center'],
  [4, 'أم البواقي', 'Oum El Bouaghi', 'east'],
  [5, 'باتنة', 'Batna', 'east'],
  [6, 'بجاية', 'Béjaïa', 'center'],
  [7, 'بسكرة', 'Biskra', 'east'],
  [8, 'بشار', 'Béchar', 'south'],
  [9, 'البليدة', 'Blida', 'center'],
  [10, 'البويرة', 'Bouira', 'center'],
  [11, 'تمنراست', 'Tamanrasset', 'far'],
  [12, 'تبسة', 'Tébessa', 'east'],
  [13, 'تلمسان', 'Tlemcen', 'west'],
  [14, 'تيارت', 'Tiaret', 'west'],
  [15, 'تيزي وزو', 'Tizi Ouzou', 'center'],
  [16, 'الجزائر', 'Alger', 'center'],
  [17, 'الجلفة', 'Djelfa', 'center'],
  [18, 'جيجل', 'Jijel', 'center'],
  [19, 'سطيف', 'Sétif', 'center'],
  [20, 'سعيدة', 'Saïda', 'west'],
  [21, 'سكيكدة', 'Skikda', 'east'],
  [22, 'سيدي بلعباس', 'Sidi Bel Abbès', 'local'],
  [23, 'عنابة', 'Annaba', 'east'],
  [24, 'قالمة', 'Guelma', 'east'],
  [25, 'قسنطينة', 'Constantine', 'east'],
  [26, 'المدية', 'Médéa', 'center'],
  [27, 'مستغانم', 'Mostaganem', 'west'],
  [28, 'المسيلة', "M'Sila", 'center'],
  [29, 'معسكر', 'Mascara', 'west'],
  [30, 'ورقلة', 'Ouargla', 'south'],
  [31, 'وهران', 'Oran', 'west'],
  [32, 'البيض', 'El Bayadh', 'west'],
  [33, 'إليزي', 'Illizi', 'far'],
  [34, 'برج بوعريريج', 'Bordj Bou Arréridj', 'center'],
  [35, 'بومرداس', 'Boumerdès', 'center'],
  [36, 'الطارف', 'El Tarf', 'east'],
  [37, 'تندوف', 'Tindouf', 'far'],
  [38, 'تيسمسيلت', 'Tissemsilt', 'center'],
  [39, 'الوادي', 'El Oued', 'east'],
  [40, 'خنشلة', 'Khenchela', 'east'],
  [41, 'سوق أهراس', 'Souk Ahras', 'east'],
  [42, 'تيبازة', 'Tipaza', 'center'],
  [43, 'ميلة', 'Mila', 'east'],
  [44, 'عين الدفلى', 'Aïn Defla', 'center'],
  [45, 'النعامة', 'Naâma', 'west'],
  [46, 'عين تموشنت', 'Aïn Témouchent', 'west'],
  [47, 'غرداية', 'Ghardaïa', 'south'],
  [48, 'غليزان', 'Relizane', 'west'],
  [49, 'تيميمون', 'Timimoun', 'south'],
  [50, 'برج باجي مختار', 'Bordj Badji Mokhtar', 'far'],
  [51, 'أولاد جلال', 'Ouled Djellal', 'east'],
  [52, 'بني عباس', 'Béni Abbès', 'south'],
  [53, 'عين صالح', 'In Salah', 'far'],
  [54, 'عين قزام', 'In Guezzam', 'far'],
  [55, 'تقرت', 'Touggourt', 'east'],
  [56, 'جانت', 'Djanet', 'far'],
  [57, 'المغير', "El M'Ghair", 'east'],
  [58, 'المنيعة', 'El Meniaa', 'south'],
]

export const WILAYAS: Wilaya[] = RAW.map(([code, ar, fr, zone]) => ({ code, ar, fr, ...ZONE[zone] }))

export function getWilaya(code: number) {
  return WILAYAS.find((w) => w.code === code)
}
