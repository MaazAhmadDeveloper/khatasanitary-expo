import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { getDb, resetDb } from '@/services/db';
import { isSupabaseConfigured, supabase } from '@/services/supabase';

export type AutoBackupFrequency = 'daily' | 'weekly' | 'monthly' | 'off';
export type BackupStatus = 'ready' | 'syncing' | 'failed';

export interface BackupState {
  lastBackupTime: number | null;
  lastBackupSize: number | null;
  autoBackupFrequency: AutoBackupFrequency;
  backupStatus: BackupStatus;
}

export interface BackupResult {
  success: boolean;
  size?: number;
  error?: string;
}

const BACKUP_BUCKET = 'backups';
const BACKUP_FILE_PATH = 'app.db';
const STATE_KEY = 'backupState';
const DEVICE_ID_KEY = 'backupDeviceId';
const DEFAULT_STATE: BackupState = {
  lastBackupTime: null,
  lastBackupSize: null,
  autoBackupFrequency: 'off',
  backupStatus: 'ready',
};

const FREQUENCY_INTERVALS_MS: Record<Exclude<AutoBackupFrequency, 'off'>, number> = {
  daily: 24 * 60 * 60 * 1000,
  weekly: 7 * 24 * 60 * 60 * 1000,
  monthly: 30 * 24 * 60 * 60 * 1000,
};

let cachedDeviceId: string | null = null;

export async function getDeviceId(): Promise<string> {
  if (cachedDeviceId) {
    return cachedDeviceId;
  }
  try {
    const stored = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (stored) {
      cachedDeviceId = stored;
      return stored;
    }
  } catch {
    // Storage unavailable; fall through to native identifiers.
  }

  let id: string | null = null;
  try {
    if (Platform.OS === 'android') {
      const androidId = await Application.getAndroidId();
      if (androidId) {
        id = `android-${androidId}`;
      }
    } else {
      const iosId = await Application.getIosIdForVendorAsync();
      if (iosId) {
        id = `ios-${iosId}`;
      }
    }
  } catch (e) {
    console.warn('Failed to read device identifier', e);
  }

  if (!id) {
    id = `device-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  }
  cachedDeviceId = id;
  try {
    await AsyncStorage.setItem(DEVICE_ID_KEY, id);
  } catch {
    // Best-effort persistence.
  }
  return id;
}

export async function getBackupState(): Promise<BackupState> {
  try {
    const raw = await AsyncStorage.getItem(STATE_KEY);
    if (!raw) {
      return { ...DEFAULT_STATE };
    }
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<BackupState>) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

async function saveBackupState(state: BackupState): Promise<void> {
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export async function setBackupFrequency(frequency: AutoBackupFrequency): Promise<void> {
  const state = await getBackupState();
  await saveBackupState({ ...state, autoBackupFrequency: frequency });
}

export async function setBackupStatus(status: BackupStatus): Promise<void> {
  const state = await getBackupState();
  await saveBackupState({ ...state, backupStatus: status });
}

export function shouldAutoBackup(state: BackupState): boolean {
  if (state.autoBackupFrequency === 'off' || !state.lastBackupTime) {
    return state.autoBackupFrequency !== 'off';
  }
  const interval = FREQUENCY_INTERVALS_MS[state.autoBackupFrequency];
  return Date.now() - state.lastBackupTime >= interval;
}

function getSnapshotDirectory(): Directory {
  const dir = new Directory(Paths.cache, 'backup-snapshots');
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

export async function createLocalSnapshot(): Promise<File> {
  const db = await getDb();
  try {
    await db.execAsync('PRAGMA wal_checkpoint(FULL)');
  } catch {
    // Checkpoint may fail while the database is busy; snapshot via serialize instead.
  }

  const snapshot = new File(getSnapshotDirectory(), 'app.db');
  if (snapshot.exists) {
    snapshot.delete();
  }

  try {
    const source = new File(db.databasePath);
    await source.copy(snapshot);
  } catch {
    const bytes = await db.serializeAsync();
    snapshot.create({ overwrite: true });
    snapshot.write(bytes);
  }
  return snapshot;
}

export async function uploadBackupToSupabase(snapshot: File): Promise<BackupResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase is not configured' };
  }

  const deviceId = await getDeviceId();
  const size = snapshot.size;
  const bytes = await snapshot.bytes();

  const { error: uploadError } = await supabase.storage
    .from(BACKUP_BUCKET)
    .upload(BACKUP_FILE_PATH, bytes, {
      upsert: true,
      contentType: 'application/octet-stream',
    });
  if (uploadError) {
    return { success: false, error: uploadError.message };
  }

  try {
    const { error: insertError } = await supabase.from('user_backups').insert({
      user_id: deviceId,
      file_path: BACKUP_FILE_PATH,
      file_size_bytes: size,
    });
    if (insertError) {
      console.warn('Failed to record backup metadata', insertError.message);
    }
  } catch (e) {
    console.warn('Failed to record backup metadata', e);
  }

  const state = await getBackupState();
  await saveBackupState({
    ...state,
    lastBackupTime: Date.now(),
    lastBackupSize: size,
    backupStatus: 'ready',
  });

  return { success: true, size };
}

export async function performBackup(): Promise<BackupResult> {
  await setBackupStatus('syncing');
  try {
    const snapshot = await createLocalSnapshot();
    const result = await uploadBackupToSupabase(snapshot);
    if (!result.success) {
      await setBackupStatus('failed');
    }
    return result;
  } catch (e) {
    await setBackupStatus('failed');
    return { success: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export interface RemoteBackupInfo {
  time: number;
  size: number;
  filePath: string;
}

export async function getRemoteBackupInfo(): Promise<RemoteBackupInfo | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }
  try {
    const { data, error } = await supabase
      .from('user_backups')
      .select('created_at, file_size_bytes, file_path')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) {
      return null;
    }
    const time = Date.parse(data.created_at as string);
    return {
      time: Number.isNaN(time) ? 0 : time,
      size: Number(data.file_size_bytes ?? 0),
      filePath: (data.file_path as string) || BACKUP_FILE_PATH,
    };
  } catch (e) {
    console.warn('Failed to fetch remote backup info', e);
    return null;
  }
}

export async function restoreLatestBackup(): Promise<void> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured');
  }

  const remoteInfo = await getRemoteBackupInfo();
  if (!remoteInfo) {
    throw new Error('No backup found yet. Back up your data first.');
  }

  const { data: signedUrlData, error: urlError } = await supabase.storage
    .from(BACKUP_BUCKET)
    .createSignedUrl(remoteInfo.filePath, 60);
  if (urlError || !signedUrlData?.signedUrl) {
    throw new Error('Failed to get a backup download link. Please try again.');
  }

  const downloadDir = new Directory(Paths.cache, 'backup-downloads');
  if (!downloadDir.exists) {
    downloadDir.create({ intermediates: true, idempotent: true });
  }
  const tempFile = new File(downloadDir, 'restore.db');
  if (tempFile.exists) {
    tempFile.delete();
  }
  await File.downloadFileAsync(signedUrlData.signedUrl, tempFile);

  const db = await getDb();
  const dbPath = db.databasePath;
  try {
    await db.closeAsync();
  } catch (e) {
    console.warn('Failed to close database', e);
  }
  resetDb();

  for (const suffix of ['', '-wal', '-shm']) {
    const existing = new File(`${dbPath}${suffix}`);
    if (existing.exists) {
      existing.delete();
    }
  }

  await tempFile.copy(new File(dbPath));

  await getDb();
}