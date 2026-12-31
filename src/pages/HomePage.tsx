import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  EyeOff,
  Pencil,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ActivityChart } from '../components/analysis/ActivityChart';
import { BudgetLimitModal } from '../components/settings/BudgetLimitModal';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, getMonthBounds, getTodayISO, getWeekBounds } from '../lib/dateUtils';
import type { Category, Transaction } from '../types';

function getGreetingPrefix(hour: number): string {
  if (hour < 12) return 'Good Morning,';
  if (hour < 17) return 'Good Afternoon,';
  return 'Good Evening,';
}

export function HomePage() {
  const { displayName } = useAuth();
  const {
    settings,
    categories,
    transactions,
    navigationStyle,
    dataLoading,
    dataError,
  } = useSettings();
  const [modalOpen, setModalOpen] = useState(false);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [showTotalSpent, setShowTotalSpent] = useState(false);

  const greeting = useMemo(() => {
    const now = new Date();
    const dateLabel = now.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return {
      prefix: getGreetingPrefix(now.getHours()),
      name: (displayName || 'Friend').toUpperCase(),
      dateLabel,
    };
  }, [displayName]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const weekStats = useMemo(() => {
    const now = new Date();
    const todayISO = getTodayISO();
    const bounds = getWeekBounds(now, settings.week_start_day);
    const regularTxs = transactions.filter((tx) => !tx.is_anonymous);

    const weekRegularTxs = regularTxs.filter(
      (tx) =>
        tx.transaction_date >= bounds.startISO &&
        tx.transaction_date <= bounds.endISO
    );

    const spentBeforeToday = weekRegularTxs
      .filter((tx) => tx.transaction_date < todayISO)
      .reduce((sum, tx) => sum + tx.amount, 0);

    const spentToday = weekRegularTxs
      .filter((tx) => tx.transaction_date === todayISO)
      .reduce((sum, tx) => sum + tx.amount, 0);

    const weeklySpent = spentBeforeToday + spentToday;

    const budget = Math.max(0, settings.weekly_budget);
    const remaining = budget - weeklySpent;
    const usagePercent = budget > 0 ? (weeklySpent / budget) * 100 : 100;

    // Fixed daily allowance calculated from remaining budget at the start of today
    const remainingAtStartOfDay = budget - spentBeforeToday;
    const dailyAllowance =
      remainingAtStartOfDay > 0
        ? remainingAtStartOfDay / bounds.daysLeftInclusive
        : 0;
    const remainingToday = dailyAllowance - spentToday;

    const activityPoints = bounds.days.map((d) => ({
      label: d.label,
      amount: regularTxs
        .filter((tx) => tx.transaction_date === d.iso)
        .reduce((sum, tx) => sum + tx.amount, 0),
    }));

    const monthBounds = getMonthBounds(now.getFullYear(), now.getMonth());
    const anonymousTxs = transactions.filter((tx) => tx.is_anonymous);
    const anonymousWeekTotal = anonymousTxs
      .filter(
        (tx) =>
          tx.transaction_date >= bounds.startISO &&
          tx.transaction_date <= bounds.endISO
      )
      .reduce((sum, tx) => sum + tx.amount, 0);
    const anonymousMonthTotal = anonymousTxs
      .filter(
        (tx) =>
          tx.transaction_date >= monthBounds.startISO &&
          tx.transaction_date <= monthBounds.endISO
      )
      .reduce((sum, tx) => sum + tx.amount, 0);

    return {
      bounds,
      weeklySpent,
      spentToday,
      budget,
      remaining,
      usagePercent,
      dailyAllowance,
      remainingToday,
      activityPoints,
      anonymousWeekTotal,
      anonymousMonthTotal,
    };
  }, [transactions, settings.weekly_budget, settings.week_start_day]);

  const recentTransactions = useMemo(
    () => transactions.slice(0, 4),
    [transactions]
  );

  const progressBarColor =
    weekStats.usagePercent < 70
      ? 'bg-green-500'
      : weekStats.usagePercent <= 90
        ? 'bg-amber-500'
        : 'bg-rose-500';

  const statusTextColor =
    weekStats.usagePercent < 70
      ? 'text-green-600 dark:text-green-400'
      : weekStats.usagePercent <= 90
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-rose-600 dark:text-rose-400';

  const handleOpenAdd = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  return (
    <div
      className={`space-y-5 ${navigationStyle === 'pill' ? 'pb-36' : 'pb-24'}`}
    >
      {/* Greeting Header */}
      <section className="pt-0.5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {greeting.prefix}
        </p>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mt-0.5 truncate">
          {greeting.name}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {greeting.dateLabel}
        </p>
      </section>

      {dataError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-start gap-2.5">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{dataError}</span>
        </div>
      )}

      {/* 80% Budget Warning Banner */}
      {weekStats.budget > 0 && weekStats.usagePercent >= 80 && (
        <div
          role="status"
          className={`px-4 py-3 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
            weekStats.remaining > 0
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          <AlertTriangle size={16} className="shrink-0" />
          <span>
            {weekStats.remaining > 0
              ? `Heads up: ${formatCurrency(weekStats.remaining, settings.currency)} left for the next ${weekStats.bounds.daysLeftInclusive} ${weekStats.bounds.daysLeftInclusive === 1 ? 'day' : 'days'}`
              : `Heads up: Weekly limit exceeded by ${formatCurrency(Math.abs(weekStats.remaining), settings.currency)} with ${weekStats.bounds.daysLeftInclusive} ${weekStats.bounds.daysLeftInclusive === 1 ? 'day' : 'days'} left`}
          </span>
        </div>
      )}

      {/* Weekly Budget Card */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Current Week Budget
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 tabular-nums">
              {weekStats.bounds.start.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}{' '}
              –{' '}
              {weekStats.bounds.end.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLimitModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/12 hover:bg-emerald-500/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Pencil size={10} />
              <span>Change Limit</span>
            </button>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums bg-slate-100 dark:bg-slate-800 whitespace-nowrap ${statusTextColor}`}
            >
              {Math.round(weekStats.usagePercent)}% used
            </span>
          </div>
        </div>

        {/* Touch-to-toggle Remaining Balance / Total Spending */}
        <button
          type="button"
          onClick={() => setShowTotalSpent((prev) => !prev)}
          aria-pressed={showTotalSpent}
          aria-label="Toggle between remaining balance and total weekly spending"
          className="w-full text-left rounded-2xl p-3 bg-slate-50/50 dark:bg-slate-950/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 active:scale-[0.985] transition-[transform,background-color] duration-150 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex items-center justify-between gap-3">
            <div key={showTotalSpent ? 'spent' : 'remaining'} className="animate-metric-switch min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span>
                  {showTotalSpent
                    ? 'Total Spending This Week'
                    : weekStats.remaining >= 0
                      ? 'Remaining Balance'
                      : 'Over Budget By'}
                </span>
                {showTotalSpent && (
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                    of {formatCurrency(weekStats.budget, settings.currency)}
                  </span>
                )}
              </p>
              <p
                className={`text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums mt-0.5 ${
                  showTotalSpent
                    ? 'text-slate-900 dark:text-slate-100'
                    : weekStats.remaining >= 0
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-rose-500'
                }`}
              >
                {showTotalSpent
                  ? formatCurrency(weekStats.weeklySpent, settings.currency)
                  : formatCurrency(Math.abs(weekStats.remaining), settings.currency)}
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors whitespace-nowrap">
              <ArrowLeftRight
                size={13}
                className={`transition-transform duration-200 ${
                  showTotalSpent ? 'rotate-180 text-emerald-500' : ''
                }`}
              />
              <span className="hidden sm:inline">
                {showTotalSpent ? 'Remaining' : 'Total Spent'}
              </span>
            </div>
          </div>
        </button>

        {/* Dynamic Progress Bar (GPU scaleX composited) */}
        <div className="space-y-2">
          <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full w-full rounded-full origin-left transition-transform duration-300 ease-out will-change-transform ${progressBarColor}`}
              style={{
                transform: `scaleX(${Math.min(1, Math.max(0, weekStats.usagePercent / 100))})`,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              Spent:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {formatCurrency(weekStats.weeklySpent, settings.currency)}
              </strong>
            </span>
            <span>
              Limit:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {formatCurrency(weekStats.budget, settings.currency)}
              </strong>
            </span>
          </div>
        </div>

        {/* Safe to spend per day (fixed at start of day, deducts today's spend) */}
        <div className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/70 dark:border-slate-800/80 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck size={18} className={`${statusTextColor} shrink-0`} />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Safe to spend today
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Daily limit:{' '}
                  <strong className="text-slate-700 dark:text-slate-200 tabular-nums">
                    {formatCurrency(weekStats.dailyAllowance, settings.currency)}
                  </strong>{' '}
                  · {weekStats.bounds.daysLeftInclusive}{' '}
                  {weekStats.bounds.daysLeftInclusive === 1 ? 'day' : 'days'} left
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span
                className={`text-base font-bold tabular-nums ${
                  weekStats.remainingToday >= 0
                    ? statusTextColor
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatCurrency(
                  Math.abs(weekStats.remainingToday),
                  settings.currency
                )}
              </span>
              <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                {weekStats.remainingToday >= 0 ? 'left today' : 'over today'}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Spent today (excl. anonymous)</span>
            <strong className="text-slate-800 dark:text-slate-200">
              {formatCurrency(weekStats.spentToday, settings.currency)}
            </strong>
          </div>
        </div>
      </section>

      {/* Compact Anonymous Spending Mini-Card */}
      {(weekStats.anonymousWeekTotal > 0 ||
        weekStats.anonymousMonthTotal > 0) && (
        <section className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-violet-500/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-violet-500/15 flex items-center justify-center text-violet-500 shrink-0">
              <EyeOff size={15} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Anonymous Spending
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Excluded from weekly budget
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 tabular-nums">
            <p className="text-sm font-extrabold text-violet-600 dark:text-violet-300">
              {formatCurrency(weekStats.anonymousWeekTotal, settings.currency)}{' '}
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                this week
              </span>
            </p>
            {weekStats.anonymousMonthTotal !== weekStats.anonymousWeekTotal && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {formatCurrency(
                  weekStats.anonymousMonthTotal,
                  settings.currency
                )}{' '}
                this month
              </p>
            )}
          </div>
        </section>
      )}

      {/* Recent Transactions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Recent Transactions
          </h2>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>View all</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {dataLoading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse"
              />
            ))}
          </div>
        ) : recentTransactions.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No transactions yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap the <strong className="text-emerald-500">+ Add Transaction</strong>{' '}
              button below to log your first expense.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentTransactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                transaction={tx}
                category={
                  tx.category_id ? categoryMap.get(tx.category_id) : undefined
                }
                currency={settings.currency}
                onClick={handleOpenEdit}
              />
            ))}
          </div>
        )}
      </section>

      {/* Current Week Spending Bar Graph */}
      <section>
        <ActivityChart
          data={weekStats.activityPoints}
          currency={settings.currency}
          title="Current Week Spending"
        />
      </section>

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={handleOpenAdd}
        className={`fixed right-4 sm:right-6 z-40 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-lg shadow-emerald-600/35 flex items-center gap-2 text-sm font-semibold transition-[transform,background-color] duration-200 whitespace-nowrap ${
          navigationStyle === 'pill' ? 'bottom-[5.75rem]' : 'bottom-6'
        }`}
      >
        <Plus size={18} strokeWidth={2.5} />
        <span>Add Transaction</span>
      </button>

      <TransactionModal
        open={modalOpen}
        editingTransaction={editingTx}
        onClose={() => setModalOpen(false)}
      />

      <BudgetLimitModal
        open={limitModalOpen}
        onClose={() => setLimitModalOpen(false)}
      />
    </div>
  );
}
