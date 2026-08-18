import { View, Text } from 'react-native';

type BadgeVariant = 'default' | 'outline' | 'gray';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
  textClassName?: string;
}

const sizeClasses: Record<'sm' | 'md', { badge: string; text: string }> = {
  sm: { badge: 'px-1.5 py-0.5', text: 'text-xs' },
  md: { badge: 'px-2.5 py-1', text: 'text-sm' },
};

const variantClasses: Record<BadgeVariant, { badge: string; text: string }> = {
  default: { badge: 'bg-gray-800', text: 'text-white' },
  outline: { badge: 'bg-white border border-gray-400', text: 'text-gray-800' },
  gray: { badge: 'bg-gray-200', text: 'text-gray-800' },
};

export function Badge({ label, variant = 'default', size = 'md', className, textClassName }: BadgeProps) {
  const sizeClass = sizeClasses[size];
  const variantClass = variantClasses[variant];

  return (
    <View
      className={[
        'rounded-full self-start',
        sizeClass.badge,
        variantClass.badge,
        className,
      ].join(' ')}
    >
      <Text className={['font-bold text-xs', sizeClass.text, variantClass.text, textClassName].join(' ')}>
        {label}
      </Text>
    </View>
  );
}