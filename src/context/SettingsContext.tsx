import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from './AuthContext';
import type {
  AccentTheme,
  Category,
  Investment,
  InvestmentEntry,
  InvestmentEntryInput,
  InvestmentInput,
  NavigationStyle,
  PaymentMode,
  SurfaceTheme,
  ThemeMode,
  Transaction,
  TransactionInput,
  UserSettings,
} from '../types';

function normalizePaymentMode(mode: unknown): PaymentMode {
  return mode === 'Cash' || mode === 'Card' ? mode : 'UPI';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeTransaction(row: any): Transaction {
  return {
    ...row,
    amount: Number(row.amount),
    note: row.note ?? '',
    payment_mode: normalizePaymentMode(row.payment_mode),
    is_anonymous: Boolean(row.is_anonymous),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeInvestment(row: any): Investment {
  return {
    ...row,
    name: row.name ?? '',
    category: row.category || 'Mutual Fund',
    note: row.note ?? '',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeInvestmentEntry(row: any): InvestmentEntry {
  return {
    ...row,
    amount: Number(row.amount),
    note: row.note ?? '',
  };
}

const THEME_STORAGE_KEY = 'spend_tracker_theme';
const AMOLED_STORAGE_KEY = 'spend_tracker_amoled';
const ACCENT_STORAGE_KEY = 'spend_tracker_accent';
const SURFACE_STORAGE_KEY = 'spend_tracker_surface';
const NAV_STYLE_STORAGE_KEY = 'spend_tracker_nav_style';

const DEFAULT_CATEGORIES_SEED = [
  { name: 'Food', icon: 'utensils', color: '#F97316', is_default: false },
  { name: 'Travel', icon: 'car', color: '#3B82F6', is_default: false },
  { name: 'Grocery', icon: 'shopping-cart', color: '#10B981', is_default: false },
  { name: 'Entertainment', icon: 'film', color: '#8B5CF6', is_default: false },
  { name: 'Bills', icon: 'receipt', color: '#EF4444', is_default: false },
  { name: 'Other', icon: 'tag', color: '#64748B', is_default: true },
];

const DEFAULT_SETTINGS: Omit<UserSettings, 'user_id'> = {
  weekly_budget: 2000,
  week_start_day: 1,
  currency: '₹',
  theme: 'dark',
};

interface SettingsContextValue {
  settings: UserSettings;
  categories: Category[];
  transactions: Transaction[];
  investments: Investment[];
  investmentEntries: InvestmentEntry[];
  investmentsTableReady: boolean;
  dataLoading: boolean;
  dataError: string | null;
  theme: ThemeMode;
  amoledMode: boolean;
  accentTheme: AccentTheme;
  surfaceTheme: SurfaceTheme;
  navigationStyle: NavigationStyle;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  setAmoledMode: (enabled: boolean) => void;
  setAccentTheme: (accent: AccentTheme) => void;
  setSurfaceTheme: (surface: SurfaceTheme) => void;
  setNavigationStyle: (style: NavigationStyle) => void;
  toggleTheme: () => Promise<void>;
  updateSettings: (
    updates: Partial<Pick<UserSettings, 'weekly_budget' | 'week_start_day' | 'currency' | 'theme'>>
  ) => Promise<{ error: string | null }>;
  addCategory: (input: {
    name: string;
    icon: string;
    color: string;
  }) => Promise<{ error: string | null }>;
  updateCategory: (
    id: string,
    input: { name: string; icon: string; color: string }
  ) => Promise<{ error: string | null }>;
  deleteCategory: (id: string) => Promise<{ error: string | null }>;
  addTransaction: (input: TransactionInput) => Promise<{ error: string | null }>;
  updateTransaction: (
    id: string,
    input: TransactionInput
  ) => Promise<{ error: string | null }>;
  deleteTransaction: (id: string) => Promise<{ error: string | null }>;
  addInvestment: (
    input: InvestmentInput
  ) => Promise<{ data?: Investment; error: string | null }>;
  updateInvestment: (
    id: string,
    input: InvestmentInput
  ) => Promise<{ error: string | null }>;
  deleteInvestment: (id: string) => Promise<{ error: string | null }>;
  addInvestmentEntry: (
    input: InvestmentEntryInput
  ) => Promise<{ error: string | null }>;
  deleteInvestmentEntry: (id: string) => Promise<{ error: string | null }>;
  refreshData: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

function normalizeTheme(value: unknown): ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system'
    ? value
    : 'dark';
}

function getInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

function getInitialAmoled(): boolean {
  try {
    return localStorage.getItem(AMOLED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function getInitialAccent(): AccentTheme {
  try {
    const stored = localStorage.getItem(ACCENT_STORAGE_KEY);
    if (
      stored === 'aquamarine' ||
      stored === 'azure' ||
      stored === 'lightning' ||
      stored === 'crimson' ||
      stored === 'sunset' ||
      stored === 'gold'
    ) {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 'aquamarine';
}

function getInitialSurface(): SurfaceTheme {
  try {
    const stored = localStorage.getItem(SURFACE_STORAGE_KEY);
    if (
      stored === 'gray' ||
      stored === 'blue' ||
      stored === 'purple' ||
      stored === 'red' ||
      stored === 'green' ||
      stored === 'amber'
    ) {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 'gray';
}

function getInitialNavStyle(): NavigationStyle {
  try {
    const stored = localStorage.getItem(NAV_STYLE_STORAGE_KEY);
    if (stored === 'pill' || stored === 'drawer') {
      return stored;
    }
  } catch {
    // Ignore storage errors
  }
  return 'pill';
}

function resolveDarkMode(mode: ThemeMode): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

function applyThemeToDom(
  mode: ThemeMode,
  amoled: boolean,
  accent: AccentTheme,
  surface: SurfaceTheme
) {
  const root = document.documentElement;
  const isDark = resolveDarkMode(mode);

  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  if (isDark && amoled) {
    root.classList.add('amoled');
  } else {
    root.classList.remove('amoled');
  }

  root.dataset.accent = accent;
  root.dataset.surface = surface;

  const metaThemeColor: Record<SurfaceTheme, string> = {
    gray: '#0f0f0f',
    blue: '#080e16',
    purple: '#0d0915',
    red: '#15080b',
    green: '#08150f',
    amber: '#151009',
  };

  const lightMetaColor: Record<SurfaceTheme, string> = {
    gray: '#f5f5f5',
    blue: '#f2f4f8',
    purple: '#f4f2f8',
    red: '#f8f2f3',
    green: '#f2f8f5',
    amber: '#f8f5f2',
  };

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute(
      'content',
      isDark ? (amoled ? '#000000' : metaThemeColor[surface]) : lightMetaColor[surface]
    );
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
    localStorage.setItem(AMOLED_STORAGE_KEY, String(amoled));
    localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    localStorage.setItem(SURFACE_STORAGE_KEY, surface);
  } catch {
    // Ignore storage errors
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [amoledMode, setAmoledState] = useState<boolean>(() =>
    getInitialAmoled()
  );
  const [accentTheme, setAccentState] = useState<AccentTheme>(() =>
    getInitialAccent()
  );
  const [surfaceTheme, setSurfaceState] = useState<SurfaceTheme>(() =>
    getInitialSurface()
  );
  const [navigationStyle, setNavigationStyleState] = useState<NavigationStyle>(
    () => getInitialNavStyle()
  );
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());

  useEffect(() => {
    applyThemeToDom(theme, amoledMode, accentTheme, surfaceTheme);
  }, [theme, amoledMode, accentTheme, surfaceTheme]);

  const [settings, setSettings] = useState<UserSettings>({
    user_id: '',
    ...DEFAULT_SETTINGS,
    theme,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [investmentEntries, setInvestmentEntries] = useState<InvestmentEntry[]>([]);
  const [investmentsTableReady, setInvestmentsTableReady] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const loadUserData = useCallback(async () => {
    if (!supabase || !user) {
      setCategories([]);
      setTransactions([]);
      setInvestments([]);
      setInvestmentEntries([]);
      setDataError(null);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    setDataError(null);

    try {
      // 1. Fetch or seed user_settings
      let { data: settingsRow, error: settingsErr } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (settingsErr) throw settingsErr;

      if (!settingsRow) {
        const { data: insertedSettings, error: insertSettingsErr } = await supabase
          .from('user_settings')
          .upsert(
            {
              user_id: user.id,
              ...DEFAULT_SETTINGS,
              theme,
            },
            { onConflict: 'user_id' }
          )
          .select('*')
          .single();

        if (insertSettingsErr) throw insertSettingsErr;
        settingsRow = insertedSettings;
      }

      const normalizedSettings: UserSettings = {
        user_id: settingsRow.user_id,
        weekly_budget: Number(settingsRow.weekly_budget),
        week_start_day: Number(settingsRow.week_start_day) === 0 ? 0 : 1,
        currency: settingsRow.currency || '₹',
        theme: normalizeTheme(settingsRow.theme),
        updated_at: settingsRow.updated_at,
      };
      setSettings(normalizedSettings);
      setTheme(normalizedSettings.theme);

      // 2. Fetch or seed default categories
      let { data: categoryRows, error: catErr } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (catErr) throw catErr;

      if (!categoryRows || categoryRows.length === 0) {
        const seedRows = DEFAULT_CATEGORIES_SEED.map((c) => ({
          ...c,
          user_id: user.id,
        }));
        const { data: seededCats, error: seedErr } = await supabase
          .from('categories')
          .insert(seedRows)
          .select('*');

        if (seedErr) throw seedErr;
        categoryRows = seededCats ?? [];
      }

      setCategories(categoryRows);

      // 3. Fetch transactions
      const { data: txRows, error: txErr } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (txErr) throw txErr;

      setTransactions((txRows ?? []).map(normalizeTransaction));

      // 4. Fetch investments & contribution entries (non-fatal if SQL not applied yet)
      const [invRes, entriesRes] = await Promise.all([
        supabase
          .from('investments')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('investment_entries')
          .select('*')
          .eq('user_id', user.id)
          .order('invested_date', { ascending: false })
          .order('created_at', { ascending: false }),
      ]);

      if (invRes.error || entriesRes.error) {
        const errCode = invRes.error?.code || entriesRes.error?.code || '';
        const errMsg = invRes.error?.message || entriesRes.error?.message || '';
        if (
          errCode === '42P01' ||
          errCode === 'PGRST205' ||
          errMsg.toLowerCase().includes('investments')
        ) {
          setInvestmentsTableReady(false);
          setInvestments([]);
          setInvestmentEntries([]);
        } else {
          throw invRes.error || entriesRes.error;
        }
      } else {
        setInvestmentsTableReady(true);
        setInvestments((invRes.data ?? []).map(normalizeInvestment));
        setInvestmentEntries((entriesRes.data ?? []).map(normalizeInvestmentEntry));
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to load your data. Please verify the Supabase schema is applied.';
      setDataError(msg);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    if (theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () =>
      applyThemeToDom('system', amoledMode, accentTheme, surfaceTheme);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [theme, amoledMode, accentTheme, surfaceTheme]);

  const updateSettings = async (
    updates: Partial<Pick<UserSettings, 'weekly_budget' | 'week_start_day' | 'currency' | 'theme'>>
  ) => {
    if (updates.theme) {
      setTheme(updates.theme);
    }

    if (!supabase || !user) {
      setSettings((prev) => ({ ...prev, ...updates }));
      return { error: null };
    }

    const payload = {
      user_id: user.id,
      weekly_budget: updates.weekly_budget ?? settings.weekly_budget,
      week_start_day: updates.week_start_day ?? settings.week_start_day,
      currency: updates.currency ?? settings.currency,
      theme: updates.theme ?? settings.theme,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('user_settings')
      .upsert(payload, { onConflict: 'user_id' })
      .select('*')
      .single();

    if (error) return { error: error.message };

    setSettings({
      user_id: data.user_id,
      weekly_budget: Number(data.weekly_budget),
      week_start_day: Number(data.week_start_day) === 0 ? 0 : 1,
      currency: data.currency,
      theme: normalizeTheme(data.theme),
      updated_at: data.updated_at,
    });
    return { error: null };
  };

  const setThemeMode = async (mode: ThemeMode) => {
    await updateSettings({ theme: mode });
  };

  const setAmoledMode = (enabled: boolean) => {
    setAmoledState(enabled);
  };

  const setAccentTheme = (accent: AccentTheme) => {
    setAccentState(accent);
  };

  const setSurfaceTheme = (surface: SurfaceTheme) => {
    setSurfaceState(surface);
  };

  const setNavigationStyle = (style: NavigationStyle) => {
    setNavigationStyleState(style);
    try {
      localStorage.setItem(NAV_STYLE_STORAGE_KEY, style);
    } catch {
      // Ignore storage errors
    }
  };

  const toggleTheme = async () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    await updateSettings({ theme: nextTheme });
  };

  const addCategory = async (input: { name: string; icon: string; color: string }) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { data, error } = await supabase
      .from('categories')
      .insert({
        user_id: user.id,
        name: input.name.trim(),
        icon: input.icon,
        color: input.color,
        is_default: false,
      })
      .select('*')
      .single();

    if (error) return { error: error.message };
    setCategories((prev) => [...prev, data]);
    return { error: null };
  };

  const updateCategory = async (
    id: string,
    input: { name: string; icon: string; color: string }
  ) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { data, error } = await supabase
      .from('categories')
      .update({
        name: input.name.trim(),
        icon: input.icon,
        color: input.color,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .single();

    if (error) return { error: error.message };
    setCategories((prev) => prev.map((c) => (c.id === id ? data : c)));
    return { error: null };
  };

  const deleteCategory = async (id: string) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const target = categories.find((c) => c.id === id);
    if (!target) return { error: 'Category not found.' };
    if (target.is_default) {
      return { error: 'The default fallback category cannot be deleted.' };
    }

    // Find fallback "Other" category (prefer is_default, then name 'Other')
    const existingFallback =
      categories.find((c) => c.is_default && c.id !== id) ??
      categories.find((c) => c.name.toLowerCase() === 'other' && c.id !== id);

    let fallbackId = existingFallback?.id;

    // Ensure a fallback exists before deleting
    if (!fallbackId) {
      const { data: createdOther, error: createErr } = await supabase
        .from('categories')
        .insert({
          user_id: user.id,
          name: 'Other',
          icon: 'tag',
          color: '#64748B',
          is_default: true,
        })
        .select('*')
        .single();
      if (createErr || !createdOther) {
        return { error: createErr?.message ?? 'Failed to create fallback category.' };
      }
      fallbackId = String(createdOther.id);
      setCategories((prev) => [...prev, createdOther as Category]);
    }

    // Reassign existing transactions to fallback "Other"
    const { error: reassignErr } = await supabase
      .from('transactions')
      .update({ category_id: fallbackId })
      .eq('user_id', user.id)
      .eq('category_id', id);

    if (reassignErr) return { error: reassignErr.message };

    const { error: delErr } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (delErr) return { error: delErr.message };

    setTransactions((prev) =>
      prev.map((tx) =>
        tx.category_id === id ? { ...tx, category_id: fallbackId } : tx
      )
    );
    setCategories((prev) => prev.filter((c) => c.id !== id));
    return { error: null };
  };

  const addTransaction = async (input: TransactionInput) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: user.id,
        category_id: input.category_id,
        amount: input.amount,
        note: input.note.trim(),
        payment_mode: input.payment_mode,
        is_anonymous: Boolean(input.is_anonymous),
        transaction_date: input.transaction_date,
      })
      .select('*')
      .single();

    if (error) return { error: error.message };

    const normalized = normalizeTransaction(data);

    setTransactions((prev) =>
      [normalized, ...prev].sort((a, b) =>
        b.transaction_date.localeCompare(a.transaction_date)
      )
    );
    return { error: null };
  };

  const updateTransaction = async (id: string, input: TransactionInput) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { data, error } = await supabase
      .from('transactions')
      .update({
        category_id: input.category_id,
        amount: input.amount,
        note: input.note.trim(),
        payment_mode: input.payment_mode,
        is_anonymous: Boolean(input.is_anonymous),
        transaction_date: input.transaction_date,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .single();

    if (error) return { error: error.message };

    const normalized = normalizeTransaction(data);

    setTransactions((prev) =>
      prev
        .map((tx) => (tx.id === id ? normalized : tx))
        .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date))
    );
    return { error: null };
  };

  const deleteTransaction = async (id: string) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) return { error: error.message };

    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    return { error: null };
  };

  const addInvestment = async (input: InvestmentInput) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { data, error } = await supabase
      .from('investments')
      .insert({
        user_id: user.id,
        name: input.name.trim(),
        category: input.category || 'Mutual Fund',
        note: (input.note ?? '').trim(),
      })
      .select('*')
      .single();

    if (error) return { error: error.message };

    const normalized = normalizeInvestment(data);
    setInvestmentsTableReady(true);
    setInvestments((prev) => [normalized, ...prev]);
    return { data: normalized, error: null };
  };

  const updateInvestment = async (id: string, input: InvestmentInput) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { data, error } = await supabase
      .from('investments')
      .update({
        name: input.name.trim(),
        category: input.category || 'Mutual Fund',
        note: (input.note ?? '').trim(),
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .single();

    if (error) return { error: error.message };

    const normalized = normalizeInvestment(data);
    setInvestments((prev) =>
      prev.map((inv) => (inv.id === id ? normalized : inv))
    );
    return { error: null };
  };

  const deleteInvestment = async (id: string) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { error } = await supabase
      .from('investments')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) return { error: error.message };

    setInvestments((prev) => prev.filter((inv) => inv.id !== id));
    setInvestmentEntries((prev) =>
      prev.filter((entry) => entry.investment_id !== id)
    );
    return { error: null };
  };

  const addInvestmentEntry = async (input: InvestmentEntryInput) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { data, error } = await supabase
      .from('investment_entries')
      .insert({
        investment_id: input.investment_id,
        user_id: user.id,
        amount: input.amount,
        invested_date: input.invested_date,
        note: (input.note ?? '').trim(),
      })
      .select('*')
      .single();

    if (error) return { error: error.message };

    const normalized = normalizeInvestmentEntry(data);
    setInvestmentEntries((prev) =>
      [normalized, ...prev].sort((a, b) =>
        b.invested_date.localeCompare(a.invested_date)
      )
    );
    return { error: null };
  };

  const deleteInvestmentEntry = async (id: string) => {
    if (!supabase || !user) return { error: 'Not authenticated.' };

    const { error } = await supabase
      .from('investment_entries')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) return { error: error.message };

    setInvestmentEntries((prev) => prev.filter((entry) => entry.id !== id));
    return { error: null };
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        categories,
        transactions,
        investments,
        investmentEntries,
        investmentsTableReady,
        dataLoading,
        dataError,
        theme,
        amoledMode,
        accentTheme,
        surfaceTheme,
        navigationStyle,
        setThemeMode,
        setAmoledMode,
        setAccentTheme,
        setSurfaceTheme,
        setNavigationStyle,
        toggleTheme,
        updateSettings,
        addCategory,
        updateCategory,
        deleteCategory,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addInvestment,
        updateInvestment,
        deleteInvestment,
        addInvestmentEntry,
        deleteInvestmentEntry,
        refreshData: loadUserData,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
