// Besin tablosu: 100 g ÇİĞ/KURU ağırlık için değerler (kcal, protein, karbonhidrat, yağ).
// unit  : adetle yazılacaksa bir adedin gramı ve adı
// tags  : alerji/tercih filtreleri -> laktoz, gluten, yumurta, kuruyemis, balik, et (vejetaryende çıkar)
// round : gram yuvarlama adımı

export const FOODS = {
  // ---- PROTEİN ----
  tavuk:      { name: 'tavuk göğsü', k: 120, p: 22.5, c: 0, f: 2.6, tags: ['et'], round: 10 },
  hindi:      { name: 'hindi göğüs eti', k: 114, p: 23.6, c: 0, f: 1.5, tags: ['et'], round: 10 },
  kirmizi:    { name: 'yağsız kırmızı et (bonfile / antrikot)', k: 150, p: 22, c: 0, f: 6.5, tags: ['et'], round: 10 },
  kiyma:      { name: 'yağsız dana kıyma (%5)', k: 137, p: 21, c: 0, f: 5, tags: ['et'], round: 10 },
  somon:      { name: 'somon', k: 208, p: 20, c: 0, f: 13, tags: ['balik', 'et'], round: 10 },
  levrek:     { name: 'levrek / çupra', k: 120, p: 20, c: 0, f: 4, tags: ['balik', 'et'], round: 10 },
  ton:        { name: 'ton balığı (suyu süzülmüş)', k: 116, p: 26, c: 0, f: 1, tags: ['balik', 'et'], round: 10 },
  yumurta:    { name: 'yumurta', k: 143, p: 12.6, c: 0.7, f: 9.5, tags: ['yumurta'], unit: { g: 50, name: 'adet tüm yumurta' } },
  yumurta_ak: { name: 'yumurta akı', k: 52, p: 11, c: 0.7, f: 0.2, tags: ['yumurta'], unit: { g: 33, name: 'adet yumurta akı' } },
  suzme:      { name: 'yağsız süzme yoğurt', k: 59, p: 10, c: 3.6, f: 0.4, tags: ['laktoz'], round: 25 },
  yogurt:     { name: 'probiyotik yoğurt', k: 61, p: 3.5, c: 4.7, f: 3.3, tags: ['laktoz'], round: 25 },
  lor:        { name: 'lor peyniri', k: 98, p: 11, c: 3.4, f: 4.3, tags: ['laktoz'], round: 10 },
  beyaz_peynir: { name: 'light beyaz peynir', k: 200, p: 17, c: 1, f: 14, tags: ['laktoz'], round: 5 },
  whey:       { name: 'whey protein', k: 400, p: 78, c: 8, f: 6, tags: ['laktoz', 'supp'], unit: { g: 30, name: 'ölçek whey protein' } },
  mercimek:   { name: 'kırmızı mercimek (kuru)', k: 358, p: 24, c: 63, f: 2, tags: [], round: 10 },
  nohut:      { name: 'nohut (kuru)', k: 364, p: 19, c: 61, f: 6, tags: [], round: 10 },
  tofu:       { name: 'tofu', k: 76, p: 8, c: 1.9, f: 4.8, tags: [], round: 25 },

  // ---- KARBONHİDRAT ----
  pirinc:     { name: 'basmati pirinç (çiğ)', k: 350, p: 7.5, c: 78, f: 0.6, tags: [], round: 5 },
  yulaf:      { name: 'yulaf ezmesi', k: 379, p: 13, c: 67, f: 6.5, tags: ['gluten'], round: 5 },
  rice_cream: { name: 'rice cream (pirinç kreması)', k: 370, p: 6, c: 82, f: 1, tags: [], round: 5 },
  makarna:    { name: 'kepekli makarna (çiğ)', k: 350, p: 13, c: 67, f: 2.5, tags: ['gluten'], round: 5 },
  bulgur:     { name: 'bulgur (çiğ)', k: 342, p: 12, c: 76, f: 1.3, tags: ['gluten'], round: 5 },
  ekmek:      { name: 'tam buğday ekmeği', k: 250, p: 12, c: 43, f: 3.5, tags: ['gluten'], unit: { g: 30, name: 'dilim tam buğday ekmeği' } },
  patates:    { name: 'patates (çiğ)', k: 77, p: 2, c: 17, f: 0.1, tags: [], round: 25 },
  tatli_patates: { name: 'tatlı patates (çiğ)', k: 86, p: 1.6, c: 20, f: 0.1, tags: [], round: 25 },
  muz:        { name: 'muz', k: 89, p: 1.1, c: 23, f: 0.3, tags: [], unit: { g: 120, name: 'adet muz' } },
  elma:       { name: 'yeşil elma', k: 52, p: 0.3, c: 14, f: 0.2, tags: [], unit: { g: 150, name: 'adet yeşil elma' } },
  kayisi:     { name: 'kuru kayısı', k: 241, p: 3.4, c: 63, f: 0.5, tags: [], unit: { g: 8, name: 'adet kuru kayısı' } },

  // ---- YAĞ ----
  fistik_ezmesi: { name: 'fıstık ezmesi (şekersiz)', k: 588, p: 25, c: 20, f: 50, tags: ['kuruyemis'], unit: { g: 10, name: 'tatlı kaşığı fıstık ezmesi' } },
  zeytinyagi: { name: 'zeytinyağı', k: 884, p: 0, c: 0, f: 100, tags: [], round: 1 },
  badem:      { name: 'çiğ badem', k: 579, p: 21, c: 22, f: 50, tags: ['kuruyemis'], unit: { g: 1.2, name: 'adet çiğ badem' } },
  findik:     { name: 'fındık', k: 628, p: 15, c: 17, f: 61, tags: ['kuruyemis'], unit: { g: 1.5, name: 'adet fındık' } },
  ceviz:      { name: 'ceviz içi', k: 654, p: 15, c: 14, f: 65, tags: ['kuruyemis'], unit: { g: 5, name: 'adet tüm ceviz içi' } },
  avokado:    { name: 'avokado', k: 160, p: 2, c: 9, f: 15, tags: [], round: 10 },
  keten:      { name: 'keten tohumu', k: 534, p: 18, c: 29, f: 42, tags: [], unit: { g: 7, name: 'yemek kaşığı keten tohumu' } },
  zeytin:     { name: 'zeytin', k: 145, p: 1, c: 4, f: 15, tags: [], unit: { g: 4, name: 'adet zeytin' } },

  // ---- SEBZE (sabit miktar) ----
  salata:     { name: 'yeşillik salata (kıvırcık, roka, maydanoz, salatalık, limon)', k: 20, p: 1.3, c: 3.3, f: 0.2, tags: [], round: 50 },
  salatalik:  { name: 'salatalık', k: 15, p: 0.7, c: 3.6, f: 0.1, tags: [], unit: { g: 100, name: 'adet salatalık' } },
  domates:    { name: 'domates', k: 18, p: 0.9, c: 3.9, f: 0.2, tags: [], unit: { g: 120, name: 'adet domates' } },
  brokoli:    { name: 'brokoli', k: 34, p: 2.8, c: 7, f: 0.4, tags: [], round: 50 },
  kabak:      { name: 'haşlanmış kabak', k: 17, p: 1.2, c: 3.1, f: 0.3, tags: [], round: 50 },
  bezelye:    { name: 'bezelye', k: 81, p: 5, c: 14, f: 0.4, tags: [], round: 50 },
  ispanak:    { name: 'ıspanak', k: 23, p: 2.9, c: 3.6, f: 0.4, tags: [], round: 50 },
  mor_lahana: { name: 'mor lahana & kuzu kulağı salatası', k: 25, p: 1.4, c: 5, f: 0.2, tags: [], round: 50 },
};

// Eşdeğer değiştirme: aynı proteini/karbonhidratı veren miktarı hesaplamak için hangi makro baz alınır
export const SWAP_BASIS = { p: ['tavuk', 'hindi', 'kirmizi', 'kiyma', 'somon', 'levrek', 'ton', 'tofu', 'lor'], c: ['pirinc', 'yulaf', 'rice_cream', 'makarna', 'bulgur', 'patates', 'tatli_patates', 'ekmek'] };
