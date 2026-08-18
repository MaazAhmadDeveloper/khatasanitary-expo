import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { Colors, BorderRadius, FontSize } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends Omit<TextInputProps, 'style' | 'value' | 'onChangeText' | 'placeholder'> {
  placeholder?: string;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  value?: string;
  onChangeText?: (text: string) => void;
}

export function Input({
  placeholder = '',
  icon,
  style,
  value,
  onChangeText,
  ...props
}: InputProps) {
  return (
    <View style={[styles.container, style]}>
      {icon && icon}
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={Colors.textTertiary}
        value={value}
        onChangeText={onChangeText}
        selectionColor={Colors.black}
        {...props}
      />
    </View>
  );
}

export function SearchInput({
  placeholder = 'Search...',
  value,
  onChangeText,
  style,
}: {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Input
      placeholder={placeholder}
      icon={<Ionicons name="search-outline" size={20} color={Colors.textSecondary} style={styles.searchIcon} />}
      value={value}
      onChangeText={onChangeText}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
    paddingVertical: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
});
