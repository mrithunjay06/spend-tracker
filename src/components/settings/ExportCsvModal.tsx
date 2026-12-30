import { useEffect, useMemo, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { getMonthBounds, getTodayISO, getWeekBounds } from '../../lib/dateUtils';
import { useModalBackHandler } from '../../lib/useModalBackHandler';

interface ExportCsvModalProps {
  open: boolean;
  onClose: () => void;
}

function escapeCsvField(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ExportCsvModal({ open, onClose }: ExportCsvModalProps) {
  const { settings, categories, transactions } = useSettings();
  const todayISO = getTodayISO();

  const earliestDate = useMemo(() => {
    if (transactions.length === 0) return todayISO;
    return transactions.reduce(
      (min, tx) => (tx.transaction_date < min ? tx.transaction_date : min),
      transactions[0].transaction_date
    );
  }, [transactions, todayISO]);

  const [fromDate, setFromDate] = useState(earliestDate);
  const [toDate, setToDate] = useState(todayISO);

  useModalBackHandler(open, onClose);

  useEffect(() => {
    if (!open) return;
    setFromDate(earliestDate);
    setToDate(getTodayISO());
  }, [open, earliestDate]);

  const matchingTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (fromDate && tx.transaction_date < fromDate) return false;
      if (toDate && tx.transaction_date > toDate) return false;
      return true;
    });
  }, [transactions, fromDate, toDate]);

  if (!open) return null;

  const isInvalidRange = Boolean(fromDate && toDate && fromDate > toDate);

  const applyPreset = (preset: 'week' | 'month' | 'all') => {
    const now = new Date();
    if (preset === 'week') {
      const bounds = getWeekBounds(now, settings.week_start_day);
      setFromDate(bounds.startISO);
      setToDate(bounds.endISO);
      return;
    }
    if (preset === 'month') {
      const bounds = getMonthBounds(now.getFullYear(), now.getMonth());
      setFromDate(bounds.startISO);
      setToDate(bounds.endISO);
      return;
    }
    setFromDate(earliestDate);
    setToDate(getTodayISO());
  };

  const handleDownload = () => {
    if (isInvalidRange || matchingTransactions.length === 0) return;

    const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));
    const headers = [
      'Date',
      'Category',
      'Payment Mode',
      'Anonymous',
      'Amount',
      'Currency',
      'Note',
    ];
    const rows = matchingTransactions.map((tx) => [
      escapeCsvField(tx.transaction_date),
      escapeCsvField(
        (tx.category_id && categoryNameMap.get(tx.category_id)) || 'Other'
      ),
      escapeCsvField(tx.payment_mode || 'UPI'),
      escapeCsvField(tx.is_anonymous ? 'Yes' : 'No'),
      escapeCsvField(tx.amount),
      escapeCsvField(settings.currency),
      escapeCsvField(tx.note ?? ''),
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `spendpulse-${fromDate || 'start'}-to-${toDate || 'end'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 eased-scrim"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-csv-modal-title"
        className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5 max-h-[90svh] overflow-y-auto animate-sheet-in"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="export-csv-modal-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              Export Transactions (CSV)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Choose a date range to download
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Quick Range Presets */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'week', label: 'This Week' },
              { id: 'month', label: 'This Month' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              {label}
            </button>
          ))}
        </div>

        {/* From & To Date Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="export-from-date"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              From Date
            </label>
            <input
              id="export-from-date"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="export-to-date"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              To Date
            </label>
            <input
              id="export-to-date"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {isInvalidRange ? (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
            From Date cannot be after To Date.
          </div>
        ) : (
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-slate-100 tabular-nums">
              {matchingTransactions.length}
            </strong>{' '}
            {matchingTransactions.length === 1 ? 'transaction' : 'transactions'}{' '}
            found in this date range.
          </div>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isInvalidRange || matchingTransactions.length === 0}
            onClick={handleDownload}
            className="flex-[1.3] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Download size={16} />
            <span>Download CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
