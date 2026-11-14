// Kurlar: live gold and currency rates, the way the shop shows them on the website
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Btn, Card, Header, Screen, SectionTitle } from '../components/ui';
import { C, F } from '../lib/theme';
import { useLang } from '../lib/i18n';
import { useShopRates } from '../lib/shop';
import { HALLMARK, reconnectRates } from '../lib/rates';
import { refreshData } from '../lib/data';
import { tl } from '../lib/price';
import { router } from 'expo-router';

function Row({ k, label, r, prev, lang, t }) {
  const dir = prev && r.sell !== prev ? (r.sell > prev ? 'up' : 'down') : '';
  const color = dir === 'up' ? C.up : dir === 'down' ? C.down : C.text;
  const chg = Number.isFinite(r.chg) ? r.chg : null;
  return (
    <View style={st.row} accessible accessibilityLabel={`${label}, ${t('buy')} ${r.buy ? tl(r.buy, 2, lang) : '-'}, ${t('sell')} ${tl(r.sell, 2, lang)}`}>
      <View style={{ flex: 1.3 }}>
        <Text style={st.name}>{label}</Text>
        <View style={st.metaRow}>
          {HALLMARK[k] ? <Text style={st.stamp}>{HALLMARK[k]}</Text> : null}
          {chg != null ? <Text style={[st.chg, { color: chg > 0 ? C.up : chg < 0 ? C.down : C.faint }]}>{chg > 0 ? '▲' : chg < 0 ? '▼' : '•'} %{Math.abs(chg).toFixed(2).replace('.', lang === 'en' ? '.' : ',')}</Text> : null}
        </View>
      </View>
      <Text style={[st.px, { color: dir ? color : C.muted }]}>{r.buy ? tl(r.buy, 2, lang) : '—'}</Text>
      <Text style={[st.px, st.sell, { color: dir ? color : C.goldLight }]}>{tl(r.sell, 2, lang)}</Text>
    </View>
  );
}

export default function Rates() {
  const [lang, t] = useLang();
  const { rows, live, time, prev, gold, fx } = useShopRates();
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => { setRefreshing(true); reconnectRates(); await refreshData(); setRefreshing(false); };
  const name = (item) => (lang === 'en' ? item[2] : item[1]);
  const table = (title, items) => (
    <Card>
      <SectionTitle>{title}</SectionTitle>
      <View style={st.head}><Text style={[st.th, { flex: 1.3 }]}> </Text><Text style={st.th}>{t('buy')}</Text><Text style={st.th}>{t('sell')}</Text></View>
      {items.length ? items.map((it) => <Row key={it[0]} k={it[0]} label={name(it)} r={rows[it[0]]} prev={prev[it[0]]} lang={lang} t={t} />)
        : <Text style={st.loading}>…</Text>}
    </Card>
  );
  return (
    <Screen onRefresh={refresh} refreshing={refreshing}>
      <Header />
      <View style={st.hero}>
        <Text style={st.hTitle}>{t('tagline')}</Text>
        <View style={st.status}>
          <View style={[st.dot, { backgroundColor: live ? C.up : C.faint }]} />
          <Text style={st.statusText}>{live ? t('live') : t('offline')}{time ? ` · ${t('updated', { t: time.toLocaleTimeString(lang === 'en' ? 'en-GB' : 'tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) })}` : ''}</Text>
        </View>
      </View>
      {table(t('gold'), gold)}
      {table(t('fx'), fx)}
      <Btn label={t('alarmTitle')} onPress={() => router.navigate('/alarm')} />
    </Screen>
  );
}

const st = StyleSheet.create({
  hero: { marginBottom: 16 },
  hTitle: { fontFamily: F.serif, fontSize: 34, lineHeight: 38, color: C.goldLight },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  statusText: { fontFamily: F.sans, fontSize: 13, color: C.muted },
  head: { flexDirection: 'row', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  th: { flex: 1, textAlign: 'right', fontFamily: F.sansMedium, fontSize: 12, color: C.faint },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  name: { fontFamily: F.sansSemi, fontSize: 15, color: C.text },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  stamp: { fontFamily: F.sansSemi, fontSize: 10, color: C.gold, borderWidth: 1, borderColor: 'rgba(217,176,98,0.45)', borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1 },
  chg: { fontFamily: F.sansSemi, fontSize: 11 },
  px: { flex: 1, textAlign: 'right', fontFamily: F.sansSemi, fontSize: 14, fontVariant: ['tabular-nums'] },
  sell: { fontFamily: F.sansBold, fontSize: 15 },
  loading: { color: C.muted, paddingVertical: 12, fontFamily: F.sans },
});
