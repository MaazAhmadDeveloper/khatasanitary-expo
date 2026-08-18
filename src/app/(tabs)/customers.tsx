import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';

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

  useFocusEffect(
    useCallback(() => {
      async function loadCustomers() {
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
      }
      loadCustomers();
    }, [])
  );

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
            placeholder="Search customers..."
            value={search}
            onChangeText={onSearchChange}
          />
        </View>

        {/* Add Customer button */}
        <TouchableOpacity
          className="flex-row items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-gray-400 bg-white self-start mb-3"
          onPress={() => router.push('/customer/add')}
          activeOpacity={0.7}
        >
          <Ionicons name="person-add-outline" size={18} color="#000000" />
          <Text className="text-sm font-medium text-black">Add Customer</Text>
        </TouchableOpacity>

        {/* List header */}
        <View className="flex-row justify-between py-2 px-1 border-b border-gray-100 mb-1">
          <Text className="text-xs font-medium text-gray-600 tracking-wide">NAME & PHONE</Text>
          <Text className="text-xs font-medium text-gray-600 tracking-wide">BALANCE</Text>
        </View>

        {/* Customer list */}
        {loading ? (
          <ActivityIndicator className="mt-10" size="large" color="#000000" />
        ) : filtered.length === 0 ? (
          <View className="items-center justify-center mt-16 gap-2">
            <Ionicons name="people-outline" size={48} color="#E0E0E0" />
            <Text className="text-sm text-gray-600">No customers found</Text>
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