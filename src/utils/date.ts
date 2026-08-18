export function now(): number {
  return Date.now();
}

export function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const timeStr = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (dateOnly.getTime() === today.getTime()) {
    return `Today, ${timeStr}`;
  }
  if (dateOnly.getTime() === yesterday.getTime()) {
    return `Yesterday, ${timeStr}`;
  }

  const diffDays = (today.getTime() - dateOnly.getTime()) / (24 * 60 * 60 * 1000);
  if (diffDays < 7 && dateOnly.getTime() > today.getTime() - 7 * 24 * 60 * 60 * 1000) {
    const dayName = date.toLocaleDateString('en-IN', { weekday: 'short' });
    return `${dayName}, ${timeStr}`;
  }

  const dateStr = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return `${dateStr} • ${timeStr}`;
}

export function formatDateWithTime(ts: number): string {
  const date = new Date(ts);
  const dateStr = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${dateStr} • ${timeStr}`;
}
