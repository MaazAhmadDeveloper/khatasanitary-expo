import '../../global.css';
import { Stack } from 'expo-router';
import { useEffect } from 'react';

export default function RootLayout() {
  useEffect(() => {
    (async () => {
      try {
        const backupService = await import('@/services/backupService');
        const state = await backupService.getBackupState();
        if (state.autoBackupFrequency === 'off') {
          return;
        }
        const { applyAutoBackupFrequency } = await import('@/services/backgroundBackupTask');
        await applyAutoBackupFrequency();
      } catch (e) {
        console.warn('Background backup unavailable', e);
      }
    })();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          color: '#000000',
          fontSize: 16,
          fontWeight: '600',
        },
        headerTintColor: '#000000',
        contentStyle: {
          backgroundColor: '#FFFFFF',
        },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}