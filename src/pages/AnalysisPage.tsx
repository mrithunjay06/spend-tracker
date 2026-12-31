import { useMemo, useState } from 'react';
import {
  Banknote,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Minus,
  Smartphone,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ActivityChart, type ActivityPoint } from '../components/analysis/ActivityChart';
import {
  CategoryDonutChart,
  type CategoryBreakdownItem,
} from '../components/analysis/CategoryDonutChart';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { useSettings } from '../context/SettingsContext';
import {
  formatCurrency,
  getMonthBounds,
  getPreviousWeekBounds,
  getTodayISO,
  getWeekBounds,
  parseISODate,
  toLocalISO,
} from '../lib/dateUtils';
import type { Category, Transaction } from '../types';

type Timeframe = 'daily' | 'weekly' | 'monthly';
type VisibilityScope = 'regular' | 'anonymous' | 'combined';

function getCurrentMonthValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftISODate(iso: string, deltaDays: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + deltaDays);
  return toLocalISO(d);
}

export function AnalysisPage() {
  const { settings, categories, transactions } = useSettings();
  const [timeframe, setTimeframe] = useState<Timeframe>('weekly');
  const [visibilityScope, setVisibilityScope] =
    useState<VisibilityScope>('regular');
  const [selectedDayDate, setSelectedDayDate] = useState<string>(getTodayISO);
  const [selectedWeekDate, setSelectedWeekDate] = useState<string>(getTodayISO);
  const [monthValue, setMonthValue] = useState<string>(getCurrentMonthValue);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const scopedTransactions = useMemo(() => {
    if (visibilityScope === 'regular') {
      return transactions.filter((tx) => !tx.is_anonymous);
    }
    if (visibilityScope === 'anonymous') {
      return transactions.filter((tx) => tx.is_anonymous);
    }
    return transactions;
  }, [transactions, visibilityScope]);

  const analysis = useMemo(() => {
    const now = new Date();
    const todayISO = getTodayISO();

    let startISO = '';
    let endISO = '';
    let prevStartISO = '';
    let prevEndISO = '';
    let periodLabel = 'prior week';
    let dayLabel = '';
    let isToday = false;
    let weekRangeLabel = '';
    let isCurrentWeek = false;
    let divisorDays = 7;
    let activityPoints: ActivityPoint[] = [];

    if (timeframe === 'daily') {
      startISO = selectedDayDate;
      endISO = selectedDayDate;
      prevStartISO = shiftISODate(selectedDayDate, -1);
      prevEndISO = prevStartISO;
      isToday = selectedDayDate === todayISO;
      periodLabel = isToday ? 'yesterday' : 'prior day';
      divisorDays = 1;
      dayLabel = parseISODate(selectedDayDate).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } else if (timeframe === 'weekly') {
      const refDate = parseISODate(selectedWeekDate);
      const selectedWeek = getWeekBounds(refDate, settings.week_start_day);
      const prev = getPreviousWeekBounds(refDate, settings.week_start_day);
      const currentWeekBounds = getWeekBounds(now, settings.week_start_day);

      startISO = selectedWeek.startISO;
      endISO = selectedWeek.endISO;
      prevStartISO = prev.startISO;
      prevEndISO = prev.endISO;
      isCurrentWeek = selectedWeek.startISO === currentWeekBounds.startISO;
      periodLabel = isCurrentWeek ? 'last week' : 'prior week';

      const startFmt = selectedWeek.start.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const endFmt = selectedWeek.end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      weekRangeLabel = `${startFmt} – ${endFmt}`;

      if (isCurrentWeek) {
        const elapsed = selectedWeek.days.filter((d) => d.iso <= todayISO).length;
        divisorDays = Math.max(1, elapsed);
      } else {
        divisorDays = 7;
      }

      activityPoints = selectedWeek.days.map((d) => ({
        label: d.label,
        amount: scopedTransactions
          .filter((tx) => tx.transaction_date === d.iso)
          .reduce((s, tx) => s + tx.amount, 0),
      }));
    } else {
      const [yStr, mStr] = monthValue.split('-');
      const year = Number(yStr) || now.getFullYear();
      const monthIdx = (Number(mStr) || now.getMonth() + 1) - 1;
      const bounds = getMonthBounds(year, monthIdx);

      const prevMonthDate = new Date(year, monthIdx - 1, 1);
      const prevBounds = getMonthBounds(
        prevMonthDate.getFullYear(),
        prevMonthDate.getMonth()
      );

      startISO = bounds.startISO;
      endISO = bounds.endISO;
      prevStartISO = prevBounds.startISO;
      prevEndISO = prevBounds.endISO;
      periodLabel = 'last month';

      const isCurrentMonth =
        year === now.getFullYear() && monthIdx === now.getMonth();
      divisorDays = isCurrentMonth ? Math.max(1, now.getDate()) : bounds.daysInMonth;

      activityPoints = Array.from({ length: bounds.daysInMonth }, (_, i) => {
        const dayNum = i + 1;
        const iso = toLocalISO(new Date(year, monthIdx, dayNum));
        const dayTotal = scopedTransactions
          .filter((tx) => tx.transaction_date === iso)
          .reduce((s, tx) => s + tx.amount, 0);
        return {
          label: String(dayNum),
          amount: dayTotal,
        };
      });
    }

    const periodTxs = scopedTransactions.filter(
      (tx) => tx.transaction_date >= startISO && tx.transaction_date <= endISO
    );
    const prevTxs = scopedTransactions.filter(
      (tx) =>
        tx.transaction_date >= prevStartISO && tx.transaction_date <= prevEndISO
    );

    const totalSpent = periodTxs.reduce((s, tx) => s + tx.amount, 0);
    const prevTotal = prevTxs.reduce((s, tx) => s + tx.amount, 0);
    const dailyAverage = totalSpent / divisorDays;

    let comparisonPercent: number | null = null;
    if (prevTotal > 0) {
      comparisonPercent = ((totalSpent - prevTotal) / prevTotal) * 100;
    }

    // Category breakdown
    const fallbackCategory =
      categories.find((c) => c.is_default) ??
      categories.find((c) => c.name.toLowerCase() === 'other');

    const totalsByCat = new Map<string, number>();
    for (const tx of periodTxs) {
      const catId = tx.category_id ?? fallbackCategory?.id ?? 'uncategorized';
      totalsByCat.set(catId, (totalsByCat.get(catId) ?? 0) + tx.amount);
    }

    const breakdown: CategoryBreakdownItem[] = Array.from(totalsByCat.entries())
      .map(([catId, total]) => {
        const cat = categoryMap.get(catId);
        return {
          categoryId: catId,
          name: cat?.name ?? 'Other',
          icon: cat?.icon ?? 'tag',
          color: cat?.color ?? '#64748B',
          total,
          percentage: totalSpent > 0 ? (total / totalSpent) * 100 : 0,
        };
      })
      .sort((a, b) => b.total - a.total);

    const modeMeta = [
      { mode: 'UPI' as const, color: '#10B981', icon: Smartphone },
      { mode: 'Cash' as const, color: '#F59E0B', icon: Banknote },
      { mode: 'Card' as const, color: '#3B82F6', icon: CreditCard },
    ];

    const paymentSplit = modeMeta.map(({ mode, color, icon }) => {
      const matching = periodTxs.filter(
        (tx) => (tx.payment_mode ?? 'UPI') === mode
      );
      const total = matching.reduce((sum, tx) => sum + tx.amount, 0);
      return {
        mode,
        color,
        icon,
        total,
        count: matching.length,
        percentage: totalSpent > 0 ? (total / totalSpent) * 100 : 0,
      };
    });

    return {
      totalSpent,
      dailyAverage,
      comparisonPercent,
      periodLabel,
      dayLabel,
      isToday,
      weekRangeLabel,
      isCurrentWeek,
      activityPoints,
      breakdown,
      paymentSplit,
      periodTxs,
    };
  }, [
    timeframe,
    selectedDayDate,
    selectedWeekDate,
    monthValue,
    scopedTransactions,
    categories,
    categoryMap,
    settings.week_start_day,
  ]);

  const highlightedTransactions = useMemo(() => {
    if (!selectedCategoryId) return [];
    const fallbackId =
      categories.find((c) => c.is_default)?.id ??
      categories.find((c) => c.name.toLowerCase() === 'other')?.id ??
      'uncategorized';

    return analysis.periodTxs.filter(
      (tx) => (tx.category_id ?? fallbackId) === selectedCategoryId
    );
  }, [selectedCategoryId, analysis.periodTxs, categories]);

  const handleTimeframeChange = (next: Timeframe) => {
    setTimeframe(next);
    setSelectedCategoryId(null);
  };

  return (
    <div className="space-y-5 pb-12">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Spending Analysis
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Spot patterns and stay disciplined week over week
        </p>
      </div>

      {/* Timeframe & Scope Selectors */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="grid grid-cols-3 sm:inline-flex p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
              ] as { id: Timeframe; label: string }[]
            ).map((tab) => {
              const active = timeframe === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTimeframeChange(tab.id)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {/* Regular | Anonymous | Combined Toggle */}
            <div className="grid grid-cols-3 sm:inline-flex flex-1 sm:flex-initial p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {(
                [
                  { id: 'regular', label: 'Regular' },
                  { id: 'anonymous', label: 'Anonymous' },
                  { id: 'combined', label: 'Combined' },
                ] as { id: VisibilityScope; label: string }[]
              ).map((opt) => {
                const active = visibilityScope === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setVisibilityScope(opt.id);
                      setSelectedCategoryId(null);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {timeframe === 'monthly' && (
              <input
                type="month"
                aria-label="Select month"
                value={monthValue}
                onChange={(e) => {
                  if (e.target.value) setMonthValue(e.target.value);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            )}
          </div>
        </div>

        {/* Day Selector Bar */}
        {timeframe === 'daily' && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous day"
                onClick={() => {
                  setSelectedDayDate((d) => shiftISODate(d, -1));
                  setSelectedCategoryId(null);
                }}
                className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 px-1">
                {analysis.dayLabel}
              </span>

              <button
                type="button"
                aria-label="Next day"
                onClick={() => {
                  setSelectedDayDate((d) => shiftISODate(d, 1));
                  setSelectedCategoryId(null);
                }}
                className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {!analysis.isToday && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDayDate(getTodayISO());
                    setSelectedCategoryId(null);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-sm shadow-emerald-600/25 transition-[transform,background-color] duration-150 whitespace-nowrap shrink-0"
                >
                  Today
                </button>
              )}

              <div className="relative flex items-center">
                <Calendar
                  size={13}
                  className="absolute left-2.5 text-slate-400 pointer-events-none"
                />
                <input
                  type="date"
                  aria-label="Select date"
                  value={selectedDayDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedDayDate(e.target.value);
                      setSelectedCategoryId(null);
                    }
                  }}
                  className="pl-7 pr-2.5 py-1 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Week Selector Bar (any chosen date resolves to that week per week_start_day) */}
        {timeframe === 'weekly' && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous week"
                onClick={() => {
                  setSelectedWeekDate((d) => shiftISODate(d, -7));
                  setSelectedCategoryId(null);
                }}
                className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-xs font-bold text-slate-800 dark:text-slate-100 px-1">
                {analysis.weekRangeLabel}
              </span>

              <button
                type="button"
                aria-label="Next week"
                onClick={() => {
                  setSelectedWeekDate((d) => shiftISODate(d, 7));
                  setSelectedCategoryId(null);
                }}
                className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {!analysis.isCurrentWeek && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWeekDate(getTodayISO());
                    setSelectedCategoryId(null);
                  }}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-sm shadow-emerald-600/25 transition-[transform,background-color] duration-150 whitespace-nowrap shrink-0"
                >
                  Current Week
                </button>
              )}

              <div className="relative flex items-center">
                <Calendar
                  size={13}
                  className="absolute left-2.5 text-slate-400 pointer-events-none"
                />
                <input
                  type="date"
                  aria-label="Pick any date to view its week"
                  title="Pick any date to jump to that week"
                  value={selectedWeekDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedWeekDate(e.target.value);
                      setSelectedCategoryId(null);
                    }
                  }}
                  className="pl-7 pr-2.5 py-1 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Spent
          </p>
          <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {formatCurrency(analysis.totalSpent, settings.currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {timeframe === 'daily' ? 'Transactions' : 'Daily Average'}
          </p>
          <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {timeframe === 'daily'
              ? analysis.periodTxs.length
              : formatCurrency(analysis.dailyAverage, settings.currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 flex flex-col justify-between">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Comparison
          </p>
          {analysis.comparisonPercent === null ? (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1.5">
              <Minus size={14} />
              <span>No {analysis.periodLabel} data</span>
            </div>
          ) : analysis.comparisonPercent <= 0 ? (
            <div className="flex items-center gap-1.5 text-xs font-bold text-green-600 dark:text-green-400 mt-1.5">
              <TrendingDown size={15} />
              <span>
                {Math.abs(Math.round(analysis.comparisonPercent))}% less than{' '}
                {analysis.periodLabel}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 mt-1.5">
              <TrendingUp size={15} />
              <span>
                {Math.round(analysis.comparisonPercent)}% more than{' '}
                {analysis.periodLabel}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Payment Mode Split (UPI vs. Cash vs. Card) */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Payment Mode Split
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            UPI vs. Cash vs. Card
          </span>
        </div>

        {/* Stacked split bar */}
        <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
          {analysis.paymentSplit.map((item) =>
            item.percentage > 0 ? (
              <div
                key={item.mode}
                style={{
                  width: `${item.percentage}%`,
                  backgroundColor: item.color,
                }}
                title={`${item.mode}: ${item.percentage.toFixed(1)}%`}
                className="h-full transition-[width] duration-300 ease-out"
              />
            ) : null
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {analysis.paymentSplit.map(({ mode, color, icon: Icon, total, count, percentage }) => (
            <div
              key={mode}
              className="rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800/80 p-3 space-y-1"
            >
              <div className="flex items-center gap-1.5">
                <Icon size={14} style={{ color }} />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {mode}
                </span>
              </div>
              <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatCurrency(total, settings.currency)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {percentage.toFixed(0)}% · {count}{' '}
                {count === 1 ? 'tx' : 'txs'}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Activity Pattern Chart (hidden in Daily view) */}
      {timeframe !== 'daily' && (
        <ActivityChart
          data={analysis.activityPoints}
          currency={settings.currency}
          title={
            timeframe === 'monthly'
              ? 'Daily Spending Trend'
              : 'Daily Spending Pattern'
          }
        />
      )}

      {/* Category Breakdown */}
      <CategoryDonutChart
        items={analysis.breakdown}
        totalSpent={analysis.totalSpent}
        currency={settings.currency}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
      />

      {/* Filtered Transactions when a Category is Clicked */}
      {selectedCategoryId && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {categoryMap.get(selectedCategoryId)?.name ?? 'Category'}{' '}
              Transactions ({highlightedTransactions.length})
            </h3>
          </div>
          <div className="space-y-2">
            {highlightedTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                category={
                  tx.category_id ? categoryMap.get(tx.category_id) : undefined
                }
                currency={settings.currency}
                onClick={(item) => {
                  setEditingTx(item);
                  setModalOpen(true);
                }}
              />
            ))}
          </div>
        </section>
      )}

      <TransactionModal
        open={modalOpen}
        editingTransaction={editingTx}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
