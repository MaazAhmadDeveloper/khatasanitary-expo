import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { SearchInput } from '@/components/ui/Input';
import { StockItemCard } from '@/components/StockItemCard';
import { getAllStock } from '@/services/stockService';
import type { Stock } from '@/types';

const STATIC_CATEGORIES = ['All Items', 'Groceries', 'Electronics', 'Hardware'];

export default function StockScreen() {
  const [stock, setStock] = useState<Stock[]>([]);
  const [filtered, setFiltered] = useState<Stock[]>([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [loading, setLoading] = useState(true);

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

  const loadStock = async () => {
    setLoading(true);
    try {
      const data = await getAllStock();
      setStock(data);
      applyFilters(data, '', 'All Items');
    } catch (e) {
      console.error('Failed to load stock', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(() => {
    loadStock();
  });

  const onSearchChange = (text: string) => {
    setSearch(text);
    applyFilters(stock, text, activeCategory);
  };

  const onSelectCategory = (category: string) => {
    setActiveCategory(category);
    applyFilters(stock, search, category);
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => {}}>
            <Ionicons name="menu" size={24} color={Colors.black} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Business Ledger</Text>
          <View style={styles.headerSpacer} />
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <SearchInput
            placeholder="Search stock items..."
            value={search}
            onChangeText={onSearchChange}
          />
        </View>

        {/* Filter chips */}
        <FlatList
          data={STATIC_CATEGORIES}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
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
          <ActivityIndicator style={styles.loader} size="large" color={Colors.black} />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={48} color={Colors.gray[300]} />
            <Text style={styles.emptyText}>No stock items found</Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <StockItemCard stock={item} />}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* FAB */}
        <TouchableOpacity style={styles.fab} activeOpacity={0.7} onPress={() => {}}>
          <Ionicons name="add" size={28} color={Colors.white} />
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
      style={[
        styles.chip,
        selected ? styles.chipActive : styles.chipInactive,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.chipText, selected ? styles.chipTextActive : styles.chipTextInactive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 36,
  },
  searchContainer: {
    marginVertical: Spacing.md,
  },
  chipList: {
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: Colors.black,
  },
  chipInactive: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderDark,
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  chipTextActive: {
    color: Colors.white,
  },
  chipTextInactive: {
    color: Colors.gray[800],
  },
  loader: {
    marginTop: 40,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
});
