import React, { useRef, useState } from 'react';
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { Database, Plus, User } from 'lucide-react';
import { BrandLogo } from './components/ui/BrandLogo';
import { BottomPillNav } from './components/layout/BottomPillNav';
import { Navbar } from './components/layout/Navbar';
import { SideDrawer } from './components/layout/SideDrawer';
import { TransactionModal } from './components/transactions/TransactionModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { AnalysisPage } from './pages/AnalysisPage';
import { HomePage } from './pages/HomePage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionsPage } from './pages/TransactionsPage';

function SupabaseSetupNotice() {
  return (
    <div className="min-h-[100svh] flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500">
            <Database size={22} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Supabase Setup Required
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Connect your Supabase project to enable multi-user sync
            </p>
          </div>
        </div>

        <ol className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
          <li>
            Copy <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">.env.example</code> to{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">.env</code>.
          </li>
          <li>
            Set <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">VITE_SUPABASE_URL</code> and{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">VITE_SUPABASE_ANON_KEY</code> from your Supabase Project Settings &rarr; API.
          </li>
          <li>
            Run <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">supabase/schema.sql</code> in your Supabase SQL Editor to create the tables, RLS policies, and user-seeding trigger.
          </li>
          <li>Restart the Vite dev server (or rebuild) after updating <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">.env</code>.</li>
        </ol>
      </div>
    </div>
  );
}

function UsernameOnboardingModal() {
  const { updateDisplayName } = useAuth();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter your name so we know how to greet you.');
      return;
    }
    setSaving(true);
    const { error: saveErr } = await updateDisplayName(name.trim());
    setSaving(false);
    if (saveErr) setError(saveErr);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="username-prompt-title"
        className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4 animate-sheet-in"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
            <User size={20} />
          </div>
          <div>
            <h2
              id="username-prompt-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              What should we call you?
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter your name to personalize your home screen
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            maxLength={40}
            placeholder="Your name or nickname"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            {saving ? 'Saving...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}

const TAB_ROUTES = ['/', '/transactions', '/analysis', '/investments', '/profile'] as const;

function getTabIndex(pathname: string): number {
  if (pathname === '/') return 0;
  if (pathname.startsWith('/transactions')) return 1;
  if (pathname.startsWith('/analysis')) return 2;
  if (pathname.startsWith('/investments')) return 3;
  if (pathname.startsWith('/profile')) return 4;
  return -1;
}

function hasHorizontalScrollAncestor(
  target: EventTarget | null,
  boundary: HTMLElement | null
): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== boundary) {
    const style = window.getComputedStyle(el);
    if (
      (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
      el.scrollWidth > el.clientWidth + 2
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function ProtectedShell({ children }: { children: React.ReactNode }) {
  const { user, displayName, loading } = useAuth();
  const { navigationStyle } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addTxOpen, setAddTxOpen] = useState(false);

  const currentTabIdx = getTabIndex(location.pathname);
  const routeAnimRef = useRef<{
    pathname: string;
    tabIdx: number;
    animClass: string;
  }>({
    pathname: location.pathname,
    tabIdx: currentTabIdx,
    animClass: 'animate-page-enter',
  });

  if (routeAnimRef.current.pathname !== location.pathname) {
    const prevIdx = routeAnimRef.current.tabIdx;
    let animClass = 'animate-page-enter';
    if (prevIdx !== -1 && currentTabIdx !== -1 && prevIdx !== currentTabIdx) {
      animClass =
        currentTabIdx > prevIdx
          ? 'animate-slide-from-right'
          : 'animate-slide-from-left';
    }
    routeAnimRef.current = {
      pathname: location.pathname,
      tabIdx: currentTabIdx,
      animClass,
    };
  }

  const enterAnimationClass = routeAnimRef.current.animClass;

  // Instagram-style live horizontal swipe gesture across primary tabs
  const shellContainerRef = useRef<HTMLDivElement>(null);
  const swipeContainerRef = useRef<HTMLElement>(null);
  const swipingOutRef = useRef(false);
  const touchStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startTime: number;
    dx: number;
    axisLock: 'x' | 'y' | null;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    dx: 0,
    axisLock: null,
  });

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (
      swipingOutRef.current ||
      currentTabIdx === -1 ||
      drawerOpen ||
      addTxOpen ||
      e.touches.length !== 1
    ) {
      return;
    }
    if (document.querySelector('[role="dialog"]')) {
      return;
    }
    const target = e.target as HTMLElement | null;
    if (
      target?.closest(
        'header, nav, input, textarea, select, .recharts-wrapper, [data-no-swipe]'
      ) ||
      hasHorizontalScrollAncestor(target, shellContainerRef.current)
    ) {
      return;
    }

    const touch = e.touches[0];
    touchStateRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: performance.now(),
      dx: 0,
      axisLock: null,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const state = touchStateRef.current;
    if (!state.active || e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;
    state.dx = dx;

    if (state.axisLock === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      state.axisLock = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
      if (state.axisLock === 'y') {
        state.active = false;
        return;
      }
    }

    if (state.axisLock === 'x' && swipeContainerRef.current) {
      const atStart = currentTabIdx === 0 && dx > 0;
      const atEnd = currentTabIdx === TAB_ROUTES.length - 1 && dx < 0;
      const visualDx = atStart || atEnd ? dx * 0.22 : dx * 0.85;
      const opacity = atStart || atEnd ? 1 : Math.max(0.76, 1 - Math.abs(dx) / 680);

      swipeContainerRef.current.style.transition = 'none';
      swipeContainerRef.current.style.transform = `translate3d(${visualDx}px, 0, 0)`;
      swipeContainerRef.current.style.opacity = String(opacity);
    }
  };

  const resetSwipeTransform = (animate: boolean) => {
    const el = swipeContainerRef.current;
    if (!el) return;
    if (animate) {
      el.style.transition =
        'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
      el.style.transform = 'translate3d(0, 0, 0)';
      el.style.opacity = '1';
      window.setTimeout(() => {
        if (swipeContainerRef.current) {
          swipeContainerRef.current.style.transition = '';
          swipeContainerRef.current.style.transform = '';
          swipeContainerRef.current.style.opacity = '';
        }
      }, 230);
    } else {
      el.style.transition = '';
      el.style.transform = '';
      el.style.opacity = '';
    }
  };

  const slideOutAndNavigate = (direction: 'left' | 'right', targetRoute: string) => {
    const el = swipeContainerRef.current;
    if (!el) {
      navigate(targetRoute);
      return;
    }
    swipingOutRef.current = true;
    const exitOffset = direction === 'left' ? '-48%' : '48%';
    el.style.transition =
      'transform 105ms cubic-bezier(0.4, 0, 1, 1), opacity 105ms ease-out';
    el.style.transform = `translate3d(${exitOffset}, 0, 0)`;
    el.style.opacity = '0';

    window.setTimeout(() => {
      swipingOutRef.current = false;
      navigate(targetRoute);
    }, 105);
  };

  const handleTouchEnd = () => {
    const state = touchStateRef.current;
    if (!state.active) return;
    state.active = false;

    if (state.axisLock !== 'x') return;

    const elapsed = Math.max(1, performance.now() - state.startTime);
    const velocity = Math.abs(state.dx) / elapsed;
    const triggered = Math.abs(state.dx) > 64 || (Math.abs(state.dx) > 28 && velocity > 0.35);

    if (triggered && state.dx < 0 && currentTabIdx < TAB_ROUTES.length - 1) {
      slideOutAndNavigate('left', TAB_ROUTES[currentTabIdx + 1]);
      return;
    }

    if (triggered && state.dx > 0 && currentTabIdx > 0) {
      slideOutAndNavigate('right', TAB_ROUTES[currentTabIdx - 1]);
      return;
    }

    resetSwipeTransform(true);
  };

  if (loading) {
    return (
      <div className="min-h-[100svh] flex flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-slate-950">
        <div className="animate-pulse">
          <BrandLogo size="lg" />
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Loading SpendPulse...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div
      ref={shellContainerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className="min-h-[100svh] overflow-x-hidden touch-pan-y bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
    >
      <Navbar onOpenDrawer={() => setDrawerOpen(true)} />
      {navigationStyle === 'drawer' && (
        <SideDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      )}
      <main
        ref={swipeContainerRef}
        key={location.pathname}
        className={`max-w-3xl mx-auto min-h-[calc(100svh-3.5rem)] px-4 pt-4 ${enterAnimationClass} ${
          navigationStyle === 'pill' ? 'pb-36' : 'pb-24'
        }`}
      >
        {children}
      </main>

      {/* Always-floating Add Transaction button above Bottom Pill / Corner */}
      <button
        type="button"
        onClick={() => setAddTxOpen(true)}
        className={`fixed right-4 sm:right-6 z-30 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-lg shadow-emerald-600/35 flex items-center gap-2 text-sm font-semibold transition-[transform,background-color,bottom] duration-200 whitespace-nowrap ${
          navigationStyle === 'pill'
            ? 'bottom-[calc(5.65rem+env(safe-area-inset-bottom))]'
            : 'bottom-[calc(1.5rem+env(safe-area-inset-bottom))]'
        }`}
      >
        <Plus size={18} strokeWidth={2.5} />
        <span>Add Transaction</span>
      </button>

      <TransactionModal
        open={addTxOpen}
        editingTransaction={null}
        onClose={() => setAddTxOpen(false)}
      />

      {navigationStyle === 'pill' && <BottomPillNav />}
      {!displayName && <UsernameOnboardingModal />}
    </div>
  );
}

function AppRoutes() {
  const { isConfigured } = useAuth();

  if (!isConfigured) {
    return <SupabaseSetupNotice />;
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <ProtectedShell>
            <HomePage />
          </ProtectedShell>
        }
      />
      <Route
        path="/transactions"
        element={
          <ProtectedShell>
            <TransactionsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/analysis"
        element={
          <ProtectedShell>
            <AnalysisPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/investments"
        element={
          <ProtectedShell>
            <InvestmentsPage />
          </ProtectedShell>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedShell>
            <ProfilePage />
          </ProtectedShell>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedShell>
            <SettingsPage />
          </ProtectedShell>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <SettingsProvider>
          <AppRoutes />
        </SettingsProvider>
      </AuthProvider>
    </HashRouter>
  );
}
