// Tüm parçaları birleştirip düzenlenebilir program nesnesini üretir.
import { targets, GOALS, LEVELS, HEALTH } from './calc.js';
import { buildSchedule } from './schedule.js';
import { buildMeals } from './nutrition.js';
import { buildTraining } from './training.js';
import { hoursText, fmt1, toMin } from './util.js';

const STIM_BLOCK = ['hipertansiyon', 'kalp', 'diyabet', 'tiroid', 'bobrek', 'hamilelik', 'ilac'];

export function pickSupplements(prof, tg, settings, sched) {
  const health = new Set(prof.health || []);
  const out = [];
  const notes = [];
  if (health.has('hamilelik')) {
    notes.push('Hamilelik/emzirme döneminde takviyeler yalnızca doktor onayıyla kullanılır; bu yüzden listeye eklenmedi.');
    return { list: out, notes };
  }
  const hasHealth = STIM_BLOCK.some(h => health.has(h));
  const adult = prof.age >= 18;
  const hoursToSleep = (toMin(prof.sleep) + (toMin(prof.sleep) <= toMin(prof.wake) ? 1440 : 0) - toMin(prof.trainTime)) / 60;
  for (const s of settings.supplements || []) {
    if (!s.active) continue;
    let ok = false;
    switch (s.rule) {
      case 'always': ok = true; break;
      case 'beginner': ok = prof.level === 1; break;
      case 'male': ok = prof.gender !== 'kadin'; break;
      case 'female': ok = prof.gender === 'kadin'; break;
      case 'whey': ok = tg.p >= 100 || prof.level >= 2; break;
      case 'creatine': ok = adult && !health.has('bobrek') && (prof.level === 3 || (prof.level === 2 && prof.goal !== 'koru')); break;
      case 'stimulant': ok = adult && !hasHealth && tg.goal === 'yag' && prof.level >= 2 && hoursToSleep >= 6; break;
      case 'fatloss': ok = tg.goal === 'yag'; break;
      case 'manual': ok = true; break;
      default: ok = false;
    }
    if (!ok) continue;
    const item = { kind: s.kind, name: s.name, time: s.time, dose: s.dose, link: s.link || '' };
    if (s.rule === 'whey' && (prof.allergies || []).includes('laktoz')) item.name = 'İzole whey protein (laktozsuz)';
    out.push(item);
  }
  if (hasHealth) notes.push('Sağlık durumun nedeniyle uyarıcı içeren takviyeler (kafein, yağ yakıcı) programa eklenmedi. Yeni bir takviyeye başlamadan önce doktoruna danış.');
  return { list: out, notes };
}

export function buildProgram(prof, settings) {
  const tg = targets(prof);
  const p = { ...prof, goal: tg.goal };
  const training = buildTraining(p);
  const cardioMin = Math.max(...training.days.map(d => d.cardioMin));
  const sched = buildSchedule(p, tg.kcal, cardioMin);
  const supp = pickSupplements(p, tg, settings, sched);
  const wheyShake = supp.list.some(s => /whey/i.test(s.name)) && !sched.meals.some(m => m.role === 'spor_sonrasi_son' && toMin(m.time) - sched.train.Tend % 1440 < 30);
  const nut = buildMeals(sched, tg, p, { wheyShake });

  const health = new Set(p.health || []);
  const caffeineOk = !STIM_BLOCK.some(h => health.has(h)) && p.age >= 18;

  // Zaman çizelgesi (öğünler + idman)
  const timeline = nut.meals.map(m => ({ time: m.time, label: m.title.replace(/^Öğün \d+ – /, ''), kind: 'meal', n: m.title.match(/^Öğün (\d+)/)[1] }));
  timeline.push({ time: sched.train.start, label: `Antrenman (${sched.train.dur} dk)`, kind: 'train' });
  if (wheyShake) timeline.push({ time: sched.train.end, label: 'İdman sonrası whey shake', kind: 'shake' });
  timeline.sort((a, b) => sortKey(a.time, p.wake) - sortKey(b.time, p.wake));

  const sleepH = sched.sleepMin;
  const intro = [];
  intro.push(`Uyku saatin ${sched.sleep} – ${sched.wake} (${hoursText(sleepH)}), antrenman saatin ${sched.train.start}. Öğün saatlerin bu düzene göre ayarlandı; mümkün olduğunca bu saatlere uy. Vücuttaki protein ve karbonhidrat dolaşımı açısından önemli.`);
  if (sched.work) intro.push('İş saatlerine denk gelen öğünleri önceden hazırlayıp kaplarda yanında taşıman gerekiyor. Pirinç gibi karbonhidratları 2 günlük pişirip buzdolabında saklayabilirsin; tüketeceğin günün sabahı ısıtıp kaba koy.');
  if (caffeineOk && !sched.morning) intro.push('Spordan 30–45 dakika önce sert bir Türk kahvesi, americano ya da filtre kahve içebilirsin. Yanına sade soda içersen pump artar ve mineral dengesi korunur.');
  intro.push(`Off (dinlenme) günlerinde de aynı öğün saatlerini koru. Spor öncesi öğünü normal ana öğün olarak tüket${wheyShake ? ', whey shake\'i atla' : ''}.`);

  const warnings = [];
  if (prof.age < 18) warnings.push('18 yaş altı: kalori açığı sınırlandı, kreatin ve uyarıcılar eklenmedi. Veli onayı ve doktor kontrolü önerilir.');
  if (health.size) warnings.push('Sağlık durumu bildirildi (' + [...health].map(h => HEALTH[h]).join(', ') + '). Programı göndermeden önce danışanın doktor onayı aldığından emin ol.');
  if (health.has('hamilelik')) warnings.push('Hamilelik/emzirme: kalori açığı uygulanmadı, takviye eklenmedi.');
  if (tg.bmi >= 35) warnings.push(`BMI ${fmt1(tg.bmi)}: eklem dostu hareketler ve doktor kontrolü önerilir.`);
  if (tg.floorHit) warnings.push('Hesaplanan kalori güvenli alt sınırın altında kaldığı için alt sınıra (' + tg.kcal + ' kcal) yükseltildi.');
  if (sleepH < 420) warnings.push(`Uyku süresi ${hoursText(sleepH)}: 7 saatin altında. Toparlanma için uyku süresini artırmasını önermelisin.`);
  if ((p.injuries || []).length) warnings.push('Sakatlık bildirildi: riskli hareketler otomatik çıkarıldı. Yine de hareketleri kontrol et.');
  if (Math.abs(nut.total.k - tg.kcal) / tg.kcal > 0.06) warnings.push(`Menü toplamı (${nut.total.k} kcal) hedeften (${tg.kcal} kcal) biraz sapıyor; gramajları düzenleyebilirsin.`);

  const importantNotes = [
    `Günlük en az ${fmt1(tg.water)} litre su; antrenman günlerinde toplam ${fmt1(tg.trainDayWater)} litre. İdmanda da su içmeyi ihmal etme.`,
    `Günde en az 7–8 saat uyku. Hedeflenen uyku: ${sched.sleep} – ${sched.wake}.`,
    `Günlük adım hedefi: ${tg.steps.toLocaleString('tr-TR')} adım.`,
    'Günlük zeytinyağı en fazla 10–15 g, tuz toplamda 5–6 g.',
    ...settings.importantNotes,
  ];

  const start = prof.startDate ? new Date(prof.startDate + 'T12:00:00') : new Date();
  const end = new Date(start); end.setDate(end.getDate() + 27);

  return {
    version: 1,
    meta: {
      client: prof.name || 'Danışan', month: prof.month || 1,
      startDate: dateTR(start), endDate: dateTR(end),
      goal: GOALS[tg.goal], level: LEVELS[p.level],
      createdAt: new Date().toISOString(),
    },
    profileSummary: [
      ['Yaş', `${prof.age}`], ['Boy', `${prof.height} cm`], ['Kilo', `${fmt1(prof.weight)} kg`],
      ['Hedef', GOALS[tg.goal]], ['Seviye', LEVELS[p.level]], ['İdman', `Haftada ${p.days} gün`],
    ],
    summary: {
      kcal: tg.kcal, p: tg.p, c: tg.c, f: tg.f,
      menuKcal: nut.total.k,
      water: tg.water, trainDayWater: tg.trainDayWater,
      sleep: hoursText(sleepH), steps: tg.steps,
      bmr: Math.round(tg.bmr), tdee: Math.round(tg.tdee), bmi: fmt1(tg.bmi),
    },
    timeline,
    intro,
    meals: nut.meals,
    shake: nut.shake,
    dayTotal: nut.total,
    supplements: supp.list,
    supplementNotes: supp.notes,
    discountCode: settings.discountCode || '',
    storeName: settings.storeName || '',
    extras: settings.extras || [],
    nutritionRules: [...settings.nutritionRules],
    importantNotes,
    training: { ...buildTrainingMeta(training) },
    trainingRules: [...settings.trainingRules],
    coachNote: prof.coachNote || '',
    warnings,
  };
}

function buildTrainingMeta(t) {
  return { splitName: t.splitName, days: t.days, week: t.week, rest: t.rest, progression: t.progression, sessionNote: t.sessionNote };
}
function sortKey(hhmm, wake) { const m = toMin(hhmm); return m < toMin(wake) - 60 ? m + 1440 : m; }
function dateTR(d) { return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
