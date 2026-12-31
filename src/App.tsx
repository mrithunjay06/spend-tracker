import React, { useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Database, User } from 'lucide-react';
import { BrandLogo } from './components/ui/BrandLogo';
import { BottomPillNav } from './components/layout/BottomPillNav';
import { Navbar } from './components/layout/Navbar';
import { SideDrawer } from './components/layout/SideDrawer';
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

function ProtectedShell({ children }: { children: React.ReactNode }) {
  const { user, displayName, loading } = useAuth();
  const { navigationStyle } = useSettings();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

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
    <div className="min-h-[100svh] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar onOpenDrawer={() => setDrawerOpen(true)} />
      {navigationStyle === 'drawer' && (
        <SideDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      )}
      <main
        key={location.pathname}
        className={`max-w-3xl mx-auto px-4 pt-4 animate-page-enter ${
          navigationStyle === 'pill' ? 'pb-28' : 'pb-8'
        }`}
      >
        {children}
      </main>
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
