import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import type { Transaction } from '@/types';

interface TransactionRowProps {
  transaction: Transaction;
  runningBalance?: number;
  onPress?: (transaction: Transaction) => void;
}

export function TransactionRow({ transaction, runningBalance, onPress }: TransactionRowProps) {
  const isGot = transaction.type === 'got';
  const amount = transaction.amount;
  const amountText = `₹${amount.toLocaleString('en-IN')}`;
  const balanceText = runningBalance !== undefined ? `Bal: ₹${runningBalance.toLocaleString('en-IN')}` : '';

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => onPress?.(transaction)}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View style={styles.iconContainer}>
          <Ionicons
            name={isGot ? 'arrow-up' : 'arrow-down'}
            size={18}
            color={Colors.black}
          />
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.description}>
            {transaction.note || (isGot ? 'Cash received' : 'Items purchased')}
          </Text>
          <Text style={styles.timestamp}>
            {formatDate(transaction.date)}
          </Text>
        </View>
      </View>
      <View style={styles.rightSection}>
        {balanceText ? <Text style={styles.balance}>{balanceText}</Text> : null}
        <Text style={[styles.amount, { color: Colors.black }]}>{amountText}</Text>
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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    gap: 2,
  },
  description: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.black,
  },
  timestamp: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  balance: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
});
