import { View, Text, FlatList, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { NavigationCard } from '@/components/NavigationCard';
import { getDashboardSummary } from '@/services/dashboardService';
import { formatTimestamp } from '@/utils/date';
import { formatAmount } from '@/utils/format';
import type { DashboardSummary, RecentTransaction } from '@/services/dashboardService';

export default function HomeScreen() {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = async () => {
    try {
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (e) {
      console.error('Failed to load dashboard summary', e);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(() => {
    loadSummary();
  });

  const totalBalance = summary?.totalBalance ?? 0;
  const totalGave = summary?.totalGave ?? 0;
  const totalGot = summary?.totalGot ?? 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => {}}>
            <Ionicons name="menu" size={24} color={Colors.black} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>H-F</Text>
          <Badge
            label="Backup: Ready"
            variant="gray"
            size="sm"
          />
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary Card */}
          <Card style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>TOTAL BALANCE</Text>
            <Text style={styles.summaryAmount}>{formatAmount(totalBalance)}</Text>
            <Button
              title="View Ledger"
              variant="outline"
              size="sm"
              style={styles.viewLedgerBtn}
              onPress={() => router.push('/(tabs)/customers')}
            />
            <View style={styles.balanceBreakdown}>
              <View>
                <Text style={styles.breakdownLabel}>You will give</Text>
                <Text style={styles.breakdownAmount}>{formatAmount(totalGave)}</Text>
              </View>
              <View style={styles.breakdownDivider} />
              <View style={styles.breakdownRight}>
                <Text style={styles.breakdownLabel}>You will get</Text>
                <Text style={styles.breakdownAmount}>{formatAmount(totalGot)}</Text>
              </View>
            </View>
          </Card>

          {/* Module Navigation Cards */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>MODULES</Text>
            <NavigationCard
              title="Customers"
              subtitle="Manage contacts & ledgers"
              icon="people-outline"
              onPress={() => router.push('/(tabs)/customers')}
            />
            <NavigationCard
              title="Bills"
              subtitle="Manage bills & invoices"
              icon="document-text-outline"
              style={styles.navCardSpace}
            />
            <NavigationCard
              title="Stock"
              subtitle="Track inventory"
              icon="cube-outline"
              onPress={() => router.push('/(tabs)/stock')}
              style={styles.navCardSpace}
            />
          </View>

          {/* Recent Activity */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
              <TouchableOpacity onPress={() => {}}>
                <Ionicons name="chevron-forward" size={18} color={Colors.gray[500]} />
              </TouchableOpacity>
            </View>

            {loading ? (
              <Card style={styles.emptyCard}>
                <Text style={styles.emptyText}>Loading...</Text>
              </Card>
            ) : summary?.recentTransactions.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Text style={styles.emptyText}>No recent activity</Text>
              </Card>
            ) : (
              <FlatList
                data={summary?.recentTransactions ?? []}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.activityList}
                renderItem={({ item }) => <ActivityCard transaction={item} />}
              />
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function ActivityCard({ transaction }: { transaction: RecentTransaction }) {
  const amount = formatAmount(transaction.amount);
  const name = transaction.customerName || 'Unknown';
  return (
    <Card style={styles.activityCard}>
      <Text style={styles.activityTime}>{formatTimestamp(transaction.date)}</Text>
      <Text style={styles.activityName}>{name}</Text>
      <Text style={styles.activityAmount}>{amount}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.black,
  },
  scrollView: {
    flex: 1,
  },
  summaryCard: {
    margin: Spacing.md,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  summaryAmount: {
    fontSize: 40,
    fontWeight: FontWeight.bold,
    color: Colors.black,
    marginVertical: Spacing.sm,
  },
  viewLedgerBtn: {
    alignSelf: 'stretch',
    marginVertical: Spacing.sm,
  },
  balanceBreakdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  breakdownDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.divider,
  },
  breakdownLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  breakdownAmount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
  breakdownRight: {
    alignItems: 'flex-end',
  },
  section: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  navCardSpace: {
    marginTop: Spacing.xs,
  },
  activityList: {
    gap: Spacing.sm,
    paddingRight: Spacing.md,
  },
  activityCard: {
    width: 160,
    padding: Spacing.md,
    alignItems: 'flex-start',
  },
  activityTime: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  activityName: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.black,
    marginBottom: 2,
  },
  activityAmount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
  emptyCard: {
    alignItems: 'center',
    padding: Spacing.lg,
  },
  emptyText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
});
