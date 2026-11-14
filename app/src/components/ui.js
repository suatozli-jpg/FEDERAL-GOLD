import { Image } from 'expo-image';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../lib/theme';
import { setLang, useLang } from '../lib/i18n';

const LOGO = require('../../assets/brand/splash-icon.png');

export function Screen({ children, onRefresh, refreshing = false, scroll = true }) {
  const insets = useSafeAreaInsets();
  const pad = { paddingTop: insets.top + 6, paddingBottom: 28, paddingHorizontal: 16 };
  if (!scroll) return <View style={[s.screen, pad]}>{children}</View>;
  return (
    <ScrollView style={s.screen} contentContainerStyle={pad} keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.gold} /> : undefined}>
      {children}
    </ScrollView>
  );
}

export function Header({ title, subtitle }) {
  const [lang] = useLang();
  return (
    <View style={s.header}>
      <View style={s.brand}>
        <Image source={LOGO} style={s.logo} contentFit="contain" accessibilityIgnoresInvertColors />
        <View>
          <Text style={s.brandName}>FEDERAL GOLD</Text>
          <Text style={s.brandSub}>{lang === 'en' ? 'JEWELLERY' : 'KUYUMCULUK'}</Text>
        </View>
      </View>
      <View style={s.langs} accessibilityRole="radiogroup">
        {['tr', 'en'].map((l) => (
          <Pressable key={l} onPress={() => setLang(l)} style={[s.lang, lang === l && s.langOn]} accessibilityRole="radio" accessibilityState={{ checked: lang === l }}>
            <Text style={[s.langText, lang === l && s.langTextOn]}>{l.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>
      {title ? <View style={s.titleBox}><Text style={s.title}>{title}</Text>{subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}</View> : null}
    </View>
  );
}

export const Card = ({ style, children }) => <View style={[s.card, style]}>{children}</View>;
export const SectionTitle = ({ children }) => <Text style={s.section}>{children}</Text>;

export function Chip({ label, on, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, on && s.chipOn]} accessibilityRole="button" accessibilityState={{ selected: !!on }}>
      <Text style={[s.chipText, on && s.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function Btn({ label, onPress, primary, icon, style }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.btn, primary && s.btnPrimary, pressed && { opacity: 0.8 }, style]} accessibilityRole="button">
      {icon}
      <Text style={[s.btnText, primary && s.btnTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 40 },
  brandName: { fontFamily: F.serif, fontSize: 20, letterSpacing: 2, color: C.goldLight },
  brandSub: { fontFamily: F.sansMedium, fontSize: 9, letterSpacing: 3.5, color: C.muted, marginTop: -2 },
  langs: { flexDirection: 'row', borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 3, gap: 2 },
  lang: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 9 },
  langOn: { backgroundColor: '#2a2318' },
  langText: { fontFamily: F.sansSemi, fontSize: 12, color: C.muted },
  langTextOn: { color: C.goldLight },
  titleBox: { width: '100%', marginTop: 18 },
  title: { fontFamily: F.serif, fontSize: 36, lineHeight: 40, color: C.text },
  subtitle: { fontFamily: F.sans, fontSize: 14, color: C.muted, marginTop: 6, lineHeight: 20 },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.lineSoft, borderRadius: 18, padding: 16, marginBottom: 14 },
  section: { fontFamily: F.serif, fontSize: 24, color: C.goldLight, marginBottom: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(217,176,98,0.35)' },
  chipOn: { backgroundColor: C.gold, borderColor: C.gold },
  chipText: { fontFamily: F.sansSemi, fontSize: 14, color: C.text },
  chipTextOn: { color: '#1a1307' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, paddingHorizontal: 16, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(217,176,98,0.4)', backgroundColor: 'rgba(217,176,98,0.08)' },
  btnPrimary: { backgroundColor: C.gold, borderColor: C.gold },
  btnText: { fontFamily: F.sansSemi, fontSize: 15, color: C.text },
  btnTextPrimary: { color: '#1a1307' },
});
