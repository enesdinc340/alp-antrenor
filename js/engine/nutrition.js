// Öğün içeriklerini ve gramajları hesaplar.
import { FOODS } from '../data/foods.js';
import { roundTo } from './util.js';

// Rol başına makro payları [protein, karbonhidrat, yağ]
const ROLE_WEIGHTS = {
  sabah_hafif: [0.15, 0.45, 0.05],
  kahvalti: [1, 1, 1.4],
  ara: [0.6, 0.7, 1.1],
  ogle: [1, 1, 0.9],
  aksam: [1, 1, 0.9],
  spor_oncesi: [1, 1.3, 0.5],
  spor_sonrasi: [1.1, 1.4, 0.4],
  son: [1.2, 0.15, 1.0],
  spor_sonrasi_son: [1.2, 0.9, 0.6],
};

// Rol başına aday besinler (ilk uygun olan seçilir)
const TEMPLATES = {
  sabah_hafif: { p: [], c: ['muz', 'elma'], f: [], fix: [] },
  kahvalti: { p: ['yumurta', 'lor', 'suzme', 'tofu'], c: ['yulaf', 'rice_cream', 'ekmek', 'patates'], f: ['fistik_ezmesi', 'avokado', 'zeytin'], fix: [['salatalik', 100], ['domates', 120]] },
  ara: { p: ['suzme', 'yumurta', 'lor', 'tofu'], c: ['muz', 'elma', 'kayisi'], f: ['badem', 'findik', 'ceviz', 'keten', 'avokado'], fix: [] },
  ogle: { p: ['tavuk', 'hindi', 'kiyma', 'tofu', 'lor'], c: ['pirinc', 'bulgur', 'patates', 'makarna'], f: ['zeytinyagi'], fix: [['salata', 150]], side: true },
  aksam: { p: ['tavuk', 'hindi', 'kiyma', 'tofu', 'lor'], c: ['pirinc', 'bulgur', 'patates'], f: ['zeytinyagi'], fix: [['salata', 150]], side: true },
  spor_oncesi: { p: ['tavuk', 'hindi', 'tofu', 'lor', 'yumurta'], c: ['pirinc', 'patates', 'rice_cream', 'bulgur'], f: ['zeytinyagi'], fix: [['salata', 100]] },
  spor_sonrasi: { p: ['tavuk', 'kirmizi', 'hindi', 'tofu', 'lor', 'yumurta'], c: ['pirinc', 'patates', 'tatli_patates', 'bulgur'], f: ['zeytinyagi'], fix: [['salata', 150]] },
  son: { p: ['hindi', 'tavuk', 'kirmizi', 'levrek', 'lor', 'tofu', 'yumurta'], c: [], f: ['zeytinyagi'], fix: [['mor_lahana', 200]] },
  spor_sonrasi_son: { p: ['tavuk', 'hindi', 'kirmizi', 'lor', 'tofu', 'yumurta'], c: ['pirinc', 'patates', 'bulgur'], f: ['zeytinyagi'], fix: [['salata', 150]] },
};

// Ana öğünlerde rotasyonlu yan sebze
const SIDE_ROTATION = [['brokoli', 100, '2 gün'], ['kabak', 100, '1 gün'], ['bezelye', 100, '1 gün'], ['ispanak', 100, '1 gün']];
// Son öğünde haftalık protein rotasyonu
const LAST_ROTATION = [['hindi', 'haftada 3 gün'], ['kirmizi', 'haftada 2 gün'], ['tavuk', 'haftada 1 gün (yanına 200 g ıspanak)'], ['levrek', 'haftada 1 gün (somon, levrek ya da çupra)']];

export function allowedFood(id, prof) {
  const f = FOODS[id];
  if (!f) return false;
  const bans = new Set(prof.allergies || []);
  if (prof.diet === 'vejetaryen') bans.add('et');
  if (f.tags.some(t => bans.has(t))) return false;
  if ((prof.dislikes || []).includes(id)) return false;
  return true;
}
const pick = (list, prof, offset = 0) => {
  const ok = list.filter(id => allowedFood(id, prof));
  return ok.length ? ok[offset % ok.length] : null;
};

const macro = (id, g) => {
  const f = FOODS[id];
  return { k: (f.k * g) / 100, p: (f.p * g) / 100, c: (f.c * g) / 100, f: (f.f * g) / 100 };
};
const add = (a, b) => ({ k: a.k + b.k, p: a.p + b.p, c: a.c + b.c, f: a.f + b.f });
const ZERO = { k: 0, p: 0, c: 0, f: 0 };

function roundFood(id, g) {
  const f = FOODS[id];
  if (f.unit) {
    const n = Math.max(1, Math.round(g / f.unit.g));
    return { g: n * f.unit.g, n };
  }
  const step = f.round || 5;
  return { g: Math.max(step, roundTo(g, step)) };
}

export function itemText(id, r) {
  const f = FOODS[id];
  if (f.unit) return `${r.n} ${f.unit.name}`;
  return `${r.g} g ${f.name}`;
}

// Bir öğünü verilen makro hedefine göre çöz
function solveMeal(t, target, prof) {
  const items = [];
  let base = ZERO;
  for (const [id, g] of t.fixed) { base = add(base, macro(id, g)); items.push({ id, g }); }
  const P = Math.max(0, target.p - base.p), C = Math.max(0, target.c - base.c), F = Math.max(0, target.f - base.f);
  let pg = 0, cg = 0, fg = 0;
  const fp = t.p && FOODS[t.p], fc = t.c && FOODS[t.c], ff = t.f && FOODS[t.f];
  for (let i = 0; i < 6; i++) {
    if (fc) cg = Math.max(0, (C - (fp ? fp.c * pg : 0) / 100 - (ff ? ff.c * fg : 0) / 100) / (fc.c / 100));
    if (fp) pg = Math.max(0, (P - (fc ? fc.p * cg : 0) / 100 - (ff ? ff.p * fg : 0) / 100) / (fp.p / 100));
    if (ff) fg = Math.max(0, (F - (fp ? fp.f * pg : 0) / 100 - (fc ? fc.f * cg : 0) / 100) / (ff.f / 100));
  }
  // Tüm yumurta çok yağ getirir: 4'ten fazlası yumurta akı olarak yazılır
  if (t.p === 'yumurta' && pg > 0) {
    const total = Math.round(pg / 50);
    const whole = Math.min(total, prof.level === 1 ? 3 : 4);
    const whites = Math.round(((total - whole) * 6.3) / 3.6);
    items.push({ id: 'yumurta', g: whole * 50 });
    if (whites > 0) items.push({ id: 'yumurta_ak', g: Math.min(whites, 6) * 33 });
  } else if (fp && pg > 0) items.push({ id: t.p, g: pg });
  if (fc && cg > 0) items.push({ id: t.c, g: cg });
  if (ff && fg > 0) items.push({ id: t.f, g: ff === FOODS.zeytinyagi ? Math.max(fg, 5) : fg });

  const fixedCount = t.fixed.length;
  const ordered = [...items.slice(fixedCount), ...items.slice(0, fixedCount)];
  const rounded = ordered.map(it => ({ id: it.id, ...roundFood(it.id, it.g) }))
    .filter(it => !(it.id === 'zeytinyagi' && it.g < 3));
  const total = rounded.reduce((s, it) => add(s, macro(it.id, it.g)), ZERO);
  return { items: rounded, total };
}

function equivalents(mainId, g, basis, candidates, prof) {
  const m = FOODS[mainId];
  const amount = (m[basis] * g) / 100;
  return candidates
    .filter(id => id !== mainId && allowedFood(id, prof) && FOODS[id][basis] > 5)
    .slice(0, 3)
    .map(id => itemText(id, roundFood(id, (amount / FOODS[id][basis]) * 100)));
}

export function buildMeals(schedule, tg, prof, opts) {
  const { wheyShake } = opts;
  const meals = schedule.meals;
  // Whey shake idman sonrası ayrı yazılır: makroları günlükten düşülür
  const shake = wheyShake ? macro('whey', 30) : ZERO;
  const day0 = { p: tg.p - shake.p, c: tg.c - shake.c, f: tg.f - shake.f };
  // 1. tur: hesapla; 2. tur: yuvarlama ve sabit sebzelerden gelen sapmayı karbonhidrat/yağdan düzelt
  let res = mealsFor(meals, day0, prof);
  const diff = res.total.k + shake.k - tg.kcal;
  if (Math.abs(diff) / tg.kcal > 0.025) {
    const cf = day0.c * 4 + day0.f * 9;
    const k = Math.max(0.6, (cf - diff) / cf);
    res = mealsFor(meals, { p: day0.p, c: day0.c * k, f: day0.f * k }, prof);
  }
  const { out } = res;
  const total = { ...res.total };
  if (wheyShake) { total.k += Math.round(shake.k); total.p += Math.round(shake.p); total.c += Math.round(shake.c); total.f += Math.round(shake.f); }
  return { meals: out, total, shake: wheyShake ? { kcal: Math.round(shake.k), p: Math.round(shake.p) } : null };
}

function mealsFor(meals, day, prof) {
  const wsum = [0, 1, 2].map(i => meals.reduce((s, m) => s + ROLE_WEIGHTS[m.role][i], 0));

  let sideUsed = false, araCount = 0;
  const out = meals.map((m, idx) => {
    const w = ROLE_WEIGHTS[m.role];
    const target = { p: (day.p * w[0]) / wsum[0], c: (day.c * w[1]) / wsum[1], f: (day.f * w[2]) / wsum[2] };
    const tpl = TEMPLATES[m.role];
    const offset = m.role === 'ara' ? araCount++ : 0;
    const fixed = tpl.fix.filter(([id]) => allowedFood(id, prof)).map(x => [...x]);
    let side = null;
    if (tpl.side && !sideUsed) { side = SIDE_ROTATION; sideUsed = true; fixed.push([SIDE_ROTATION[0][0], SIDE_ROTATION[0][1]]); }
    const t = { p: pick(tpl.p, prof, offset), c: pick(tpl.c, prof, offset), f: pick(tpl.f, prof, offset), fixed };
    const sol = solveMeal(t, target, prof);

    const notes = [];
    const alts = [];
    const pItem = sol.items.find(it => it.id === t.p);
    const cItem = sol.items.find(it => it.id === t.c);
    if (m.role === 'son' || m.role === 'spor_sonrasi_son') {
      if (pItem && ['hindi', 'tavuk', 'kirmizi', 'levrek'].includes(t.p)) {
        const rot = LAST_ROTATION.filter(([id]) => allowedFood(id, prof));
        for (const [id, when] of rot) {
          alts.push(`${itemText(id, roundFood(id, (FOODS[t.p].p * pItem.g) / FOODS[id].p))} – ${when}`);
        }
      }
      notes.push('Uykuya yakın olduğu için ağır besin yok. Mideyi çok doldurmadan kaslara protein gönderiyoruz; bu, gece salgılanan büyüme hormonu ve testosteron için de önemli.');
    } else if (pItem && !['yumurta', 'suzme', 'yogurt'].includes(t.p)) {
      const eq = equivalents(t.p, pItem.g, 'p', ['tavuk', 'hindi', 'kirmizi', 'levrek', 'ton', 'kiyma', 'tofu'], prof);
      if (eq.length) alts.push(`${FOODS[t.p].name} yerine: ${eq.join(', ')}`);
    }
    if (cItem && ['pirinc', 'yulaf', 'rice_cream', 'bulgur', 'patates'].includes(t.c)) {
      const eq = equivalents(t.c, cItem.g, 'c', ['pirinc', 'makarna', 'bulgur', 'patates', 'tatli_patates', 'yulaf', 'rice_cream'], prof);
      if (eq.length) alts.push(`${FOODS[t.c].name} yerine: ${eq.join(', ')}`);
    }
    if (side) {
      const s = side.filter(([id]) => allowedFood(id, prof)).map(([id, g, when]) => `${g} g ${FOODS[id].name} ${when}`);
      alts.push('Yan sebze rotasyonu: ' + s.join(', '));
    }
    if (m.role === 'ara') {
      if (t.c && ['muz', 'elma', 'kayisi'].includes(t.c)) {
        const fruits = ['muz', 'elma', 'kayisi'].filter(id => id !== t.c && allowedFood(id, prof)).map(id => itemText(id, roundFood(id, (FOODS[t.c].c * (cItem ? cItem.g : 0)) / FOODS[id].c)));
        if (fruits.length) alts.push('Meyve yerine: ' + fruits.join(' ya da '));
      }
      if (offset === 0) notes.push('Gün ortasında 1 bardak yeşil çay içebilirsin.');
    }
    if (m.role === 'kahvalti' && t.p === 'yumurta' && ['yulaf', 'rice_cream'].includes(t.c)) {
      const acc = { yulaf: 'yulafı', rice_cream: "rice cream'i" }[t.c];
      const top = t.f === 'fistik_ezmesi' ? ', üstüne fıstık ezmesini sür' : '';
      notes.push(`Malzemeleri pancake olarak da yapabilirsin: yumurtaları ve ${acc} karıştırıp yapışmaz tavada pişir${top}.`);
    }
    if (m.role === 'kahvalti' && t.p === 'yumurta') notes.push('Yumurta tüketemediğin günlerde yağsız dana kıyma ile aynı kahvaltıyı yapabilirsin.');
    if (m.role === 'spor_oncesi') notes.push('İdmandan 1,5–3 saat önce tüketilmeli. Bu öğünü asla atlama.');
    if (m.role === 'sabah_hafif') notes.push('Sabah idmanına aç gitmemek için kalkınca hafif bir karbonhidrat; yanında sade kahve içebilirsin.');
    if (m.atWork) notes.push('İş saatine denk geliyor: önceden hazırlayıp kaba koy, yanında götür.');

    return {
      time: m.time, role: m.role, title: m.title,
      items: sol.items.map(it => ({ text: itemText(it.id, it), kcal: Math.round(macro(it.id, it.g).k) })),
      kcal: Math.round(sol.total.k),
      macros: { p: Math.round(sol.total.p), c: Math.round(sol.total.c), f: Math.round(sol.total.f) },
      notes, alts,
    };
  });

  const total = out.reduce((s, m) => ({ k: s.k + m.kcal, p: s.p + m.macros.p, c: s.c + m.macros.c, f: s.f + m.macros.f }), { k: 0, p: 0, c: 0, f: 0 });
  return { out, total };
}
