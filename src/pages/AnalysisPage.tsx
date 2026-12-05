import { useMemo, useState } from 'react';
import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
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
  toLocalISO,
} from '../lib/dateUtils';
import type { Category, Transaction } from '../types';

type Timeframe = 'current_week' | 'past_week' | 'monthly';

function getCurrentMonthValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function AnalysisPage() {
  const { settings, categories, transactions } = useSettings();
  const [timeframe, setTimeframe] = useState<Timeframe>('current_week');
  const [monthValue, setMonthValue] = useState<string>(getCurrentMonthValue);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const analysis = useMemo(() => {
    const now = new Date();
    const todayISO = getTodayISO();

    let startISO = '';
    let endISO = '';
    let prevStartISO = '';
    let prevEndISO = '';
    let periodLabel = 'last week';
    let divisorDays = 7;
    let activityPoints: ActivityPoint[] = [];

    if (timeframe === 'current_week') {
      const current = getWeekBounds(now, settings.week_start_day);
      const prev = getPreviousWeekBounds(now, settings.week_start_day);
      startISO = current.startISO;
      endISO = current.endISO;
      prevStartISO = prev.startISO;
      prevEndISO = prev.endISO;
      periodLabel = 'last week';

      const elapsed = current.days.filter((d) => d.iso <= todayISO).length;
      divisorDays = Math.max(1, elapsed);

      activityPoints = current.days.map((d) => ({
        label: d.label,
        amount: transactions
          .filter((tx) => tx.transaction_date === d.iso)
          .reduce((s, tx) => s + tx.amount, 0),
      }));
    } else if (timeframe === 'past_week') {
      const prev = getPreviousWeekBounds(now, settings.week_start_day);
      const prevRef = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - 7
      );
      const twoWeeksAgo = getPreviousWeekBounds(prevRef, settings.week_start_day);

      startISO = prev.startISO;
      endISO = prev.endISO;
      prevStartISO = twoWeeksAgo.startISO;
      prevEndISO = twoWeeksAgo.endISO;
      periodLabel = 'prior week';
      divisorDays = 7;

      activityPoints = prev.days.map((d) => ({
        label: d.label,
        amount: transactions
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
        const dayTotal = transactions
          .filter((tx) => tx.transaction_date === iso)
          .reduce((s, tx) => s + tx.amount, 0);
        return {
          label: String(dayNum),
          amount: dayTotal,
        };
      });
    }

    const periodTxs = transactions.filter(
      (tx) => tx.transaction_date >= startISO && tx.transaction_date <= endISO
    );
    const prevTxs = transactions.filter(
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

    return {
      totalSpent,
      dailyAverage,
      comparisonPercent,
      periodLabel,
      activityPoints,
      breakdown,
      periodTxs,
    };
  }, [
    timeframe,
    monthValue,
    transactions,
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

      {/* Timeframe Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'current_week', label: 'Current Week' },
              { id: 'past_week', label: 'Past Week' },
              { id: 'monthly', label: 'Monthly' },
            ] as { id: Timeframe; label: string }[]
          ).map((tab) => {
            const active = timeframe === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTimeframeChange(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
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
            Daily Average
          </p>
          <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {formatCurrency(analysis.dailyAverage, settings.currency)}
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
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-1.5">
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

      {/* Activity Pattern Chart */}
      <ActivityChart
        data={analysis.activityPoints}
        currency={settings.currency}
        title={
          timeframe === 'monthly'
            ? 'Daily Spending Trend'
            : 'Daily Spending Pattern'
        }
      />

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
          <div className="flex items-center justify-between px-1">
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
