import { useState } from 'react';
import { Alert, Keyboard, Modal, Text, TouchableOpacity, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import type { Stock } from '@/types';
import { Ionicons } from '@expo/vector-icons';

interface StockItemCardProps {
  stock: Stock;
  onPress?: (stock: Stock) => void;
  onEdit?: (stock: Stock) => void;
  onDelete?: (stock: Stock) => void;
}

export function StockItemCard({ stock, onPress, onEdit, onDelete }: StockItemCardProps) {
  const [menuVisible, setMenuVisible] = useState(false);
  const category = stock.category || 'Uncategorized';
  const unit = stock.unit || 'pc';
  const price = stock.sellingPrice ?? stock.costPrice ?? 0;
  const priceText = `Rs${price.toLocaleString('en-IN')}/${unit}`;

  const handleDelete = () => {
    setMenuVisible(false);
    Alert.alert('Delete Item', `Delete "${stock.name}" from stock?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => onDelete?.(stock),
      },
    ]);
  };

  return (
    <>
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
            <View className="gap-0.5 flex-1">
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
          <TouchableOpacity
            className="p-1.5 ml-1"
            onPress={() => {
              Keyboard.dismiss();
              setMenuVisible(true);
            }}
            hitSlop={8}
          >
            <Ionicons name="ellipsis-vertical" size={18} color="#616161" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      {/* Actions Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <TouchableOpacity className="flex-1" onPress={() => setMenuVisible(false)} activeOpacity={1} />
          <View className="bg-white rounded-t-2xl p-4 pb-8">
            <Text className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-1">
              {stock.name}
            </Text>
            <TouchableOpacity
              className="flex-row items-center gap-3 py-3"
              onPress={() => {
                setMenuVisible(false);
                onEdit?.(stock);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={20} color="#000000" />
              <Text className="text-base text-black">Edit Item</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center gap-3 py-3"
              onPress={handleDelete}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={20} color="#000000" />
              <Text className="text-base text-black">Delete Item</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-gray-100 rounded-lg py-3 items-center mt-2"
              onPress={() => setMenuVisible(false)}
              activeOpacity={0.7}
            >
              <Text className="text-base font-medium text-black">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}