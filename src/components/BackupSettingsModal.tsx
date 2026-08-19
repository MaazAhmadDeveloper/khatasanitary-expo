import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Text, TouchableOpacity, View } from 'react-native';

import type {
  AutoBackupFrequency,
  BackupState,
  RemoteBackupInfo,
} from '@/services/backupService';

const FREQUENCY_OPTIONS: { key: AutoBackupFrequency; label: string }[] = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'off', label: 'Off' },
];

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateTime(ts: number | null): string {
  if (!ts || ts <= 0) return 'Never';
  return new Date(ts).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

interface BackupSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function BackupSettingsModal({ visible, onClose }: BackupSettingsModalProps) {
  const [state, setState] = useState<BackupState | null>(null);
  const [remoteInfo, setRemoteInfo] = useState<RemoteBackupInfo | null>(null);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const { getBackupState, getRemoteBackupInfo } = await import('@/services/backupService');
      const [nextState, info] = await Promise.all([getBackupState(), getRemoteBackupInfo()]);
      setState(nextState);
      setRemoteInfo(info);
    } catch (e) {
      console.warn('Backup service unavailable', e);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(refresh, 0);
      return () => clearTimeout(timer);
    }
  }, [visible, refresh]);

  const handleBackupNow = async () => {
    if (backingUp) return;
    setBackingUp(true);
    try {
      const { performBackup } = await import('@/services/backupService');
      const result = await performBackup();
      if (!result.success) {
        Alert.alert('Backup Failed', result.error ?? 'Something went wrong');
      }
    } catch (e) {
      console.error('Backup failed', e);
      Alert.alert('Backup Failed', 'Something went wrong');
    } finally {
      setBackingUp(false);
      refresh();
    }
  };

  const handleRestore = () => {
    Alert.alert(
      'Restore Data',
      'This will replace all current data on this device with the latest cloud backup. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            setRestoring(true);
            try {
              const { restoreLatestBackup } = await import('@/services/backupService');
              await restoreLatestBackup();
              Alert.alert('Restored', 'Data restored from latest backup');
            } catch (e) {
              console.error('Restore failed', e);
              Alert.alert('Restore Failed', e instanceof Error ? e.message : 'Something went wrong');
            } finally {
              setRestoring(false);
              refresh();
            }
          },
        },
      ]
    );
  };

  const handleSelectFrequency = async (frequency: AutoBackupFrequency) => {
    try {
      const { setAutoBackupFrequency } = await import('@/services/backgroundBackupTask');
      await setAutoBackupFrequency(frequency);
    } catch (e) {
      console.warn('Failed to update auto backup frequency', e);
    }
    refresh();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/40">
        <TouchableOpacity className="flex-1" onPress={onClose} activeOpacity={1} />
        <View className="bg-white rounded-t-2xl p-4 pb-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-black">Backup</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color="#000000" />
            </TouchableOpacity>
          </View>

          {/* Last backup info */}
          <View className="bg-gray-50 rounded-xl p-3 mb-3 gap-2">
            <View className="flex-row justify-between">
              <Text className="text-sm text-gray-600">Last Local Backup</Text>
              <Text className="text-sm font-medium text-black">
                {formatDateTime(state?.lastBackupTime ?? null)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-gray-600">Last Cloud Backup</Text>
              <Text className="text-sm font-medium text-black">
                {formatDateTime(remoteInfo?.time ?? null)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-gray-600">Backup Size</Text>
              <Text className="text-sm font-medium text-black">
                {formatBytes(remoteInfo?.size ?? state?.lastBackupSize ?? null)}
              </Text>
            </View>
          </View>

          {/* Actions */}
          <TouchableOpacity
            className="bg-black py-3.5 rounded-xl items-center justify-center mb-2"
            onPress={handleBackupNow}
            disabled={backingUp || restoring}
            activeOpacity={0.7}
          >
            {backingUp ? (
              <View className="flex-row items-center gap-2">
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text className="text-base font-semibold text-white">Backing up...</Text>
              </View>
            ) : (
              <Text className="text-base font-semibold text-white">Back Up Now</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="border border-gray-400 py-3.5 rounded-xl items-center justify-center mb-4"
            onPress={handleRestore}
            disabled={backingUp || restoring}
            activeOpacity={0.7}
          >
            {restoring ? (
              <View className="flex-row items-center gap-2">
                <ActivityIndicator size="small" color="#000000" />
                <Text className="text-base font-semibold text-black">Restoring...</Text>
              </View>
            ) : (
              <Text className="text-base font-semibold text-black">Restore Data</Text>
            )}
          </TouchableOpacity>

          {/* Auto backup frequency */}
          <Text className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-2">
            Auto Backup
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-2">
            {FREQUENCY_OPTIONS.map((option) => {
              const selected = state?.autoBackupFrequency === option.key;
              return (
                <TouchableOpacity
                  key={option.key}
                  className={[
                    'px-4 py-2 rounded-full border',
                    selected ? 'bg-black border-black' : 'bg-white border-gray-300',
                  ].join(' ')}
                  onPress={() => handleSelectFrequency(option.key)}
                  activeOpacity={0.7}
                >
                  <Text
                    className={
                      selected ? 'text-sm font-medium text-white' : 'text-sm font-medium text-black'
                    }
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text className="text-xs text-gray-500">
            {state?.autoBackupFrequency === 'off'
              ? 'Automatic backups are turned off.'
              : `Your data will be backed up ${state?.autoBackupFrequency ?? ''} when the app is in the background.`}
          </Text>
        </View>
      </View>
    </Modal>
  );
}