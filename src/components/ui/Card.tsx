import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
  GestureResponderEvent,
} from 'react-native';
import { Colors, BorderRadius } from '@/constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
  onPress?: (event: GestureResponderEvent) => void;
  border?: boolean;
  shadow?: boolean;
}

export function Card({ children, style, padding = 16, onPress, border = true, shadow = false }: CardProps) {
  const cardStyle: StyleProp<ViewStyle> = [
    styles.card,
    {
      padding,
      borderWidth: border ? 1 : 0,
      borderColor: Colors.border,
      backgroundColor: Colors.card,
      shadowColor: shadow ? Colors.black : 'transparent',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: shadow ? 0.05 : 0,
      shadowRadius: shadow ? 8 : 0,
      elevation: shadow ? 2 : 0,
    },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity style={cardStyle} onPress={onPress} activeOpacity={0.7}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.card,
  },
});
