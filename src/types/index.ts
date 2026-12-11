export type ThemeMode = 'light' | 'dark' | 'system';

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
