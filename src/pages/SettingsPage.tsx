import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Lock,
  Moon,
  Palette,
  PanelBottom,
  PanelLeft,
  Pencil,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppearanceModal } from '../components/settings/AppearanceModal';
import { ExportCsvModal } from '../components/settings/ExportCsvModal';
import { ThemeModal } from '../components/settings/ThemeModal';
import { CategoryBadge } from '../components/ui/CategoryBadge';
import { IconPicker } from '../components/ui/IconPicker';
import { useSettings } from '../context/SettingsContext';
import { PRESET_CATEGORY_COLORS } from '../lib/icons';
import { usePwaInstall } from '../lib/usePwaInstall';
import type { Category } from '../types';

const CURRENCY_OPTIONS = [
  { symbol: '₹', label: '₹ (INR)' },
  { symbol: '$', label: '$ (USD)' },
  { symbol: '€', label: '€ (EUR)' },
  { symbol: '£', label: '£ (GBP)' },
  { symbol: '¥', label: '¥ (JPY/CNY)' },
  { symbol: 'A$', label: 'A$ (AUD)' },
  { symbol: 'C$', label: 'C$ (CAD)' },
];

const GITHUB_REPO_URL = 'https://github.com/mrithunjay06/spend-tracker';

export function SettingsPage() {
  const {
    settings,
    categories,
    theme,
    amoledMode,
    accentTheme,
    surfaceTheme,
    navigationStyle,
    setNavigationStyle,
    updateSettings,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useSettings();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [showInstallTip, setShowInstallTip] = useState(false);

  // Budget configuration state
  const [weeklyBudget, setWeeklyBudget] = useState(
    String(settings.weekly_budget)
  );
  const [weekStartDay, setWeekStartDay] = useState<0 | 1>(
    settings.week_start_day
  );
  const [currency, setCurrency] = useState(settings.currency);
  const [budgetSaving, setBudgetSaving] = useState(false);
  const [budgetSavedMsg, setBudgetSavedMsg] = useState<string | null>(null);
  const [budgetError, setBudgetError] = useState<string | null>(null);

  // Category manager state
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('tag');
  const [catColor, setCatColor] = useState(PRESET_CATEGORY_COLORS[0]);
  const [catSaving, setCatSaving] = useState(false);
  const [catError, setCatError] = useState<string | null>(null);
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(
    null
  );

  useEffect(() => {
    setWeeklyBudget(String(settings.weekly_budget));
    setWeekStartDay(settings.week_start_day);
    setCurrency(settings.currency);
  }, [settings.weekly_budget, settings.week_start_day, settings.currency]);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setBudgetError(null);
    setBudgetSavedMsg(null);

    const parsed = Number(weeklyBudget);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setBudgetError('Please enter a valid weekly budget amount.');
      return;
    }

    setBudgetSaving(true);
    const { error } = await updateSettings({
      weekly_budget: Math.round(parsed * 100) / 100,
      week_start_day: weekStartDay,
      currency,
    });
    setBudgetSaving(false);

    if (error) {
      setBudgetError(error);
      return;
    }

    setBudgetSavedMsg('Budget settings saved.');
    setTimeout(() => setBudgetSavedMsg(null), 2500);
  };

  const openAddCategory = () => {
    setEditingCat(null);
    setCatName('');
    setCatIcon('tag');
    setCatColor(PRESET_CATEGORY_COLORS[0]);
    setCatError(null);
    setCatFormOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatIcon(cat.icon);
    setCatColor(cat.color);
    setCatError(null);
    setCatFormOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);

    if (!catName.trim()) {
      setCatError('Category name is required.');
      return;
    }

    const normalizedHex = /^#[0-9A-Fa-f]{6}$/.test(catColor.trim())
      ? catColor.trim().toUpperCase()
      : '#64748B';

    setCatSaving(true);
    const res = editingCat
      ? await updateCategory(editingCat.id, {
          name: catName.trim(),
          icon: catIcon,
          color: normalizedHex,
        })
      : await addCategory({
          name: catName.trim(),
          icon: catIcon,
          color: normalizedHex,
        });
    setCatSaving(false);

    if (res.error) {
      setCatError(res.error);
      return;
    }

    setCatFormOpen(false);
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (confirmDeleteCatId !== cat.id) {
      setConfirmDeleteCatId(cat.id);
      return;
    }
    setCatError(null);
    const res = await deleteCategory(cat.id);
    setConfirmDeleteCatId(null);
    if (res.error) {
      setCatError(res.error);
    }
  };

  const handleInstallClick = async () => {
    if (canInstall) {
      await promptInstall();
      return;
    }
    setShowInstallTip((prev) => !prev);
  };

  return (
    <div className="space-y-6 pb-14">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Settings
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Customize your weekly budget, categories, menu style, and app
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft size={14} />
          <span>Profile</span>
        </Link>
      </div>

      {/* Budget Configuration */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Budget Configuration
        </h2>

        {budgetError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {budgetError}
          </div>
        )}

        {budgetSavedMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-1.5">
            <Check size={14} />
            <span>{budgetSavedMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="weekly-budget"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Weekly Budget Limit
              </label>
              <input
                id="weekly-budget"
                type="number"
                min="0"
                step="0.01"
                value={weeklyBudget}
                onChange={(e) => setWeeklyBudget(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="week-start"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Week Start Day
              </label>
              <select
                id="week-start"
                value={weekStartDay}
                onChange={(e) =>
                  setWeekStartDay(Number(e.target.value) === 0 ? 0 : 1)
                }
                className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value={1}>Monday</option>
                <option value={0}>Sunday</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="currency-select"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Currency Symbol
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.symbol} value={opt.symbol}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={budgetSaving}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {budgetSaving ? 'Saving...' : 'Save Budget Settings'}
          </button>
        </form>
      </section>

      {/* Custom Categories Manager */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Categories
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Color-and-icon-coded spending categories
            </p>
          </div>
          <button
            type="button"
            onClick={openAddCategory}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/25 border border-emerald-500/25 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus size={15} />
            <span>Add Category</span>
          </button>
        </div>

        {catError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {catError}
          </div>
        )}

        {catFormOpen && (
          <form
            onSubmit={handleSaveCategory}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {editingCat ? 'Edit Category' : 'New Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCatFormOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <CategoryBadge icon={catIcon} color={catColor} size="lg" />
              <div className="flex-1">
                <label
                  htmlFor="cat-name"
                  className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1"
                >
                  Category Name
                </label>
                <input
                  id="cat-name"
                  type="text"
                  maxLength={32}
                  required
                  placeholder="e.g., Subscriptions"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Icon
              </span>
              <IconPicker
                value={catIcon}
                color={catColor}
                onChange={setCatIcon}
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Color
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_CATEGORY_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select color ${hex}`}
                    onClick={() => setCatColor(hex)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      catColor.toUpperCase() === hex.toUpperCase()
                        ? 'scale-110 border-slate-900 dark:border-white'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}

                <div className="flex items-center gap-1.5 ml-1">
                  <input
                    type="color"
                    aria-label="Custom color picker"
                    value={
                      /^#[0-9A-Fa-f]{6}$/.test(catColor) ? catColor : '#64748B'
                    }
                    onChange={(e) => setCatColor(e.target.value.toUpperCase())}
                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 p-0"
                  />
                  <input
                    type="text"
                    aria-label="Hex color code"
                    maxLength={7}
                    value={catColor}
                    onChange={(e) => setCatColor(e.target.value)}
                    className="w-20 px-2 py-1 text-xs font-mono rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCatFormOpen(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-200/70 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={catSaving}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 whitespace-nowrap"
              >
                {catSaving
                  ? 'Saving...'
                  : editingCat
                    ? 'Save Changes'
                    : 'Create Category'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-3 p-2.5 rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <CategoryBadge icon={cat.icon} color={cat.color} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {cat.name}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    {cat.color}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditCategory(cat)}
                  aria-label={`Edit ${cat.name}`}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                >
                  <Pencil size={15} />
                </button>

                {cat.is_default ? (
                  <span
                    title="Protected fallback category"
                    className="p-2 text-slate-400 dark:text-slate-600"
                  >
                    <Lock size={15} />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    aria-label={`Delete ${cat.name}`}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors ${
                      confirmDeleteCatId === cat.id
                        ? 'bg-rose-600 text-white'
                        : 'text-rose-500 hover:bg-rose-500/15'
                    }`}
                  >
                    <Trash2 size={14} />
                    {confirmDeleteCatId === cat.id && <span>Confirm</span>}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Appearance, Theme, Menu Style & App */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Personalization &amp; App
        </h2>

        {/* Navigation Menu Style Switcher (Bottom Pill vs Side Drawer) */}
        <div className="p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-950/60 space-y-2.5">
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Menu Style
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch between bottom floating pill or left side drawer
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setNavigationStyle('pill')}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                navigationStyle === 'pill'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <PanelBottom size={15} />
              <span>Bottom Pill</span>
            </button>
            <button
              type="button"
              onClick={() => setNavigationStyle('drawer')}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                navigationStyle === 'drawer'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <PanelLeft size={15} />
              <span>Side Drawer</span>
            </button>
          </div>
        </div>

        {/* Section 1: Appearance (Light / Dark / System / AMOLED) */}
        <button
          type="button"
          onClick={() => setAppearanceOpen(true)}
          className="w-full flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-500 shrink-0">
              {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Appearance
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {theme === 'system'
                  ? 'Set by System'
                  : theme === 'dark'
                    ? 'Dark'
                    : 'Light'}
                {amoledMode ? ' · AMOLED Mode' : ''}
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </button>

        {/* Section 2: Theme (Background Tone + Accent Color) */}
        <button
          type="button"
          onClick={() => setThemeOpen(true)}
          className="w-full flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-500 shrink-0">
              <Palette size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {
                  {
                    gray: 'Neutral Gray',
                    blue: 'Midnight Blue',
                    purple: 'Deep Purple',
                    red: 'Velvet Red',
                    green: 'Forest Pine',
                    amber: 'Warm Espresso',
                  }[surfaceTheme]
                }
                {' · '}
                {
                  {
                    aquamarine: 'Aquamarine',
                    azure: 'Azure Blue',
                    lightning: 'Lightning',
                    crimson: 'Crimson',
                    sunset: 'Sunset',
                    gold: 'Solar Gold',
                  }[accentTheme]
                }
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </button>

        {/* Section 3: Export Transactions (CSV) */}
        <button
          type="button"
          onClick={() => setExportOpen(true)}
          className="w-full flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Export CSV
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download transactions for a custom date range
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </button>

        {/* Section 4: Install App & GitHub Repository */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2.5">
          {!isInstalled ? (
            <div>
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/12 hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
              >
                <span className="flex items-center gap-2.5">
                  <Download size={16} className="shrink-0" />
                  <span>Install App</span>
                </span>
                <ChevronRight size={15} className="shrink-0 opacity-70" />
              </button>
              {showInstallTip && (
                <p className="mt-2 px-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Chrome/Edge: tap <strong>⋮</strong> menu →{' '}
                  <strong>Install app</strong> / <strong>Add to Home screen</strong>.
                  iPhone Safari: tap <strong>Share</strong> →{' '}
                  <strong>Add to Home Screen</strong>.
                </p>
              )}
            </div>
          ) : (
            <div className="px-3 py-2 rounded-2xl bg-emerald-500/10 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={16} />
              <span>App Installed</span>
            </div>
          )}

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/70 hover:bg-slate-200/80 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              <svg
                className="w-4 h-4 fill-current shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              <span>GitHub Repository</span>
            </span>
            <ExternalLink size={14} className="text-slate-400 shrink-0" />
          </a>
        </div>
      </section>

      <AppearanceModal
        open={appearanceOpen}
        onClose={() => setAppearanceOpen(false)}
      />

      <ThemeModal
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
      />

      <ExportCsvModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
