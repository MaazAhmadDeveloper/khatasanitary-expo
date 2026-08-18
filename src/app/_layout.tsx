import { Stack } from 'expo-router';
import { Colors, FontSize, FontWeight } from '@/constants/theme';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.white,
        },
        headerTitleStyle: {
          color: Colors.black,
          fontSize: FontSize.md,
          fontWeight: FontWeight.semibold,
        },
        headerTintColor: Colors.black,
        contentStyle: {
          backgroundColor: Colors.background,
        },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
