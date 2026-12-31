import { useMemo, useState } from 'react';
import { ArrowDownUp, Calendar, Plus, Search, X } from 'lucide-react';
import { TransactionItem } from '../components/transactions/TransactionItem';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, formatDateGroupLabel } from '../lib/dateUtils';
import { getCategoryIcon } from '../lib/icons';
import type { Category, Transaction } from '../types';

type SortMode = 'newest' | 'highest';
type VisibilityFilter = 'all' | 'regular' | 'anonymous';

export function TransactionsPage() {
  const { settings, categories, transactions, navigationStyle, dataLoading } =
    useSettings();

  const [visibilityFilter, setVisibilityFilter] =
    useState<VisibilityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>(''); // YYYY-MM or empty for all
  const [sortMode, setSortMode] = useState<SortMode>('newest');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const filteredTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = transactions.filter((tx) => {
      if (visibilityFilter === 'regular' && tx.is_anonymous) return false;
      if (visibilityFilter === 'anonymous' && !tx.is_anonymous) return false;

      if (
        selectedCategoryId !== 'all' &&
        tx.category_id !== selectedCategoryId
      ) {
        return false;
      }

      if (selectedMonth && !tx.transaction_date.startsWith(selectedMonth)) {
        return false;
      }

      if (query) {
        const noteMatch = (tx.note ?? '').toLowerCase().includes(query);
        const catName = tx.category_id
          ? (categoryMap.get(tx.category_id)?.name ?? '').toLowerCase()
          : '';
        const catMatch = catName.includes(query);
        if (!noteMatch && !catMatch) return false;
      }

      return true;
    });

    if (sortMode === 'highest') {
      return [...filtered].sort((a, b) => b.amount - a.amount);
    }

    return [...filtered].sort((a, b) =>
      b.transaction_date.localeCompare(a.transaction_date)
    );
  }, [
    transactions,
    visibilityFilter,
    selectedCategoryId,
    selectedMonth,
    searchQuery,
    sortMode,
    categoryMap,
  ]);

  const groupedByDate = useMemo(() => {
    if (sortMode !== 'newest') return null;

    const groups: { date: string; label: string; total: number; items: Transaction[] }[] = [];
    const indexByDate = new Map<string, number>();

    for (const tx of filteredTransactions) {
      let idx = indexByDate.get(tx.transaction_date);
      if (idx === undefined) {
        idx = groups.length;
        indexByDate.set(tx.transaction_date, idx);
        groups.push({
          date: tx.transaction_date,
          label: formatDateGroupLabel(tx.transaction_date),
          total: 0,
          items: [],
        });
      }
      groups[idx].items.push(tx);
      groups[idx].total += tx.amount;
    }

    return groups;
  }, [filteredTransactions, sortMode]);

  const totalFilteredAmount = useMemo(
    () => filteredTransactions.reduce((sum, tx) => sum + tx.amount, 0),
    [filteredTransactions]
  );

  const handleEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  return (
    <div
      className={`space-y-5 ${navigationStyle === 'pill' ? 'pb-36' : 'pb-24'}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Transactions
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {filteredTransactions.length}{' '}
            {filteredTransactions.length === 1 ? 'entry' : 'entries'} · Total{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
              {formatCurrency(totalFilteredAmount, settings.currency)}
            </span>
          </p>
        </div>

        {/* 3-way Visibility Filter (All | Regular | Anonymous) */}
        <div className="grid grid-cols-3 sm:inline-flex p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'regular', label: 'Regular' },
              { id: 'anonymous', label: 'Anonymous' },
            ] as { id: VisibilityFilter; label: string }[]
          ).map((opt) => {
            const active = visibilityFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVisibilityFilter(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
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
      </div>

      {/* Search & Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by note or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 text-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Month Filter */}
            <div className="relative flex items-center">
              <Calendar
                size={15}
                className="absolute left-3 text-slate-400 pointer-events-none"
              />
              <input
                type="month"
                aria-label="Filter by month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="pl-9 pr-2.5 py-2.5 text-xs font-medium rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {selectedMonth && (
                <button
                  type="button"
                  aria-label="Clear month filter"
                  onClick={() => setSelectedMonth('')}
                  className="ml-1 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Sort Toggle */}
            <button
              type="button"
              onClick={() =>
                setSortMode((prev) => (prev === 'newest' ? 'highest' : 'newest'))
              }
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0 whitespace-nowrap"
            >
              <ArrowDownUp size={14} />
              <span>{sortMode === 'newest' ? 'Newest' : 'Highest'}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategoryId('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
              selectedCategoryId === 'all'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            All
          </button>

          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.icon);
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setSelectedCategoryId(active ? 'all' : cat.id)
                }
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  active
                    ? ''
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: `${cat.color}22`,
                        borderColor: cat.color,
                        color: cat.color,
                      }
                    : undefined
                }
              >
                <Icon size={13} style={{ color: cat.color }} />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ledger List */}
      {dataLoading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 rounded-2xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse"
            />
          ))}
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No matching transactions
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing your filters or log a new expense.
          </p>
        </div>
      ) : groupedByDate ? (
        <div className="space-y-5">
          {groupedByDate.map((group) => (
            <div key={group.date} className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {group.label}
                </h2>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatCurrency(group.total, settings.currency)}
                </span>
              </div>
              <div className="space-y-2">
                {group.items.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    category={
                      tx.category_id
                        ? categoryMap.get(tx.category_id)
                        : undefined
                    }
                    currency={settings.currency}
                    onClick={handleEdit}
                    showDate={false}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTransactions.map((tx) => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              category={
                tx.category_id ? categoryMap.get(tx.category_id) : undefined
              }
              currency={settings.currency}
              onClick={handleEdit}
              showDate={true}
            />
          ))}
        </div>
      )}

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => {
          setEditingTx(null);
          setModalOpen(true);
        }}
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
    </div>
  );
}
