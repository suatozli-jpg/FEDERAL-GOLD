// Runs in the background while the app is closed (iOS decides the timing, at most every 15 minutes):
// fetches the current prices and fires any alarm that has been reached.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TASK, checkAlarms } from './alarms';
import { BACKUP_URL, fromBackup, tableSettings, withMargin } from './rates';

if (Platform.OS !== 'web') {
  const TaskManager = require('expo-task-manager');
  const BackgroundTask = require('expo-background-task');
  TaskManager.defineTask(TASK, async () => {
    try {
      const res = await fetch(`${BACKUP_URL}?t=${Date.now()}`);
      const rows = fromBackup(await res.json());
      let site = null;
      try { site = JSON.parse(await AsyncStorage.getItem('fg-site') || 'null'); } catch { /* none yet */ }
      const lang = (await AsyncStorage.getItem('fg-lang').catch(() => null)) === 'en' ? 'en' : 'tr';
      await checkAlarms(withMargin(rows, tableSettings(site).margins), lang);
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
}
