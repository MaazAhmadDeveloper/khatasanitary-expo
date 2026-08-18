import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';

import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { TransactionRow } from '@/components/TransactionRow';
import { getCustomer } from '@/services/customerService';
import { getTransactionsForCustomer } from '@/services/transactionService';
import { getCustomerBalance } from '@/services/db';
import type { Customer, Transaction, CustomerSummary } from '@/types';

type TransactionWithBalance = Transaction & { runningBalance: number };

export default function CustomerLedgerScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [transactions, setTransactions] = useState<TransactionWithBalance[]>([]);
  const [balance, setBalance] = useState<CustomerSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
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
  };

  useFocusEffect(() => {
    loadData();
  });

  // Set custom header once customer is loaded
  useEffect(() => {
    if (customer) {
      navigation.setOptions({
        headerTitle: () => (
          <View style={styles.headerTitle}>
            <Text style={styles.headerName}>{customer.name}</Text>
            {customer.phone ? <Text style={styles.headerPhone}>{customer.phone}</Text> : null}
          </View>
        ),
        headerLeft: () => (
          <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="chevron-back" size={28} color={Colors.black} />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity onPress={() => {}} hitSlop={8}>
            <Ionicons name="ellipsis-vertical" size={22} color={Colors.black} />
          </TouchableOpacity>
        ),
      });
    }
  }, [customer, navigation, router]);

  if (loading || !customer || !balance) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.black} />
      </View>
    );
  }

  const netBalance = balance.balance;
  const netBalanceText =
    netBalance > 0
      ? `₹${netBalance.toLocaleString('en-IN')}`
      : netBalance < 0
      ? `-₹${Math.abs(netBalance).toLocaleString('en-IN')}`
      : '₹0';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <Avatar label={customer.name} size={64} />
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>Settings</Text>
              <Text style={styles.summarySub}>Manage customer</Text>
            </View>
            <TouchableOpacity style={styles.reportBtn} onPress={() => {}}>
              <Ionicons name="document-text-outline" size={16} color={Colors.black} />
              <Text style={styles.reportBtnText}>Report</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Balance Overview Card */}
        <Card style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Net Balance</Text>
          <Text style={styles.balanceAmount}>{netBalanceText}</Text>
          <View style={styles.balanceBreakdown}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Total You Gave</Text>
              <Text style={styles.balanceItemAmount}>
                ₹{balance.totalGave.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.balanceDivider} />
            <View style={styles.balanceItem}>
              <Text style={styles.balanceItemLabel}>Total You Got</Text>
              <Text style={styles.balanceItemAmount}>
                ₹{balance.totalGot.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        </Card>

        {/* Transactions */}
        <View style={styles.section}>
          <View style={styles.transactionsHeader}>
            <Text style={styles.sectionLabel}>Transactions</Text>
            <TouchableOpacity onPress={() => {}}>
              <Ionicons name="filter-outline" size={20} color={Colors.gray[600]} />
            </TouchableOpacity>
          </View>

          {transactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="file-tray-full-outline" size={48} color={Colors.gray[300]} />
              <Text style={styles.emptyText}>No transactions yet</Text>
            </View>
          ) : (
            <FlatList
              data={transactions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TransactionRow
                  transaction={item}
                  runningBalance={item.runningBalance}
                />
              )}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>

      {/* Sticky Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.bottomBtn, styles.bottomBtnLeft]}
          onPress={() => {}}
          activeOpacity={0.7}
        >
          <Ionicons name="remove" size={20} color={Colors.black} />
          <Text style={styles.bottomBtnText}>You Gave</Text>
        </TouchableOpacity>
        <View style={styles.bottomDivider} />
        <TouchableOpacity
          style={[styles.bottomBtn, styles.bottomBtnRight]}
          onPress={() => {}}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={20} color={Colors.black} />
          <Text style={styles.bottomBtnText}>You Got</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  headerTitle: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  headerName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
  headerPhone: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  summaryCard: {
    marginVertical: Spacing.md,
    padding: Spacing.lg,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  summarySub: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: BorderRadius.sm,
  },
  reportBtnText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.black,
  },
  balanceCard: {
    marginBottom: Spacing.md,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  balanceAmount: {
    fontSize: 40,
    fontWeight: FontWeight.bold,
    color: Colors.black,
    marginVertical: Spacing.sm,
  },
  balanceBreakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  balanceDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.divider,
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceItemLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  balanceItemAmount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  transactionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: Spacing.sm,
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  bottomBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.white,
  },
  bottomBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
  },
  bottomBtnLeft: {
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  bottomBtnRight: {},
  bottomDivider: {
    width: 1,
    height: '100%',
    backgroundColor: Colors.border,
  },
  bottomBtnText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.black,
  },
});
