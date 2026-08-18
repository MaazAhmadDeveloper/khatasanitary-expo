import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { Colors, BorderRadius, FontSize, FontWeight } from '@/constants/theme';

type BadgeVariant = 'default' | 'outline' | 'gray';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Badge({ label, variant = 'default', size = 'md', style, textStyle }: BadgeProps) {
  const sizeStyle = size === 'sm'
    ? { fontSize: FontSize.xs, paddingHorizontal: 6, paddingVertical: 2 }
    : { fontSize: FontSize.sm, paddingHorizontal: 10, paddingVertical: 4 };

  const variantStyle: StyleProp<ViewStyle> = {
    backgroundColor:
      variant === 'default' ? Colors.gray[800] :
      variant === 'outline' ? Colors.white :
      Colors.gray[200],
    borderWidth: variant === 'outline' ? 1 : 0,
    borderColor: Colors.borderDark,
  };

  const variantTextStyle: StyleProp<TextStyle> = {
    color:
      variant === 'default' ? Colors.white :
      variant === 'outline' ? Colors.gray[800] :
      Colors.gray[800],
  };

  return (
    <View style={[styles.badge, sizeStyle, variantStyle, style]}>
      <Text style={[styles.badgeText, variantTextStyle, textStyle]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontWeight: FontWeight.bold,
    fontSize: FontSize.xs,
  },
});
