import { View, TouchableOpacity, GestureResponderEvent } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: number;
  onPress?: (event: GestureResponderEvent) => void;
  border?: boolean;
  shadow?: boolean;
}

export function Card({ children, className, padding = 16, onPress, border = true, shadow = false }: CardProps) {
  const cardClassName = [
    'rounded-lg bg-white',
    border ? 'border border-gray-200' : '',
    shadow ? 'shadow-sm elevation-2' : '',
    className,
  ].join(' ');

  if (onPress) {
    return (
      <TouchableOpacity
        className={cardClassName}
        style={{ padding }}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View className={cardClassName} style={{ padding }}>
      {children}
    </View>
  );
}