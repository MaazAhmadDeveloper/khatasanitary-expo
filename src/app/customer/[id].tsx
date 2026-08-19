import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Keyboard, Modal, Text, TouchableOpacity, View } from 'react-native';

import { TransactionRow } from '@/components/TransactionRow';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { getCustomer } from '@/services/customerService';
import { deleteCustomerCascade } from '@/services/customerService';
import { getCustomerBalance } from '@/services/db';
import { getTransactionsForCustomer } from '@/services/transactionService';
import type { Customer, CustomerSummary, Transaction } from '@/types';

type TransactionWithBalance = Transaction & { runningBalance: number };

export default function CustomerLedgerScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [transactions, setTransactions] = useState<TransactionWithBalance[]>([]);
  const [balance, setBalance] = useState<CustomerSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [cust, txns, bal] = await Promise.all([
        getCustomer(id),
        getTransactionsForCustomer(id),
        getCustomerBalance(id),
      ]);
      setCustomer(cust);
      setBalance(bal);

      // Compute running balances (transactions are ordered newest first)
      let currentBalance = bal.balance;
      const withBalance: TransactionWithBalance[] = [];
      for (const t of txns) {
        withBalance.push({ ...t, runningBalance: currentBalance });
        if (t.type === 'gave') {
          currentBalance -= t.amount;
        } else {
          currentBalance += t.amount;
        }
      }
      setTransactions(withBalance);
    } catch (e) {
      console.error('Failed to load customer data', e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  // Set custom header once customer is loaded
  useEffect(() => {
    if (customer) {
      navigation.setOptions({
        headerTitle: () => (
          <View className="flex-col items-start">
            <Text className="text-base font-semibold text-black">{customer.name}</Text>
            {customer.phone ? <Text className="text-xs text-gray-600">{customer.phone}</Text> : null}
          </View>
        ),
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="chevron-back" size={28} color="#000000" />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity
            onPress={() => {
              Keyboard.dismiss();
              setMenuVisible(true);
            }}
            hitSlop={8}
          >
            <Ionicons name="ellipsis-vertical" size={22} color="#000000" />
          </TouchableOpacity>
        ),
      });
    }
  }, [customer, navigation, router]);

  const handleDeleteCustomer = () => {
    setMenuVisible(false);
    Alert.alert(
      'Delete Customer',
      `Delete "${customer?.name}" and all their transactions? Stock from their bills will be restored.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteCustomerCascade(id);
              router.back();
            } catch (e) {
              console.error('Failed to delete customer', e);
              Alert.alert('Error', 'Failed to delete customer');
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const openEdit = (txn: Transaction) => {
    router.push(`/transaction/add?transactionId=${txn.id}`);
  };

  if (loading || !customer || !balance) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }

  const netBalance = balance.balance;
  const netBalanceText =
    netBalance > 0
      ? `Rs${netBalance.toLocaleString('en-IN')}`
      : netBalance < 0
      ? `-Rs${Math.abs(netBalance).toLocaleString('en-IN')}`
      : 'Rs0';

  return (
    <View className="flex-1 bg-white">
      <View className="flex-1 px-3">
        {/* Summary Card */}
        <Card className="my-3 p-4">
          <View className="flex-row items-center gap-3">
            <Avatar label={customer.name} size={64} />
            <View className="flex-1">
              <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase">Settings</Text>
              <Text className="text-sm text-gray-600 mt-0.5">Manage customer</Text>
            </View>
            <TouchableOpacity
              className="flex-row items-center gap-1 px-2 py-1.5 border border-gray-400 rounded"
              onPress={() => router.push(`/customer/report?id=${customer.id}`)}
            >
              <Ionicons name="document-text-outline" size={16} color="#000000" />
              <Text className="text-sm font-medium text-black">Report</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Balance Overview Card */}
        <Card className="mb-3 p-4 items-center">
          <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase">Net Balance</Text>
          <Text className="text-[40px] font-bold text-black my-2">{netBalanceText}</Text>
          <View className="flex-row items-center justify-around w-full pt-2 border-t border-gray-100">
            <View className="items-center">
              <Text className="text-xs text-gray-600 mb-0.5">Total You Gave</Text>
              <Text className="text-base font-semibold text-black">
                Rs{balance.totalGave.toLocaleString('en-IN')}
              </Text>
            </View>
            <View className="w-px h-6 bg-gray-100" />
            <View className="items-center">
              <Text className="text-xs text-gray-600 mb-0.5">Total You Got</Text>
              <Text className="text-base font-semibold text-black">
                Rs{balance.totalGot.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        </Card>

        {/* Transactions */}
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase">Transactions</Text>
            <TouchableOpacity onPress={() => {}}>
              <Ionicons name="filter-outline" size={20} color="#757575" />
            </TouchableOpacity>
          </View>

          {transactions.length === 0 ? (
            <View className="items-center justify-center py-16 gap-2">
              <Ionicons name="file-tray-full-outline" size={48} color="#E0E0E0" />
              <Text className="text-sm text-gray-600">No transactions yet</Text>
            </View>
          ) : (
            <FlatList
              data={transactions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TransactionRow
                  transaction={item}
                  runningBalance={item.runningBalance}
                  onPress={openEdit}
                />
              )}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>

      {/* Sticky Bottom Action Bar */}
      <View className="flex-row border-t border-gray-200 bg-white">
        <TouchableOpacity
          className="flex-1 flex-row items-center justify-center gap-1.5 py-3 border-r border-gray-200"
          onPress={() =>
            router.push(
              `/transaction/add?customerId=${customer.id}&customerName=${encodeURIComponent(customer.name)}&type=gave`
            )
          }
          activeOpacity={0.7}
        >
          <Ionicons name="remove" size={20} color="#000000" />
          <Text className="text-sm font-medium text-black">You Gave</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 flex-row items-center justify-center gap-1.5 py-3"
          onPress={() =>
            router.push(
              `/transaction/add?customerId=${customer.id}&customerName=${encodeURIComponent(customer.name)}&type=got`
            )
          }
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={20} color="#000000" />
          <Text className="text-sm font-medium text-black">You Got</Text>
        </TouchableOpacity>
      </View>

      {/* Actions Menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <TouchableOpacity
            className="flex-1"
            onPress={() => setMenuVisible(false)}
            activeOpacity={1}
          />
          <View className="bg-white rounded-t-2xl p-4 pb-8">
            <Text className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-1">
              {customer.name}
            </Text>
            <TouchableOpacity
              className="flex-row items-center gap-3 py-3"
              onPress={handleDeleteCustomer}
              disabled={deleting}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={20} color="#DC2626" />
              <Text className="text-base text-red-600">
                {deleting ? 'Deleting...' : 'Delete Customer'}
              </Text>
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
    </View>
  );
}