import { EyeOff } from 'lucide-react';
import { formatCurrency, formatShortDate } from '../../lib/dateUtils';
import type { Category, Transaction } from '../../types';
import { CategoryBadge } from '../ui/CategoryBadge';

interface TransactionItemProps {
  transaction: Transaction;
  category?: Category;
  currency: string;
  onClick: (transaction: Transaction) => void;
  showDate?: boolean;
}

export function TransactionItem({
  transaction,
  category,
  currency,
  onClick,
  showDate = true,
}: TransactionItemProps) {
  const title = transaction.note?.trim() || category?.name || 'Other';
  const subtitleParts: string[] = [];
  if (transaction.note?.trim() && category?.name) {
    subtitleParts.push(category.name);
  }
  if (showDate) {
    subtitleParts.push(formatShortDate(transaction.transaction_date));
  }

  const mode = transaction.payment_mode || 'UPI';

  return (
    <button
      type="button"
      onClick={() => onClick(transaction)}
      className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-all text-left active:scale-[0.99]"
    >
      <div className="flex items-center gap-3 min-w-0">
        <CategoryBadge icon={category?.icon} color={category?.color} size="md" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {title}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {subtitleParts.length > 0 && (
              <span className="truncate">{subtitleParts.join(' · ')}</span>
            )}
            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
              {mode}
            </span>
            {transaction.is_anonymous && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/25 shrink-0">
                <EyeOff size={10} />
                <span>Anonymous</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
        {formatCurrency(transaction.amount, currency)}
      </span>
    </button>
  );
}
