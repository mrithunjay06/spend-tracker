import { useState } from 'react';
import { LogOut, X } from 'lucide-react';
import { useModalBackHandler } from '../../lib/useModalBackHandler';

interface ConfirmLogoutModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export function ConfirmLogoutModal({
  open,
  onClose,
  onConfirm,
}: ConfirmLogoutModalProps) {
  const [submitting, setSubmitting] = useState(false);

  useModalBackHandler(open, onClose);

  if (!open) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-logout-title"
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-5 max-h-[90svh] overflow-y-auto animate-sheet-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 flex items-center justify-center text-rose-500 shrink-0">
              <LogOut size={19} />
            </div>
            <div>
              <h2
                id="confirm-logout-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                Confirm Logout
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Are you sure you want to log out?
              </p>
            </div>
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

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {submitting ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  );
}
