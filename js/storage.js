// Veriler sadece bu cihazın tarayıcısında saklanır (localStorage).
// Yedek al / yükle ile başka cihaza taşınabilir.
import { DEFAULT_SETTINGS } from './data/defaults.js';

const K_SETTINGS = 'aa_settings_v1';
const K_CLIENTS = 'aa_clients_v1';
const K_DRAFT = 'aa_draft_v1';

const read = (k, fallback) => {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; }
};
const clone = (o) => JSON.parse(JSON.stringify(o));

export function getSettings() {
  const s = read(K_SETTINGS, null);
  return s ? { ...clone(DEFAULT_SETTINGS), ...s } : clone(DEFAULT_SETTINGS);
}
export const saveSettings = (s) => write(K_SETTINGS, s);
export const resetSettings = () => { try { localStorage.removeItem(K_SETTINGS); } catch {} };

export const getClients = () => read(K_CLIENTS, []);
export const saveClients = (c) => write(K_CLIENTS, c);

export function upsertClient(profile, program) {
  const clients = getClients();
  const key = (profile.name || '').trim().toLocaleLowerCase('tr-TR');
  let c = clients.find(x => x.id === profile.clientId) || clients.find(x => x.name.trim().toLocaleLowerCase('tr-TR') === key);
  if (!c) {
    c = { id: 'c' + Date.now().toString(36), name: profile.name || 'Danışan', programs: [] };
    clients.unshift(c);
  }
  c.name = profile.name || c.name;
  c.profile = { ...profile, clientId: c.id };
  c.updatedAt = new Date().toISOString();
  const existing = c.programs.find(p => p.id === program.id);
  if (existing) Object.assign(existing, { program, month: profile.month, date: c.updatedAt });
  else c.programs.unshift({ id: program.id, month: profile.month, date: c.updatedAt, weight: profile.weight, program });
  saveClients(clients);
  return c;
}

export function deleteClient(id) { saveClients(getClients().filter(c => c.id !== id)); }

export const getDraft = () => read(K_DRAFT, null);
export const saveDraft = (d) => write(K_DRAFT, d);

export function exportAll() {
  return JSON.stringify({ app: 'alp-antrenor', version: 1, exportedAt: new Date().toISOString(), settings: getSettings(), clients: getClients() }, null, 2);
}
export function importAll(text) {
  const data = JSON.parse(text);
  if (!data || data.app !== 'alp-antrenor') throw new Error('Bu dosya bir Alp Antrenör yedeği değil.');
  if (data.settings) saveSettings(data.settings);
  if (Array.isArray(data.clients)) saveClients(data.clients);
}
