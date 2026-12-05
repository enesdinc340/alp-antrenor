export const toMin = (hhmm) => {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};
export const toHHMM = (min) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
// 5 dakikaya yuvarla
export const r5 = (min) => Math.round(min / 5) * 5;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const roundTo = (v, step) => Math.round(v / step) * step;
export const fmt1 = (n) => (Math.round(n * 10) / 10).toString().replace('.', ',');
export const hoursText = (min) => {
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return m ? `${h} saat ${m} dk` : `${h} saat`;
};
