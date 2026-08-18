import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';

import { SearchInput } from '@/components/ui/Input';
import { StockItemCard } from '@/components/StockItemCard';
import { deleteStock, getAllStock, getStockCategories } from '@/services/stockService';
import type { Stock } from '@/types';

const STATIC_CATEGORIES = ['Groceries', 'Electronics', 'Hardware'];

export default function StockScreen() {
  const router = useRouter();
  const [stock, setStock] = useState<Stock[]>([]);
  const [filtered, setFiltered] = useState<Stock[]>([]);
  const [categories, setCategories] = useState<string[]>(['All Items', ...STATIC_CATEGORIES]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [loading, setLoading] = useState(true);

  const searchRef = useRef(search);
  const activeCategoryRef = useRef(activeCategory);

  useEffect(() => {
    searchRef.current = search;
    activeCategoryRef.current = activeCategory;
  }, [search, activeCategory]);

  const applyFilters = (items: Stock[], query: string, category: string) => {
    let result = items;
    if (category !== 'All Items') {
      result = result.filter((s) => s.category === category || s.category === null);
    }
    if (query.trim()) {
      const lower = query.toLowerCase();
      result = result.filter(
        (s) => s.name.toLowerCase().includes(lower) || (s.category ?? '').toLowerCase().includes(lower)
      );
    }
    setFiltered(result);
  };

  const loadStock = useCallback(async () => {
    setLoading(true);
    try {
      const [data, dbCategories] = await Promise.all([getAllStock(), getStockCategories()]);
      setStock(data);
      setCategories(['All Items', ...new Set([...STATIC_CATEGORIES, ...dbCategories])]);
      applyFilters(data, searchRef.current, activeCategoryRef.current);
    } catch (e) {
      console.error('Failed to load stock', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStock();
    }, [loadStock])
  );

  const onSearchChange = (text: string) => {
    setSearch(text);
    applyFilters(stock, text, activeCategory);
  };

  const onSelectCategory = (category: string) => {
    setActiveCategory(category);
    applyFilters(stock, search, category);
  };

  const handleDelete = async (item: Stock) => {
    try {
      await deleteStock(item.id);
      await loadStock();
    } catch (e) {
      console.error('Failed to delete stock item', e);
      Alert.alert('Error', 'Failed to delete item');
    }
  };

  const openEdit = (item: Stock) => {
    router.push(`/stock/${item.id}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-3">
        {/* Header */}
        <View className="flex-row items-center justify-between py-2 border-b border-gray-200">
          <TouchableOpacity className="p-1.5" onPress={() => {}}>
            <Ionicons name="menu" size={24} color="#000000" />
          </TouchableOpacity>
          <Text className="text-base font-semibold text-black flex-1 text-center">Business Ledger</Text>
          <View className="w-9" />
        </View>

        {/* Search */}
        <View className="my-3">
          <SearchInput
            placeholder="Search stock items..."
            value={search}
            onChangeText={onSearchChange}
          />
        </View>

        {/* Filter chips */}
        <FlatList
          data={categories}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-2 pb-0 h-10"
          renderItem={({ item }) => (
            <Chip
              label={item}
              selected={item === activeCategory}
              onPress={() => onSelectCategory(item)}
            />
          )}
        />

        {/* Stock list */}
        {loading ? (
          <ActivityIndicator className="mt-10" size="large" color="#000000" />
        ) : filtered.length === 0 ? (
          <View className="items-center justify-center mt-16 gap-2">
            <Ionicons name="cube-outline" size={48} color="#E0E0E0" />
            <Text className="text-sm text-gray-600">No stock items found</Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <StockItemCard
                stock={item}
                onPress={openEdit}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            )}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* FAB */}
        <TouchableOpacity
          className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-black items-center justify-center shadow-md elevation-4"
          activeOpacity={0.7}
          onPress={() => router.push('/stock/add')}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      className={[
        'px-4 py-2 rounded-full items-center justify-center',
        selected ? 'bg-black' : 'bg-white border border-gray-400',
      ].join(' ')}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text
        className={[
          'text-sm font-medium',
          selected ? 'text-white' : 'text-gray-800',
        ].join(' ')}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}