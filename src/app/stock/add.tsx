import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StockForm } from '@/components/StockForm';
import { createStock } from '@/services/stockService';

export default function AddStockScreen() {
  const router = useRouter();
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-3 py-3 border-b border-gray-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={28} color="#000000" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-black">Add New Item</Text>
        <View className="w-7" />
      </View>

      <StockForm
        submitLabel="Save Item"
        onSubmit={async (values) => {
          await createStock({
            name: values.name,
            category: values.category || null,
            unit: values.unit,
            quantity: parseFloat(values.quantity),
            costPrice: null,
            sellingPrice: parseFloat(values.price),
            notes: null,
          });
          router.back();
        }}
      />
    </SafeAreaView>
  );
}