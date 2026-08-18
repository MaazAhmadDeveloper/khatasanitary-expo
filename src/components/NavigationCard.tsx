import { View, Text, TouchableOpacity, GestureResponderEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface NavigationCardProps {
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress?: (event: GestureResponderEvent) => void;
  className?: string;
}

export function NavigationCard({ title, subtitle, icon, onPress, className }: NavigationCardProps) {
  return (
    <TouchableOpacity
      className={`bg-white border border-gray-200 rounded-lg my-1 ${className ?? ''}`}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between p-3">
        <View className="flex-row items-center gap-2">
          <View className="w-10 h-10 rounded-lg bg-gray-100 items-center justify-center">
            <Ionicons name={icon} size={22} color="#000000" />
          </View>
          <View className="gap-0.5">
            <Text className="text-base font-semibold text-black">{title}</Text>
            <Text className="text-sm text-gray-600">{subtitle}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#9E9E9E" />
      </View>
    </TouchableOpacity>
  );
}