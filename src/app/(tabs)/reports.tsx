import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ReportsScreen() {
  return (
    <View className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center gap-4 px-5">
        <Ionicons name="document-text-outline" size={64} color="#E0E0E0" />
        <Text className="text-2xl font-bold text-black">Reports</Text>
        <Text className="text-base text-gray-600 text-center">
          Generate business reports and statements.
        </Text>
        <Text className="text-sm font-medium text-gray-500">Coming soon</Text>
      </View>
    </View>
  );
}