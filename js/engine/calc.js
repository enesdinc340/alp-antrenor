// Enerji ve makro hesapları
import { roundTo, clamp } from './util.js';

export const GOALS = {
  yag: 'Yağ yakımı',
  kas: 'Kas kazanımı',
  rekomp: 'Sıkılaşma (rekompozisyon)',
  koru: 'Formu koruma',
};
export const LEVELS = { 1: 'Başlangıç', 2: 'Orta', 3: 'İleri' };
export const HEALTH = {
  hipertansiyon: 'Yüksek tansiyon',
  kalp: 'Kalp rahatsızlığı',
  diyabet: 'Diyabet / insülin direnci',
  tiroid: 'Tiroid',
  bobrek: 'Böbrek rahatsızlığı',
  hamilelik: 'Hamilelik / emzirme',
  ilac: 'Düzenli ilaç kullanımı',
};

export function bodyStats(p) {
  const h = p.height / 100;
  const bmi = p.weight / (h * h);
  const male = p.gender !== 'kadin';
  let bmr;
  if (p.bodyFat > 3 && p.bodyFat < 60) {
    const lbm = p.weight * (1 - p.bodyFat / 100);
    bmr = 370 + 21.6 * lbm; // Katch-McArdle
  } else {
    bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (male ? 5 : -161); // Mifflin-St Jeor
  }
  const job = p.works ? ({ masa: 1.25, ayakta: 1.4, agir: 1.55 }[p.jobType] || 1.3) : 1.2;
  const pal = job + (p.days || 3) * 0.04;
  const tdee = bmr * pal;
  // Kilolu bireylerde protein/yağ hesabı için referans kilo (BMI 25'in üstü kısmının 1/4'ü eklenir)
  const w25 = 25 * h * h;
  const refW = bmi > 25 ? w25 + (p.weight - w25) * 0.25 : p.weight;
  return { bmi, bmr, pal, tdee, refW, male };
}

export function targets(p) {
  const s = bodyStats(p);
  let goal = p.goal;
  if ((p.health || []).includes('hamilelik') && goal === 'yag') goal = 'koru';
  if (p.age < 18 && goal === 'yag') goal = 'rekomp';

  let kcal;
  if (goal === 'yag') kcal = s.tdee - clamp(s.tdee * 0.2, 300, 600);
  else if (goal === 'kas') kcal = s.tdee + clamp(s.tdee * 0.1, 150, 350);
  else if (goal === 'rekomp') kcal = s.tdee * 0.95;
  else kcal = s.tdee;

  const floor = Math.max(s.bmr, s.male ? 1500 : 1250);
  const floorHit = kcal < floor;
  kcal = roundTo(Math.max(kcal, floor), 10);

  const perKg = { yag: 2.2, kas: 2.0, rekomp: 2.2, koru: 1.8 }[goal] - (p.level === 1 ? 0.2 : 0);
  let prot = s.refW * perKg;
  if ((p.health || []).includes('bobrek')) prot = Math.min(prot, s.refW * 1.0);
  let fat = clamp(s.refW * 0.9, (kcal * 0.22) / 9, (kcal * 0.32) / 9);
  let carb = (kcal - prot * 4 - fat * 9) / 4;
  const minCarb = 80;
  if (carb < minCarb) {
    fat = Math.max(s.refW * 0.6, fat - ((minCarb - carb) * 4) / 9);
    carb = (kcal - prot * 4 - fat * 9) / 4;
    if (carb < minCarb) { prot = (kcal - fat * 9 - minCarb * 4) / 4; carb = minCarb; }
  }
  const trainDayWater = roundTo(p.weight * 0.035 + 1, 0.25);
  const water = Math.max(2.5, roundTo(p.weight * 0.035, 0.25));

  return {
    ...s, goal, floorHit,
    kcal, p: Math.round(prot), c: Math.round(carb), f: Math.round(fat),
    water, trainDayWater,
    steps: { yag: 10000, rekomp: 9000, kas: 7000, koru: 8000 }[goal],
  };
}
