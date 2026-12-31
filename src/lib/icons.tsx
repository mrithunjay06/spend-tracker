import {
  Utensils,
  Car,
  ShoppingCart,
  ShoppingBag,
  Film,
  Receipt,
  Tag,
  Coffee,
  Home,
  HeartPulse,
  Smartphone,
  Shirt,
  Plane,
  BookOpen,
  Gamepad2,
  Gift,
  Dumbbell,
  Zap,
  Music,
  Bus,
  Fuel,
  Briefcase,
  PawPrint,
  Wrench,
  CreditCard,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface IconOption {
  id: string;
  label: string;
  icon: LucideIcon;
}

export const CATEGORY_ICONS: IconOption[] = [
  { id: 'utensils', label: 'Food', icon: Utensils },
  { id: 'coffee', label: 'Coffee', icon: Coffee },
  { id: 'car', label: 'Car', icon: Car },
  { id: 'bus', label: 'Transit', icon: Bus },
  { id: 'fuel', label: 'Fuel', icon: Fuel },
  { id: 'plane', label: 'Flight', icon: Plane },
  { id: 'shopping-cart', label: 'Grocery', icon: ShoppingCart },
  { id: 'shopping-bag', label: 'Shopping', icon: ShoppingBag },
  { id: 'shirt', label: 'Clothing', icon: Shirt },
  { id: 'users', label: 'People', icon: Users },
  { id: 'user', label: 'Person', icon: User },
  { id: 'film', label: 'Movies', icon: Film },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'gamepad-2', label: 'Gaming', icon: Gamepad2 },
  { id: 'receipt', label: 'Bills', icon: Receipt },
  { id: 'zap', label: 'Utilities', icon: Zap },
  { id: 'home', label: 'Rent / Home', icon: Home },
  { id: 'smartphone', label: 'Tech / Phone', icon: Smartphone },
  { id: 'heart-pulse', label: 'Health', icon: HeartPulse },
  { id: 'dumbbell', label: 'Fitness', icon: Dumbbell },
  { id: 'book-open', label: 'Education', icon: BookOpen },
  { id: 'gift', label: 'Gifts', icon: Gift },
  { id: 'briefcase', label: 'Work', icon: Briefcase },
  { id: 'paw-print', label: 'Pets', icon: PawPrint },
  { id: 'wrench', label: 'Repairs', icon: Wrench },
  { id: 'credit-card', label: 'Finance', icon: CreditCard },
  { id: 'tag', label: 'Other', icon: Tag },
];

const ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  CATEGORY_ICONS.map((entry) => [entry.id, entry.icon])
);

export function getCategoryIcon(iconId?: string | null): LucideIcon {
  if (!iconId) return Tag;
  return ICON_MAP[iconId] ?? Tag;
}

export const PRESET_CATEGORY_COLORS: string[] = [
  '#F97316', // Orange
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#8B5CF6', // Violet
  '#EF4444', // Red
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F59E0B', // Amber
  '#06B6D4', // Cyan
  '#6366F1', // Indigo
  '#84CC16', // Lime
  '#64748B', // Slate
];
