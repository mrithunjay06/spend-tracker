import React, { useEffect, useRef, useState } from 'react';
import { Banknote, CreditCard, EyeOff, Smartphone, Trash2, X } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { getTodayISO } from '../../lib/dateUtils';
import { getCategoryIcon } from '../../lib/icons';
import { useModalBackHandler } from '../../lib/useModalBackHandler';
import { PAYMENT_MODES, type PaymentMode, type Transaction } from '../../types';

interface TransactionModalProps {
  open: boolean;
  editingTransaction: Transaction | null;
  onClose: () => void;
}

export function TransactionModal({
  open,
  editingTransaction,
  onClose,
}: TransactionModalProps) {
  const {
    categories,
    settings,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useSettings();

  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amountInputRef = useRef<HTMLInputElement>(null);

  useModalBackHandler(open, onClose);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmDelete(false);

    if (editingTransaction) {
      setAmount(String(editingTransaction.amount));
      setCategoryId(
        editingTransaction.category_id ?? categories[0]?.id ?? ''
      );
      setPaymentMode(editingTransaction.payment_mode ?? 'UPI');
      setIsAnonymous(Boolean(editingTransaction.is_anonymous));
      setNote(editingTransaction.note ?? '');
      setDate(editingTransaction.transaction_date);
    } else {
      setAmount('');
      setCategoryId(categories[0]?.id ?? '');
      setPaymentMode('UPI');
      setIsAnonymous(false);
      setNote('');
      setDate(getTodayISO());
    }

    const timer = setTimeout(() => {
      amountInputRef.current?.focus();
    }, 60);

    return () => clearTimeout(timer);
  }, [open, editingTransaction, categories]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter an amount greater than 0.');
      return;
    }

    if (!date) {
      setError('Please select a valid date.');
      return;
    }

    setSaving(true);
    const payload = {
      amount: Math.round(parsedAmount * 100) / 100,
      category_id: categoryId || null,
      note,
      payment_mode: paymentMode,
      is_anonymous: isAnonymous,
      transaction_date: date,
    };

    const res = editingTransaction
      ? await updateTransaction(editingTransaction.id, payload)
      : await addTransaction(payload);

    setSaving(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    onClose();
  };

  const handleDelete = async () => {
    if (!editingTransaction) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSaving(true);
    const res = await deleteTransaction(editingTransaction.id);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-modal-title"
        className="relative z-10 w-full sm:max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92svh] flex flex-col animate-sheet-in"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2
            id="tx-modal-title"
            className="text-base font-bold text-slate-900 dark:text-slate-100"
          >
            {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-5 overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
              {error}
            </div>
          )}

          {/* Amount Input */}
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2"
            >
              Amount
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-2xl font-bold text-slate-400 dark:text-slate-500 select-none">
                {settings.currency}
              </span>
              <input
                ref={amountInputRef}
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3.5 text-3xl font-bold tabular-nums rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Category
            </span>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => {
                const Icon = getCategoryIcon(cat.icon);
                const selected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`flex items-center gap-2 px-2.5 py-2.5 rounded-xl text-xs font-semibold transition-colors text-left whitespace-nowrap ${
                      selected
                        ? 'shadow-sm'
                        : 'bg-slate-50/80 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                    style={
                      selected
                        ? {
                            backgroundColor: `${cat.color}28`,
                            color: cat.color,
                          }
                        : undefined
                    }
                  >
                    <Icon size={15} className="shrink-0" style={{ color: cat.color }} />
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Mode 3-Pill Selector */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Payment Mode
            </span>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              {PAYMENT_MODES.map((mode) => {
                const active = paymentMode === mode;
                const ModeIcon =
                  mode === 'UPI'
                    ? Smartphone
                    : mode === 'Cash'
                      ? Banknote
                      : CreditCard;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <ModeIcon size={14} />
                    <span>{mode}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Note & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tx-note"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Note (optional)
              </label>
              <input
                id="tx-note"
                type="text"
                maxLength={80}
                placeholder="e.g., Lunch, Metro card"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Anonymous Spending Toggle */}
          <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="flex items-start gap-2.5 min-w-0">
              <EyeOff
                size={16}
                className={`mt-0.5 shrink-0 ${
                  isAnonymous
                    ? 'text-violet-500'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Anonymous Spending
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Track separately — won&apos;t affect your weekly budget
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isAnonymous}
              aria-label="Anonymous Spending"
              onClick={() => setIsAnonymous((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                isAnonymous ? 'bg-violet-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                  isAnonymous ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2.5 pt-2">
            {editingTransaction && (
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  confirmDelete
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 border border-rose-500/20'
                }`}
              >
                <Trash2 size={16} />
                <span>{confirmDelete ? 'Confirm' : 'Delete'}</span>
              </button>
            )}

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
              className="flex-[1.4] px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 transition-colors shadow-sm shadow-emerald-600/20 whitespace-nowrap"
            >
              {saving
                ? 'Saving...'
                : editingTransaction
                  ? 'Update'
                  : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
