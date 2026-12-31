import { useSettings } from '../../context/SettingsContext';
import { useModalBackHandler } from '../../lib/useModalBackHandler';
import type { AccentTheme, SurfaceTheme } from '../../types';

interface ThemeModalProps {
  open: boolean;
  onClose: () => void;
}

const SURFACE_OPTIONS: {
  id: SurfaceTheme;
  label: string;
  darkSwatch: string;
  lightSwatch: string;
}[] = [
  {
    id: 'gray',
    label: 'Neutral Gray',
    darkSwatch: '#1c1c1c',
    lightSwatch: '#e8e8e8',
  },
  {
    id: 'blue',
    label: 'Midnight Blue',
    darkSwatch: '#111827',
    lightSwatch: '#e1e5ed',
  },
  {
    id: 'purple',
    label: 'Deep Purple',
    darkSwatch: '#1a1226',
    lightSwatch: '#e5e0f0',
  },
  {
    id: 'red',
    label: 'Velvet Red',
    darkSwatch: '#261217',
    lightSwatch: '#f0e0e4',
  },
  {
    id: 'green',
    label: 'Forest Pine',
    darkSwatch: '#10241b',
    lightSwatch: '#deede7',
  },
  {
    id: 'amber',
    label: 'Warm Espresso',
    darkSwatch: '#251d13',
    lightSwatch: '#eee7dd',
  },
];

const ACCENT_OPTIONS: { id: AccentTheme; label: string; color: string }[] = [
  { id: 'aquamarine', label: 'Aquamarine', color: '#10B77F' },
  { id: 'azure', label: 'Azure Blue', color: '#0EA6E9' },
  { id: 'lightning', label: 'Lightning', color: '#8B5AF6' },
  { id: 'crimson', label: 'Crimson', color: '#F43E5C' },
  { id: 'sunset', label: 'Sunset', color: '#F97316' },
  { id: 'gold', label: 'Solar Gold', color: '#E7B108' },
];

export function ThemeModal({ open, onClose }: ThemeModalProps) {
  const { surfaceTheme, accentTheme, setSurfaceTheme, setAccentTheme } =
    useSettings();

  useModalBackHandler(open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-modal-title"
        className="relative z-10 w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5 max-h-[90svh] overflow-y-auto animate-sheet-in"
      >
        <h2
          id="theme-modal-title"
          className="text-lg font-bold text-slate-900 dark:text-slate-100"
        >
          Theme
        </h2>

        {/* Background / Surface Tone */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Background Tone
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SURFACE_OPTIONS.map(({ id, label, darkSwatch, lightSwatch }) => {
              const selected = surfaceTheme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSurfaceTheme(id)}
                  className={`flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-2xl border text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-emerald-500 bg-emerald-500/10 text-slate-900 dark:text-slate-100'
                      : 'border-transparent bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                  style={
                    selected
                      ? { borderColor: 'rgb(var(--accent-500))' }
                      : undefined
                  }
                >
                  <span
                    className="w-6 h-6 rounded-full shadow-sm overflow-hidden flex border border-black/15 dark:border-white/20"
                  >
                    <span
                      className="w-1/2 h-full"
                      style={{ backgroundColor: darkSwatch }}
                    />
                    <span
                      className="w-1/2 h-full"
                      style={{ backgroundColor: lightSwatch }}
                    />
                  </span>
                  <span className="truncate max-w-full text-[11px]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Accent Color
          </p>
          <div className="grid grid-cols-3 gap-2">
            {ACCENT_OPTIONS.map(({ id, label, color }) => {
              const selected = accentTheme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAccentTheme(id)}
                  className={`flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-2xl border text-xs font-semibold transition-colors ${
                    selected
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'border-transparent bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                  style={
                    selected
                      ? {
                          borderColor: color,
                          backgroundColor: `${color}1A`,
                        }
                      : undefined
                  }
                >
                  <span
                    className="w-5 h-5 rounded-full shadow-sm border border-white/30"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate whitespace-nowrap max-w-full text-[11px]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
