import { useSettings } from '../../context/SettingsContext';
import { useModalBackHandler } from '../../lib/useModalBackHandler';
import type { AccentTheme, ThemeMode } from '../../types';

interface AppearanceModalProps {
  open: boolean;
  onClose: () => void;
}

const THEME_OPTIONS: { id: ThemeMode; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'Set by System' },
];

const ACCENT_OPTIONS: { id: AccentTheme; label: string; color: string }[] = [
  { id: 'aquamarine', label: 'Aquamarine', color: '#10B981' },
  { id: 'azure', label: 'Azure Blue', color: '#0EA5E9' },
  { id: 'lightning', label: 'Lightning', color: '#8B5CF6' },
  { id: 'crimson', label: 'Crimson', color: '#F43F5E' },
  { id: 'sunset', label: 'Sunset', color: '#F97316' },
  { id: 'gold', label: 'Solar Gold', color: '#EAB308' },
];

export function AppearanceModal({ open, onClose }: AppearanceModalProps) {
  const {
    theme,
    amoledMode,
    accentTheme,
    setThemeMode,
    setAmoledMode,
    setAccentTheme,
  } = useSettings();

  useModalBackHandler(open, onClose);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="appearance-modal-title"
        className="relative z-10 w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5"
      >
        <h2
          id="appearance-modal-title"
          className="text-lg font-bold text-slate-900 dark:text-slate-100"
        >
          Appearance
        </h2>

        {/* Theme Radio List */}
        <div role="radiogroup" aria-label="Theme" className="space-y-1">
          {THEME_OPTIONS.map(({ id, label }) => {
            const selected = theme === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setThemeMode(id)}
                className="w-full flex items-center gap-4 px-2 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors text-left"
              >
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    selected
                      ? 'border-emerald-500'
                      : 'border-slate-400 dark:border-slate-500'
                  }`}
                >
                  {selected && (
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  )}
                </span>
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Color Theme Picker */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Color Theme
          </p>
          <div className="grid grid-cols-3 gap-2">
            {ACCENT_OPTIONS.map(({ id, label, color }) => {
              const selected = accentTheme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAccentTheme(id)}
                  className={`flex flex-col items-center gap-1.5 px-2 py-2.5 rounded-2xl border text-xs font-semibold transition-all ${
                    selected
                      ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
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
                  <span className="truncate max-w-full text-[11px]">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* AMOLED Mode Toggle */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              AMOLED Mode
            </p>
            {theme === 'light' && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Applies in Dark or System dark mode
              </p>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={amoledMode}
            aria-label="AMOLED Mode"
            onClick={() => setAmoledMode(!amoledMode)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
              amoledMode ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                amoledMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
