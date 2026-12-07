import { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Home,
  ListOrdered,
  LogOut,
  Settings,
  User,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useModalBackHandler } from '../../lib/useModalBackHandler';
import { usePwaInstall } from '../../lib/usePwaInstall';
import { BrandLogo } from '../ui/BrandLogo';

interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenExport: () => void;
}

const GITHUB_REPO_URL = 'https://github.com/mrithunjay06/spend-tracker';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/transactions', label: 'Transactions', icon: ListOrdered, end: false },
  { to: '/analysis', label: 'Analysis', icon: BarChart3, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export function SideDrawer({ open, onClose, onOpenExport }: SideDrawerProps) {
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
        className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between overflow-y-auto"
      >
        <div>
          <div className="h-14 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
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

            <button
              type="button"
              onClick={() => {
                onClose();
                setTimeout(onOpenExport, 50);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors text-left"
            >
              <FileSpreadsheet size={18} />
              <span>Export CSV</span>
            </button>
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          {/* Open-Source GitHub Repository Button */}
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/70 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 transition-colors"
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

          {/* Install App Button (below Repository, above Email & Logout) */}
          {!isInstalled ? (
            <div>
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 transition-colors text-left"
              >
                <Download size={16} className="shrink-0" />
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
            <div className="px-2 py-1 flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={15} />
              <span>App Installed</span>
            </div>
          )}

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
