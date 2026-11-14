// Price alarms are kept on the phone. They are checked whenever new prices arrive while the app is open,
// and by a background task (alarmTask.js) while it is closed.
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { t } from './i18n';
import { tl } from './price';

export const ALARM_ITEMS = [['GRAM', 'Gram Altın', 'Gram gold'], ['CEYREK', 'Çeyrek Altın', 'Quarter coin'], ['A22', '22 Ayar', '22K gold'],
  ['YARIM', 'Yarım Altın', 'Half coin'], ['TAM', 'Tam Altın', 'Full coin'], ['HAS', 'Has Altın', 'Pure gold'], ['USD', 'Dolar', 'US Dollar'], ['EUR', 'Euro', 'Euro']];
export const itemName = (key, lang) => { const it = ALARM_ITEMS.find((x) => x[0] === key); return it ? (lang === 'en' ? it[2] : it[1]) : key; };
export const TASK = 'fg-price-alarms';
const KEY = 'fg-alarms';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

let alarms = [];
const subs = new Set();
const ready = AsyncStorage.getItem(KEY).then((v) => { alarms = JSON.parse(v || '[]') || []; subs.forEach((f) => f(alarms)); }).catch(() => {});
const save = async (list) => {
  alarms = list; subs.forEach((f) => f(list));
  await AsyncStorage.setItem(KEY, JSON.stringify(list)).catch(() => {});
  syncTask(list);
};
export async function loadAlarms() { await ready; try { return JSON.parse(await AsyncStorage.getItem(KEY) || '[]') || []; } catch { return []; } }

export function useAlarms() {
  const [list, setList] = useState(alarms);
  useEffect(() => { subs.add(setList); ready.then(() => setList(alarms)); return () => subs.delete(setList); }, []);
  return list;
}
export async function askPermission() {
  if (Platform.OS === 'web') return true;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted || (cur.ios && cur.ios.status === Notifications.IosAuthorizationStatus.PROVISIONAL)) return true;
  const res = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: true } });
  return res.granted || (res.ios && res.ios.status === Notifications.IosAuthorizationStatus.AUTHORIZED);
}
export async function addAlarm(key, dir, value) {
  await ready;
  await save([...alarms, { id: String(Date.now()), key, dir, value, done: false }]);
}
export async function removeAlarm(id) { await ready; await save(alarms.filter((a) => a.id !== id)); }

// rows: { KEY: { sell } } with the shop's margins applied. Returns how many alarms fired.
export async function checkAlarms(rows, lang) {
  const list = await loadAlarms();
  let fired = 0;
  const next = [];
  for (const a of list) {
    const cur = rows[a.key] && rows[a.key].sell;
    if (!a.done && cur && ((a.dir === 'above' && cur >= a.value) || (a.dir === 'below' && cur <= a.value))) {
      fired++;
      if (Platform.OS !== 'web') {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: t('notifTitle', { name: itemName(a.key, lang), dir: t(a.dir === 'above' ? 'dirAbove' : 'dirBelow', {}, lang), p: tl(a.value, 0, lang) }, lang),
            body: t('notifBody', { now: tl(cur, 2, lang) }, lang),
            data: { url: '/alarm' },
          },
          trigger: null,
        }).catch(() => {});
      }
      next.push({ ...a, done: true, doneAt: Date.now(), doneValue: cur });
    } else next.push(a);
  }
  if (fired) await save(next);
  return fired;
}

// the background check runs only while there is an alarm waiting
async function syncTask(list) {
  if (Platform.OS === 'web') return;
  try {
    const BackgroundTask = await import('expo-background-task');
    const TaskManager = await import('expo-task-manager');
    const active = list.some((a) => !a.done);
    const registered = await TaskManager.isTaskRegisteredAsync(TASK);
    if (active && !registered) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 15 });
    if (!active && registered) await BackgroundTask.unregisterTaskAsync(TASK);
  } catch { /* background tasks not available (simulator, web) */ }
}
