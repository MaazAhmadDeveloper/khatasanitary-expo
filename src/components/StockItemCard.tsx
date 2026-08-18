import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from '@/constants/theme';
import { Badge } from '@/components/ui/Badge';
import { Ionicons } from '@expo/vector-icons';
import type { Stock } from '@/types';

interface StockItemCardProps {
  stock: Stock;
  onPress?: (stock: Stock) => void;
}

export function StockItemCard({ stock, onPress }: StockItemCardProps) {
  const category = stock.category || 'Uncategorized';
  const unit = stock.unit || 'pc';
  const price = stock.sellingPrice ?? stock.costPrice ?? 0;
  const priceText = `₹${price.toLocaleString('en-IN')}/${unit}`;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress?.(stock)}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        <View style={styles.leftSection}>
          <View style={styles.iconContainer}>
            <Ionicons name="cube-outline" size={20} color={Colors.black} />
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{stock.name}</Text>
            <Text style={styles.subtext}>
              Unit: {unit} • Stock: {stock.quantity}
            </Text>
          </View>
        </View>
        <View style={styles.rightSection}>
          <Text style={styles.price}>{priceText}</Text>
          <Badge label={category} variant="gray" size="sm" />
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
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    gap: 2,
  },
  name: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
  subtext: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: 4,
  },
  price: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.black,
  },
});
