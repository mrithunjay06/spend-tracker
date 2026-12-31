export type ThemeMode = 'light' | 'dark' | 'system';

export type NavigationStyle = 'pill' | 'drawer';

export type AccentTheme =
  | 'aquamarine'
  | 'azure'
  | 'lightning'
  | 'crimson'
  | 'sunset'
  | 'gold';

export type SurfaceTheme =
  | 'gray'
  | 'blue'
  | 'purple'
  | 'red'
  | 'green'
  | 'amber';

export type PaymentMode = 'UPI' | 'Cash' | 'Card';

export const PAYMENT_MODES: PaymentMode[] = ['UPI', 'Cash', 'Card'];

export interface UserSettings {
  user_id: string;
  weekly_budget: number;
  week_start_day: 0 | 1; // 0 = Sunday, 1 = Monday
  currency: string;
  theme: ThemeMode;
  updated_at?: string;
}

export interface Category {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string;
  is_default: boolean;
  created_at?: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  note: string;
  payment_mode: PaymentMode;
  is_anonymous: boolean;
  transaction_date: string; // YYYY-MM-DD
  created_at?: string;
}

export interface TransactionInput {
  amount: number;
  category_id: string | null;
  note: string;
  payment_mode: PaymentMode;
  is_anonymous: boolean;
  transaction_date: string;
}

export interface Investment {
  id: string;
  user_id: string;
  name: string;
  category: string;
  note: string;
  created_at?: string;
}

export interface InvestmentInput {
  name: string;
  category: string;
  note?: string;
}

export interface InvestmentEntry {
  id: string;
  investment_id: string;
  user_id: string;
  amount: number;
  invested_date: string; // YYYY-MM-DD
  note: string;
  created_at?: string;
}

export interface InvestmentEntryInput {
  investment_id: string;
  amount: number;
  invested_date: string;
  note?: string;
}
