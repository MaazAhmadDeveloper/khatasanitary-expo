import { View, Text, TouchableOpacity } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Ionicons } from '@expo/vector-icons';
import type { Stock } from '@/types';

interface StockItemCardProps {
  stock: Stock;
  onPress?: (stock: Stock) => void;
}

export function StockItemCard({ stock, onPress }: StockItemCardProps) {
  const category = stock.category || 'Uncategorized';
  const unit = stock.unit || 'pc';
  const price = stock.sellingPrice ?? stock.costPrice ?? 0;
  const priceText = `₹${price.toLocaleString('en-IN')}/${unit}`;

  return (
    <TouchableOpacity
      className="bg-white border-b border-gray-200 p-3"
      onPress={() => onPress?.(stock)}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2 flex-1">
          <View className="w-10 h-10 rounded-lg bg-gray-100 items-center justify-center">
            <Ionicons name="cube-outline" size={20} color="#000000" />
          </View>
          <View className="gap-0.5">
            <Text className="text-base font-semibold text-black">{stock.name}</Text>
            <Text className="text-sm text-gray-600">
              Unit: {unit} • Stock: {stock.quantity}
            </Text>
          </View>
        </View>
        <View className="items-end gap-1">
          <Text className="text-base font-semibold text-black">{priceText}</Text>
          <Badge label={category} variant="gray" size="sm" />
        </View>
      </View>
    </TouchableOpacity>
  );
}