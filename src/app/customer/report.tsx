import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getCustomer } from '@/services/customerService';
import { getCustomerBalance } from '@/services/db';
import { getTransactionsForCustomer } from '@/services/transactionService';
import type { Customer, CustomerSummary, Transaction } from '@/types';

const TABS = [
  { key: 'home', label: 'Home', icon: 'home-outline', route: '/(tabs)' },
  { key: 'customers', label: 'Customers', icon: 'people-outline', route: '/(tabs)/customers' },
  { key: 'stock', label: 'Stock', icon: 'cube-outline', route: '/(tabs)/stock' },
  { key: 'reports', label: 'Reports', icon: 'document-text-outline', route: '/(tabs)/reports' },
] as const;

function formatTableDate(ts: number): string {
  const date = new Date(ts);
  const time = date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const day = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  return `${day}, ${time}`;
}

function formatRangeDate(ts: number): string {
  const date = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(date.getDate()).padStart(2, '0');
  return `${day} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export default function CustomerReportScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState<CustomerSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        if (!id) return;
        setLoading(true);
        try {
          const [cust, txns, bal] = await Promise.all([
            getCustomer(id),
            getTransactionsForCustomer(id),
            getCustomerBalance(id),
          ]);
          setCustomer(cust);
          setTransactions(txns);
          setBalance(bal);
        } catch (e) {
          console.error('Failed to load customer report', e);
        } finally {
          setLoading(false);
        }
      }
      loadData();
    }, [id])
  );

  if (loading || !customer || !balance) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }

  const totalGave = balance.totalGave;
  const totalGot = balance.totalGot;
  const netBalance = balance.balance;
  const netStatus = netBalance > 0 ? 'You will get' : netBalance < 0 ? 'You will give' : 'Settled';
  const netBalanceText =
    netBalance > 0
      ? `Rs${netBalance.toLocaleString('en-IN')}`
      : netBalance < 0
      ? `-Rs${Math.abs(netBalance).toLocaleString('en-IN')}`
      : 'Rs0';

  const firstDate = transactions.length > 0 ? transactions[transactions.length - 1].date : null;
  const lastDate = transactions.length > 0 ? transactions[0].date : null;
  const dateRange =
    firstDate && lastDate
      ? `${formatRangeDate(firstDate)} - ${formatRangeDate(lastDate)}`
      : 'No transactions';

  const generatedAt = new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const buildReportHtml = () => {
    const rows = transactions
      .map((t) => {
        const gave = t.type === 'gave' ? t.amount.toLocaleString('en-IN') : '-';
        const got = t.type === 'got' ? t.amount.toLocaleString('en-IN') : '-';
        const details = t.note || (t.type === 'gave' ? 'Cash payment' : 'Cash received');
        return `<tr>
          <td style="padding:8px;border:1px solid #ccc;">${formatTableDate(t.date)}</td>
          <td style="padding:8px;border:1px solid #ccc;">${details}</td>
          <td style="padding:8px;border:1px solid #ccc;text-align:right;">${gave}</td>
          <td style="padding:8px;border:1px solid #ccc;text-align:right;">${got}</td>
        </tr>`;
      })
      .join('');

    return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="font-family:Helvetica,Arial,sans-serif;color:#000;padding:24px;">
  <h1 style="font-size:20px;margin:0 0 4px;">Customer Report: ${customer.name}</h1>
  <p style="color:#666;margin:0 0 16px;">${dateRange}</p>
  <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
    <tr>
      <td style="padding:8px;border:1px solid #ccc;">Total Entries</td>
      <td style="padding:8px;border:1px solid #ccc;text-align:right;font-weight:bold;">${transactions.length}</td>
    </tr>
    <tr>
      <td style="padding:8px;border:1px solid #ccc;">Total Gave</td>
      <td style="padding:8px;border:1px solid #ccc;text-align:right;font-weight:bold;">Rs${totalGave.toLocaleString('en-IN')}</td>
    </tr>
    <tr>
      <td style="padding:8px;border:1px solid #ccc;">Total Got</td>
      <td style="padding:8px;border:1px solid #ccc;text-align:right;font-weight:bold;">Rs${totalGot.toLocaleString('en-IN')}</td>
    </tr>
    <tr>
      <td style="padding:8px;border:1px solid #ccc;">Net Balance</td>
      <td style="padding:8px;border:1px solid #ccc;text-align:right;font-weight:bold;">${netBalanceText}</td>
    </tr>
  </table>
  <table style="width:100%;border-collapse:collapse;">
    <thead>
      <tr style="background:#f5f5f5;">
        <th style="padding:8px;border:1px solid #ccc;text-align:left;">DATE</th>
        <th style="padding:8px;border:1px solid #ccc;text-align:left;">DETAILS</th>
        <th style="padding:8px;border:1px solid #ccc;text-align:right;">GAVE (Rs)</th>
        <th style="padding:8px;border:1px solid #ccc;text-align:right;">GOT (Rs)</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr>
        <td colspan="2" style="padding:8px;text-align:right;font-weight:bold;">Total</td>
        <td style="padding:8px;text-align:right;font-weight:bold;">${totalGave.toLocaleString('en-IN')}</td>
        <td style="padding:8px;"></td>
      </tr>
    </tfoot>
  </table>
  <p style="color:#999;font-size:12px;text-align:center;margin-top:16px;">Generated on ${generatedAt}. End of report.</p>
</body>
</html>`;
  };

  const handleExportPDF = async () => {
    try {
      await Print.printAsync({ html: buildReportHtml() });
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (message.includes('PrintIncompleteException')) {
        return;
      }
      console.error('Failed to export report', e);
    }
  };

  const tabItems = TABS.map((tab) => {
    const active = tab.key === 'reports';
    return (
      <TouchableOpacity
        key={tab.key}
        className="flex-1 items-center justify-center gap-0.5 py-2"
        activeOpacity={0.7}
        onPress={() => router.push(tab.route)}
      >
        <Ionicons
          name={tab.icon}
          size={22}
          color={active ? '#000000' : '#9E9E9E'}
        />
        <Text className={active ? 'text-[10px] font-semibold text-black' : 'text-[10px] font-medium text-gray-400'}>
          {tab.label}
        </Text>
      </TouchableOpacity>
    );
  });

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      {/* Header Bar */}
      <View className="flex-row items-center justify-between px-3 py-3 border-b border-gray-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={28} color="#000000" />
        </TouchableOpacity>
        <Text className="text-base font-semibold text-black">Business Ledger</Text>
        <TouchableOpacity onPress={handleExportPDF} hitSlop={8}>
          <Ionicons name="print-outline" size={24} color="#000000" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-3" showsVerticalScrollIndicator={false}>
        {/* Report Title Block */}
        <View className="mt-4 mb-3 items-center">
          <Text className="text-xl font-bold text-black text-center">
            Customer Report: {customer.name}
          </Text>
          <Text className="text-sm text-gray-500 mt-1">{dateRange}</Text>
          <TouchableOpacity
            className="flex-row items-center gap-1.5 mt-3 px-4 py-2 rounded-lg border border-black bg-white"
            onPress={handleExportPDF}
            activeOpacity={0.7}
          >
            <Ionicons name="download-outline" size={16} color="#000000" />
            <Text className="text-sm font-medium text-black">Export PDF</Text>
          </TouchableOpacity>
        </View>

        {/* Metrics Grid (2x2) */}
        <View className="flex-row gap-2 mb-3">
          <View className="flex-1 rounded-lg border border-gray-200 bg-white p-3">
            <Text className="text-[10px] font-medium text-gray-500 tracking-widest uppercase">Total Entries</Text>
            <Text className="text-2xl font-bold text-black mt-1">{transactions.length}</Text>
          </View>
          <View className="flex-1 rounded-lg border border-gray-200 bg-white p-3">
            <Text className="text-[10px] font-medium text-gray-500 tracking-widest uppercase">Total Gave</Text>
            <Text className="text-2xl font-bold text-black mt-1">Rs{totalGave.toLocaleString('en-IN')}</Text>
          </View>
        </View>
        <View className="flex-row gap-2 mb-4">
          <View className="flex-1 rounded-lg border border-gray-200 bg-white p-3">
            <Text className="text-[10px] font-medium text-gray-500 tracking-widest uppercase">Total Got</Text>
            <Text className="text-2xl font-bold text-black mt-1">Rs{totalGot.toLocaleString('en-IN')}</Text>
          </View>
          <View className="flex-1 rounded-lg border border-gray-200 bg-white p-3">
            <Text className="text-[10px] font-medium text-gray-500 tracking-widest uppercase">Net Balance</Text>
            <Text className="text-2xl font-bold text-black mt-1">{netBalanceText}</Text>
            <Text className="text-xs text-gray-500 mt-0.5">{netStatus}</Text>
          </View>
        </View>

        {/* Transaction Data Table */}
        {transactions.length === 0 ? (
          <View className="items-center justify-center py-16 gap-2 border border-gray-200 rounded-lg">
            <Ionicons name="file-tray-full-outline" size={48} color="#E0E0E0" />
            <Text className="text-sm text-gray-600">No transactions found</Text>
          </View>
        ) : (
          <View className="border border-gray-200 rounded-lg overflow-hidden mb-2">
            {/* Table Header */}
            <View className="flex-row bg-gray-50 px-3 py-2 border-b border-gray-200">
              <Text className="flex-[1.3] text-xs font-medium text-gray-500 uppercase">Date</Text>
              <Text className="flex-[1.7] text-xs font-medium text-gray-500 uppercase">Details</Text>
              <Text className="flex-1 text-xs font-medium text-gray-500 uppercase text-right">Gave (Rs)</Text>
              <Text className="flex-1 text-xs font-medium text-gray-500 uppercase text-right">Got (Rs)</Text>
            </View>
            {/* Table Rows */}
            {transactions.map((t, index) => {
              const gave = t.type === 'gave' ? t.amount.toLocaleString('en-IN') : '-';
              const got = t.type === 'got' ? t.amount.toLocaleString('en-IN') : '-';
              const details = t.note || (t.type === 'gave' ? 'Cash payment' : 'Cash received');
              return (
                <View
                  key={t.id}
                  className={[
                    'flex-row items-center px-3 py-2.5 border-b border-gray-100',
                    index % 2 === 1 ? 'bg-gray-50' : 'bg-white',
                  ].join(' ')}
                >
                  <Text className="flex-[1.3] text-xs text-gray-600">{formatTableDate(t.date)}</Text>
                  <Text className="flex-[1.7] text-sm text-black pr-2">{details}</Text>
                  <Text className="flex-1 text-sm font-medium text-black text-right">{gave}</Text>
                  <Text className="flex-1 text-sm font-medium text-black text-right">{got}</Text>
                </View>
              );
            })}
            {/* Table Footer */}
            <View className="flex-row items-center px-3 py-2.5 bg-white">
              <Text className="flex-1 text-sm font-bold text-black text-right">Total</Text>
              <Text className="flex-1 text-sm font-bold text-black text-right">
                {totalGave.toLocaleString('en-IN')}
              </Text>
              <Text className="flex-1" />
            </View>
          </View>
        )}

        {/* Footer Subtext */}
        <Text className="text-xs text-gray-400 text-center mb-4">
          Generated on {generatedAt}. End of report.
        </Text>
      </ScrollView>

      {/* Bottom Navigation Bar */}
      <View className="flex-row border-t border-gray-200 bg-white">
        {tabItems}
      </View>
    </SafeAreaView>
  );
}