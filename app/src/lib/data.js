// Site content (texts, phones, photos, rate-table settings) and the Vitrin products, read from federalgold.org,
// so whatever is changed in the panel shows up in the app too. The last copy is kept for offline starts.
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SITE } from './theme';

const cache = {};
const subs = new Set();
const emit = () => subs.forEach((f) => f({ ...cache }));

async function load(name, path) {
  try {
    const saved = await AsyncStorage.getItem(`fg-${name}`);
    if (saved && cache[name] == null) { cache[name] = JSON.parse(saved); emit(); }
  } catch { /* first start */ }
  try {
    const res = await fetch(`${SITE}${path}?t=${Date.now()}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(String(res.status));
    const json = await res.json();
    cache[name] = json; emit();
    AsyncStorage.setItem(`fg-${name}`, JSON.stringify(json)).catch(() => {});
  } catch (e) {
    if (cache[name] == null) { cache.error = true; emit(); }
  }
}
export const refreshData = () => Promise.all([load('site', '/data/site.json'), load('products', '/data/products.json')]);
let started = false;
export function useData() {
  const [d, setD] = useState({ ...cache });
  useEffect(() => { subs.add(setD); if (!started) { started = true; refreshData(); } return () => subs.delete(setD); }, []);
  return d;
}
export const photo = (p) => (p && typeof p === 'string' ? (/^https?:/.test(p) ? p : `${SITE}/${p.replace(/^\//, '')}`) : null);
