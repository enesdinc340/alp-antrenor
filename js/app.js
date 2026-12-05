import { buildProgram } from './engine/program.js';
import { HEALTH } from './engine/calc.js';
import { FOODS } from './data/foods.js';
import { EXERCISES, videoLink } from './data/exercises.js';
import * as store from './storage.js';
import { autoLogoSVG, shade, logoSource } from './logo.js';
import { makePdf, fileName } from './pdf.js';

{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const debounce = (fn, ms = 400) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  let settings = store.getSettings();
  const state = { profile: null, program: null };

  // ---------------- genel ----------------
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
  }
  function show(view) {
    $$('.view').forEach(v => v.classList.toggle('on', v.id === 'view-' + view));
    const tab = view === 'edit' ? 'new' : view;
    $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.view === tab));
    window.scrollTo({ top: 0 });
    if (view === 'clients') renderClients();
    if (view === 'settings') fillSettings();
  }
  // "Yeni program" sekmesi: açık bir program varsa önce ona döner, düzenleyicideyken basılırsa forma geçer
  $$('.tabs button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.view !== 'new') return show(b.dataset.view);
    if (state.program && !$('#view-edit').classList.contains('on')) return show('edit');
    if (state.profile) fillForm(state.profile);
    show('new');
  }));

  function logoMarkup() {
    if (settings.logo && settings.logo.data) return `<img src="${esc(settings.logo.data)}" alt="">`;
    return autoLogoSVG(settings.brand, settings.accent);
  }
  function applyBrand() {
    const r = document.documentElement.style;
    r.setProperty('--accent', settings.accent || '#E8442E');
    r.setProperty('--accent-soft', shade(settings.accent || '#E8442E', 0.88));
    $('#brandName').textContent = settings.brand || '';
    $('#brandSlogan').textContent = settings.slogan || '';
    $('#brandLogo').innerHTML = logoMarkup();
    document.title = settings.brand || 'Antrenör';
    $('#favicon').href = logoSource(settings);
  }

  // ---------------- FORM ----------------
  const DISLIKE_IDS = ['tavuk', 'hindi', 'kirmizi', 'kiyma', 'somon', 'levrek', 'ton', 'lor', 'suzme', 'tofu', 'pirinc', 'yulaf', 'rice_cream', 'bulgur', 'makarna', 'patates', 'tatli_patates', 'muz', 'elma', 'kayisi', 'avokado', 'zeytin', 'brokoli', 'bezelye', 'ispanak'];
  $('#dislikeChips').innerHTML = DISLIKE_IDS.map(id => `<label><input type="checkbox" value="${id}"><span>${esc(FOODS[id].name.replace(/ \(.*\)/, ''))}</span></label>`).join('');
  $('#healthChips').innerHTML = Object.entries(HEALTH).map(([k, v]) => `<label><input type="checkbox" value="${k}"><span>${esc(v)}</span></label>`).join('');

  const form = $('#profileForm');
  const syncWork = () => $$('.work', form).forEach(el => { el.hidden = !form.works.checked; });
  form.works.addEventListener('change', syncWork);

  function readForm() {
    const f = form;
    const num = (n) => { const v = parseFloat(String(f[n].value).replace(',', '.')); return Number.isFinite(v) ? v : null; };
    const group = (g) => $$(`[data-group="${g}"] input:checked`, f).map(i => i.value);
    return {
      clientId: state.profile?.clientId || null,
      name: f.name.value.trim(),
      gender: f.gender.value,
      age: num('age'), height: num('height'), weight: num('weight'), bodyFat: num('bodyFat'),
      month: Math.max(1, Math.round(num('month') || 1)),
      startDate: f.startDate.value || todayISO(),
      goal: f.querySelector('[name=goal]:checked').value,
      level: Number(f.querySelector('[name=level]:checked').value),
      days: Number(f.days.value),
      location: f.location.value,
      trainTime: f.trainTime.value, wake: f.wake.value, sleep: f.sleep.value,
      works: f.works.checked, workStart: f.workStart.value, workEnd: f.workEnd.value, jobType: f.jobType.value,
      diet: f.diet.value,
      allergies: group('allergies'), dislikes: group('dislikes'), health: group('health'), injuries: group('injuries'),
      coachNote: f.coachNote.value.trim(),
    };
  }
  function fillForm(p) {
    const f = form;
    for (const k of ['name', 'gender', 'age', 'height', 'weight', 'bodyFat', 'month', 'startDate', 'days', 'location', 'trainTime', 'wake', 'sleep', 'workStart', 'workEnd', 'jobType', 'diet', 'coachNote']) {
      if (f[k] && p[k] !== undefined && p[k] !== null) f[k].value = p[k];
      else if (f[k] && (k === 'bodyFat' || k === 'coachNote')) f[k].value = '';
    }
    f.works.checked = !!p.works;
    const goal = f.querySelector(`[name=goal][value="${p.goal}"]`); if (goal) goal.checked = true;
    const lvl = f.querySelector(`[name=level][value="${p.level}"]`); if (lvl) lvl.checked = true;
    for (const g of ['allergies', 'dislikes', 'health', 'injuries']) $$(`[data-group="${g}"] input`, f).forEach(i => { i.checked = (p[g] || []).includes(i.value); });
    syncWork();
    $('#formTitle').textContent = p.name ? `${p.name} · ${p.month || 1}. ay` : 'Yeni danışan';
  }
  function validate(p) {
    const bad = [];
    if (!p.name) bad.push('name');
    if (!(p.age >= 14 && p.age <= 90)) bad.push('age');
    if (!(p.height >= 130 && p.height <= 230)) bad.push('height');
    if (!(p.weight >= 35 && p.weight <= 250)) bad.push('weight');
    for (const k of ['trainTime', 'wake', 'sleep']) if (!p[k]) bad.push(k);
    $$('.invalid', form).forEach(el => el.classList.remove('invalid'));
    bad.forEach(k => form[k] && form[k].classList.add('invalid'));
    if (bad.length) { form[bad[0]].focus(); toast('Eksik ya da hatalı alanları kontrol et.'); }
    return !bad.length;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const p = readForm();
    if (!validate(p)) return;
    generate(p);
  });
  form.addEventListener('input', debounce(() => store.saveDraft({ profile: readForm() }), 600));
  $('#resetForm').addEventListener('click', () => {
    state.profile = null; state.program = null;
    form.reset(); form.startDate.value = todayISO(); syncWork();
    $('#formTitle').textContent = 'Yeni danışan';
    store.saveDraft(null);
  });

  function generate(p) {
    const program = buildProgram(p, settings);
    program.id = 'p' + Date.now().toString(36);
    const c = store.upsertClient(p, program);
    state.profile = { ...p, clientId: c.id };
    state.program = program;
    renderEditor();
    show('edit');
    toast('Program hazır. Düzenleyip PDF indirebilirsin.');
  }

  // ---------------- DÜZENLEYİCİ ----------------
  const saveProgram = debounce(() => { if (state.program && state.profile) store.upsertClient(state.profile, state.program); }, 500);

  function getPath(obj, path) { return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj); }
  function setPath(obj, path, val) {
    const ks = path.split('.'); const last = ks.pop();
    const o = ks.reduce((a, k) => a[k], obj); o[last] = val;
  }
  const inp = (path, val, attrs = '') => `<input data-path="${path}" value="${esc(val)}" ${attrs}>`;
  const lines = (path, arr, rows = 3, ph = '') => `<textarea data-list="${path}" rows="${Math.max(rows, (arr || []).length + 1)}" placeholder="${esc(ph)}">${esc((arr || []).join('\n'))}</textarea>`;

  function recalc() {
    const P = state.program;
    let k = 0;
    P.meals.forEach((m, i) => {
      m.kcal = m.items.reduce((s, it) => s + (Number(it.kcal) || 0), 0);
      k += m.kcal;
      const el = $(`[data-mealkcal="${i}"]`); if (el) el.textContent = `${m.kcal} kcal`;
    });
    if (P.shake) k += P.shake.kcal;
    P.dayTotal.k = k;
    const el = $('#menuKcal'); if (el) el.innerHTML = `${k}<i>kcal</i>`;
  }

  function renderStats() {
    const P = state.program, s = P.summary;
    $('#stats').innerHTML = [
      ['Hedef kalori', s.kcal, 'kcal', true],
      ['Menü toplamı', `<span id="menuKcal">${P.dayTotal.k}<i>kcal</i></span>`, '', false, true],
      ['Protein', s.p, 'g'], ['Karbonhidrat', s.c, 'g'], ['Yağ', s.f, 'g'],
      ['Su', String(s.water).replace('.', ','), 'L'],
      ['Bazal / Günlük', `${s.bmr}`, `/ ${s.tdee}`],
      ['BMI', s.bmi, ''],
    ].map(([l, v, u, hl, raw]) => `<div class="stat${hl ? ' hl' : ''}"><small>${l}</small><b>${raw ? v : esc(v)}${u ? `<i>${esc(u)}</i>` : ''}</b></div>`).join('');
  }

  function renderEditor() {
    const P = state.program;
    $('#editTitle').textContent = `${P.meta.client} · ${P.meta.month}. ay`;
    $('#warnings').innerHTML = P.warnings.map(w => `<div class="warn"><b>Dikkat:</b> ${esc(w)}</div>`).join('');
    renderStats();

    const meals = P.meals.map((m, i) => `
      <div class="meal">
        <div class="meal-h">${inp(`meals.${i}.time`, m.time, 'type="time" aria-label="Saat"')}${inp(`meals.${i}.title`, m.title, 'aria-label="Başlık"')}<span class="kc" data-mealkcal="${i}">${m.kcal} kcal</span></div>
        ${m.items.map((it, j) => `<div class="item">${inp(`meals.${i}.items.${j}.text`, it.text, 'aria-label="Besin"')}${inp(`meals.${i}.items.${j}.kcal`, it.kcal, 'type="number" inputmode="numeric" aria-label="kcal" data-num')}<button class="x" data-del="meals.${i}.items.${j}" aria-label="Sil">×</button></div>`).join('')}
        <button class="add" data-add-item="${i}">+ Besin ekle</button>
        <span class="mini">Alternatifler (her satır bir madde)</span>${lines(`meals.${i}.alts`, m.alts, 2)}
        <span class="mini">Notlar</span>${lines(`meals.${i}.notes`, m.notes, 2)}
        <div class="row" style="margin-top:8px"><button class="ghost small danger" data-del="meals.${i}">Öğünü sil</button></div>
      </div>`).join('');

    const supp = P.supplements.map((s, i) => `
      <div class="supp-s">
        <label>Ürün${inp(`supplements.${i}.name`, s.name)}</label>
        <label>Ne zaman${inp(`supplements.${i}.time`, s.time)}</label>
        <label>Doz${inp(`supplements.${i}.dose`, s.dose)}</label>
        <label>Tür<select data-path="supplements.${i}.kind"><option value="mikro"${s.kind === 'mikro' ? ' selected' : ''}>Vitamin / mineral</option><option value="supplement"${s.kind === 'supplement' ? ' selected' : ''}>Supplement</option></select></label>
        <label class="full">Link${inp(`supplements.${i}.link`, s.link, 'inputmode="url"')}</label>
        <div class="bar"><span></span><button class="ghost small danger" data-del="supplements.${i}">Sil</button></div>
      </div>`).join('');

    const T = P.training;
    const exOptions = groupedExerciseOptions();
    const days = T.days.map((d, i) => `
      <details class="block" ${i === 0 ? 'open' : ''}>
        <summary><h3>${esc(d.title)}</h3><small style="color:var(--muted)">${d.exercises.length} hareket</small></summary>
        <div class="grid" style="margin-bottom:8px">
          <label>Gün başlığı${inp(`training.days.${i}.title`, d.title)}</label>
          <label>Odak${inp(`training.days.${i}.focus`, d.focus)}</label>
        </div>
        ${d.exercises.map((e, j) => `
          <div class="ex">
            ${e.img ? `<img src="assets/exercises/${esc(e.img)}-0.jpg" alt="" loading="lazy">` : '<span></span>'}
            <div class="f">
              ${inp(`training.days.${i}.exercises.${j}.name`, e.name, 'aria-label="Hareket"')}
              ${inp(`training.days.${i}.exercises.${j}.sets`, e.sets, 'aria-label="Set x tekrar"')}
              <textarea class="note" data-path="training.days.${i}.exercises.${j}.note" rows="2" aria-label="Not">${esc(e.note)}</textarea>
              <span>${e.tr ? esc(e.tr) + ' · ' : ''}<a href="${esc(e.video)}" target="_blank" rel="noopener">Video</a></span>
            </div>
            <button class="x" data-del="training.days.${i}.exercises.${j}" aria-label="Sil">×</button>
          </div>`).join('')}
        <label class="mini">Hareket ekle<select data-add-ex="${i}"><option value="">Kütüphaneden seç…</option>${exOptions}</select></label>
        <label class="mini">Kardiyo${inp(`training.days.${i}.cardio`, d.cardio)}</label>
      </details>`).join('');

    $('#editor').innerHTML = `
      <details class="block" open><summary><h2>Beslenme</h2></summary>
        <span class="mini">Giriş paragrafları (her satır bir paragraf)</span>${lines('intro', P.intro, 3)}
        ${meals}
        <button class="add" id="addMeal">+ Öğün ekle</button>
        <span class="mini">Beslenme kuralları</span>${lines('nutritionRules', P.nutritionRules, 4)}
      </details>
      <details class="block"><summary><h2>Mikrolar ve supplementler</h2></summary>
        ${supp}
        <button class="add" id="addSuppRow">+ Ürün ekle</button>
        <div class="grid" style="margin-top:10px">
          <label>İndirim kodu${inp('discountCode', P.discountCode)}</label>
          <label>Mağaza${inp('storeName', P.storeName)}</label>
        </div>
        <span class="mini">Takviye notları</span>${lines('supplementNotes', P.supplementNotes, 1)}
      </details>
      <details class="block"><summary><h2>Önemli notlar</h2></summary>${lines('importantNotes', P.importantNotes, 6)}</details>
      <div class="block"><div class="bh"><h2>Antrenman · ${esc(T.splitName)}</h2><small style="color:var(--muted)">Set arası ${esc(T.rest)}</small></div>
        <div class="week">${T.week.map(w => `<div class="${/Dinlenme/.test(w.label) ? 'off' : ''}"><b>${esc(w.day)}</b>${esc(/Dinlenme/.test(w.label) ? 'OFF' : w.label.replace(/ – /, ' · '))}</div>`).join('')}</div>
      </div>
      ${days}
      <details class="block"><summary><h2>Antrenman kuralları ve ilerleme</h2></summary>
        <span class="mini">Kurallar</span>${lines('trainingRules', P.trainingRules, 5)}
        <span class="mini">Aylık ilerleme planı</span>${lines('training.progression', T.progression, 4)}
      </details>
      <details class="block"><summary><h2>Danışana not</h2></summary><textarea data-path="coachNote" rows="3">${esc(P.coachNote)}</textarea></details>`;
  }

  function groupedExerciseOptions() {
    const groups = { 'Göğüs': ['chest_'], 'Omuz': ['shoulder_', 'rear_delt'], 'Kol': ['triceps', 'biceps'], 'Sırt': ['back_', 'traps', 'lower_back'], 'Bacak / kalça': ['quad_', 'hinge', 'glute', 'ham_', 'calf'], 'Karın': ['core'] };
    return Object.entries(groups).map(([g, pre]) => `<optgroup label="${g}">${EXERCISES.filter(e => pre.some(p => e.slot[0].startsWith(p))).map(e => `<option value="${e.id}">${esc(e.name)} – ${esc(e.tr)}</option>`).join('')}</optgroup>`).join('');
  }

  const editor = $('#editor');
  editor.addEventListener('input', (e) => {
    const el = e.target;
    if (!state.program) return;
    if (el.dataset.path) {
      setPath(state.program, el.dataset.path, el.hasAttribute('data-num') ? (parseFloat(el.value) || 0) : el.value);
      if (el.hasAttribute('data-num')) recalc();
    } else if (el.dataset.list) {
      setPath(state.program, el.dataset.list, el.value.split('\n').map(s => s.trim()).filter(Boolean));
    }
    saveProgram();
  });
  editor.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.path && el.tagName === 'SELECT') { setPath(state.program, el.dataset.path, el.value); saveProgram(); }
    if (el.dataset.addEx !== undefined && el.value) {
      const ex = EXERCISES.find(x => x.id === el.value);
      const d = state.program.training.days[Number(el.dataset.addEx)];
      const sets = { 1: '3 × (12-12-12)', 2: '4 × (12-12-10-10)', 3: '4 × (12-10-10-8)' }[state.profile.level] || '3 × (12)';
      d.exercises.push({ id: ex.id, name: ex.name, tr: ex.tr, sets: ex.timed ? '3 set × 45 sn' : sets, note: ex.cue || '', img: ex.img, video: videoLink(ex) });
      renderEditor(); saveProgram();
      const det = $$('#editor details.block')[3 + Number(el.dataset.addEx)]; if (det) det.open = true;
    }
  });
  editor.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !state.program) return;
    const P = state.program;
    if (b.dataset.del) {
      const ks = b.dataset.del.split('.'); const idx = Number(ks.pop());
      getPath(P, ks.join('.')).splice(idx, 1);
    } else if (b.dataset.addItem !== undefined) {
      P.meals[Number(b.dataset.addItem)].items.push({ text: '', kcal: 0 });
    } else if (b.id === 'addMeal') {
      P.meals.push({ time: '12:00', title: `Öğün ${P.meals.length + 1} – Ara öğün`, items: [{ text: '', kcal: 0 }], kcal: 0, macros: null, notes: [], alts: [] });
    } else if (b.id === 'addSuppRow') {
      P.supplements.push({ kind: 'supplement', name: '', time: '', dose: '', link: '' });
    } else return;
    const open = $$('#editor details.block').map(d => d.open);
    renderEditor(); recalc(); saveProgram();
    $$('#editor details.block').forEach((d, i) => { if (open[i] !== undefined) d.open = open[i]; });
  });

  $('#backToForm').addEventListener('click', () => { fillForm(state.profile); show('new'); });
  $('#regen').addEventListener('click', () => {
    if (!confirmInline('#regen', 'Elle yaptığın değişiklikler silinecek. Emin misin? Tekrar bas.')) return;
    const id = state.program.id;
    const program = buildProgram(state.profile, settings);
    program.id = id; state.program = program;
    store.upsertClient(state.profile, program);
    renderEditor(); toast('Program yeniden hesaplandı.');
  });
  // İki aşamalı onay (tarayıcı confirm() yerine)
  function confirmInline(sel, msg) {
    const b = $(sel);
    if (b.dataset.armed) { delete b.dataset.armed; b.textContent = b.dataset.label; return true; }
    b.dataset.label = b.textContent; b.dataset.armed = '1'; b.textContent = 'Emin misin? Tekrar bas';
    toast(msg);
    setTimeout(() => { if (b.dataset.armed) { delete b.dataset.armed; b.textContent = b.dataset.label; } }, 4000);
    return false;
  }

  async function pdfReady() {
    for (let i = 0; i < 50 && !(window.pdfMake && window.pdfMake.vfs); i++) await new Promise(r => setTimeout(r, 100));
    if (!window.pdfMake) throw new Error('PDF kütüphanesi yüklenemedi');
  }
  $('#downloadPdf').addEventListener('click', async (e) => {
    const b = e.currentTarget; b.disabled = true; const t = b.textContent; b.textContent = 'Hazırlanıyor…';
    try {
      await pdfReady();
      store.upsertClient(state.profile, state.program);
      const pdf = await makePdf(state.program, settings);
      const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
      if (dl) {
        const blob = await new Promise(res => pdf.getBlob(res));
        try { await dl.save({ filename: fileName(state.program), data: blob }); toast('PDF kaydedildi.'); }
        catch (err) { if (err && err.code !== 'declined') toast('PDF kaydedilemedi: ' + (err.message || err.code)); }
      } else {
        pdf.download(fileName(state.program));
        toast('PDF indirildi.');
      }
    } catch (err) { console.error(err); toast('PDF oluşturulamadı: ' + err.message); }
    b.disabled = false; b.textContent = t;
  });
  if (!window.claude && navigator.canShare && navigator.canShare({ files: [new File([''], 'a.pdf', { type: 'application/pdf' })] })) {
    const sb = $('#sharePdf'); sb.hidden = false;
    sb.addEventListener('click', async () => {
      sb.disabled = true;
      try {
        await pdfReady();
        const pdf = await makePdf(state.program, settings);
        const blob = await new Promise(res => pdf.getBlob(res));
        const file = new File([blob], fileName(state.program), { type: 'application/pdf' });
        await navigator.share({ files: [file], title: `${state.program.meta.client} – ${state.program.meta.month}. ay programı` });
      } catch (err) { if (err.name !== 'AbortError') toast('Paylaşılamadı: ' + err.message); }
      sb.disabled = false;
    });
  }

  // ---------------- DANIŞANLAR ----------------
  function renderClients() {
    const q = $('#clientSearch').value.trim().toLocaleLowerCase('tr-TR');
    const list = store.getClients().filter(c => !q || c.name.toLocaleLowerCase('tr-TR').includes(q));
    if (!list.length) { $('#clientList').innerHTML = `<div class="empty">${q ? 'Sonuç yok.' : 'Henüz danışan yok. "Yeni program" sekmesinden ilk programı oluştur.'}</div>`; return; }
    $('#clientList').innerHTML = list.map(c => {
      const p = c.profile || {};
      const last = c.programs[0];
      return `<div class="client">
        <div class="client-h"><h3>${esc(c.name)}</h3><small>${p.weight ? esc(p.weight) + ' kg · ' : ''}${last ? 'Son: ' + new Date(last.date).toLocaleDateString('tr-TR') : ''}</small></div>
        <div class="progs">${c.programs.map(pr => `<button class="ghost small" data-open="${c.id}|${pr.id}">${esc(pr.month)}. ay · ${new Date(pr.date).toLocaleDateString('tr-TR')}</button>`).join('')}</div>
        <div class="row">
          <button class="primary small" data-next="${c.id}">Sonraki ay programı</button>
          <button class="ghost small" data-editprof="${c.id}">Bilgileri düzenle</button>
          <button class="ghost small danger" data-delc="${c.id}">Sil</button>
        </div></div>`;
    }).join('');
  }
  $('#clientSearch').addEventListener('input', renderClients);
  $('#clientList').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const clients = store.getClients();
    if (b.dataset.open) {
      const [cid, pid] = b.dataset.open.split('|');
      const c = clients.find(x => x.id === cid); const pr = c.programs.find(x => x.id === pid);
      state.profile = { ...c.profile, clientId: c.id, month: pr.month };
      state.program = pr.program;
      renderEditor(); show('edit');
    } else if (b.dataset.next) {
      const c = clients.find(x => x.id === b.dataset.next);
      const p = { ...c.profile, clientId: c.id, month: (Math.max(0, ...c.programs.map(x => x.month || 1)) + 1) };
      const start = new Date((c.profile.startDate || todayISO()) + 'T12:00:00'); start.setDate(start.getDate() + 28);
      p.startDate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
      p.coachNote = '';
      state.profile = p; state.program = null;
      fillForm(p); show('new');
      toast('Güncel kilosunu ve değişen bilgileri girip programı oluştur.');
      form.weight.focus();
    } else if (b.dataset.editprof) {
      const c = clients.find(x => x.id === b.dataset.editprof);
      state.profile = { ...c.profile, clientId: c.id }; state.program = null;
      fillForm(state.profile); show('new');
    } else if (b.dataset.delc) {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Silinsin mi? Tekrar bas'; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = 'Sil'; } }, 4000); return; }
      store.deleteClient(b.dataset.delc); renderClients(); toast('Danışan silindi.');
    }
  });

  // ---------------- AYARLAR ----------------
  const sf = $('#settingsForm');
  const RULES = { always: 'Her programa', manual: 'Her zaman (elle)', beginner: 'Başlangıç seviyesi', male: 'Erkek danışan', female: 'Kadın danışan', whey: 'Protein ihtiyacı yüksekse', creatine: 'Orta/ileri, kas veya sıkılaşma', stimulant: 'Yağ yakımı, sağlık sorunu yok', fatloss: 'Yağ yakımı hedefi' };
  let suppDraft = [];
  function renderSuppEditor() {
    $('#suppEditor').innerHTML = suppDraft.map((s, i) => `
      <div class="supp-s">
        <label>Ürün<input data-s="${i}.name" value="${esc(s.name)}"></label>
        <label>Ne zaman<input data-s="${i}.time" value="${esc(s.time)}"></label>
        <label>Doz<input data-s="${i}.dose" value="${esc(s.dose)}"></label>
        <label>Tür<select data-s="${i}.kind"><option value="mikro"${s.kind === 'mikro' ? ' selected' : ''}>Vitamin / mineral</option><option value="supplement"${s.kind === 'supplement' ? ' selected' : ''}>Supplement</option></select></label>
        <label class="full">Link<input data-s="${i}.link" value="${esc(s.link)}" inputmode="url"></label>
        <label>Ne zaman eklenir<select data-s="${i}.rule">${Object.entries(RULES).map(([k, v]) => `<option value="${k}"${s.rule === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <div class="bar"><label class="check"><input type="checkbox" data-s="${i}.active"${s.active ? ' checked' : ''}> Aktif</label><button type="button" class="ghost small danger" data-sdel="${i}">Sil</button></div>
      </div>`).join('');
  }
  $('#suppEditor').addEventListener('input', (e) => {
    const k = e.target.dataset.s; if (!k) return;
    const [i, f] = k.split('.');
    suppDraft[i][f] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  });
  $('#suppEditor').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sdel]'); if (!b) return;
    suppDraft.splice(Number(b.dataset.sdel), 1); renderSuppEditor();
  });
  $('#addSupp').addEventListener('click', () => { suppDraft.push({ id: 'u' + Date.now(), kind: 'supplement', name: '', time: '', dose: '', link: '', rule: 'manual', active: true }); renderSuppEditor(); });

  let logoDraft = null;
  function renderLogoPreview() {
    const tmp = { ...settings, brand: sf.brand.value || settings.brand, accent: sf.accent.value || settings.accent, logo: logoDraft };
    $('#logoPreview').innerHTML = tmp.logo && tmp.logo.data ? `<img src="${esc(tmp.logo.data)}" alt="Logo">` : autoLogoSVG(tmp.brand, tmp.accent);
  }
  function fillSettings() {
    settings = store.getSettings();
    for (const k of ['brand', 'slogan', 'coachName', 'accent', 'instagram', 'whatsapp', 'email', 'website', 'storeName', 'discountCode']) sf[k].value = settings[k] || '';
    sf.accent.value = settings.accent || '#E8442E';
    for (const k of ['nutritionRules', 'importantNotes', 'trainingRules']) sf[k].value = (settings[k] || []).join('\n');
    sf.extras.value = (settings.extras || []).map(e => `${e.name} | ${e.link || ''}`).join('\n');
    suppDraft = JSON.parse(JSON.stringify(settings.supplements || []));
    logoDraft = settings.logo || null;
    renderSuppEditor(); renderLogoPreview();
    $('#savedNote').textContent = '';
  }
  sf.brand.addEventListener('input', renderLogoPreview);
  sf.accent.addEventListener('input', renderLogoPreview);
  $('#logoFile').addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    if (file.size > 8 * 1024 * 1024) { toast('Logo dosyası 8 MB\'tan küçük olmalı.'); return; }
    const fr = new FileReader();
    fr.onload = () => {
      const done = (data) => { logoDraft = { type: file.type, data }; renderLogoPreview(); toast('Logo seçildi. Kaydetmeyi unutma.'); };
      if (file.type === 'image/svg+xml' && fr.result.length < 180000) return done(fr.result);
      // Büyük resimleri 400 px PNG'ye küçült (bulutta saklanabilsin)
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 400 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        done(c.toDataURL('image/png'));
      };
      img.onerror = () => toast('Logo okunamadı.');
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
  $('#logoReset').addEventListener('click', () => { logoDraft = null; $('#logoFile').value = ''; renderLogoPreview(); });
  sf.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = store.getSettings();
    for (const k of ['brand', 'slogan', 'coachName', 'accent', 'instagram', 'whatsapp', 'email', 'website', 'storeName', 'discountCode']) s[k] = sf[k].value.trim();
    for (const k of ['nutritionRules', 'importantNotes', 'trainingRules']) s[k] = sf[k].value.split('\n').map(x => x.trim()).filter(Boolean);
    s.extras = sf.extras.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(([n]) => n).map(([name, link]) => ({ name, link: link || '' }));
    s.supplements = suppDraft.filter(x => x.name.trim());
    s.logo = logoDraft;
    if (!store.saveSettings(s)) { toast('Kaydedilemedi: tarayıcı depolama alanı dolu olabilir (logo çok büyük olabilir).'); return; }
    settings = s; applyBrand();
    $('#savedNote').textContent = 'Kaydedildi ✓';
    toast('Ayarlar kaydedildi. Yeni oluşturulan programlarda geçerli olacak.');
  });
  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([store.exportAll()], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `alp-antrenor-yedek-${todayISO()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('#importFile').addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    const fr = new FileReader();
    fr.onload = () => {
      try { store.importAll(fr.result); settings = store.getSettings(); applyBrand(); fillSettings(); toast('Yedek yüklendi.'); }
      catch (err) { toast('Yüklenemedi: ' + err.message); }
      e.target.value = '';
    };
    fr.readAsText(file);
  });
  $('#resetSettings').addEventListener('click', () => {
    if (!confirmInline('#resetSettings', 'Tüm ayarlar varsayılana dönecek. Danışanlar silinmez.')) return;
    store.resetSettings(); settings = store.getSettings(); applyBrand(); fillSettings(); toast('Ayarlar sıfırlandı.');
  });

  // ---------------- başlangıç ----------------
  applyBrand();
  form.startDate.value = todayISO();
  const draft = store.getDraft();
  if (draft && draft.profile && draft.profile.name) fillForm(draft.profile);
  syncWork();
  store.onCloudError((e) => toast('Bulut kaydı başarısız: ' + ((e && e.message) || 'bilinmeyen hata')));
  store.init().then((mode) => {
    settings = store.getSettings();
    applyBrand();
    $('#storageNote').textContent = mode === 'cloud'
      ? 'Veriler claude.ai hesabındaki sana özel alanda saklanıyor; telefon ve bilgisayarda otomatik aynı. Yine de ara ara yedek almak iyi olur.'
      : 'Veriler bu cihazın tarayıcısında saklanır. Telefon ile bilgisayar arasında taşımak ya da yedeklemek için yedek dosyası kullan.';
    if ($('#view-clients').classList.contains('on')) renderClients();
    if ($('#view-settings').classList.contains('on')) fillSettings();
  });
  if (!window.claude && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
