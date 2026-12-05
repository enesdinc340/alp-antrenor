// Kayıt katmanı.
// - claude.ai'de açıldığında: veriler kullanıcının kendi özel bulut alanında (db) saklanır,
//   telefon ve bilgisayar arasında otomatik senkronize olur.
// - Başka bir yerde (GitHub Pages vb.) açıldığında: veriler bu cihazın tarayıcısında (localStorage).
// Uygulama her zaman bellekteki önbellekle çalışır; yazmalar arka planda buluta gider.
import { DEFAULT_SETTINGS } from './data/defaults.js';

const K_SETTINGS = 'aa_settings_v1';
const K_CLIENTS = 'aa_clients_v1';
const K_DRAFT = 'aa_draft_v1';

const lsRead = (k, fallback) => {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const lsWrite = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
};
const clone = (o) => JSON.parse(JSON.stringify(o));

const cache = {
  settings: lsRead(K_SETTINGS, null),
  clients: lsRead(K_CLIENTS, []),
};
let cloud = null; // { db, base }
export const mode = () => (cloud ? 'cloud' : 'local');

// ---- bulut yazma kuyruğu: belge başına aynı anda tek yazma, en son değer kazanır ----
const pending = new Map();
const running = new Set();
let onError = () => {};
export function onCloudError(fn) { onError = fn; }
function cloudWrite(id, data) {
  if (!cloud) return;
  pending.set(id, data);
  if (!running.has(id)) flush(id);
}
async function flush(id) {
  running.add(id);
  while (pending.has(id)) {
    const data = pending.get(id); pending.delete(id);
    const ref = cloud.db.doc(cloud.base + '/' + id);
    try {
      if (data === null) await ref.delete(); else await ref.set(data);
    } catch (e) {
      if (e && e.code === 'unavailable') {
        await new Promise(r => setTimeout(r, 800 + Math.random() * 800));
        try { if (data === null) await ref.delete(); else await ref.set(data); } catch (e2) { onError(e2); }
      } else onError(e);
    }
  }
  running.delete(id);
}

// claude.ai içindeyse buluta bağlan ve verileri yükle
export async function init() {
  if (!(window.claude && typeof window.claude.use === 'function')) return 'local';
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const uid = user && (await user.id());
    if (!db || !uid) return 'local';
    const base = 'data/users/' + uid;
    const snap = await Promise.race([
      db.collection(base).get(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000)),
    ]);
    cloud = { db, base };
    const docs = new Map(snap.docs.map(d => [d.id, d.data()]));
    if (docs.size) {
      const s = docs.get('settings');
      const logo = docs.get('logo');
      if (s) cache.settings = { ...s.value, logo: logo && logo.data ? logo : null };
      cache.clients = [...docs.entries()].filter(([k]) => k.startsWith('c_')).map(([, v]) => clone(v))
        .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    } else {
      // İlk açılış: bu cihazda veri varsa buluta taşı
      if (cache.settings) saveSettings(cache.settings);
      for (const c of cache.clients) cloudWrite('c_' + c.id, c);
    }
    return 'cloud';
  } catch (e) {
    console.warn('Bulut kullanılamıyor, yerel kayıt kullanılıyor', e);
    cloud = null;
    return 'local';
  }
}

export function getSettings() {
  const s = cache.settings;
  return s ? { ...clone(DEFAULT_SETTINGS), ...clone(s) } : clone(DEFAULT_SETTINGS);
}
export function saveSettings(s) {
  cache.settings = clone(s);
  lsWrite(K_SETTINGS, s);
  if (cloud) {
    const { logo, ...rest } = s;
    cloudWrite('settings', { value: rest });
    cloudWrite('logo', logo && logo.data ? logo : { data: null });
  }
  return true;
}
export function resetSettings() {
  cache.settings = null;
  try { localStorage.removeItem(K_SETTINGS); } catch {}
  if (cloud) { cloudWrite('settings', null); cloudWrite('logo', { data: null }); }
}

export const getClients = () => clone(cache.clients);
function putClient(c) {
  const i = cache.clients.findIndex(x => x.id === c.id);
  if (i >= 0) cache.clients.splice(i, 1);
  cache.clients.unshift(clone(c));
  lsWrite(K_CLIENTS, cache.clients);
  cloudWrite('c_' + c.id, c);
}

export function upsertClient(profile, program) {
  const key = (profile.name || '').trim().toLocaleLowerCase('tr-TR');
  let c = cache.clients.find(x => x.id === profile.clientId) || cache.clients.find(x => x.name.trim().toLocaleLowerCase('tr-TR') === key);
  c = c ? clone(c) : { id: 'c' + Date.now().toString(36), name: profile.name || 'Danışan', programs: [] };
  c.name = profile.name || c.name;
  c.profile = { ...profile, clientId: c.id };
  c.updatedAt = new Date().toISOString();
  const existing = c.programs.find(p => p.id === program.id);
  if (existing) Object.assign(existing, { program, month: profile.month, date: c.updatedAt });
  else c.programs.unshift({ id: program.id, month: profile.month, date: c.updatedAt, weight: profile.weight, program });
  putClient(c);
  return c;
}

export function deleteClient(id) {
  cache.clients = cache.clients.filter(c => c.id !== id);
  lsWrite(K_CLIENTS, cache.clients);
  cloudWrite('c_' + id, null);
}

export const getDraft = () => lsRead(K_DRAFT, null);
export const saveDraft = (d) => lsWrite(K_DRAFT, d);

export function exportAll() {
  return JSON.stringify({ app: 'alp-antrenor', version: 1, exportedAt: new Date().toISOString(), settings: getSettings(), clients: getClients() }, null, 2);
}
export function importAll(text) {
  const data = JSON.parse(text);
  if (!data || data.app !== 'alp-antrenor') throw new Error('Bu dosya bir Alp Antrenör yedeği değil.');
  if (data.settings) saveSettings(data.settings);
  if (Array.isArray(data.clients)) for (const c of [...data.clients].reverse()) putClient(c);
}
