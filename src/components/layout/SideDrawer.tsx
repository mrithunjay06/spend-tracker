import { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Download,
  Home,
  ListOrdered,
  LogOut,
  Settings,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useModalBackHandler } from '../../lib/useModalBackHandler';
import { usePwaInstall } from '../../lib/usePwaInstall';

interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/transactions', label: 'Transactions', icon: ListOrdered, end: false },
  { to: '/analysis', label: 'Analysis', icon: BarChart3, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export function SideDrawer({ open, onClose }: SideDrawerProps) {
  const { user, displayName, signOut } = useAuth();
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();
  const [showInstallTip, setShowInstallTip] = useState(false);

  useModalBackHandler(open, onClose);

  if (!open) return null;

  const handleLogout = async () => {
    onClose();
    await signOut();
  };

  const handleInstallClick = async () => {
    if (canInstall) {
      await promptInstall();
      onClose();
      return;
    }
    setShowInstallTip((prev) => !prev);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-start">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        aria-label="Main navigation"
        className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between"
      >
        <div>
          <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                <Wallet size={18} />
              </div>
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
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}

            {!isInstalled ? (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 transition-colors text-left"
                >
                  <Download size={18} />
                  <span>Install App</span>
                </button>
                {showInstallTip && (
                  <p className="mt-1.5 px-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    Chrome/Edge: tap <strong>⋮</strong> menu →{' '}
                    <strong>Install app</strong> / <strong>Add to Home screen</strong>.
                    iPhone Safari: tap <strong>Share</strong> →{' '}
                    <strong>Add to Home Screen</strong>.
                  </p>
                )}
              </div>
            ) : (
              <div className="pt-2 px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={15} />
                <span>App Installed</span>
              </div>
            )}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          {user?.email && (
            <div className="px-2">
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
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
