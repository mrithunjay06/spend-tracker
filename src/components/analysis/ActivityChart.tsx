import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useSettings } from '../../context/SettingsContext';
import { formatCurrency } from '../../lib/dateUtils';
import type { AccentTheme } from '../../types';

export interface ActivityPoint {
  label: string;
  amount: number;
}

interface ActivityChartProps {
  data: ActivityPoint[];
  currency: string;
  title: string;
}

const BAR_COLORS: Record<AccentTheme, { hex: string; cursor: string }> = {
  aquamarine: { hex: '#10B77F', cursor: 'rgba(16, 183, 127, 0.08)' },
  azure: { hex: '#0EA6E9', cursor: 'rgba(14, 166, 233, 0.08)' },
  lightning: { hex: '#8B5AF6', cursor: 'rgba(139, 90, 246, 0.08)' },
  crimson: { hex: '#F43E5C', cursor: 'rgba(244, 62, 92, 0.08)' },
  sunset: { hex: '#F97316', cursor: 'rgba(249, 115, 22, 0.08)' },
  gold: { hex: '#E7B108', cursor: 'rgba(231, 177, 8, 0.08)' },
};

export function ActivityChart({ data, currency, title }: ActivityChartProps) {
  const { accentTheme } = useSettings();
  const palette = BAR_COLORS[accentTheme] ?? BAR_COLORS.aquamarine;

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4">
        {title}
      </h3>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="currentColor"
              opacity={0.1}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: 'var(--text-subtle)' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: 'var(--text-subtle)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${currency}${v}`}
            />
            <Tooltip
              cursor={{ fill: palette.cursor }}
              contentStyle={{
                backgroundColor: 'var(--surface-elevated)',
                borderColor: 'transparent',
                borderRadius: '12px',
                color: 'var(--text-strong)',
                fontSize: '12px',
              }}
              formatter={(value) => [
                formatCurrency(Number(value ?? 0), currency),
                'Spent',
              ]}
            />
            <Bar
              dataKey="amount"
              fill={palette.hex}
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
              animationDuration={280}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
