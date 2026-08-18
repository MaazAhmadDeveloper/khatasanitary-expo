import type { Transaction } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

interface TransactionRowProps {
  transaction: Transaction;
  runningBalance?: number;
  onPress?: (transaction: Transaction) => void;
}

export function TransactionRow({ transaction, runningBalance, onPress }: TransactionRowProps) {
  const isGot = transaction.type === 'got';
  const amount = transaction.amount;
  const amountText = `Rs${amount.toLocaleString('en-IN')}`;
  const balanceText = runningBalance !== undefined ? `Bal: Rs${runningBalance.toLocaleString('en-IN')}` : '';

  return (
    <TouchableOpacity
      className="flex-row items-center justify-between py-3 border-b border-gray-200"
      onPress={() => onPress?.(transaction)}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center gap-2 flex-1">
        <View className="w-9 h-9 rounded-full bg-gray-100 items-center justify-center">
          <Ionicons
            name={isGot ? 'arrow-up' : 'arrow-down'}
            size={18}
            color="#000000"
          />
        </View>
        <View className="gap-0.5">
          <Text className="text-base font-medium text-black">
            {transaction.note || (isGot ? 'Cash received' : 'Items purchased')}
          </Text>
          <Text className="text-sm text-gray-600">
            {formatDate(transaction.date)}
          </Text>
        </View>
      </View>
      <View className="items-end">
        {balanceText ? <Text className="text-xs text-gray-600 mb-0.5">{balanceText}</Text> : null}
        <Text className="text-base font-semibold text-black">{amountText}</Text>
      </View>
    </TouchableOpacity>
  );
}

function formatDate(ts: number) {
  const date = new Date(ts);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}