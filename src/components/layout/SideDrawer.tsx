import { useState } from 'react';
import {
  BarChart3,
  Home,
  ListOrdered,
  LogOut,
  Settings,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useModalBackHandler } from '../../lib/useModalBackHandler';
import { ConfirmLogoutModal } from '../auth/ConfirmLogoutModal';
import { BrandLogo } from '../ui/BrandLogo';

interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/transactions', label: 'Transactions', icon: ListOrdered, end: false },
  { to: '/analysis', label: 'Analysis', icon: BarChart3, end: false },
  { to: '/investments', label: 'Investments', icon: TrendingUp, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export function SideDrawer({ open, onClose }: SideDrawerProps) {
  const { user, displayName, signOut } = useAuth();
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  useModalBackHandler(open && !logoutConfirmOpen, onClose);

  if (!open && !logoutConfirmOpen) return null;

  const handleConfirmLogout = async () => {
    setLogoutConfirmOpen(false);
    onClose();
    await signOut();
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-start">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        aria-label="Main navigation"
        className="relative z-10 w-72 max-w-[85vw] h-[100svh] bg-white dark:bg-slate-900 shadow-2xl flex flex-col justify-between overflow-y-auto animate-drawer-in"
      >
        <div>
          <div className="h-14 px-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <span className="font-bold text-slate-900 dark:text-slate-100">
                SpendPulse
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-4 space-y-2.5">
          {user?.email && (
            <div className="px-2 pt-1">
              <p className="text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold">
                {displayName || 'Signed in as'}
              </p>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate mt-0.5">
                {user.email}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-500/12 hover:bg-rose-500/20 transition-colors whitespace-nowrap"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
        </div>
      )}

      <ConfirmLogoutModal
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
