import { View, Text } from 'react-native';

interface AvatarProps {
  label: string;
  size?: number;
  className?: string;
  textClassName?: string;
}

export function Avatar({ label, size = 36, className, textClassName }: AvatarProps) {
  const initials = label
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View
      className={`bg-gray-200 items-center justify-center ${className ?? ''}`}
      style={{ width: size, height: size, borderRadius: size / 2 }}
    >
      <Text
        className={`text-black font-semibold ${textClassName ?? ''}`}
        style={{ fontSize: size / 2.8 }}
      >
        {initials}
      </Text>
    </View>
  );
}