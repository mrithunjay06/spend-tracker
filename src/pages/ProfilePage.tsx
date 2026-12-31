import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  LogOut,
  Mail,
  Settings,
  Shield,
  User,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { user, displayName, updateDisplayName, updatePassword, signOut } =
    useAuth();

  const [nameInput, setNameInput] = useState(displayName);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameSaved, setNameSaved] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSaved, setPwSaved] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  const provider =
    (user?.app_metadata?.provider as string | undefined) || 'email';
  const initials = (displayName || user?.email || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameError(null);
    setNameSaved(null);

    if (!nameInput.trim()) {
      setNameError('Username cannot be empty.');
      return;
    }

    setNameSaving(true);
    const { error } = await updateDisplayName(nameInput);
    setNameSaving(false);

    if (error) {
      setNameError(error);
      return;
    }

    setNameSaved('Username updated.');
    setTimeout(() => setNameSaved(null), 2500);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwSaved(null);

    if (newPassword.length < 6) {
      setPwError('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwError('Passwords do not match.');
      return;
    }

    setPwSaving(true);
    const { error } = await updatePassword(newPassword);
    setPwSaving(false);

    if (error) {
      setPwError(error);
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    setPwSaved('Password updated successfully.');
    setTimeout(() => setPwSaved(null), 3000);
  };

  return (
    <div className="space-y-6 pb-14">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your display name, password, and account
        </p>
      </div>

      {/* Account Overview Card */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-500 font-extrabold text-lg shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-slate-900 dark:text-slate-100 truncate">
            {displayName || 'SpendPulse User'}
          </p>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            <Mail size={13} className="shrink-0" />
            <span className="truncate">{user?.email}</span>
          </div>
          <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <Shield size={10} />
            <span>Signed in via {provider}</span>
          </span>
        </div>
      </section>

      {/* Profile Settings Entry */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-3">
        <Link
          to="/settings"
          className="w-full flex items-center justify-between gap-4 p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.99] transition-[transform,background-color] duration-150"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
              <Settings size={19} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                App Settings
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Menu style, budget, categories, theme, CSV export &amp; app
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </Link>
      </section>

      {/* Username / Display Name */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Display Name
        </h2>

        {nameError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {nameError}
          </div>
        )}

        {nameSaved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-1.5">
            <Check size={14} />
            <span>{nameSaved}</span>
          </div>
        )}

        <form onSubmit={handleSaveName} className="space-y-3">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5"
            >
              What should we call you?
            </label>
            <div className="relative">
              <User
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="profile-name"
                type="text"
                required
                maxLength={40}
                placeholder="Your name or nickname"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={nameSaving}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {nameSaving ? 'Saving...' : 'Save Name'}
          </button>
        </form>
      </section>

      {/* Change Password */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Change Password
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Update or set a password for your account
          </p>
        </div>

        {pwError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
            {pwError}
          </div>
        )}

        {pwSaved && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-1.5">
            <Check size={14} />
            <span>{pwSaved}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-3.5">
          <PasswordInput
            id="profile-new-password"
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            minLength={6}
            autoComplete="new-password"
            placeholder="At least 6 characters"
          />

          <PasswordInput
            id="profile-confirm-password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            minLength={6}
            autoComplete="new-password"
            placeholder="Re-enter new password"
          />

          <button
            type="submit"
            disabled={pwSaving}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            {pwSaving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>

      {/* Sign Out */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Sign Out
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Log out of SpendPulse on this device
          </p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </section>
    </div>
  );
}
