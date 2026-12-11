-- Personal Weekly Spending Tracker — Supabase PostgreSQL Schema & RLS
-- Run this script in your Supabase Project -> SQL Editor.

-- Enable pgcrypto/uuid generation (usually enabled by default in Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- Table 1: user_settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  weekly_budget numeric(10,2) NOT NULL DEFAULT 2000.00,
  week_start_day smallint NOT NULL DEFAULT 1 CHECK (week_start_day IN (0, 1)),
  currency text NOT NULL DEFAULT '₹',
  theme text NOT NULL DEFAULT 'dark' CHECK (theme IN ('light', 'dark', 'system')),
  updated_at timestamptz DEFAULT now()
);

-- Safe migration if user_settings already existed with only light/dark
ALTER TABLE public.user_settings
  DROP CONSTRAINT IF EXISTS user_settings_theme_check;

ALTER TABLE public.user_settings
  ADD CONSTRAINT user_settings_theme_check
  CHECK (theme IN ('light', 'dark', 'system'));

-- ============================================================================
-- Table 2: categories
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  icon text NOT NULL,
  color text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_user_id ON public.categories(user_id);

-- ============================================================================
-- Table 3: transactions
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  note text DEFAULT '',
  payment_mode text NOT NULL DEFAULT 'UPI' CHECK (payment_mode IN ('UPI', 'Cash', 'Card')),
  is_anonymous boolean NOT NULL DEFAULT false,
  transaction_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Safe migration if transactions table already existed before payment_mode / is_anonymous were added
ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS payment_mode text NOT NULL DEFAULT 'UPI';

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS is_anonymous boolean NOT NULL DEFAULT false;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'transactions_payment_mode_check'
  ) THEN
    ALTER TABLE public.transactions
      ADD CONSTRAINT transactions_payment_mode_check
      CHECK (payment_mode IN ('UPI', 'Cash', 'Card'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_transactions_user_date
  ON public.transactions(user_id, transaction_date DESC);

-- ============================================================================
-- Row-Level Security (RLS)
-- ============================================================================
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- user_settings policies
DROP POLICY IF EXISTS "Users can view own settings" ON public.user_settings;
CREATE POLICY "Users can view own settings"
  ON public.user_settings FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own settings" ON public.user_settings;
CREATE POLICY "Users can insert own settings"
  ON public.user_settings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own settings" ON public.user_settings;
CREATE POLICY "Users can update own settings"
  ON public.user_settings FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own settings" ON public.user_settings;
CREATE POLICY "Users can delete own settings"
  ON public.user_settings FOR DELETE
  USING (auth.uid() = user_id);

-- categories policies
DROP POLICY IF EXISTS "Users can view own categories" ON public.categories;
CREATE POLICY "Users can view own categories"
  ON public.categories FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own categories" ON public.categories;
CREATE POLICY "Users can insert own categories"
  ON public.categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own categories" ON public.categories;
CREATE POLICY "Users can update own categories"
  ON public.categories FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own non-default categories" ON public.categories;
CREATE POLICY "Users can delete own non-default categories"
  ON public.categories FOR DELETE
  USING (auth.uid() = user_id AND is_default = false);

-- transactions policies
DROP POLICY IF EXISTS "Users can view own transactions" ON public.transactions;
CREATE POLICY "Users can view own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own transactions" ON public.transactions;
CREATE POLICY "Users can insert own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own transactions" ON public.transactions;
CREATE POLICY "Users can update own transactions"
  ON public.transactions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own transactions" ON public.transactions;
CREATE POLICY "Users can delete own transactions"
  ON public.transactions FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- Automatic Seeding Trigger on New User Registration
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Seed default user settings
  INSERT INTO public.user_settings (user_id, weekly_budget, week_start_day, currency, theme)
  VALUES (NEW.id, 2000.00, 1, '₹', 'dark')
  ON CONFLICT (user_id) DO NOTHING;

  -- Seed default categories if user has none yet
  IF NOT EXISTS (SELECT 1 FROM public.categories WHERE user_id = NEW.id) THEN
    INSERT INTO public.categories (user_id, name, icon, color, is_default)
    VALUES
      (NEW.id, 'Food',          'utensils',      '#F97316', false),
      (NEW.id, 'Travel',        'car',           '#3B82F6', false),
      (NEW.id, 'Grocery',       'shopping-cart', '#10B981', false),
      (NEW.id, 'Entertainment', 'film',          '#8B5CF6', false),
      (NEW.id, 'Bills',         'receipt',       '#EF4444', false),
      (NEW.id, 'Other',         'tag',           '#64748B', true);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ==========================================
-- 4. INVESTMENTS (Schemes & Contribution History)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.investments (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  category   TEXT NOT NULL DEFAULT 'Mutual Fund',
  note       TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS investments_user_idx
  ON public.investments (user_id, created_at DESC);

ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own investments" ON public.investments;
CREATE POLICY "Users read own investments"
  ON public.investments FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own investments" ON public.investments;
CREATE POLICY "Users insert own investments"
  ON public.investments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own investments" ON public.investments;
CREATE POLICY "Users update own investments"
  ON public.investments FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own investments" ON public.investments;
CREATE POLICY "Users delete own investments"
  ON public.investments FOR DELETE
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.investment_entries (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_id UUID NOT NULL REFERENCES public.investments(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount        NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  invested_date DATE NOT NULL DEFAULT CURRENT_DATE,
  note          TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS investment_entries_user_date_idx
  ON public.investment_entries (user_id, invested_date DESC, created_at DESC);

ALTER TABLE public.investment_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own investment entries" ON public.investment_entries;
CREATE POLICY "Users read own investment entries"
  ON public.investment_entries FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own investment entries" ON public.investment_entries;
CREATE POLICY "Users insert own investment entries"
  ON public.investment_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own investment entries" ON public.investment_entries;
CREATE POLICY "Users update own investment entries"
  ON public.investment_entries FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own investment entries" ON public.investment_entries;
CREATE POLICY "Users delete own investment entries"
  ON public.investment_entries FOR DELETE
  USING (auth.uid() = user_id);
