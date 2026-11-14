// Turkish / English. The language follows the phone and can be switched in the app.
import { useEffect, useState } from 'react';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

const T = {
  tr: {
    tabRates: 'Kurlar', tabShowcase: 'Vitrin', tabCalc: 'Hesapla', tabAlarms: 'Alarm', tabStores: 'Mağazalar',
    tagline: 'Kapalıçarşı’dan Dünyaya', live: 'Canlı', offline: 'Bağlantı bekleniyor', updated: 'Son güncelleme {t}',
    gold: 'Altın', fx: 'Döviz & gümüş', buy: 'Alış', sell: 'Satış',
    showcaseTitle: 'Mağazamızdan seçmeler', all: 'Tümü', isNew: 'YENİ', karat: '{k} ayar', gram: '{g} gr', atRate: 'güncel kura göre',
    ask: 'WhatsApp’tan sor', askMsg: 'Merhaba, {name}{details} hakkında bilgi almak istiyorum.', close: 'Kapat',
    calcTitle: 'Altın hesaplama', jewel: 'Takı (gram)', coin: 'Ziynet (adet)', grams: 'Gram', pieces: 'Adet', labour: 'İşçilik',
    labourHow: 'İşçilik nasıl', milyem: 'Milyem', perGram: '₺ / gram', total: '₺ toplam', price: 'Satış fiyatı', goldValue: 'Altın',
    weBuy: 'Bozdurma (alış)', rounded: 'En yakın 10 ₺’ye yuvarlanır. Fiyat bilgi amaçlıdır; kesin fiyat için mağazamıza danışın.',
    typeGrams: 'Gramı yazın, fiyat anında çıksın', typePieces: 'Adedi yazın, fiyat anında çıksın', share: 'Paylaş',
    alarmTitle: 'Fiyat alarmı', alarmIntro: 'Fiyat istediğiniz seviyeye gelince telefonunuza bildirim gelsin.',
    above: 'Üstüne çıkınca', below: 'Altına inince', addAlarm: 'Alarm kur', yourAlarms: 'Alarmlarınız', noAlarms: 'Henüz alarm yok.',
    now: 'Şu an {p}', done: 'Geldi ✓', remove: 'Sil', notifTitle: '{name} {dir} {p}', notifBody: 'Şu anki fiyat {now}. Federal Gold’dan fiyat almak için dokunun.',
    dirAbove: 'yükseldi:', dirBelow: 'düştü:', permission: 'Bildirim izni verilmedi. Ayarlar → Federal Gold → Bildirimler’den açabilirsiniz.',
    alarmNote: 'Uygulama kapalıyken iPhone fiyatı belirli aralıklarla kontrol eder; bildirim birkaç dakika gecikebilir.',
    storesTitle: 'Mağazalarımız', call: 'Ara', whatsapp: 'WhatsApp', directions: 'Yol tarifi', hours: 'Pzt – Cmt 09:00 – 18:00 · Pazar kapalı',
    hoursNote: 'Resmi ve dini bayramlarda çalışma saatleri değişebilir.', website: 'Web sitesi', instagram: 'Instagram', email: 'E-posta',
    privacy: 'Gizlilik', retry: 'Tekrar dene', loadError: 'İçerik yüklenemedi. İnternet bağlantınızı kontrol edin.',
  },
  en: {
    tabRates: 'Rates', tabShowcase: 'Showcase', tabCalc: 'Calculate', tabAlarms: 'Alerts', tabStores: 'Stores',
    tagline: 'From the Grand Bazaar to the World', live: 'Live', offline: 'Waiting for connection', updated: 'Updated {t}',
    gold: 'Gold', fx: 'Currency & silver', buy: 'Buy', sell: 'Sell',
    showcaseTitle: 'Selected pieces from our store', all: 'All', isNew: 'NEW', karat: '{k}K', gram: '{g} g', atRate: 'at today’s rate',
    ask: 'Ask on WhatsApp', askMsg: 'Hello, I’d like some information about {name}{details}.', close: 'Close',
    calcTitle: 'Gold calculator', jewel: 'Jewellery (grams)', coin: 'Coins (pieces)', grams: 'Grams', pieces: 'Pieces', labour: 'Craftsmanship',
    labourHow: 'Craftsmanship as', milyem: 'Per mille', perGram: '₺ / gram', total: '₺ total', price: 'Selling price', goldValue: 'Gold',
    weBuy: 'We buy at', rounded: 'Rounded to the nearest 10 ₺. For information only; please ask our store for the exact price.',
    typeGrams: 'Enter the grams to see the price', typePieces: 'Enter the number of pieces', share: 'Share',
    alarmTitle: 'Price alert', alarmIntro: 'Get a notification when the price reaches your level.',
    above: 'Rises above', below: 'Falls below', addAlarm: 'Set alert', yourAlarms: 'Your alerts', noAlarms: 'No alerts yet.',
    now: 'Now {p}', done: 'Reached ✓', remove: 'Delete', notifTitle: '{name} {dir} {p}', notifBody: 'The price is now {now}. Tap to get a price from Federal Gold.',
    dirAbove: 'is up:', dirBelow: 'is down:', permission: 'Notifications are off. Turn them on in Settings → Federal Gold → Notifications.',
    alarmNote: 'When the app is closed, your iPhone checks the price from time to time, so an alert may arrive a few minutes late.',
    storesTitle: 'Our stores', call: 'Call', whatsapp: 'WhatsApp', directions: 'Directions', hours: 'Mon – Sat 09:00 – 18:00 · Closed Sunday',
    hoursNote: 'Opening hours may vary on public and religious holidays.', website: 'Website', instagram: 'Instagram', email: 'E-mail',
    privacy: 'Privacy', retry: 'Try again', loadError: 'Could not load. Please check your internet connection.',
  },
};

let lang = (getLocales()[0] && getLocales()[0].languageCode) === 'tr' ? 'tr' : 'en';
const subs = new Set();
AsyncStorage.getItem('fg-lang').then((v) => { if (v === 'tr' || v === 'en') { lang = v; subs.forEach((f) => f(lang)); } }).catch(() => {});

export const getLang = () => lang;
export function setLang(l) { lang = l; AsyncStorage.setItem('fg-lang', l).catch(() => {}); subs.forEach((f) => f(l)); }
export const t = (key, vars = {}, l = lang) => String((T[l] && T[l][key]) ?? T.tr[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
export function useLang() {
  const [l, setL] = useState(lang);
  useEffect(() => { subs.add(setL); return () => subs.delete(setL); }, []);
  return [l, (key, vars) => t(key, vars, l)];
}
