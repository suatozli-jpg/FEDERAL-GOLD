// Hesapla: gold calculator at the shop's live prices
import { useState } from 'react';
import { Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Card, Chip, Header, Screen } from '../components/ui';
import { C, F } from '../lib/theme';
import { useLang } from '../lib/i18n';
import { useShopRates } from '../lib/shop';
import { jewelPrice, num, tl } from '../lib/price';

const KARATS = ['22', '18', '14', '24', '8'];
const COINS = [['CEYREK', 'Çeyrek', 'Quarter'], ['YARIM', 'Yarım', 'Half'], ['TAM', 'Tam', 'Full'], ['ATA', 'Ata', 'Ata'], ['CUMHURIYET', 'Cumhuriyet', 'Republic'], ['GREMSE', 'Gremse', 'Gremse']];

export default function Calc() {
  const [lang, t] = useLang();
  const { rows } = useShopRates();
  const [mode, setMode] = useState('jewel');
  const [karat, setKarat] = useState('22');
  const [gram, setGram] = useState('');
  const [labour, setLabour] = useState('');
  const [kind, setKind] = useState('milyem');
  const [coin, setCoin] = useState('CEYREK');
  const [pieces, setPieces] = useState('1');

  let res = null, text = '';
  if (mode === 'jewel') {
    const r = jewelPrice(rows, karat, gram, labour, kind);
    if (r) {
      res = { total: r.total, lines: [[`${t('goldValue')} (${gram} ${lang === 'en' ? 'g' : 'gr'} × ${tl(r.rate, 2, lang)})`, tl(r.gold, 0, lang)], ...(r.labour ? [[t('labour'), tl(r.labour, 0, lang)]] : [])], buy: r.buy };
      text = `${t('karat', { k: karat })} · ${t('gram', { g: gram })}`;
    }
  } else {
    const r = rows[coin], n = Math.max(0, Math.round(num(pieces)));
    const c = COINS.find((x) => x[0] === coin);
    if (r && n > 0) {
      res = { total: Math.round(n * r.sell / 10) * 10, lines: [[`${n} × ${lang === 'en' ? c[2] : c[1]} (${tl(r.sell, 2, lang)})`, tl(n * r.sell, 0, lang)]], buy: r.buy ? Math.floor(n * r.buy / 10) * 10 : null };
      text = `${n} × ${lang === 'en' ? c[2] : c[1]}`;
    }
  }
  const coins = COINS.filter(([k]) => rows[k]);

  return (
    <Screen>
      <Header title={t('calcTitle')} />
      <Card style={st.result}>
        <Text style={st.small}>{t('price')}</Text>
        <Text style={st.big} accessibilityLiveRegion="polite">{res ? tl(res.total, 0, lang) : '— ₺'}</Text>
        {res ? res.lines.map(([a, b]) => <View key={a} style={st.line}><Text style={st.lineText}>{a}</Text><Text style={st.lineText}>{b}</Text></View>)
          : <Text style={st.hint}>{mode === 'jewel' ? t('typeGrams') : t('typePieces')}</Text>}
        {res && res.buy ? <View style={st.line}><Text style={st.lineText}>{t('weBuy')}</Text><Text style={st.lineText}>{tl(res.buy, 0, lang)}</Text></View> : null}
        {res ? <Btn label={t('share')} onPress={() => Share.share({ message: `Federal Gold · ${text}: ${tl(res.total, 0, lang)}` })} style={{ marginTop: 12 }} /> : null}
      </Card>
      <View style={st.chips}>
        <Chip label={t('jewel')} on={mode === 'jewel'} onPress={() => setMode('jewel')} />
        <Chip label={t('coin')} on={mode === 'coin'} onPress={() => setMode('coin')} />
      </View>
      {mode === 'jewel' ? (
        <>
          <View style={st.chips}>{KARATS.map((k) => <Chip key={k} label={t('karat', { k })} on={karat === k} onPress={() => setKarat(k)} />)}</View>
          <View style={st.two}>
            <View style={{ flex: 1 }}><Text style={st.label}>{t('grams')}</Text>
              <TextInput style={st.input} value={gram} onChangeText={setGram} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={C.faint} accessibilityLabel={t('grams')} /></View>
            <View style={{ flex: 1 }}><Text style={st.label}>{t('labour')}</Text>
              <TextInput style={st.input} value={labour} onChangeText={setLabour} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={C.faint} accessibilityLabel={t('labour')} /></View>
          </View>
          <Text style={st.label}>{t('labourHow')}</Text>
          <View style={st.chips}>{[['milyem', t('milyem')], ['tl_gram', t('perGram')], ['tl', t('total')]].map(([v, l]) => <Chip key={v} label={l} on={kind === v} onPress={() => setKind(v)} />)}</View>
        </>
      ) : (
        <>
          <View style={st.chips}>{coins.map(([k, tr, en]) => <Chip key={k} label={lang === 'en' ? en : tr} on={coin === k} onPress={() => setCoin(k)} />)}</View>
          <Text style={st.label}>{t('pieces')}</Text>
          <TextInput style={st.input} value={pieces} onChangeText={setPieces} keyboardType="number-pad" accessibilityLabel={t('pieces')} />
        </>
      )}
      <Text style={st.note}>{t('rounded')}</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  result: { borderColor: 'rgba(217,176,98,0.45)', backgroundColor: '#17140f' },
  small: { fontFamily: F.sans, fontSize: 13, color: C.muted },
  big: { fontFamily: F.sansBold, fontSize: 40, color: C.goldLight, marginVertical: 6, fontVariant: ['tabular-nums'] },
  hint: { fontFamily: F.sans, fontSize: 14, color: C.muted },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  lineText: { fontFamily: F.sans, fontSize: 14, color: C.text, fontVariant: ['tabular-nums'] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  two: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  label: { fontFamily: F.sans, fontSize: 13, color: C.muted, marginBottom: 6 },
  input: { minHeight: 56, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(217,176,98,0.35)', backgroundColor: '#0d0b09', color: C.text,
    paddingHorizontal: 16, fontFamily: F.sansSemi, fontSize: 22, marginBottom: 12 },
  note: { fontFamily: F.sans, fontSize: 12, color: C.faint, marginTop: 6, lineHeight: 18 },
});
