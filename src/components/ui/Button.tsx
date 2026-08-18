import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
  GestureResponderEvent,
} from 'react-native';
import { Colors, BorderRadius } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  fullWidth?: boolean;
}

const sizeStyles: Record<ButtonSize, { paddingVertical: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { paddingVertical: 6, paddingHorizontal: 14, fontSize: 13 },
  md: { paddingVertical: 10, paddingHorizontal: 20, fontSize: 15 },
  lg: { paddingVertical: 14, paddingHorizontal: 28, fontSize: 16 },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  style,
  textStyle,
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  const sizeStyle = sizeStyles[size];

  const buttonStyle: StyleProp<ViewStyle> = [
    styles.base,
    {
      paddingVertical: sizeStyle.paddingVertical,
      paddingHorizontal: sizeStyle.paddingHorizontal,
      borderRadius: BorderRadius.md,
      opacity: disabled ? 0.5 : 1,
      alignSelf: fullWidth ? 'stretch' : 'auto',
      backgroundColor: variant === 'primary' ? Colors.black : Colors.white,
      borderWidth: variant === 'outline' ? 1 : 0,
      borderColor: Colors.borderDark,
      flexDirection: icon ? 'row' : 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: icon ? 8 : 0,
    },
    style,
  ];

  const textStyleComputed: StyleProp<TextStyle> = [
    {
      fontSize: sizeStyle.fontSize,
      fontWeight: '600',
      color: variant === 'primary' ? Colors.white : Colors.black,
    },
    textStyle,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      {icon && iconPosition === 'left' && icon}
      <Text style={textStyleComputed}>{title}</Text>
      {icon && iconPosition === 'right' && icon}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
