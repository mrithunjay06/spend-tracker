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
          {subtitleParts.length > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {subtitleParts.join(' · ')}
            </p>
          )}
        </div>
      </div>

      <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
        {formatCurrency(transaction.amount, currency)}
      </span>
    </button>
  );
}
