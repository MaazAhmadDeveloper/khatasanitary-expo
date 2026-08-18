import { TouchableOpacity, Text, GestureResponderEvent } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
  textClassName?: string;
  disabled?: boolean;
  fullWidth?: boolean;
}

const sizeClasses: Record<ButtonSize, { button: string; text: string }> = {
  sm: { button: 'py-1.5 px-3.5', text: 'text-[13px]' },
  md: { button: 'py-2.5 px-5', text: 'text-[15px]' },
  lg: { button: 'py-3.5 px-7', text: 'text-base' },
};

const variantClasses: Record<ButtonVariant, { button: string; text: string }> = {
  primary: { button: 'bg-black', text: 'text-white' },
  secondary: { button: 'bg-white', text: 'text-black' },
  outline: { button: 'bg-white border border-gray-400', text: 'text-black' },
  ghost: { button: 'bg-transparent', text: 'text-black' },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  className,
  textClassName,
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  const sizeClass = sizeClasses[size];
  const variantClass = variantClasses[variant];

  return (
    <TouchableOpacity
      className={[
        'flex-row items-center justify-center rounded-lg',
        sizeClass.button,
        variantClass.button,
        disabled ? 'opacity-50' : 'opacity-100',
        fullWidth ? 'self-stretch' : 'self-auto',
        icon ? 'gap-2' : '',
        className,
      ].join(' ')}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      {icon && iconPosition === 'left' && icon}
      <Text
        className={[
          'font-semibold',
          sizeClass.text,
          variantClass.text,
          textClassName,
        ].join(' ')}
      >
        {title}
      </Text>
      {icon && iconPosition === 'right' && icon}
    </TouchableOpacity>
  );
}