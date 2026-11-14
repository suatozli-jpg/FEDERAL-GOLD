// Mağazalarımız: the three branches with call, WhatsApp and directions
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, Header, Screen } from '../components/ui';
import { C, F, SITE } from '../lib/theme';
import { useLang } from '../lib/i18n';
import { photo, useData } from '../lib/data';

const digits = (s) => { let d = String(s || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '9' + d; else if (d.length === 10) d = '90' + d; return d; };
const STORES = [
  { key: 'kapalicarsi', name: ['store1Name', 'Kapalıçarşı', 'Grand Bazaar'], tag: ['store1Tag', 'Merkez · İstanbul', 'Main store · Istanbul'], addr: 'addressFull',
    tel: 'magazaTel', wa: 'whatsapp', geo: '41.010554,28.969386', q: 'Federal Gold Kapalıçarşı' },
  { key: 'semdinli', name: ['store2Name', 'Şemdinli', 'Şemdinli'], tag: ['store2Tag', 'Federal Gold 2 · Hakkari', 'Federal Gold 2 · Hakkari'], addr: 'addressFull2',
    tel: 'semdinliTel', wa: 'semdinliTel', q: 'Cumhuriyet Caddesi 46/A, Şemdinli, Hakkari' },
  { key: 'van', name: ['store3Name', 'Van', 'Van'], tag: ['store3Tag', 'Şube · Van', 'Branch · Van'], addr: 'addressFull3',
    tel: 'vanTel', wa: 'vanTel', q: 'Değer İş Merkezi, Cumhuriyet Caddesi, Van' },
];

export default function Stores() {
  const [lang, t] = useLang();
  const { site } = useData();
  const c = (site && site.iletisim) || {};
  const tx = (site && site[lang]) || {};
  const sub = Object.assign({}, ...Object.values(tx).filter((x) => x && typeof x === 'object'));
  const f = (site && site.fotograflar) || {};
  const open = (u) => Linking.openURL(u).catch(() => {});
  const maps = (s) => (Platform.OS === 'ios'
    ? `https://maps.apple.com/?q=${encodeURIComponent(s.q)}${s.geo ? `&ll=${s.geo}` : ''}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.geo || s.q)}`);

  return (
    <Screen>
      <Header title={t('storesTitle')} />
      {STORES.map((s) => {
        const img = photo(f[s.key]) || photo(Array.isArray(f[`${s.key}Galeri`]) ? f[`${s.key}Galeri`][0] : null);
        const tel = c[s.tel], wa = c[s.wa];
        return (
          <Card key={s.key} style={{ padding: 0, overflow: 'hidden' }}>
            {img ? <Image source={{ uri: img }} style={{ width: '100%', aspectRatio: 4 / 3 }} contentFit="cover" transition={200} /> : null}
            <View style={{ padding: 16 }}>
              <View style={st.head}>
                <Text style={st.name}>{sub[s.name[0]] && lang === 'tr' ? sub[s.name[0]] : s.name[lang === 'en' ? 2 : 1]}</Text>
                <Text style={st.tag}>{sub[s.tag[0]] || s.tag[lang === 'en' ? 2 : 1]}</Text>
              </View>
              {sub[s.addr] ? <Text style={st.addr}>{sub[s.addr]}</Text> : null}
              {tel ? <Text style={st.tel}>{tel}</Text> : null}
              <Text style={st.hours}>{t('hours')}</Text>
              <View style={st.btns}>
                <Btn primary label={t('directions')} onPress={() => open(maps(s))} style={st.btn} icon={<Ionicons name="navigate" size={18} color="#1a1307" />} />
                {tel ? <Btn label={t('call')} onPress={() => open(`tel:+${digits(tel)}`)} style={st.btn} icon={<Ionicons name="call" size={18} color={C.gold} />} /> : null}
                {wa ? <Btn label={t('whatsapp')} onPress={() => open(`https://wa.me/${digits(wa)}`)} style={st.btn} icon={<Ionicons name="logo-whatsapp" size={18} color={C.gold} />} /> : null}
              </View>
            </View>
          </Card>
        );
      })}
      <Text style={st.note}>{t('hoursNote')}</Text>
      <View style={st.links}>
        {c.instagram ? <Btn label={`@${c.instagram}`} onPress={() => open(`https://instagram.com/${c.instagram}`)} icon={<Ionicons name="logo-instagram" size={18} color={C.gold} />} /> : null}
        {c.eposta ? <Btn label={c.eposta} onPress={() => open(`mailto:${c.eposta}`)} icon={<Ionicons name="mail-outline" size={18} color={C.gold} />} /> : null}
        <Btn label="federalgold.org" onPress={() => open(SITE)} icon={<Ionicons name="globe-outline" size={18} color={C.gold} />} />
        <Btn label={t('privacy')} onPress={() => open(`${SITE}/gizlilik`)} icon={<Ionicons name="shield-checkmark-outline" size={18} color={C.gold} />} />
      </View>
      <Text style={st.copy}>© {new Date().getFullYear()} Federal Gold Kuyumculuk</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 6, marginBottom: 8 },
  name: { fontFamily: F.serif, fontSize: 28, color: C.text },
  tag: { fontFamily: F.sans, fontSize: 12, color: C.muted },
  addr: { fontFamily: F.sans, fontSize: 15, lineHeight: 22, color: C.text },
  tel: { fontFamily: F.sansSemi, fontSize: 16, color: C.goldLight, marginTop: 8 },
  hours: { fontFamily: F.sans, fontSize: 13, color: C.muted, marginTop: 6 },
  btns: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  btn: { flexGrow: 1 },
  note: { fontFamily: F.sans, fontSize: 12, color: C.faint, marginBottom: 14, lineHeight: 18 },
  links: { gap: 8 },
  copy: { fontFamily: F.sans, fontSize: 12, color: C.faint, textAlign: 'center', marginTop: 20 },
});
