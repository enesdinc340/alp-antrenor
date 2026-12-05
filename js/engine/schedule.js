// Öğün saatlerini uyku, iş ve idman saatine göre çıkarır.
import { toMin, toHHMM, r5, clamp } from './util.js';

export const SESSION_MIN = { 1: 60, 2: 75, 3: 90 };

export const ROLE_TITLES = {
  sabah_hafif: 'İdman öncesi hafif atıştırma',
  kahvalti: 'Kahvaltı',
  ara: 'Ara öğün',
  ogle: 'Öğle (ana öğün)',
  aksam: 'Akşam (ana öğün)',
  spor_oncesi: 'Spor öncesi ana öğün',
  spor_sonrasi: 'Spor sonrası ana öğün',
  son: 'Son öğün (protein ağırlıklı)',
  spor_sonrasi_son: 'Spor sonrası son öğün',
};

export function buildSchedule(p, kcal, cardioMin = 0) {
  const W = toMin(p.wake);
  let S = toMin(p.sleep);
  if (S <= W) S += 1440;
  const sleepMin = 1440 - (S - W);
  let T = toMin(p.trainTime);
  if (T < W) T += 1440;
  const dur = (SESSION_MIN[p.level] || 75) + cardioMin;
  const Tend = T + dur;

  let work = null;
  if (p.works && p.workStart && p.workEnd) {
    let a = toMin(p.workStart), b = toMin(p.workEnd);
    if (a < W) a += 1440;
    if (b < a) b += 1440;
    work = [a, b];
  }

  const target = kcal < 1700 ? 4 : kcal < 2700 ? 5 : 6;
  const lastLimit = S - 90; // son öğün uykudan en geç 1,5 saat önce
  const anchors = [];
  const morning = T - W < 180;

  if (morning) {
    // Sabah idmanı: kalkınca hafif bir şey, idman sonrası kahvaltı
    if (T - W >= 45) anchors.push({ t: W + 15, role: 'sabah_hafif' });
    anchors.push({ t: Tend + 40, role: 'kahvalti' });
    anchors.push({ t: Math.min(lastLimit, S - 120), role: 'son' });
  } else {
    anchors.push({ t: W + 30, role: 'kahvalti' });
    const pre = clamp(T - 120, W + 150, T - 90);
    const preOk = pre - (W + 30) >= 120;
    if (preOk) anchors.push({ t: pre, role: 'spor_oncesi' });
    const post = Tend + 40;
    const last = Math.min(lastLimit, S - 120);
    if (last - post >= 100) {
      anchors.push({ t: post, role: 'spor_sonrasi' });
      anchors.push({ t: last, role: 'son' });
    } else {
      anchors.push({ t: Math.min(post, lastLimit), role: 'spor_sonrasi_son' });
    }
    if (!preOk) anchors[0].role = 'kahvalti'; // kahvaltı aynı zamanda spor öncesi olur
  }

  // Boşlukları doldur
  anchors.sort((a, b) => a.t - b.t);
  // Her boşluk için eklenecek ara öğün sayısı: önce 4,5 saati aşan boşluklar zorunlu bölünür,
  // sonra hedef öğün sayısına ulaşana kadar en uzun aralık (3 saatten uzunsa) bölünür.
  const segs = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    if (a.role === 'spor_oncesi' || a.role === 'sabah_hafif') continue; // arada idman var
    const g = anchors[i + 1].t - a.t;
    segs.push({ i, g, n: Math.max(0, Math.ceil(g / 270) - 1) });
  }
  let total = anchors.length + segs.reduce((s, x) => s + x.n, 0);
  while (total < target && segs.length) {
    const s = segs.reduce((b, x) => (x.g / (x.n + 1) > b.g / (b.n + 1) ? x : b));
    if (s.g / (s.n + 2) < 150) break; // 2,5 saatten sık öğün koyma
    s.n++; total++;
  }
  const meals = [...anchors];
  for (const s of segs) {
    const a = anchors[s.i];
    for (let k = 1; k <= s.n; k++) meals.push({ t: a.t + (s.g * k) / (s.n + 1), role: 'ara' });
  }
  meals.sort((a, b) => a.t - b.t);

  // Ara öğünlerden öğle saatine denk gelene "öğle" de
  const lunchIdx = meals.findIndex(m => m.role === 'ara' && (m.t % 1440) >= 690 && (m.t % 1440) <= 900);
  if (lunchIdx >= 0 && !meals.some(m => m.role === 'spor_oncesi' && (m.t % 1440) >= 690 && (m.t % 1440) <= 870)) meals[lunchIdx].role = 'ogle';

  const out = meals.map((m, i) => {
    const t = r5(m.t);
    const atWork = work ? t >= work[0] && t <= work[1] : false;
    return { time: toHHMM(t), t, role: m.role, atWork, title: `Öğün ${i + 1} – ${ROLE_TITLES[m.role]}` };
  });

  return {
    meals: out,
    train: { start: toHHMM(T), end: toHHMM(Tend), dur, T, Tend },
    sleepMin, wake: toHHMM(W), sleep: toHHMM(S), work,
    morning,
  };
}
