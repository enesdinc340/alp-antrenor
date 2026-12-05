// Otomatik logo: marka adının baş harfleri + dambıl. Ayarlardan kendi logonu yükleyince o kullanılır.

export function initials(brand) {
  const words = String(brand || 'A').trim().split(/\s+/).filter(Boolean);
  const s = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return s.toLocaleUpperCase('tr-TR');
}

const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function autoLogoSVG(brand, accent = '#E8442E') {
  const ini = esc(initials(brand));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">
  <defs>
    <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${accent}"/>
      <stop offset="1" stop-color="${shade(accent, -0.28)}"/>
    </linearGradient>
  </defs>
  <path d="M60 4 L108 31 L108 89 L60 116 L12 89 L12 31 Z" fill="#141414"/>
  <path d="M60 12 L101 35 L101 85 L60 108 L19 85 L19 35 Z" fill="url(#lg)"/>
  <path d="M60 12 L101 35 L101 42 L60 19 L19 42 L19 35 Z" fill="#ffffff" opacity=".18"/>
  <text x="60" y="70" text-anchor="middle" font-family="Archivo, 'Arial Black', 'Helvetica Neue', Arial, sans-serif" font-weight="900" font-size="${ini.length > 1 ? 38 : 48}" letter-spacing="-1" fill="#ffffff">${ini}</text>
  <g fill="#ffffff">
    <rect x="38" y="81" width="44" height="4" rx="2"/>
    <rect x="31" y="76" width="6" height="14" rx="1.5"/>
    <rect x="83" y="76" width="6" height="14" rx="1.5"/>
    <rect x="26" y="79" width="4" height="8" rx="1"/>
    <rect x="90" y="79" width="4" height="8" rx="1"/>
  </g>
</svg>`;
}

export function shade(hex, amt) {
  const n = parseInt(String(hex).replace('#', ''), 16);
  if (Number.isNaN(n)) return hex;
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  r = f(r); g = f(g); b = f(b);
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

// Logoyu (otomatik ya da yüklenen) PDF'e koymak için PNG data URL'ye çevirir
export function logoSource(settings) {
  if (settings.logo && settings.logo.data) return settings.logo.data;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(autoLogoSVG(settings.brand, settings.accent));
}

export function logoPNG(settings, size = 360) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
      c.width = ratio >= 1 ? size : Math.round(size * ratio);
      c.height = ratio >= 1 ? Math.round(size / ratio) : size;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve({ data: c.toDataURL('image/png'), ratio });
    };
    img.onerror = () => resolve(null);
    img.src = logoSource(settings);
  });
}
