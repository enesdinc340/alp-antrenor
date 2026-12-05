import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildProgram } from '../js/engine/program.js';
import { DEFAULT_SETTINGS } from '../js/data/defaults.js';
import { EXERCISES } from '../js/data/exercises.js';
import { FOODS } from '../js/data/foods.js';
import { toMin } from '../js/engine/util.js';
import fs from 'node:fs';

const base = {
  name: 'Test', gender: 'erkek', age: 28, height: 178, weight: 82, goal: 'yag', level: 2, days: 4,
  location: 'salon', wake: '07:00', sleep: '23:30', works: true, workStart: '09:00', workEnd: '18:00',
  jobType: 'masa', trainTime: '19:00', allergies: [], diet: 'normal', health: [], injuries: [], month: 1, startDate: '2026-12-07',
};

function* profiles() {
  const genders = ['erkek', 'kadin'];
  const goals = ['yag', 'kas', 'rekomp', 'koru'];
  const times = [['06:00', '22:30', '07:00'], ['07:00', '23:30', '18:30'], ['09:00', '01:30', '21:00'], ['07:00', '23:00', '12:00'], ['08:00', '00:00', '16:00']];
  let i = 0;
  for (const gender of genders) for (const goal of goals) for (const level of [1, 2, 3]) for (const days of [2, 3, 4, 5, 6]) {
    const [wake, sleep, trainTime] = times[i % times.length];
    const weight = gender === 'kadin' ? 52 + (i % 5) * 9 : 62 + (i % 6) * 12;
    yield {
      ...base, gender, goal, level, days, wake, sleep, trainTime, weight,
      height: gender === 'kadin' ? 162 : 178, age: 18 + (i % 40),
      location: i % 4 === 0 ? 'ev' : 'salon',
      allergies: [[], ['laktoz'], ['gluten'], ['yumurta', 'kuruyemis'], ['balik']][i % 5],
      diet: i % 7 === 0 ? 'vejetaryen' : 'normal',
      injuries: [[], ['bel'], ['diz'], ['omuz'], ['bel', 'diz']][i % 5],
      health: i % 11 === 0 ? ['hipertansiyon'] : [],
    };
    i++;
  }
}

test('her profil için program tutarlı', () => {
  let n = 0;
  for (const prof of profiles()) {
    n++;
    const p = buildProgram(prof, DEFAULT_SETTINGS);
    const label = JSON.stringify({ g: prof.gender, goal: prof.goal, l: prof.level, d: prof.days, w: prof.weight, t: prof.trainTime });

    // kalori hedefe yakın (±8%)
    const dev = Math.abs(p.dayTotal.k - p.summary.kcal) / p.summary.kcal;
    assert.ok(dev < 0.08, `kalori sapması ${Math.round(dev * 100)}% ${label} ${p.dayTotal.k}/${p.summary.kcal}`);
    // protein hedefin en az %85'i
    assert.ok(p.dayTotal.p >= p.summary.p * 0.85, `protein düşük ${label} ${p.dayTotal.p}/${p.summary.p}`);

    // öğün saatleri sıralı, uyanık saatlerde, aralar >= 1,5 saat
    const W = toMin(prof.wake); let S = toMin(prof.sleep); if (S <= W) S += 1440;
    const ts = p.meals.map(m => { const t = toMin(m.time); return t < W - 60 ? t + 1440 : t; });
    for (let i = 0; i < ts.length; i++) {
      assert.ok(ts[i] >= W && ts[i] <= S - 60, `öğün uyku saatinde ${label} ${p.meals[i].time}`);
      if (i) assert.ok(ts[i] - ts[i - 1] >= 90, `öğünler çok sık ${label} ${p.meals.map(m => m.time)}`);
    }
    assert.ok(p.meals.length >= 3 && p.meals.length <= 7, `öğün sayısı ${p.meals.length} ${label}`);

    // alerjen/diyet ihlali yok
    const text = p.meals.flatMap(m => m.items.map(i => i.text)).join(' | ');
    if (prof.allergies.includes('laktoz')) assert.ok(!/yoğurt|lor|peynir|whey/.test(text), `laktoz ${label} ${text}`);
    if (prof.allergies.includes('gluten')) assert.ok(!/yulaf|makarna|bulgur|ekmek/.test(text), `gluten ${label}`);
    if (prof.allergies.includes('yumurta')) assert.ok(!/yumurta/.test(text), `yumurta ${label}`);
    if (prof.allergies.includes('kuruyemis')) assert.ok(!/badem|fındık|ceviz|fıstık/.test(text), `kuruyemiş ${label}`);
    if (prof.allergies.includes('balik') || prof.diet === 'vejetaryen') assert.ok(!/somon|levrek|ton balığı/.test(text + p.meals.flatMap(m => m.alts).join(' ')), `balık ${label}`);
    if (prof.diet === 'vejetaryen') assert.ok(!/tavuk|hindi|kırmızı et|kıyma/.test(text), `vejetaryen ${label} ${text}`);
    for (const m of p.meals) for (const it of m.items) assert.ok(!/NaN|undefined/.test(it.text), `bozuk metin ${it.text}`);

    // idman
    assert.equal(p.training.days.length, prof.days, label);
    assert.equal(p.training.week.filter(w => !w.label.startsWith('Dinlenme')).length, prof.days);
    for (const d of p.training.days) {
      assert.ok(d.exercises.length >= 4, `az hareket ${label} ${d.title}`);
      const ids = d.exercises.map(e => e.id);
      assert.equal(new Set(ids).size, ids.length, `tekrarlanan hareket ${label}`);
      for (const e of d.exercises) {
        const ex = EXERCISES.find(x => x.id === e.id);
        assert.ok(ex.lvl <= prof.level, `seviye üstü hareket ${e.name}`);
        for (const inj of prof.injuries) assert.ok(!(ex.avoid || []).includes(inj), `sakatlık ihlali ${e.name} ${inj}`);
        if (prof.location === 'ev') assert.ok(['dumbbell', 'body', 'band'].includes(ex.equip), `evde makine ${e.name}`);
      }
    }
    // takviye güvenliği
    const names = p.supplements.map(s => s.name).join(' ');
    if (prof.health.length) assert.ok(!/Kafein|burner/i.test(names), `uyarıcı verildi ${label}`);
    if (prof.allergies.includes('laktoz') && /whey/i.test(names)) assert.ok(/laktozsuz/.test(names));
  }
  assert.ok(n >= 120);
});

test('her egzersizin fotoğrafı var', () => {
  for (const e of EXERCISES) {
    for (const k of [0, 1]) assert.ok(fs.existsSync(new URL(`../assets/exercises/${e.img}-${k}.jpg`, import.meta.url)), e.img);
  }
});

test('besin değerleri tutarlı', () => {
  for (const [id, f] of Object.entries(FOODS)) {
    if (f.k < 40) continue; // lifli sebzelerde fark doğal
    const k = f.p * 4 + f.c * 4 + f.f * 9;
    assert.ok(Math.abs(k - f.k) / f.k < 0.2, `${id}: ${k} vs ${f.k}`);
  }
});

test('18 yaş altı ve hamilelik güvenliği', () => {
  const a = buildProgram({ ...base, age: 16 }, DEFAULT_SETTINGS);
  assert.ok(!a.supplements.some(s => /Kreatin|Kafein/.test(s.name)));
  assert.ok(a.warnings.length > 0);
  const b = buildProgram({ ...base, gender: 'kadin', weight: 65, height: 165, health: ['hamilelik'] }, DEFAULT_SETTINGS);
  assert.equal(b.supplements.length, 0);
  assert.notEqual(b.meta.goal, 'Yağ yakımı');
});

test('yeni ay farklı hareketler getirir', () => {
  const m1 = buildProgram({ ...base, month: 1 }, DEFAULT_SETTINGS);
  const m2 = buildProgram({ ...base, month: 2 }, DEFAULT_SETTINGS);
  const a = m1.training.days.flatMap(d => d.exercises.map(e => e.id)).join();
  const b = m2.training.days.flatMap(d => d.exercises.map(e => e.id)).join();
  assert.notEqual(a, b);
});
