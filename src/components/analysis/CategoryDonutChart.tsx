import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '../../lib/dateUtils';
import { CategoryBadge } from '../ui/CategoryBadge';

export interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  total: number;
  percentage: number;
}

interface CategoryDonutChartProps {
  items: CategoryBreakdownItem[];
  totalSpent: number;
  currency: string;
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
}

export function CategoryDonutChart({
  items,
  totalSpent,
  currency,
  selectedCategoryId,
  onSelectCategory,
}: CategoryDonutChartProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No category spending recorded for this period.
        </p>
      </div>
    );
  }

  const selectedItem = selectedCategoryId
    ? items.find((i) => i.categoryId === selectedCategoryId)
    : undefined;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Category Breakdown
        </h3>
        {selectedCategoryId && (
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="text-xs font-semibold hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
            style={{ color: selectedItem?.color || '#10B77F' }}
          >
            Clear filter
          </button>
        )}
      </div>

      {/* Donut Chart */}
      <div className="relative h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={items}
              dataKey="total"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={2.5}
              strokeWidth={0}
              animationDuration={280}
              animationEasing="ease-out"
              onClick={(entry: CategoryBreakdownItem) =>
                onSelectCategory(
                  selectedCategoryId === entry.categoryId ? null : entry.categoryId
                )
              }
            >
              {items.map((entry) => {
                const dimmed =
                  selectedCategoryId !== null &&
                  selectedCategoryId !== entry.categoryId;
                return (
                  <Cell
                    key={entry.categoryId}
                    fill={entry.color}
                    opacity={dimmed ? 0.25 : 1}
                    className="cursor-pointer transition-opacity"
                  />
                );
              })}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'transparent',
                borderRadius: '12px',
                color: 'var(--text-strong)',
                fontSize: '12px',
              }}
              formatter={(value) => formatCurrency(Number(value ?? 0), currency)}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Total
          </span>
          <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatCurrency(totalSpent, currency)}
          </span>
        </div>
      </div>

      {/* Ranked List */}
      <div className="space-y-2">
        {items.map((item) => {
          const isSelected = selectedCategoryId === item.categoryId;
          const dimmed =
            selectedCategoryId !== null && selectedCategoryId !== item.categoryId;
          return (
            <button
              key={item.categoryId}
              type="button"
              onClick={() =>
                onSelectCategory(isSelected ? null : item.categoryId)
              }
              className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-colors text-left ${
                isSelected
                  ? ''
                  : 'border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              } ${dimmed ? 'opacity-50' : 'opacity-100'}`}
              style={
                isSelected
                  ? {
                      backgroundColor: `${item.color}1C`,
                      borderColor: `${item.color}99`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center gap-3 min-w-0">
                <CategoryBadge icon={item.icon} color={item.color} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="w-28 sm:w-36 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mt-1.5 overflow-hidden">
                    <div
                      className="h-full w-full rounded-full origin-left transition-transform duration-300 ease-out will-change-transform"
                      style={{
                        transform: `scaleX(${Math.min(1, Math.max(0, item.percentage / 100))})`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatCurrency(item.total, currency)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {item.percentage.toFixed(1)}%
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
