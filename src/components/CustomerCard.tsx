import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { Customer } from '@/types';

interface CustomerCardProps {
  customer: Customer & { balance?: number };
  onPress?: (customer: Customer) => void;
}

export function CustomerCard({ customer, onPress }: CustomerCardProps) {
  const balance = customer.balance ?? 0;
  let status: 'give' | 'get' | 'settled' = 'settled';
  if (balance > 0) status = 'get';
  else if (balance < 0) status = 'give';

  const balanceText =
    balance > 0
      ? `₹${Math.abs(balance).toLocaleString('en-IN')}`
      : balance < 0
      ? `-₹${Math.abs(balance).toLocaleString('en-IN')}`
      : '₹0';

  const badgeVariantMap = {
    give: 'outline' as const,
    get: 'outline' as const,
    settled: 'gray' as const,
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(customer)}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        <View style={styles.leftSection}>
          <Avatar label={customer.name} size={42} />
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{customer.name}</Text>
            {customer.phone ? <Text style={styles.phone}>{customer.phone}</Text> : null}
          </View>
        </View>
        <View style={styles.rightSection}>
          <Text style={styles.balance}>{balanceText}</Text>
          <Badge
            label={status === 'give' ? 'YOU WILL GIVE' : status === 'get' ? 'YOU WILL GET' : 'SETTLED'}
            variant={badgeVariantMap[status]}
            size="sm"
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    padding: Spacing.md,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  infoContainer: {
    gap: 2,
  },
  name: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
  phone: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: 4,
  },
  balance: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
});
