import { Colors } from '@/constants/theme';

export const CurrencySymbol = '₹';

export function formatAmount(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-IN');
  return `${CurrencySymbol}${formatted}`;
}

export function formatAmountSigned(amount: number): string {
  if (amount > 0) return `+${formatAmount(amount)}`;
  if (amount < 0) return `-${formatAmount(Math.abs(amount))}`;
  return formatAmount(0);
}

export function getBalanceColor(amount: number): string {
  if (amount > 0) return Colors.black;
  if (amount < 0) return Colors.black;
  return Colors.textTertiary;
}

export function getBalanceStatus(amount: number): string {
  if (amount > 0) return 'YOU WILL GET';
  if (amount < 0) return 'YOU WILL GIVE';
  return 'SETTLED';
}
