// Antrenman programı: bölünme, hareket seçimi, set/tekrar, kardiyo ve aylık ilerleme.
import { EXERCISES, videoLink } from '../data/exercises.js';

const COMPOUND = new Set(['chest_compound', 'chest_incline', 'shoulder_press', 'back_vertical', 'back_horizontal', 'quad_compound', 'quad_secondary', 'hinge', 'glute']);

// [slot, en düşük seviye]
const T = {
  fullA: { title: 'Tüm vücut A', focus: 'Bacak, göğüs, sırt, omuz', slots: [['quad_compound', 1], ['chest_compound', 1], ['back_vertical', 1], ['shoulder_press', 1], ['ham_iso', 1], ['biceps', 2], ['triceps', 2], ['core', 1]] },
  fullB: { title: 'Tüm vücut B', focus: 'Arka bacak, üst göğüs, sırt, omuz', slots: [['hinge', 1], ['chest_incline', 1], ['back_horizontal', 1], ['shoulder_lateral', 1], ['quad_secondary', 1], ['triceps', 2], ['biceps', 3], ['core', 1]] },
  fullC: { title: 'Tüm vücut C', focus: 'Bacak, göğüs, sırt, arka omuz', slots: [['quad_secondary', 1], ['chest_compound', 1], ['back_vertical', 1], ['rear_delt', 1], ['glute', 1], ['calf', 1], ['core', 1]] },
  push: { title: 'İtiş günü', focus: 'Göğüs, omuz, arka kol', slots: [['chest_incline', 1], ['chest_compound', 1], ['chest_iso', 1], ['shoulder_press', 1], ['shoulder_lateral', 1], ['triceps', 1], ['triceps', 2]] },
  pull: { title: 'Çekiş günü', focus: 'Sırt, arka omuz, ön kol', slots: [['back_vertical', 1], ['back_horizontal', 1], ['back_pullover', 2], ['rear_delt', 1], ['traps', 3], ['biceps', 1], ['biceps', 2], ['core', 1]] },
  legs: { title: 'Bacak günü', focus: 'Ön bacak, arka bacak, kalça, baldır', slots: [['quad_compound', 1], ['quad_secondary', 1], ['hinge', 1], ['ham_iso', 1], ['quad_iso', 2], ['calf', 1], ['core', 1], ['core', 3]] },
  push2: { title: 'İtiş günü (omuz odaklı)', focus: 'Omuz, üst göğüs, arka kol', slots: [['shoulder_press', 1], ['shoulder_lateral', 1], ['shoulder_lateral', 2], ['chest_incline', 1], ['chest_iso', 1], ['triceps', 1], ['triceps', 2]] },
  pull2: { title: 'Çekiş günü B', focus: 'Sırt kalınlığı, arka omuz, ön kol', slots: [['back_horizontal', 1], ['back_vertical', 1], ['rear_delt', 1], ['back_pullover', 2], ['traps', 3], ['biceps', 1], ['biceps', 2], ['core', 1]] },
  legs2: { title: 'Bacak günü B', focus: 'Kalça, arka bacak, ön bacak', slots: [['glute', 1], ['hinge', 1], ['quad_secondary', 1], ['ham_iso', 1], ['quad_iso', 1], ['calf', 1], ['core', 1]] },
  upperA: { title: 'Üst vücut A', focus: 'Göğüs, sırt, omuz, kollar', slots: [['chest_compound', 1], ['back_vertical', 1], ['shoulder_press', 1], ['back_horizontal', 1], ['chest_iso', 2], ['biceps', 1], ['triceps', 1]] },
  lowerA: { title: 'Alt vücut A', focus: 'Ön bacak ağırlıklı', slots: [['quad_compound', 1], ['hinge', 1], ['quad_secondary', 1], ['ham_iso', 1], ['calf', 1], ['core', 1]] },
  upperB: { title: 'Üst vücut B', focus: 'Üst göğüs, sırt kalınlığı, omuz', slots: [['chest_incline', 1], ['back_horizontal', 1], ['shoulder_lateral', 1], ['back_vertical', 1], ['rear_delt', 2], ['triceps', 1], ['biceps', 1]] },
  lowerB: { title: 'Alt vücut B', focus: 'Kalça ve arka bacak ağırlıklı', slots: [['glute', 1], ['quad_secondary', 1], ['ham_iso', 1], ['quad_iso', 1], ['calf', 1], ['core', 1]] },
};

const SPLITS = {
  2: { name: 'Tüm vücut (2 gün)', days: ['fullA', 'fullB'], week: [0, null, null, 1, null, null, null] },
  '3b': { name: 'Tüm vücut (3 gün)', days: ['fullA', 'fullB', 'fullC'], week: [0, null, 1, null, 2, null, null] },
  3: { name: 'İtiş / Çekiş / Bacak', days: ['push', 'pull', 'legs'], week: [0, null, 1, null, 2, null, null] },
  4: { name: 'Üst / Alt vücut', days: ['upperA', 'lowerA', 'upperB', 'lowerB'], week: [0, 1, null, 2, 3, null, null] },
  5: { name: 'İtiş / Çekiş / Bacak + İtiş / Çekiş', days: ['push', 'pull', 'legs', 'push2', 'pull2'], week: [0, 1, null, 2, 3, 4, null] },
  6: { name: 'İtiş / Çekiş / Bacak ×2', days: ['push', 'pull', 'legs', 'push2', 'pull2', 'legs2'], week: [0, 1, 2, 3, 4, 5, null] },
};
const WEEKDAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const MAX_EX = { 1: 6, 2: 7, 3: 8 };
const HOME_EQUIP = new Set(['dumbbell', 'body', 'band']);
// Başlangıçta makine/kablo öncelikli (öğrenmesi ve güvenliği kolay)
const EQUIP_PREF = { 1: ['machine', 'cable', 'dumbbell', 'body', 'band', 'barbell'], 2: ['machine', 'dumbbell', 'cable', 'barbell', 'body', 'band'], 3: ['barbell', 'machine', 'dumbbell', 'cable', 'body', 'band'] };

function candidates(slot, prof) {
  const inj = new Set(prof.injuries || []);
  const pref = EQUIP_PREF[prof.level];
  return EXERCISES
    .filter(e => e.slot.includes(slot))
    .filter(e => e.lvl <= prof.level)
    .filter(e => !(e.avoid || []).some(a => inj.has(a)))
    .filter(e => prof.location !== 'ev' || HOME_EQUIP.has(e.equip))
    .sort((a, b) => (a.slot[0] === slot ? 0 : 1) - (b.slot[0] === slot ? 0 : 1) || pref.indexOf(a.equip) - pref.indexOf(b.equip));
}

function scheme(slot, ex, prof, isFirst, isLastIso) {
  const L = prof.level;
  if (slot === 'core') {
    if (ex.timed) return { sets: L === 1 ? '3 set × 30–45 sn' : '4 set × 45–60 sn', note: '' };
    return { sets: L === 1 ? '3 × (15-15-12)' : '4 × (20-15-15-12)', note: '' };
  }
  if (slot === 'calf') return { sets: L === 1 ? '3 × (15-15-15)' : '4 × (15-15-12-12)', note: '' };
  const comp = COMPOUND.has(slot);
  let sets, note = '';
  if (L === 1) sets = comp ? '3 × (12-10-10)' : '3 × (12-12-12)';
  else if (L === 2) sets = comp ? '4 × (10-10-8-8)' : '4 × (12-12-10-10)';
  else sets = comp ? '4 × (10-10-8-8)' : '4 × (12-10-10-8)';
  if (L === 3 && isFirst) note = 'Son 2 sette tükenişe git; son 4 tekrarda tepe noktada 2 sn sıkıştır, 4 sn\'de indir.';
  else if (L === 3 && isLastIso) note = 'Son sette drop set: ağırlığı %30 azaltıp tükenişe kadar devam.';
  else if (L === 2 && isFirst) note = 'Son sette tükenişe 1 tekrar kalana kadar zorla.';
  else if (L === 1 && isFirst) note = 'İlk hafta hafif kiloyla formu öğren, her seti 2–3 tekrar daha yapabilecek şekilde bitir.';
  return { sets, note };
}

function cardio(prof, tKey) {
  const g = prof.goal, L = prof.level, home = prof.location === 'ev';
  const knee = (prof.injuries || []).includes('diz');
  const legDay = tKey.startsWith('legs') || tKey.startsWith('lower');
  if (g === 'yag' || g === 'rekomp') {
    const min = g === 'yag' ? ({ 1: 20, 2: 30, 3: 35 }[L]) : ({ 1: 15, 2: 20, 3: 25 }[L]);
    if (home) return { min, text: `İdman sonu ${min} dakika tempolu yürüyüş ya da yerinde kardiyo (nabız orta seviyede, konuşabilecek tempoda).` };
    if (legDay || knee) return { min, text: `İdman sonu ${min} dakika sabit tempoda, orta dirençte bisiklet.` };
    const inc = { 1: '8–10', 2: '12', 3: '15' }[L];
    return { min, text: `İdman sonu ${min} dakika koşu bandında eğimli yürüyüş (eğim ${inc}, hız 4,5–5).` };
  }
  return { min: 10, text: 'İdman sonu 10 dakika hafif tempolu yürüyüş ile soğuma.' };
}

export function buildTraining(prof) {
  const days = Math.min(6, Math.max(2, prof.days || 3));
  const split = days === 3 && prof.level === 1 ? SPLITS['3b'] : SPLITS[days];
  const monthShift = Math.max(0, (prof.month || 1) - 1);
  const seen = {}; // aynı şablon ikinci kez gelirse farklı hareket seçilsin

  const dayPlans = split.days.map((key, di) => {
    const tpl = T[key];
    const base = key.replace(/2$/, '');
    seen[base] = (seen[base] || 0) + 1;
    const variant = seen[base] - 1 + monthShift;
    const used = new Set();
    const slots = tpl.slots.filter(([, l]) => l <= prof.level);
    const core = slots.filter(([s]) => s === 'core');
    const main = slots.filter(([s]) => s !== 'core').slice(0, MAX_EX[prof.level] - core.length);
    const chosen = [];
    for (const [slot] of [...main, ...core]) {
      const c = candidates(slot, prof).filter(e => !used.has(e.id));
      if (!c.length) continue;
      const ex = c[(variant + chosen.filter(x => x.slot === slot).length) % c.length];
      used.add(ex.id);
      chosen.push({ slot, ex });
    }
    const lastIsoIdx = chosen.map(x => !COMPOUND.has(x.slot) && x.slot !== 'core' && x.slot !== 'calf').lastIndexOf(true);
    const exercises = chosen.map(({ slot, ex }, i) => {
      const sc = scheme(slot, ex, prof, i === 0, i === lastIsoIdx);
      return { name: ex.name, tr: ex.tr, sets: sc.sets, note: [sc.note, ex.cue].filter(Boolean).join(' '), img: ex.img, video: videoLink(ex), id: ex.id };
    });
    const c = cardio(prof, key);
    return { title: `${di + 1}. Gün – ${tpl.title}`, focus: tpl.focus, exercises, cardio: c.text, cardioMin: c.min };
  });

  const week = WEEKDAYS.map((d, i) => {
    const idx = split.week[i];
    return { day: d, label: idx === null ? 'Dinlenme (OFF)' : dayPlans[idx].title };
  });

  const rest = { 1: '60–90 saniye', 2: '90–120 saniye', 3: '120–150 saniye' }[prof.level];
  const progression = {
    1: [
      '1. hafta: Hareketleri öğren. Hafif kiloyla çalış, her seti 2–3 tekrar daha yapabilecek şekilde bitir. Kullandığın kiloları not al.',
      '2. hafta: Aynı kilolarla tüm setlerde yazılı tekrarları tam ve temiz tamamla.',
      '3. hafta: Tekrar üst sınırına rahat ulaştığın harekette ağırlığı %5 (ya da 1 kademe) artır.',
      '4. hafta: Yeni kilolarla formu koru. Ay sonunda ölçü ve fotoğrafla değerlendirme yapıyoruz.',
    ],
    2: [
      '1. hafta: Yazılı tekrarları doğru formla yapabildiğin en yüksek kiloyu bul ve not al.',
      '2. hafta: Her harekette ya 1 tekrar ya da 2,5 kg artır.',
      '3. hafta: Son setleri tükenişe 1 tekrar kalana kadar zorla.',
      '4. hafta: Kiloları koru, tekrar kalitesine odaklan. Ay sonunda ölçü ve fotoğrafla değerlendirme.',
    ],
    3: [
      '1. hafta: Çalışma kilolarını belirle; ilk hareketlerde yazılı teknikleri uygula.',
      '2. hafta: Ana hareketlerde 2,5 kg ya da 1 tekrar artır.',
      '3. hafta: En yüksek yoğunluk haftası: tükeniş setleri ve drop setler tam uygulanır.',
      '4. hafta: Toparlanma (deload): set sayısını 1 azalt, kiloları %10 düşür. Ay sonunda değerlendirme.',
    ],
  }[prof.level];

  return {
    splitName: split.name, days: dayPlans, week, rest, progression,
    steps: null,
    sessionNote: prof.location === 'ev' ? 'Ev programı: dambıl, lastik bant ve vücut ağırlığıyla hazırlandı.' : 'Salon programı.',
  };
}
