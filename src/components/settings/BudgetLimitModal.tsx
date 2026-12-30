import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useModalBackHandler } from '../../lib/useModalBackHandler';

interface BudgetLimitModalProps {
  open: boolean;
  onClose: () => void;
}

export function BudgetLimitModal({ open, onClose }: BudgetLimitModalProps) {
  const { settings, updateSettings } = useSettings();
  const [limitValue, setLimitValue] = useState(String(settings.weekly_budget));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useModalBackHandler(open, onClose);

  useEffect(() => {
    if (!open) return;
    setLimitValue(String(settings.weekly_budget));
    setError(null);
    const timer = setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 60);
    return () => clearTimeout(timer);
  }, [open, settings.weekly_budget]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = Number(limitValue);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setError('Please enter a valid budget amount.');
      return;
    }

    setSaving(true);
    const { error: saveErr } = await updateSettings({
      weekly_budget: Math.round(parsed * 100) / 100,
    });
    setSaving(false);

    if (saveErr) {
      setError(saveErr);
      return;
    }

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
        aria-labelledby="budget-limit-modal-title"
        className="relative z-10 w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4 animate-sheet-in"
      >
        <div className="flex items-center justify-between">
          <h2
            id="budget-limit-modal-title"
            className="text-base font-bold text-slate-900 dark:text-slate-100"
          >
            Change Weekly Limit
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative flex items-center">
            <span className="absolute left-4 text-2xl font-bold text-slate-400 dark:text-slate-500 select-none">
              {settings.currency}
            </span>
            <input
              ref={inputRef}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              required
              value={limitValue}
              onChange={(e) => setLimitValue(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-2xl font-bold tabular-nums rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {saving ? 'Saving...' : 'Save Limit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
