// Live gold and currency rates: Harem's live stream first (same source as the website), the backup JSON when
// Harem is silent. The shop's own margins, row order and hidden rows come from the panel (Site İçeriği → Kur tablosu).
import { useEffect, useState } from 'react';

export const GROUPS = {
  gold: [['HAS', 'Has Altın', 'Pure gold'], ['GRAM', 'Gram Altın', 'Gram gold'], ['A22', '22 Ayar (gr)', '22K gold (g)'], ['A18', '18 Ayar (gr)', '18K gold (g)'],
    ['A14', '14 Ayar (gr)', '14K gold (g)'], ['CEYREK', 'Çeyrek Altın', 'Quarter coin'], ['YARIM', 'Yarım Altın', 'Half coin'], ['TAM', 'Tam Altın', 'Full coin'],
    ['CUMHURIYET', 'Cumhuriyet Altını', 'Republic coin'], ['ATA', 'Ata Altın', 'Ata coin'], ['GREMSE', 'Gremse Altın', 'Gremse coin']],
  fx: [['USD', 'Amerikan Doları', 'US Dollar'], ['EUR', 'Euro', 'Euro'], ['GBP', 'İngiliz Sterlini', 'British Pound'], ['GUMUS', 'Gümüş (gr)', 'Silver (g)']],
};
export const HALLMARK = { HAS: '24 · 995', GRAM: '24 · 995', A22: '22 · 916', A18: '18 · 750', A14: '14 · 585', CEYREK: '22 · 916', YARIM: '22 · 916',
  TAM: '22 · 916', CUMHURIYET: '22 · 916', ATA: '22 · 916', GREMSE: '22 · 916' };
const HAREM = { HAS: 'ALTIN', GRAM: 'KULCEALTIN', A22: 'AYAR22', A14: 'AYAR14', CEYREK: 'CEYREK_YENI', YARIM: 'YARIM_YENI', TAM: 'TEK_YENI', ATA: 'ATA_YENI',
  GREMSE: 'GREMESE_YENI', USD: 'USDTRY', EUR: 'EURTRY', GBP: 'GBPTRY', GUMUS: 'GUMUSTRY' };
export const BACKUP = { GRAM: 'GRA', A22: 'YIA', A18: '18AYARALTIN', A14: '14AYARALTIN', CEYREK: 'CEYREKALTIN', YARIM: 'YARIMALTIN', TAM: 'TAMALTIN',
  CUMHURIYET: 'CUMHURIYETALTINI', ATA: 'ATAALTIN', USD: 'USD', EUR: 'EUR', GBP: 'GBP', GUMUS: 'GUMUS' };
export const BACKUP_URL = 'https://finans.truncgil.com/v4/today.json';
const PANEL_NAMES = { 'Has Altın': 'HAS', 'Gram Altın': 'GRAM', '22 Ayar Altın': 'A22', '18 Ayar Altın': 'A18', '14 Ayar Altın': 'A14', 'Çeyrek Altın': 'CEYREK',
  'Yarım Altın': 'YARIM', 'Tam Altın': 'TAM', 'Cumhuriyet Altını': 'CUMHURIYET', 'Ata Altın': 'ATA', 'Gremse Altın': 'GREMSE', 'Dolar': 'USD', 'Euro': 'EUR',
  'Sterlin': 'GBP', 'Gümüş': 'GUMUS' };

// panel settings → { order: [keys], hidden: Set, margins: {key: {sell, buy}} }
export function tableSettings(site) {
  const list = (site && Array.isArray(site.kurTablosu)) ? site.kurTablosu : [];
  const order = [], hidden = new Set(), margins = {};
  for (const k of list) {
    const key = PANEL_NAMES[k && k.kalem];
    if (!key || order.includes(key)) continue;
    order.push(key);
    if (k.goster === false) hidden.add(key);
    if (Number(k.satisFark) || Number(k.alisFark)) margins[key] = { sell: Number(k.satisFark) || 0, buy: Number(k.alisFark) || 0 };
  }
  return { order, hidden, margins, set: order.length > 0 };
}
export const withMargin = (rows, margins) => Object.fromEntries(Object.entries(rows).map(([k, r]) => {
  const m = margins && margins[k];
  return [k, m ? { ...r, sell: r.sell + m.sell, buy: r.buy ? r.buy + m.buy : r.buy } : r];
}));
export function fromBackup(d) {
  const out = {};
  for (const [k, code] of Object.entries(BACKUP)) {
    const r = d && d[code];
    if (r && Number(r.Selling)) out[k] = { sell: Number(r.Selling), buy: Number(r.Buying) || null, chg: Number.isFinite(Number(r.Change)) ? Number(r.Change) : null };
  }
  if (out.GRAM && !out.HAS) out.HAS = { sell: out.GRAM.sell / 0.995, buy: out.GRAM.buy ? out.GRAM.buy / 0.995 : null, chg: out.GRAM.chg };
  return out;
}

// one shared connection for the whole app
const state = { raw: {}, live: false, time: null, prev: {} };
const subs = new Set();
let started = false, ws = null, retry = 0, backupTimer = null;
const emit = () => subs.forEach((f) => f({ ...state }));
function useBackup() {
  fetch(`${BACKUP_URL}?t=${Date.now()}`).then((r) => r.json()).then((d) => {
    if (state.live) return;
    const rows = fromBackup(d);
    if (Object.keys(rows).length) { state.prev = Object.fromEntries(Object.entries(state.raw).map(([k, v]) => [k, v.sell])); state.raw = rows; state.time = new Date(); emit(); }
  }).catch(() => {});
}
function connect() {
  try { ws = new WebSocket('wss://hrmsocketonly.haremaltin.com/socket.io/?EIO=4&transport=websocket'); } catch { useBackup(); return; }
  const data = {};
  let got = false;
  const watchdog = setTimeout(() => { if (!got) useBackup(); }, 7000);
  ws.onmessage = (e) => {
    const m = String(e.data);
    if (m === '2') { ws.send('3'); return; }
    if (m[0] === '0') { ws.send('40'); return; }
    if (!m.startsWith('42')) return;
    let parsed; try { parsed = JSON.parse(m.slice(2)); } catch { return; }
    const [name, payload] = parsed;
    if (name !== 'price_changed' || !payload || !payload.data) return;
    Object.assign(data, payload.data);
    const rows = {};
    for (const [k, code] of Object.entries(HAREM)) {
      const r = data[code]; if (!r) continue;
      const sell = Number(r.satis), buy = Number(r.alis), close = Number(r.kapanis);
      if (sell) rows[k] = { sell, buy: buy || null, chg: close ? (sell - close) / close * 100 : null };
    }
    if (!rows.GRAM) return;
    if (!got) { got = true; retry = 0; clearTimeout(watchdog); }
    state.prev = Object.fromEntries(Object.entries(state.raw).map(([k, v]) => [k, v.sell]));
    state.raw = { ...state.raw, ...rows }; state.live = true; state.time = new Date(); emit();
  };
  ws.onclose = () => {
    clearTimeout(watchdog); ws = null; state.live = false; emit();
    useBackup();
    setTimeout(connect, [5000, 10000, 30000, 60000][Math.min(retry++, 3)]);
  };
  ws.onerror = () => {};
}
function start() {
  if (started) return; started = true;
  connect();
  backupTimer = setInterval(() => { if (!state.live) useBackup(); }, 60000);
}
export function useRates() {
  const [s, setS] = useState({ ...state });
  useEffect(() => { subs.add(setS); start(); return () => subs.delete(setS); }, []);
  return s;
}
export const reconnectRates = () => { if (ws) { try { ws.close(); } catch { /* closed */ } } else useBackup(); };
