import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import type { Customer } from '@/types';
import { Text, TouchableOpacity, View } from 'react-native';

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
      ? `Rs${Math.abs(balance).toLocaleString('en-IN')}`
      : balance < 0
      ? `-Rs${Math.abs(balance).toLocaleString('en-IN')}`
      : 'Rs0';

  const badgeVariantMap = {
    give: 'outline' as const,
    get: 'outline' as const,
    settled: 'gray' as const,
  };

  return (
    <TouchableOpacity
      className="bg-white border-b border-gray-200 p-3"
      onPress={() => onPress?.(customer)}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2 flex-1">
          <Avatar label={customer.name} size={42} />
          <View className="gap-0.5">
            <Text className="text-base font-semibold text-black">{customer.name}</Text>
            {customer.phone ? <Text className="text-sm text-gray-600">{customer.phone}</Text> : null}
          </View>
        </View>
        <View className="items-end gap-1">
          <Text className="text-base font-semibold text-black">{balanceText}</Text>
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