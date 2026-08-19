import { View, Text, FlatList, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { NavigationCard } from '@/components/NavigationCard';
import { BackupSettingsModal } from '@/components/BackupSettingsModal';
import { getDashboardSummary } from '@/services/dashboardService';
import { formatTimestamp } from '@/utils/date';
import { formatAmount } from '@/utils/format';
import type { DashboardSummary, RecentTransaction } from '@/services/dashboardService';
import type { BackupStatus } from '@/services/backupService';

const BACKUP_LABELS: Record<BackupStatus, string> = {
  ready: 'Backup: Ready',
  syncing: 'Backup: Syncing',
  failed: 'Backup: Failed',
};

export default function HomeScreen() {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [backupStatus, setBackupStatus] = useState<BackupStatus>('ready');
  const [backupModalVisible, setBackupModalVisible] = useState(false);

  const loadBackupStatus = useCallback(() => {
    import('@/services/backupService')
      .then((mod) => mod.getBackupState())
      .then((state) => setBackupStatus(state.backupStatus))
      .catch(() => {});
  }, []);

  useFocusEffect(
    useCallback(() => {
      async function loadSummary() {
        try {
          const data = await getDashboardSummary();
          setSummary(data);
        } catch (e) {
          console.error('Failed to load dashboard summary', e);
        } finally {
          setLoading(false);
        }
      }
      loadSummary();
      loadBackupStatus();
    }, [loadBackupStatus])
  );

  const totalBalance = summary?.totalBalance ?? 0;
  const totalGave = summary?.totalGave ?? 0;
  const totalGot = summary?.totalGot ?? 0;

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-3 py-2 border-b border-gray-200">
          {/* <TouchableOpacity className="p-1.5" onPress={() => {}}>
            <Ionicons name="menu" size={24} color="#000000" />
          </TouchableOpacity> */}
          <Text className="text-lg font-bold text-black">Khata Sanitary</Text>
          <TouchableOpacity onPress={() => setBackupModalVisible(true)} activeOpacity={0.7}>
            <Badge
              label={BACKUP_LABELS[backupStatus]}
              variant={backupStatus === 'failed' ? 'default' : 'gray'}
              size="sm"
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
        >
          {/* Summary Card */}
          <Card className="m-3 p-4 items-center">
            <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase">TOTAL BALANCE</Text>
            <Text className="text-[40px] font-bold text-black my-2">{formatAmount(totalBalance)}</Text>
            <Button
              title="View Ledger"
              variant="outline"
              size="sm"
              className="self-stretch my-2"
              onPress={() => router.push('/(tabs)/customers')}
            />
            <View className="flex-row items-center justify-around w-full mt-2 pt-2 border-t border-gray-100">
              <View>
                <Text className="text-xs font-medium text-gray-600">You will give</Text>
                <Text className="text-base font-semibold text-black">{formatAmount(totalGave)}</Text>
              </View>
              <View className="w-px h-7 bg-gray-100" />
              <View className="items-end">
                <Text className="text-xs font-medium text-gray-600">You will get</Text>
                <Text className="text-base font-semibold text-black">{formatAmount(totalGot)}</Text>
              </View>
            </View>
          </Card>

          {/* Module Navigation Cards */}
          <View className="mx-3 mb-4">
            <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase mb-2">MODULES</Text>
            <NavigationCard
              title="Customers"
              subtitle="Manage contacts & ledgers"
              icon="people-outline"
              onPress={() => router.push('/(tabs)/customers')}
            />
            <NavigationCard
              title="Stock"
              subtitle="Track inventory"
              icon="cube-outline"
              onPress={() => router.push('/(tabs)/stock')}
              className="mt-1"
              />
            <NavigationCard
              title="Reports"
              subtitle="View analytics & insights"
              icon="analytics-outline"
              onPress={() => router.push('/(tabs)/reports')}
              className="mt-1"
            />
          </View>

          {/* Recent Activity */}
          <View className="mx-3 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-xs font-medium text-gray-600 tracking-widest uppercase">RECENT ACTIVITY</Text>
              <TouchableOpacity onPress={() => {}}>
                <Ionicons name="chevron-forward" size={18} color="#9E9E9E" />
              </TouchableOpacity>
            </View>

            {loading ? (
              <Card className="items-center p-4">
                <Text className="text-sm text-gray-600">Loading...</Text>
              </Card>
            ) : summary?.recentTransactions.length === 0 ? (
              <Card className="items-center p-4">
                <Text className="text-sm text-gray-600">No recent activity</Text>
              </Card>
            ) : (
              <FlatList
                data={summary?.recentTransactions ?? []}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-2 pr-3"
                renderItem={({ item }) => (
                  <ActivityCard
                    transaction={item}
                    onPress={() => router.push(`/customer/${item.customerId}`)}
                  />
                )}
              />
            )}
          </View>
        </ScrollView>
      </View>

      <BackupSettingsModal
        visible={backupModalVisible}
        onClose={() => {
          setBackupModalVisible(false);
          loadBackupStatus();
        }}
      />
    </SafeAreaView>
  );
}

function ActivityCard({
  transaction,
  onPress,
}: {
  transaction: RecentTransaction;
  onPress: () => void;
}) {
  const amount = formatAmount(transaction.amount);
  const name = transaction.customerName || 'Unknown';
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card className="w-40 p-3 items-start">
        <Text className="text-xs text-gray-600 mb-1">{formatTimestamp(transaction.date)}</Text>
        <Text className="text-sm font-medium text-black mb-0.5">{name}</Text>
        <Text className="text-base font-semibold text-black">{amount}</Text>
      </Card>
    </TouchableOpacity>
  );
}