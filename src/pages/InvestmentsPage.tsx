import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  ChevronRight,
  Coins,
  Landmark,
  Layers,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { formatCurrency, formatShortDate, getTodayISO } from '../lib/dateUtils';
import { useModalBackHandler } from '../lib/useModalBackHandler';
import type { Investment, InvestmentEntry } from '../types';

const SCHEME_CATEGORIES: Array<{
  label: string;
  color: string;
}> = [
  { label: 'Mutual Fund', color: '#10B981' },
  { label: 'SIP', color: '#0EA5E9' },
  { label: 'Stocks', color: '#8B5CF6' },
  { label: 'FD / PPF', color: '#3B82F6' },
  { label: 'Gold', color: '#F59E0B' },
  { label: 'Crypto', color: '#EC4899' },
  { label: 'Other', color: '#64748B' },
];

function getSchemeStyle(category: string) {
  return (
    SCHEME_CATEGORIES.find((c) => c.label === category) ??
    SCHEME_CATEGORIES[SCHEME_CATEGORIES.length - 1]
  );
}

function SchemeCategoryIcon({
  category,
  size = 18,
}: {
  category: string;
  size?: number;
}) {
  if (category === 'FD / PPF') return <Landmark size={size} />;
  if (category === 'Gold') return <Coins size={size} />;
  if (category === 'Other') return <Layers size={size} />;
  return <TrendingUp size={size} />;
}

export function InvestmentsPage() {
  const {
    settings,
    investments,
    investmentEntries,
    investmentsTableReady,
    dataLoading,
    addInvestment,
    updateInvestment,
    deleteInvestment,
    addInvestmentEntry,
    deleteInvestmentEntry,
  } = useSettings();

  // Add / Edit scheme modal state
  const [schemeModalOpen, setSchemeModalOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState<Investment | null>(null);
  const [schemeName, setSchemeName] = useState('');
  const [schemeCategory, setSchemeCategory] = useState('Mutual Fund');
  const [schemeNote, setSchemeNote] = useState('');
  const [schemeSaving, setSchemeSaving] = useState(false);
  const [schemeError, setSchemeError] = useState<string | null>(null);

  // Selected scheme detail & contribution history modal state
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);
  const [entryAmount, setEntryAmount] = useState('');
  const [entryDate, setEntryDate] = useState(getTodayISO());
  const [entryNote, setEntryNote] = useState('');
  const [entrySaving, setEntrySaving] = useState(false);
  const [entryError, setEntryError] = useState<string | null>(null);
  const [confirmDeleteScheme, setConfirmDeleteScheme] = useState(false);

  const selectedScheme = useMemo(
    () => investments.find((inv) => inv.id === selectedSchemeId) ?? null,
    [investments, selectedSchemeId]
  );

  const closeSchemeModal = () => {
    setSchemeModalOpen(false);
    setEditingScheme(null);
    setSchemeError(null);
  };

  const closeDetailModal = () => {
    setSelectedSchemeId(null);
    setConfirmDeleteScheme(false);
    setEntryError(null);
  };

  useModalBackHandler(schemeModalOpen, closeSchemeModal);
  useModalBackHandler(Boolean(selectedScheme), closeDetailModal);

  // Precompute totals & sorted history per scheme
  const portfolioData = useMemo(() => {
    const entriesByScheme = new Map<string, InvestmentEntry[]>();
    const totalByScheme = new Map<string, number>();
    let grandTotal = 0;

    for (const entry of investmentEntries) {
      const list = entriesByScheme.get(entry.investment_id) ?? [];
      list.push(entry);
      entriesByScheme.set(entry.investment_id, list);

      const prev = totalByScheme.get(entry.investment_id) ?? 0;
      totalByScheme.set(entry.investment_id, prev + Number(entry.amount));
      grandTotal += Number(entry.amount);
    }

    for (const [id, list] of entriesByScheme.entries()) {
      list.sort((a, b) => {
        const byDate = b.invested_date.localeCompare(a.invested_date);
        if (byDate !== 0) return byDate;
        return (b.created_at ?? '').localeCompare(a.created_at ?? '');
      });
      entriesByScheme.set(id, list);
    }

    return {
      entriesByScheme,
      totalByScheme,
      grandTotal,
      totalContributions: investmentEntries.length,
    };
  }, [investmentEntries]);

  const selectedEntries = useMemo(() => {
    if (!selectedScheme) return [];
    return portfolioData.entriesByScheme.get(selectedScheme.id) ?? [];
  }, [selectedScheme, portfolioData]);

  const selectedTotal = selectedScheme
    ? portfolioData.totalByScheme.get(selectedScheme.id) ?? 0
    : 0;

  const openAddSchemeModal = () => {
    setEditingScheme(null);
    setSchemeName('');
    setSchemeCategory('Mutual Fund');
    setSchemeNote('');
    setSchemeError(null);
    setSchemeModalOpen(true);
  };

  const openEditSchemeModal = (scheme: Investment) => {
    setEditingScheme(scheme);
    setSchemeName(scheme.name);
    setSchemeCategory(scheme.category || 'Mutual Fund');
    setSchemeNote(scheme.note || '');
    setSchemeError(null);
    setSchemeModalOpen(true);
  };

  const handleSaveScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = schemeName.trim();
    if (!trimmed) {
      setSchemeError('Please enter a scheme or investment name.');
      return;
    }

    setSchemeSaving(true);
    setSchemeError(null);

    if (editingScheme) {
      const { error } = await updateInvestment(editingScheme.id, {
        name: trimmed,
        category: schemeCategory,
        note: schemeNote,
      });
      setSchemeSaving(false);
      if (error) {
        setSchemeError(error);
        return;
      }
      closeSchemeModal();
    } else {
      const { data, error } = await addInvestment({
        name: trimmed,
        category: schemeCategory,
        note: schemeNote,
      });
      setSchemeSaving(false);
      if (error) {
        setSchemeError(error);
        return;
      }
      closeSchemeModal();
      if (data) {
        setEntryAmount('');
        setEntryDate(getTodayISO());
        setEntryNote('');
        setSelectedSchemeId(data.id);
      }
    }
  };

  const handleSelectScheme = (schemeId: string) => {
    setEntryAmount('');
    setEntryDate(getTodayISO());
    setEntryNote('');
    setEntryError(null);
    setConfirmDeleteScheme(false);
    setSelectedSchemeId(schemeId);
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedScheme) return;

    const parsed = parseFloat(entryAmount);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setEntryError('Enter an amount greater than 0.');
      return;
    }

    setEntrySaving(true);
    setEntryError(null);

    const { error } = await addInvestmentEntry({
      investment_id: selectedScheme.id,
      amount: Math.round(parsed * 100) / 100,
      invested_date: entryDate || getTodayISO(),
      note: entryNote,
    });

    setEntrySaving(false);
    if (error) {
      setEntryError(error);
      return;
    }

    setEntryAmount('');
    setEntryNote('');
  };

  const handleDeleteScheme = async () => {
    if (!selectedScheme) return;
    const { error } = await deleteInvestment(selectedScheme.id);
    if (error) {
      setEntryError(error);
      return;
    }
    closeDetailModal();
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Wealth &amp; Portfolio
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            Investments
          </h1>
        </div>

        <button
          type="button"
          onClick={openAddSchemeModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-sm font-semibold shadow-sm transition-[transform,background-color] duration-150 shrink-0 whitespace-nowrap"
        >
          <Plus size={16} strokeWidth={2.4} />
          <span>Add Scheme</span>
        </button>
      </div>

      {/* Schema migration notice if investments tables aren't created yet */}
      {!investmentsTableReady && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-500/12 text-amber-700 dark:text-amber-300 text-xs sm:text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Database setup required for Investments</p>
            <p className="text-xs opacity-90 mt-0.5">
              Run the new <code className="font-mono">investments</code> and{' '}
              <code className="font-mono">investment_entries</code> SQL statements from{' '}
              <code className="font-mono">supabase/schema.sql</code> in your Supabase SQL Editor, then reload.
            </p>
          </div>
        </div>
      )}

      {/* Portfolio Hero Card */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4 eased-hero-glow">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Invested
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-slate-100 mt-1">
              {formatCurrency(portfolioData.grandTotal, settings.currency)}
            </p>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Active Schemes
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {investments.length}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Contributions Logged
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
              {portfolioData.totalContributions}
            </p>
          </div>
        </div>
      </section>

      {/* Schemes List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Your Schemes
          </h2>
          {investments.length > 0 && (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Tap a scheme for history
            </span>
          )}
        </div>

        {dataLoading && investments.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading investments...
          </div>
        ) : investments.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/12 text-emerald-500 flex items-center justify-center mx-auto">
              <TrendingUp size={22} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No investment schemes yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Track SIPs, mutual funds, stocks, gold, or FDs and log every deposit over time.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddSchemeModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <Plus size={14} />
              <span>Create First Scheme</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {investments.map((scheme) => {
              const entries = portfolioData.entriesByScheme.get(scheme.id) ?? [];
              const total = portfolioData.totalByScheme.get(scheme.id) ?? 0;
              const style = getSchemeStyle(scheme.category);
              const latestEntry = entries[0];

              return (
                <button
                  key={scheme.id}
                  type="button"
                  onClick={() => handleSelectScheme(scheme.id)}
                  className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 active:scale-[0.99] transition-[transform,background-color] duration-150 text-left shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${style.color}20`,
                        color: style.color,
                      }}
                    >
                      <SchemeCategoryIcon category={scheme.category} size={19} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                          {scheme.name}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span
                          className="font-semibold"
                          style={{ color: style.color }}
                        >
                          {scheme.category}
                        </span>
                        <span>·</span>
                        <span>
                          {entries.length}{' '}
                          {entries.length === 1 ? 'deposit' : 'deposits'}
                        </span>
                        {latestEntry && (
                          <>
                            <span>·</span>
                            <span>
                              Last {formatShortDate(latestEntry.invested_date)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-base font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                      {formatCurrency(total, settings.currency)}
                    </span>
                    <ChevronRight
                      size={16}
                      className="text-slate-400 dark:text-slate-500"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Add / Edit Scheme Modal */}
      {schemeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center eased-scrim p-0 sm:p-4"
          onClick={closeSchemeModal}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90svh] overflow-y-auto animate-sheet-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {editingScheme ? 'Edit Scheme' : 'New Investment Scheme'}
              </h2>
              <button
                type="button"
                onClick={closeSchemeModal}
                aria-label="Close modal"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {schemeError && (
              <div className="p-3 rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400 text-xs font-medium">
                {schemeError}
              </div>
            )}

            <form onSubmit={handleSaveScheme} className="space-y-4">
              <div>
                <label
                  htmlFor="scheme-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Scheme Name
                </label>
                <input
                  id="scheme-name"
                  type="text"
                  maxLength={60}
                  required
                  placeholder="e.g., Nifty 50 Index Fund, PPF, Sovereign Gold"
                  value={schemeName}
                  onChange={(e) => setSchemeName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Type
                </span>
                <div className="flex flex-wrap gap-2">
                  {SCHEME_CATEGORIES.map(({ label, color }) => {
                    const active = schemeCategory === label;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setSchemeCategory(label)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: `${color}25`,
                                color,
                              }
                            : undefined
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="scheme-note"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Notes (optional)
                </label>
                <input
                  id="scheme-note"
                  type="text"
                  maxLength={100}
                  placeholder="e.g., Monthly ₹2,000 SIP on 5th"
                  value={schemeNote}
                  onChange={(e) => setSchemeNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={schemeSaving}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm shadow-sm transition-colors whitespace-nowrap"
              >
                {schemeSaving
                  ? 'Saving...'
                  : editingScheme
                    ? 'Save Changes'
                    : 'Create Scheme'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Scheme Detail & History Modal */}
      {selectedScheme && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center eased-scrim p-0 sm:p-4"
          onClick={closeDetailModal}
        >
          <div
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92svh] overflow-y-auto animate-sheet-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `${getSchemeStyle(selectedScheme.category).color}20`,
                    color: getSchemeStyle(selectedScheme.category).color,
                  }}
                >
                  <SchemeCategoryIcon category={selectedScheme.category} size={20} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                    {selectedScheme.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedScheme.category}
                    {selectedScheme.note ? ` · ${selectedScheme.note}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditSchemeModal(selectedScheme)}
                  aria-label="Edit scheme"
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={closeDetailModal}
                  aria-label="Close scheme details"
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Total Invested Highlight */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Invested in Scheme
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {formatCurrency(selectedTotal, settings.currency)}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 tabular-nums">
                {selectedEntries.length}{' '}
                {selectedEntries.length === 1 ? 'entry' : 'entries'}
              </span>
            </div>

            {/* Add Contribution Form */}
            <form
              onSubmit={handleAddEntry}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 space-y-3"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Add Money to Scheme
              </p>

              {entryError && (
                <div className="p-2.5 rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400 text-xs font-medium">
                  {entryError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-sm font-bold text-slate-400">
                    {settings.currency}
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="Amount"
                    value={entryAmount}
                    onChange={(e) => setEntryAmount(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-sm font-bold tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="relative flex items-center">
                  <Calendar
                    size={14}
                    className="absolute left-3 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="date"
                    required
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={80}
                  placeholder="Optional note (e.g., March SIP)"
                  value={entryNote}
                  onChange={(e) => setEntryNote(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  disabled={entrySaving}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap"
                >
                  <Plus size={14} />
                  <span>{entrySaving ? 'Adding...' : 'Add'}</span>
                </button>
              </div>
            </form>

            {/* Contribution History */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Investment History
              </h3>

              {selectedEntries.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                  No deposits recorded yet. Use the form above to log your first contribution.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                          +{formatCurrency(entry.amount, settings.currency)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {new Date(entry.invested_date + 'T00:00:00').toLocaleDateString(
                            'en-US',
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            }
                          )}
                          {entry.note ? ` · ${entry.note}` : ''}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteInvestmentEntry(entry.id)}
                        aria-label="Delete deposit entry"
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Delete Scheme */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
              {!confirmDeleteScheme ? (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteScheme(true)}
                  className="text-xs font-semibold text-rose-500 hover:text-rose-400 inline-flex items-center gap-1.5 py-1.5 px-2 rounded-lg hover:bg-rose-500/10 transition-colors whitespace-nowrap"
                >
                  <Trash2 size={13} />
                  <span>Delete Scheme</span>
                </button>
              ) : (
                <div className="w-full flex items-center justify-between gap-2 bg-rose-500/10 px-3 py-2 rounded-xl">
                  <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    Delete scheme &amp; all entries?
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteScheme(false)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 whitespace-nowrap"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteScheme}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 whitespace-nowrap"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
