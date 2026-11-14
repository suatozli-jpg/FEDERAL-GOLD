// Fiyat alarmı: a notification when a price reaches the chosen level
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Card, Chip, Header, Screen, SectionTitle } from '../components/ui';
import { C, F } from '../lib/theme';
import { useLang } from '../lib/i18n';
import { useShopRates } from '../lib/shop';
import { ALARM_ITEMS, addAlarm, askPermission, itemName, removeAlarm, useAlarms } from '../lib/alarms';
import { num, tl } from '../lib/price';

export default function Alarms() {
  const [lang, t] = useLang();
  const { rows } = useShopRates();
  const alarms = useAlarms();
  const [key, setKey] = useState('GRAM');
  const [dir, setDir] = useState('below');
  const [value, setValue] = useState('');
  const cur = rows[key] && rows[key].sell;
  // suggest a level 1 % away from the current price when the item or direction changes
  useEffect(() => {
    if (!cur) return;
    const v = dir === 'below' ? cur * 0.99 : cur * 1.01;
    setValue(String(cur > 1000 ? Math.round(v / 10) * 10 : Math.round(v * 100) / 100).replace('.', ','));
  }, [key, dir, !!cur]);

  const add = async () => {
    const v = num(value);
    if (!v) return;
    const ok = await askPermission();
    if (!ok) { Alert.alert(t('alarmTitle'), t('permission')); return; }
    await addAlarm(key, dir, v);
  };
  const items = ALARM_ITEMS.filter(([k]) => rows[k]);

  return (
    <Screen>
      <Header title={t('alarmTitle')} subtitle={t('alarmIntro')} />
      <Card>
        <View style={st.chips}>{items.map(([k]) => <Chip key={k} label={itemName(k, lang)} on={key === k} onPress={() => setKey(k)} />)}</View>
        <Text style={st.now}>{cur ? t('now', { p: tl(cur, 2, lang) }) : '…'}</Text>
        <View style={st.chips}>
          <Chip label={t('below')} on={dir === 'below'} onPress={() => setDir('below')} />
          <Chip label={t('above')} on={dir === 'above'} onPress={() => setDir('above')} />
        </View>
        <TextInput style={st.input} value={value} onChangeText={setValue} keyboardType="decimal-pad" accessibilityLabel={t('alarmTitle')} />
        <Btn primary label={t('addAlarm')} onPress={add} icon={<Ionicons name="notifications" size={18} color="#1a1307" />} />
      </Card>
      <SectionTitle>{t('yourAlarms')}</SectionTitle>
      {alarms.length ? alarms.slice().reverse().map((a) => (
        <Card key={a.id} style={st.alarm}>
          <View style={{ flex: 1 }}>
            <Text style={st.aName}>{itemName(a.key, lang)}</Text>
            <Text style={st.aRule}>{t(a.dir === 'above' ? 'above' : 'below')} · {tl(a.value, a.value > 1000 ? 0 : 2, lang)}</Text>
            <Text style={[st.aState, a.done && { color: C.up }]}>{a.done ? t('done') : rows[a.key] ? t('now', { p: tl(rows[a.key].sell, 2, lang) }) : ''}</Text>
          </View>
          <Pressable onPress={() => removeAlarm(a.id)} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('remove')}>
            <Ionicons name="trash-outline" size={22} color={C.muted} />
          </Pressable>
        </Card>
      )) : <Text style={st.empty}>{t('noAlarms')}</Text>}
      <Text style={st.note}>{t('alarmNote')}</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  now: { fontFamily: F.sansSemi, fontSize: 15, color: C.goldLight, marginBottom: 12 },
  input: { minHeight: 56, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(217,176,98,0.35)', backgroundColor: '#0d0b09', color: C.text,
    paddingHorizontal: 16, fontFamily: F.sansSemi, fontSize: 22, marginBottom: 12 },
  alarm: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aName: { fontFamily: F.serif, fontSize: 20, color: C.text },
  aRule: { fontFamily: F.sansSemi, fontSize: 14, color: C.goldLight, marginTop: 2 },
  aState: { fontFamily: F.sans, fontSize: 12, color: C.muted, marginTop: 4 },
  empty: { fontFamily: F.sans, color: C.muted, marginBottom: 12 },
  note: { fontFamily: F.sans, fontSize: 12, color: C.faint, marginTop: 8, lineHeight: 18 },
});
