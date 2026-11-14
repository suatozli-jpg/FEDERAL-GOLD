import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Tabs, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, CormorantGaramond_500Medium, CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { C, F } from '../lib/theme';
import { getLang, useLang } from '../lib/i18n';
import { useShopRates } from '../lib/shop';
import { checkAlarms } from '../lib/alarms';

SplashScreen.preventAutoHideAsync().catch(() => {});

// while the app is open, every price update is checked against the alarms (at most every 20 seconds)
let lastCheck = 0;
function AlarmWatcher() {
  const { rows, time } = useShopRates();
  useEffect(() => {
    if (!time || Date.now() - lastCheck < 20000) return;
    lastCheck = Date.now();
    checkAlarms(rows, getLang()).catch(() => {});
  }, [time]);
  return null;
}

export default function Layout() {
  const [loaded] = useFonts({ CormorantGaramond_500Medium, CormorantGaramond_600SemiBold, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold });
  const [, t] = useLang();
  useEffect(() => { if (loaded) SplashScreen.hideAsync().catch(() => {}); }, [loaded]);
  // tapping an alarm notification opens the alarm screen
  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const url = r.notification.request.content.data && r.notification.request.content.data.url;
      if (url) router.navigate(url);
    });
    return () => sub.remove();
  }, []);
  if (!loaded) return null;
  const icon = (name) => ({ color, size }) => <Ionicons name={name} color={color} size={size - 1} />;
  return (
    <>
      <StatusBar style="light" />
      <AlarmWatcher />
      <Tabs screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: C.bg },
        tabBarStyle: { backgroundColor: '#100e0c', borderTopColor: C.line },
        tabBarActiveTintColor: C.gold, tabBarInactiveTintColor: C.faint,
        tabBarLabelStyle: { fontFamily: F.sansSemi, fontSize: 11 },
      }}>
        <Tabs.Screen name="index" options={{ title: t('tabRates'), tabBarIcon: icon('trending-up') }} />
        <Tabs.Screen name="vitrin" options={{ title: t('tabShowcase'), tabBarIcon: icon('diamond-outline') }} />
        <Tabs.Screen name="hesapla" options={{ title: t('tabCalc'), tabBarIcon: icon('calculator-outline') }} />
        <Tabs.Screen name="alarm" options={{ title: t('tabAlarms'), tabBarIcon: icon('notifications-outline') }} />
        <Tabs.Screen name="magazalar" options={{ title: t('tabStores'), tabBarIcon: icon('storefront-outline') }} />
      </Tabs>
    </>
  );
}
