import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

import {
  getBackupState,
  performBackup,
  setBackupFrequency,
  shouldAutoBackup,
} from '@/services/backupService';

export const BACKGROUND_BACKUP_TASK = 'khata-background-backup';

TaskManager.defineTask(BACKGROUND_BACKUP_TASK, async () => {
  try {
    const state = await getBackupState();
    if (state.autoBackupFrequency === 'off') {
      await unregisterBackgroundBackupTask();
      return BackgroundFetch.BackgroundFetchResult.NoData;
    }
    if (!shouldAutoBackup(state)) {
      return BackgroundFetch.BackgroundFetchResult.NoData;
    }
    const result = await performBackup();
    return result.success
      ? BackgroundFetch.BackgroundFetchResult.NewData
      : BackgroundFetch.BackgroundFetchResult.Failed;
  } catch (e) {
    console.warn('Background backup failed', e);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function isBackgroundBackupAvailable(): Promise<boolean> {
  return TaskManager.isAvailableAsync();
}

export async function isBackgroundBackupRegistered(): Promise<boolean> {
  return TaskManager.isTaskRegisteredAsync(BACKGROUND_BACKUP_TASK);
}

export async function registerBackgroundBackupTask(): Promise<boolean> {
  const available = await TaskManager.isAvailableAsync();
  if (!available) {
    return false;
  }
  const registered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_BACKUP_TASK);
  if (!registered) {
    await BackgroundFetch.registerTaskAsync(BACKGROUND_BACKUP_TASK, {
      minimumInterval: 60 * 60,
      stopOnTerminate: false,
      startOnBoot: true,
    });
  }
  return true;
}

export async function unregisterBackgroundBackupTask(): Promise<void> {
  try {
    const registered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_BACKUP_TASK);
    if (registered) {
      await BackgroundFetch.unregisterTaskAsync(BACKGROUND_BACKUP_TASK);
    }
  } catch {
    // Task may not be registered; ignore.
  }
}

export async function applyAutoBackupFrequency(): Promise<void> {
  const state = await getBackupState();
  if (state.autoBackupFrequency === 'off') {
    await unregisterBackgroundBackupTask();
  } else {
    await registerBackgroundBackupTask();
  }
}

export async function setAutoBackupFrequency(frequency: 'daily' | 'weekly' | 'monthly' | 'off') {
  await setBackupFrequency(frequency);
  await applyAutoBackupFrequency();
}