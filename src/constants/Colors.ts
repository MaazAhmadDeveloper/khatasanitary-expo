export const Colors = {
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
  background: '#FFFFFF',
  card: '#FFFFFF',
  text: '#000000',
  textSecondary: '#616161',
  textTertiary: '#9E9E9E',
  border: '#E0E0E0',
  borderDark: '#BDBDBD',
  divider: '#EEEEEE',
  overlay: 'rgba(0, 0, 0, 0.4)',
} as const;

export type ColorName =
  | 'white'
  | 'black'
  | 'background'
  | 'card'
  | 'text'
  | 'textSecondary'
  | 'textTertiary'
  | 'border'
  | 'borderDark'
  | 'divider'
  | 'overlay';
