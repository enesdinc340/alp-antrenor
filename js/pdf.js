// Program nesnesinden PDF üretir (pdfmake, tarayıcıda).
import { logoPNG, shade } from './logo.js';

const INK = '#16181d';
const MUTED = '#6b7079';
const LINE = '#e4e6ea';
const SOFT = '#f5f6f8';

async function toDataURL(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const b = await r.blob();
    return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(b); });
  } catch { return null; }
}

async function loadImages(program) {
  const ids = [...new Set(program.training.days.flatMap(d => d.exercises.map(e => e.img)).filter(Boolean))];
  const images = {};
  await Promise.all(ids.flatMap(id => [0, 1].map(async k => {
    const d = await toDataURL(`assets/exercises/${id}-${k}.jpg`);
    if (d) images[`${id}-${k}`] = d;
  })));
  return images;
}

const bullet = (arr, opts = {}) => ({ ul: arr.filter(Boolean).map(t => ({ text: t, margin: [0, 0, 0, 3] })), fontSize: 9.5, color: INK, margin: [0, 0, 0, 8], ...opts });

function sectionTitle(text, accent, opts = {}) {
  return {
    stack: [
      { text, fontSize: 18, bold: true, color: INK, margin: [0, 0, 0, 4] },
      { canvas: [{ type: 'rect', x: 0, y: 0, w: 46, h: 4, color: accent }] },
    ],
    margin: [0, 6, 0, 12],
    ...opts,
  };
}

function contactLine(s) {
  const parts = [];
  if (s.instagram) parts.push('Instagram: @' + s.instagram.replace(/^@/, ''));
  if (s.whatsapp || s.phone) parts.push('WhatsApp: ' + (s.whatsapp || s.phone));
  if (s.email) parts.push(s.email);
  if (s.website) parts.push(s.website);
  return parts.join('   ·   ');
}

export async function buildDocDefinition(program, settings) {
  const accent = settings.accent || '#E8442E';
  const accentSoft = shade(accent, 0.88);
  const [logo, images] = await Promise.all([logoPNG(settings, 400), loadImages(program)]);
  const m = program.meta, s = program.summary;
  const content = [];

  // ---------------- KAPAK ----------------
  const tiles = [
    ['Günlük kalori', `${s.kcal}`, 'kcal'],
    ['Protein', `${s.p}`, 'g'],
    ['Karbonhidrat', `${s.c}`, 'g'],
    ['Yağ', `${s.f}`, 'g'],
    ['Su', `${String(s.water).replace('.', ',')}`, 'L / gün'],
    ['Uyku', s.sleep, ''],
  ];
  const tile = ([label, val, unit]) => ({
    stack: [
      { text: label, fontSize: 8.5, color: MUTED },
      { text: [{ text: val, fontSize: 20, bold: true, color: INK }, { text: unit ? ' ' + unit : '', fontSize: 9, color: MUTED }], margin: [0, 2, 0, 0] },
    ],
    fillColor: SOFT, margin: [10, 9, 10, 9],
  });

  content.push(
    { canvas: [{ type: 'rect', x: 0, y: 0, w: 595.28, h: 252, color: INK }], absolutePosition: { x: 0, y: 0 } },
    { canvas: [{ type: 'rect', x: 0, y: 0, w: 595.28, h: 8, color: accent }], absolutePosition: { x: 0, y: 252 } },
    {
      columns: [
        logo ? { image: logo.data, width: logo.ratio >= 1 ? 86 : 86 * logo.ratio, margin: [0, 0, 0, 0] } : { text: '' },
        {
          stack: [
            { text: settings.brand || '', fontSize: 24, bold: true, color: '#ffffff' },
            { text: settings.slogan || '', fontSize: 10.5, color: '#c9ccd2', margin: [0, 3, 0, 0] },
          ], margin: [16, 18, 0, 0],
        },
      ],
      margin: [0, 10, 0, 0],
    },
    { text: 'KİŞİYE ÖZEL PROGRAM', fontSize: 9, bold: true, color: accent, characterSpacing: 1.5, margin: [0, 34, 0, 4] },
    { text: m.client, fontSize: 30, bold: true, color: '#ffffff' },
    { text: '', margin: [0, 50, 0, 0] },
    {
      columns: [
        { text: [{ text: `${m.month}. Ay programı\n`, bold: true, fontSize: 13 }, { text: `${m.startDate} – ${m.endDate}`, color: MUTED }], fontSize: 10.5, color: INK },
        { text: [{ text: 'Hedef: ', color: MUTED }, { text: m.goal + '\n', bold: true }, { text: 'Seviye: ', color: MUTED }, { text: m.level, bold: true }], fontSize: 10.5, color: INK, alignment: 'right' },
      ], margin: [0, 0, 0, 16],
    },
    {
      table: { widths: ['*', '*', '*'], body: [tiles.slice(0, 3).map(tile), tiles.slice(3).map(tile)] },
      layout: { hLineWidth: () => 4, vLineWidth: () => 4, hLineColor: () => '#ffffff', vLineColor: () => '#ffffff', paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0 },
      margin: [-4, 0, -4, 14],
    },
    {
      table: {
        widths: ['*', '*', '*', '*', '*', '*'],
        body: [
          program.profileSummary.map(([k]) => ({ text: k, fontSize: 8, color: MUTED })),
          program.profileSummary.map(([, v]) => ({ text: v, fontSize: 10, bold: true, color: INK })),
        ],
      },
      layout: 'noBorders', margin: [0, 0, 0, 16],
    },
  );

  content.push({ text: 'Günlük akış', fontSize: 12, bold: true, color: INK, margin: [0, 0, 0, 6] });
  content.push({
    table: {
      widths: [48, '*'],
      body: program.timeline.map(t => [
        { text: t.time, bold: true, fontSize: 10, color: t.kind === 'train' ? accent : INK },
        { text: t.kind === 'meal' ? `Öğün ${t.n} · ${t.label}` : t.label, fontSize: 10, color: t.kind === 'train' ? accent : INK, bold: t.kind === 'train' },
      ]),
    },
    layout: { hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0 : 0.6), vLineWidth: () => 0, hLineColor: () => LINE, paddingTop: () => 4, paddingBottom: () => 4 },
  });
  if (program.coachNote) {
    content.push({
      table: { widths: ['*'], body: [[{ stack: [{ text: 'Antrenörün notu', bold: true, fontSize: 10, color: accent, margin: [0, 0, 0, 3] }, { text: program.coachNote, fontSize: 10, color: INK }], fillColor: accentSoft, margin: [10, 8, 10, 8] }]] },
      layout: 'noBorders', margin: [0, 14, 0, 0],
    });
  }

  // ---------------- BESLENME ----------------
  content.push({ text: '', pageBreak: 'after' });
  content.push(sectionTitle(`Beslenme programı · ${m.month}. ay`, accent));
  for (const p of program.intro.filter(Boolean)) content.push({ text: p, fontSize: 10, color: INK, margin: [0, 0, 0, 6], lineHeight: 1.25 });
  content.push({ text: '', margin: [0, 0, 0, 6] });

  for (const meal of program.meals) {
    const itemRows = meal.items.filter(i => i.text).map(i => [
      { text: '•', color: accent, fontSize: 10, bold: true },
      { text: i.text, fontSize: 10, color: INK },
      { text: i.kcal ? `${i.kcal} kcal` : '', fontSize: 8.5, color: MUTED, alignment: 'right' },
    ]);
    const body = [
      [{
        colSpan: 3, fillColor: INK, margin: [8, 6, 8, 6],
        columns: [
          { text: [{ text: meal.time + '   ', color: accent, bold: true }, { text: meal.title, color: '#ffffff', bold: true }], fontSize: 11 },
          { text: `Toplam ${meal.kcal} kcal`, color: '#c9ccd2', fontSize: 9, alignment: 'right', width: 110, margin: [0, 1.5, 0, 0] },
        ],
      }, {}, {}],
      ...itemRows,
    ];
    if (meal.macros) body.push([{ colSpan: 3, text: `Protein ${meal.macros.p} g  ·  Karbonhidrat ${meal.macros.c} g  ·  Yağ ${meal.macros.f} g`, fontSize: 8, color: MUTED, margin: [0, 2, 0, 0] }, {}, {}]);
    const extra = [];
    if (meal.alts && meal.alts.filter(Boolean).length) extra.push({ text: 'Alternatifler', fontSize: 9, bold: true, color: INK, margin: [0, 4, 0, 2] }, bullet(meal.alts, { fontSize: 9, color: '#3b3f46', margin: [0, 0, 0, 2] }));
    if (meal.notes && meal.notes.filter(Boolean).length) extra.push(...meal.notes.filter(Boolean).map(n => ({ text: n, fontSize: 9, italics: true, color: '#3b3f46', margin: [0, 2, 0, 0] })));
    if (extra.length) body.push([{ colSpan: 3, stack: extra, margin: [0, 2, 0, 2] }, {}, {}]);
    content.push({
      unbreakable: true,
      table: { widths: [10, '*', 60], body },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: (i) => (i === 0 ? 2 : 4), paddingTop: () => 3, paddingBottom: () => 3 },
      margin: [0, 0, 0, 12],
    });
  }
  if (program.shake) {
    content.push({ text: [{ text: 'İdman sonrası: ', bold: true }, `1 ölçek whey protein (yalnızca suyla), ${program.shake.kcal} kcal, ${program.shake.p} g protein.`], fontSize: 10, color: INK, margin: [0, 0, 0, 10] });
  }
  const t = program.dayTotal;
  content.push({
    table: {
      widths: ['*', '*', '*', '*'],
      body: [
        ['Günlük toplam', 'Protein', 'Karbonhidrat', 'Yağ'].map(x => ({ text: x, fontSize: 8.5, color: '#ffffff', bold: true, fillColor: accent })),
        [`${t.k} kcal`, `${t.p} g`, `${t.c} g`, `${t.f} g`].map(x => ({ text: x, fontSize: 12, bold: true, color: INK, fillColor: accentSoft })),
      ],
    },
    layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 8, paddingTop: () => 5, paddingBottom: () => 5 },
    margin: [0, 0, 0, 16], unbreakable: true,
  });

  content.push({ text: 'Beslenme kuralları', fontSize: 12, bold: true, color: INK, margin: [0, 4, 0, 6] });
  content.push(bullet(program.nutritionRules));

  // ---------------- TAKVİYE ----------------
  if (program.supplements.length || program.supplementNotes.length) {
    content.push({ stack: [sectionTitle('Mikrolar ve supplementler', accent)], margin: [0, 10, 0, 0] });
    for (const kind of ['mikro', 'supplement']) {
      const rows = program.supplements.filter(x => x.kind === kind);
      if (!rows.length) continue;
      content.push({ text: kind === 'mikro' ? 'Kullanılacak vitamin ve mineraller' : 'Kullanılacak supplementler', fontSize: 11, bold: true, color: INK, margin: [0, 2, 0, 5] });
      content.push({
        table: {
          headerRows: 1, widths: [118, '*', 110, 46],
          body: [
            ['Ne zaman', 'Ürün', 'Doz', ''].map(x => ({ text: x, fontSize: 8.5, bold: true, color: MUTED })),
            ...rows.map(r => [
              { text: r.time, fontSize: 9.5, color: INK },
              { text: r.name, fontSize: 9.5, bold: true, color: INK },
              { text: r.dose, fontSize: 9, color: INK },
              r.link ? { text: 'Satın al', link: r.link, fontSize: 9, color: accent, bold: true, decoration: 'underline' } : { text: '' },
            ]),
          ],
        },
        layout: { hLineWidth: (i) => (i === 0 ? 0 : 0.6), vLineWidth: () => 0, hLineColor: () => LINE, paddingTop: () => 5, paddingBottom: () => 5 },
        margin: [0, 0, 0, 10],
      });
    }
    if (program.extras && program.extras.length) {
      content.push({ text: [{ text: 'Programda işine yarayacak ürünler: ', bold: true }, ...program.extras.flatMap((e, i) => [i ? ', ' : '', e.link ? { text: e.name, link: e.link, color: accent, decoration: 'underline' } : e.name])], fontSize: 9.5, color: INK, margin: [0, 0, 0, 8] });
    }
    if (program.discountCode) {
      content.push({
        table: { widths: ['*'], body: [[{ text: [{ text: 'İndirim kodun: ', color: INK }, { text: program.discountCode, bold: true, color: accent, fontSize: 13 }, { text: program.storeName ? `   (${program.storeName} – tüm alışverişte geçerli)` : '', color: MUTED, fontSize: 9 }], fillColor: accentSoft, margin: [10, 8, 10, 8], fontSize: 10.5 }]] },
        layout: 'noBorders', margin: [0, 0, 0, 10],
      });
    }
    for (const n of program.supplementNotes) content.push({ text: n, fontSize: 9, italics: true, color: '#3b3f46', margin: [0, 0, 0, 4] });
  }

  content.push({ stack: [sectionTitle('Önemli notlar', accent)], margin: [0, 10, 0, 0] });
  content.push(bullet(program.importantNotes));

  // ---------------- ANTRENMAN ----------------
  const tr = program.training;
  content.push({ text: '', pageBreak: 'after' });
  content.push(sectionTitle(`Antrenman programı · ${m.month}. ay`, accent));
  content.push({ text: [{ text: tr.splitName, bold: true }, '   ·   ', tr.sessionNote, '   ·   Set arası dinlenme: ', { text: tr.rest, bold: true }], fontSize: 10, color: INK, margin: [0, 0, 0, 10] });
  content.push({
    table: {
      widths: tr.week.map(() => '*'),
      body: [
        tr.week.map(w => ({ text: w.day, fontSize: 8.5, bold: true, color: '#ffffff', fillColor: INK, alignment: 'center' })),
        tr.week.map(w => {
          const off = /Dinlenme/.test(w.label);
          return { text: off ? 'OFF' : w.label.replace(/^(\d+)\. Gün – /, 'Gün $1\n'), fontSize: 8, bold: !off, color: off ? MUTED : INK, fillColor: off ? SOFT : accentSoft, alignment: 'center' };
        }),
      ],
    },
    layout: { hLineWidth: () => 2, vLineWidth: () => 2, hLineColor: () => '#ffffff', vLineColor: () => '#ffffff', paddingTop: () => 5, paddingBottom: () => 5 },
    margin: [0, 0, 0, 12],
  });
  content.push({ text: 'Antrenman kuralları', fontSize: 12, bold: true, color: INK, margin: [0, 0, 0, 6] });
  content.push(bullet(program.trainingRules));

  tr.days.forEach((d, di) => {
    const header = {
      table: { widths: ['*'], body: [[{ columns: [{ text: d.title, fontSize: 13, bold: true, color: '#ffffff' }, { text: d.focus || '', fontSize: 9, color: '#c9ccd2', alignment: 'right', margin: [0, 3, 0, 0] }], fillColor: INK, margin: [10, 7, 10, 7] }]] },
      layout: 'noBorders', margin: [0, 6, 0, 4],
    };
    const rows = d.exercises.filter(e => e.name).map((e, i) => {
      const a = images[`${e.img}-0`], b = images[`${e.img}-1`];
      const pics = a ? { columns: [{ image: a, width: 52 }, b ? { image: b, width: 52 } : { text: '' }], columnGap: 3 } : { text: '' };
      return [
        { text: String(i + 1), fontSize: 11, bold: true, color: accent, margin: [0, 2, 0, 0] },
        pics,
        {
          stack: [
            { text: e.name, fontSize: 10.5, bold: true, color: INK },
            e.tr ? { text: e.tr, fontSize: 8.5, color: MUTED, margin: [0, 1, 0, 2] } : { text: '' },
            e.note ? { text: e.note, fontSize: 8.5, color: '#3b3f46' } : { text: '' },
          ],
        },
        { stack: [{ text: e.sets, fontSize: 10, bold: true, color: INK }, e.video ? { text: 'Videoyu izle', link: e.video, decoration: 'underline', fontSize: 8.5, color: accent, bold: true, margin: [0, 4, 0, 0] } : { text: '' }] },
      ];
    });
    content.push({
      stack: [
        header,
        {
          table: { widths: [12, 107, '*', 92], body: rows, dontBreakRows: true },
          layout: { hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0 : 0.6), vLineWidth: () => 0, hLineColor: () => LINE, paddingTop: () => 6, paddingBottom: () => 6, paddingLeft: () => 3, paddingRight: () => 3 },
        },
        d.cardio ? { text: [{ text: 'Kardiyo: ', bold: true, color: accent }, d.cardio], fontSize: 9.5, color: INK, margin: [0, 6, 0, 0] } : { text: '' },
      ],
      margin: [0, 0, 0, 14],
    });
  });

  content.push({ stack: [sectionTitle('Bu ayın ilerleme planı', accent)], margin: [0, 4, 0, 0], unbreakable: true });
  content.push(bullet(tr.progression));
  content.push({ text: 'Haftalık takip (her hafta aynı gün, sabah aç karnına)', fontSize: 11, bold: true, color: INK, margin: [0, 6, 0, 6] });
  content.push({
    table: {
      widths: [60, '*', '*', '*', '*'],
      body: [
        ['', 'Kilo', 'Bel çevresi', 'Fotoğraf', 'Not'].map(x => ({ text: x, fontSize: 9, bold: true, color: MUTED })),
        ...[1, 2, 3, 4].map(w => [{ text: `${w}. hafta`, fontSize: 9.5, bold: true }, '', '', '', '']),
      ],
    },
    layout: { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => LINE, vLineColor: () => LINE, paddingTop: () => 8, paddingBottom: () => 8 },
    unbreakable: true,
  });

  const contact = contactLine(settings);
  return {
    pageSize: 'A4',
    pageMargins: [40, 46, 40, 46],
    info: { title: `${m.client} – ${m.month}. Ay Programı`, author: settings.brand, creator: settings.brand },
    defaultStyle: { font: 'Roboto', fontSize: 10, color: INK, lineHeight: 1.15 },
    header: (page) => page === 1 ? null : {
      margin: [40, 18, 40, 0],
      columns: [
        { text: settings.brand || '', fontSize: 8.5, bold: true, color: accent },
        { text: `${m.client} · ${m.month}. ay`, fontSize: 8.5, color: MUTED, alignment: 'right' },
      ],
    },
    footer: (page, count) => ({
      margin: [40, 12, 40, 0],
      columns: [
        { text: contact, fontSize: 8, color: MUTED },
        { text: `${page} / ${count}`, fontSize: 8, color: MUTED, alignment: 'right', width: 40 },
      ],
    }),
    content,
  };
}

export function fileName(program) {
  const map = { ç: 'c', Ç: 'C', ğ: 'g', Ğ: 'G', ı: 'i', İ: 'I', ö: 'o', Ö: 'O', ş: 's', Ş: 'S', ü: 'u', Ü: 'U' };
  const n = (program.meta.client || 'danisan').replace(/[çÇğĞıİöÖşŞüÜ]/g, c => map[c]).replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_') || 'danisan';
  return `${n}_${program.meta.month}-ay_program.pdf`;
}

export async function makePdf(program, settings) {
  const dd = await buildDocDefinition(program, settings);
  return window.pdfMake.createPdf(dd);
}
