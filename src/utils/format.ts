export const CurrencySymbol = 'Rs';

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
  if (amount > 0) return '#000000';
  if (amount < 0) return '#000000';
  return '#9E9E9E';
}

export function getBalanceStatus(amount: number): string {
  if (amount > 0) return 'YOU WILL GET';
  if (amount < 0) return 'YOU WILL GIVE';
  return 'SETTLED';
}