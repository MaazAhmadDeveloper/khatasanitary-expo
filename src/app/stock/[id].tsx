import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useNavigation, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StockForm } from '@/components/StockForm';
import { getStock, updateStock } from '@/services/stockService';
import type { Stock } from '@/types';

export default function EditStockScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [stock, setStock] = useState<Stock | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  useEffect(() => {
    async function loadStock() {
      if (!id) return;
      try {
        const item = await getStock(id);
        setStock(item);
      } catch (e) {
        console.error('Failed to load stock item', e);
      } finally {
        setLoading(false);
      }
    }
    loadStock();
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#000000" />
      </SafeAreaView>
    );
  }

  if (!stock) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white gap-2">
        <Ionicons name="cube-outline" size={48} color="#E0E0E0" />
        <Text className="text-sm text-gray-600">Item not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-3 py-3 border-b border-gray-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={28} color="#000000" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-black">Edit Item</Text>
        <View className="w-7" />
      </View>

      <StockForm
        submitLabel="Update Item"
        initialValues={{
          name: stock.name,
          category: stock.category ?? '',
          unit: stock.unit ?? '',
          quantity: String(stock.quantity),
          price: String(stock.sellingPrice ?? ''),
        }}
        onSubmit={async (values) => {
          await updateStock(stock.id, {
            name: values.name,
            category: values.category || null,
            unit: values.unit,
            quantity: parseFloat(values.quantity),
            sellingPrice: parseFloat(values.price),
          });
          router.back();
        }}
      />
    </SafeAreaView>
  );
}