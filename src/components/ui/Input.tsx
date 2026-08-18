import { View, TextInput, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends Omit<TextInputProps, 'style' | 'value' | 'onChangeText' | 'placeholder'> {
  placeholder?: string;
  icon?: React.ReactNode;
  className?: string;
  value?: string;
  onChangeText?: (text: string) => void;
}

export function Input({
  placeholder = '',
  icon,
  className,
  value,
  onChangeText,
  ...props
}: InputProps) {
  return (
    <View className={`flex-row items-center bg-white border border-gray-200 rounded-lg px-3 ${className ?? ''}`}>
      {icon && icon}
      <TextInput
        className="flex-1 text-base text-black py-2.5"
        placeholder={placeholder}
        placeholderTextColor="#9E9E9E"
        value={value}
        onChangeText={onChangeText}
        selectionColor="#000000"
        {...props}
      />
    </View>
  );
}

export function SearchInput({
  placeholder = 'Search...',
  value,
  onChangeText,
  className,
}: {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  className?: string;
}) {
  return (
    <Input
      placeholder={placeholder}
      icon={<Ionicons name="search-outline" size={20} color="#616161" className="mr-2" />}
      value={value}
      onChangeText={onChangeText}
      className={className}
    />
  );
}