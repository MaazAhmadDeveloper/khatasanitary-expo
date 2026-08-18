import { TouchableOpacity, Text, GestureResponderEvent } from 'react-native';

interface IconButtonProps {
  icon: React.ReactNode;
  label?: string;
  onPress?: (event: GestureResponderEvent) => void;
  className?: string;
}

export function IconButton({ icon, label, onPress, className }: IconButtonProps) {
  return (
    <TouchableOpacity
      className={`items-center justify-center p-2 ${className ?? ''}`}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon}
      {label && <Text className="text-xs font-medium text-gray-600 mt-1">{label}</Text>}
    </TouchableOpacity>
  );
}

interface IconLabelProps {
  icon: React.ReactNode;
  label: string;
  onPress?: (event: GestureResponderEvent) => void;
  className?: string;
  textClassName?: string;
}

export function IconLabel({ icon, label, onPress, className, textClassName }: IconLabelProps) {
  return (
    <TouchableOpacity
      className={`flex-row items-center gap-1 ${className ?? ''}`}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon}
      <Text className={`text-sm font-medium text-gray-600 ${textClassName ?? ''}`}>{label}</Text>
    </TouchableOpacity>
  );
}