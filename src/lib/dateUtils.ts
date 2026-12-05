export interface WeekBounds {
  start: Date;
  end: Date;
  startISO: string;
  endISO: string;
  daysLeftInclusive: number;
  days: { iso: string; label: string; shortLabel: string }[];
}

export function toLocalISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayISO(): string {
  return toLocalISO(new Date());
}

export function getWeekBounds(
  referenceDate: Date = new Date(),
  weekStartDay: 0 | 1 = 1
): WeekBounds {
  const ref = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const currentDay = ref.getDay(); // 0 (Sun) - 6 (Sat)
  const diffToStart = (currentDay - weekStartDay + 7) % 7;

  const start = new Date(ref);
  start.setDate(ref.getDate() - diffToStart);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  const today = new Date();
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  // Days remaining in this week including today (clamped 1..7 when in current week)
  const msPerDay = 86_400_000;
  const diffEndToday = Math.floor((end.getTime() - todayMidnight.getTime()) / msPerDay) + 1;
  const daysLeftInclusive = Math.max(1, Math.min(7, diffEndToday));

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return {
      iso: toLocalISO(d),
      label: dayNames[d.getDay()],
      shortLabel: `${dayNames[d.getDay()]} ${d.getDate()}`,
    };
  });

  return {
    start,
    end,
    startISO: toLocalISO(start),
    endISO: toLocalISO(end),
    daysLeftInclusive,
    days,
  };
}

export function getPreviousWeekBounds(
  referenceDate: Date = new Date(),
  weekStartDay: 0 | 1 = 1
): WeekBounds {
  const prevRef = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 7
  );
  return getWeekBounds(prevRef, weekStartDay);
}

export function getMonthBounds(year: number, monthIndex: number): {
  startISO: string;
  endISO: string;
  daysInMonth: number;
  label: string;
} {
  const start = new Date(year, monthIndex, 1);
  const end = new Date(year, monthIndex + 1, 0);
  const label = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return {
    startISO: toLocalISO(start),
    endISO: toLocalISO(end),
    daysInMonth: end.getDate(),
    label,
  };
}

export function formatDateGroupLabel(iso: string): string {
  const today = getTodayISO();
  const yestDate = new Date();
  yestDate.setDate(yestDate.getDate() - 1);
  const yesterday = toLocalISO(yestDate);

  if (iso === today) return 'Today';
  if (iso === yesterday) return 'Yesterday';

  return parseISODate(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const today = getTodayISO();
  const yestDate = new Date();
  yestDate.setDate(yestDate.getDate() - 1);
  const yesterday = toLocalISO(yestDate);

  if (iso === today) return 'Today';
  if (iso === yesterday) return 'Yesterday';

  const d = parseISODate(iso);
  const currentYear = new Date().getFullYear();
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== currentYear ? { year: 'numeric' } : {}),
  });
}

export function formatCurrency(amount: number, currency: string): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  const formatted = amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${currency}${formatted}`;
}
