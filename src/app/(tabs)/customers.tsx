import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { SearchInput } from '@/components/ui/Input';
import { CustomerCard } from '@/components/CustomerCard';
import { getCustomersWithBalance } from '@/services/customerService';
import type { CustomerWithBalance } from '@/services/customerService';

export default function CustomersScreen() {
  const router = useRouter();
  const [customers, setCustomers] = useState<CustomerWithBalance[]>([]);
  const [filtered, setFiltered] = useState<CustomerWithBalance[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const data = await getCustomersWithBalance();
      setCustomers(data);
      setFiltered(data);
    } catch (e) {
      console.error('Failed to load customers', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(() => {
    loadCustomers();
  });

  const onSearchChange = (text: string) => {
    setSearch(text);
    if (!text.trim()) {
      setFiltered(customers);
      return;
    }
    const lower = text.toLowerCase();
    setFiltered(
      customers.filter(
        (c) =>
          c.name.toLowerCase().includes(lower) ||
          (c.phone ?? '').includes(lower)
      )
    );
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
            placeholder="Search customers..."
            value={search}
            onChangeText={onSearchChange}
          />
        </View>

        {/* Add Customer button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {}}
          activeOpacity={0.7}
        >
          <Ionicons name="person-add-outline" size={18} color={Colors.black} />
          <Text style={styles.addButtonText}>Add Customer</Text>
        </TouchableOpacity>

        {/* List header */}
        <View style={styles.listHeader}>
          <Text style={styles.listHeaderLeft}>NAME & PHONE</Text>
          <Text style={styles.listHeaderRight}>BALANCE</Text>
        </View>

        {/* Customer list */}
        {loading ? (
          <ActivityIndicator style={styles.loader} size="large" color={Colors.black} />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={48} color={Colors.gray[300]} />
            <Text style={styles.emptyText}>No customers found</Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <CustomerCard
                customer={item}
                onPress={(c) => router.push(`/customer/${c.id}`)}
              />
            )}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.borderDark,
    backgroundColor: Colors.white,
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
  },
  addButtonText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.black,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: Spacing.xs,
  },
  listHeaderLeft: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  listHeaderRight: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 0.5,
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
});
