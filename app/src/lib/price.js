// Prices: the same formula as the website (gram × the karat's rate + craftsmanship, rounded to 10 ₺)
export const MILYEM = { '8': 333, '14': 585, '18': 750, '21': 875, '22': 916, '24': 995 };
const KARAT_ROW = { '24': 'GRAM', '22': 'A22', '18': 'A18', '14': 'A14' };
export const num = (v) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  const s = String(v ?? '').trim().replace(/\s/g, '');
  const n = parseFloat(/,\d+$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};
export const tl = (n, d = 0, lang = 'tr') => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : 'tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n) + ' ₺';
const hasOf = (r) => (r.HAS ? r.HAS : r.GRAM ? { sell: r.GRAM.sell / 0.995, buy: r.GRAM.buy ? r.GRAM.buy / 0.995 : null } : null);
export function perGram(rates, karat) {
  const mil = MILYEM[karat]; if (!mil) return null;
  const row = rates[KARAT_ROW[karat]], has = hasOf(rates);
  return row ? row : has ? { sell: has.sell * mil / 1000, buy: has.buy ? has.buy * mil / 1000 : null } : null;
}
// jewellery: { total, gold, labour, buy } or null
export function jewelPrice(rates, karat, grams, labour = 0, kind = 'milyem') {
  const g = num(grams), w = num(labour), row = perGram(rates, karat), has = hasOf(rates);
  if (!row || g <= 0) return null;
  const gold = g * row.sell;
  const work = !w ? 0 : kind === 'milyem' ? (has ? g * w / 1000 * has.sell : 0) : kind === 'tl_gram' ? g * w : w;
  return { total: Math.round((gold + work) / 10) * 10, gold, labour: work, rate: row.sell, buy: row.buy ? Math.floor(g * row.buy / 10) * 10 : null };
}
// a Vitrin product with "Fiyatı kura göre otomatik hesapla" switched on in the panel
export function productPrice(p, rates) {
  if (!p) return null;
  if (p.otomatikFiyat === true) {
    const r = jewelPrice(rates, String(p.karat || ''), p.weight, typeof p.iscilik === 'number' ? p.iscilik : 0,
      ['milyem', 'tl_gram', 'tl'].includes(p.iscilikTipi) ? p.iscilikTipi : 'milyem');
    return r ? { value: r.total, live: true } : null;
  }
  if (typeof p.price === 'number' && p.price > 0) return { value: p.price, live: false };
  if (typeof p.price === 'string' && p.price.trim()) return { text: p.price.trim().slice(0, 40), live: false };
  return null;
}
