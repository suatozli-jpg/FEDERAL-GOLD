// Vitrin: the products from the panel, with live prices where the panel says so
import { useMemo, useState } from 'react';
import { Dimensions, FlatList, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Btn, Chip, Header, Screen } from '../components/ui';
import { C, F } from '../lib/theme';
import { useLang } from '../lib/i18n';
import { photo, refreshData, useData } from '../lib/data';
import { useShopRates } from '../lib/shop';
import { MILYEM, productPrice, tl } from '../lib/price';

const CATS = { bracelets: ['Bilezik', 'Bracelets'], rings: ['Yüzük', 'Rings'], necklaces: ['Kolye', 'Necklaces'], earrings: ['Küpe', 'Earrings'], watches: ['Saat', 'Watches'], other: ['Diğer', 'Other'] };
const digits = (s) => { let d = String(s || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '9' + d; else if (d.length === 10) d = '90' + d; return d; };

export default function Showcase() {
  const [lang, t] = useLang();
  const { site, products } = useData();
  const { rows } = useShopRates();
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const list = useMemo(() => (Array.isArray(products) ? products : []).map((p, i) => {
    if (!p || p.visible === false || !String(p.name || '').trim() || !p.image) return null;
    const extra = (Array.isArray(p.images) ? p.images : []).map((x) => photo(x && typeof x === 'object' ? x.foto : x)).filter(Boolean);
    return { ...p, i, title: lang === 'en' && p.nameEn ? p.nameEn : p.name, photos: [photo(p.image), ...extra] };
  }).filter(Boolean), [products, lang]);
  const cats = [...new Set(list.map((p) => p.category))].filter((c) => CATS[c]);
  const shown = list.filter((p) => cat === 'all' || p.category === cat);
  const wa = digits(site && site.iletisim && site.iletisim.whatsapp) || '905423905967';
  const w = (Dimensions.get('window').width - 32 - 12) / 2;

  const priceText = (p) => {
    const pr = productPrice(p, rows);
    if (!pr) return null;
    return pr.text ? pr.text : tl(pr.value, 0, lang);
  };
  const meta = (p) => [p.karat ? t('karat', { k: p.karat }) : '', p.weight ? t('gram', { g: p.weight }) : ''].filter(Boolean).join(' · ');
  const ask = (p) => {
    const m = meta(p);
    Linking.openURL(`https://wa.me/${wa}?text=${encodeURIComponent(t('askMsg', { name: p.title, details: m ? ` (${m})` : '' }))}`);
  };

  return (
    <>
      <FlatList
        style={{ flex: 1, backgroundColor: C.bg }}
        contentContainerStyle={{ paddingTop: insets.top + 6, paddingHorizontal: 16, paddingBottom: 28 }}
        data={shown}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        keyExtractor={(p) => String(p.i)}
        refreshing={refreshing}
        onRefresh={async () => { setRefreshing(true); await refreshData(); setRefreshing(false); }}
        ListHeaderComponent={
          <View>
            <Header title={t('showcaseTitle')} />
            {cats.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
                <Chip label={t('all')} on={cat === 'all'} onPress={() => setCat('all')} />
                {cats.map((c) => <Chip key={c} label={CATS[c][lang === 'en' ? 1 : 0]} on={cat === c} onPress={() => setCat(c)} />)}
              </ScrollView>
            ) : null}
          </View>
        }
        ListEmptyComponent={<Text style={st.empty}>{products ? '' : '…'}</Text>}
        renderItem={({ item: p }) => {
          const price = priceText(p);
          return (
            <Pressable style={[st.card, { width: w }]} onPress={() => setOpen(p)} accessibilityRole="button" accessibilityLabel={p.title}>
              <View>
                <Image source={{ uri: p.photos[0] }} style={{ width: w, height: w }} contentFit="cover" transition={200} />
                {p.isNew ? <Text style={st.badge}>{t('isNew')}</Text> : null}
                {p.photos.length > 1 ? <Text style={st.more}>+{p.photos.length - 1}</Text> : null}
              </View>
              <View style={st.body}>
                {CATS[p.category] ? <Text style={st.cat}>{CATS[p.category][lang === 'en' ? 1 : 0]}</Text> : null}
                <Text style={st.name} numberOfLines={2}>{p.title}</Text>
                {meta(p) ? <Text style={st.meta}>{meta(p)}</Text> : null}
                {price ? <Text style={st.price}>{price}</Text> : null}
              </View>
            </Pressable>
          );
        }}
      />
      <Modal visible={!!open} animationType="slide" onRequestClose={() => setOpen(null)} presentationStyle="pageSheet">
        {open ? (
          <View style={{ flex: 1, backgroundColor: C.bg }}>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
              <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
                {open.photos.map((u) => (
                  <ScrollView key={u} maximumZoomScale={3} minimumZoomScale={1} centerContent style={{ width: Dimensions.get('window').width }}>
                    <Image source={{ uri: u }} style={{ width: Dimensions.get('window').width, height: Dimensions.get('window').width * 1.1 }} contentFit="cover" />
                  </ScrollView>
                ))}
              </ScrollView>
              {open.photos.length > 1 ? <Text style={st.swipe}>← {open.photos.length} →</Text> : null}
              <View style={{ padding: 18 }}>
                {CATS[open.category] ? <Text style={st.cat}>{CATS[open.category][lang === 'en' ? 1 : 0]}</Text> : null}
                <Text style={st.bigName}>{open.title}</Text>
                {meta(open) ? <Text style={[st.meta, { fontSize: 15, marginTop: 6 }]}>{meta(open)}{MILYEM[open.karat] ? ` · ${MILYEM[open.karat]}` : ''}</Text> : null}
                {priceText(open) ? (
                  <View style={{ marginTop: 14 }}>
                    <Text style={st.bigPrice}>{priceText(open)}</Text>
                    {productPrice(open, rows) && productPrice(open, rows).live ? <Text style={st.meta}>{t('atRate')}</Text> : null}
                  </View>
                ) : null}
                <Btn primary label={t('ask')} onPress={() => ask(open)} style={{ marginTop: 22 }} icon={<Ionicons name="logo-whatsapp" size={20} color="#1a1307" />} />
                <Btn label={t('close')} onPress={() => setOpen(null)} style={{ marginTop: 10 }} />
              </View>
            </ScrollView>
          </View>
        ) : null}
      </Modal>
    </>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.surface, borderRadius: 16, borderWidth: 1, borderColor: C.lineSoft, overflow: 'hidden', marginBottom: 12 },
  badge: { position: 'absolute', left: 8, top: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden', backgroundColor: 'rgba(11,10,9,0.85)',
    borderWidth: 1, borderColor: '#6b5631', color: C.goldLight, fontFamily: F.sansSemi, fontSize: 11 },
  more: { position: 'absolute', right: 8, bottom: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden', backgroundColor: 'rgba(11,10,9,0.8)',
    color: C.goldLight, fontFamily: F.sansSemi, fontSize: 11 },
  body: { padding: 12 },
  cat: { fontFamily: F.sans, fontSize: 12, color: C.muted, marginBottom: 2 },
  name: { fontFamily: F.serif, fontSize: 19, lineHeight: 22, color: C.text },
  meta: { fontFamily: F.sans, fontSize: 12, color: C.muted, marginTop: 4 },
  price: { fontFamily: F.sansBold, fontSize: 16, color: C.goldLight, marginTop: 6 },
  empty: { color: C.muted, textAlign: 'center', marginTop: 40 },
  swipe: { textAlign: 'center', color: C.muted, fontFamily: F.sans, marginTop: 8 },
  bigName: { fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: C.text },
  bigPrice: { fontFamily: F.sansBold, fontSize: 30, color: C.goldLight },
});
