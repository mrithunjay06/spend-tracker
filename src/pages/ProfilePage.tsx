import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronRight,
  KeyRound,
  LogOut,
  Mail,
  Settings,
  Shield,
  User,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ConfirmLogoutModal } from '../components/auth/ConfirmLogoutModal';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { useModalBackHandler } from '../lib/useModalBackHandler';

export function ProfilePage() {
  const { user, displayName, updateDisplayName, updatePassword, signOut } =
    useAuth();

  // Change Username Modal
  const [usernameModalOpen, setUsernameModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);
  const [nameSaving, setNameSaving] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  // Change Password Modal
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  // Brief confirmation toast
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  const closeUsernameModal = () => {
    setUsernameModalOpen(false);
    setNameError(null);
  };

  const closePasswordModal = () => {
    setPasswordModalOpen(false);
    setPwError(null);
    setNewPassword('');
    setConfirmPassword('');
  };

  useModalBackHandler(usernameModalOpen, closeUsernameModal);
  useModalBackHandler(passwordModalOpen, closePasswordModal);

  const provider =
    (user?.app_metadata?.provider as string | undefined) || 'email';
  const initials = (displayName || user?.email || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const showSuccess = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2800);
  };

  const openUsernameModal = () => {
    setNameInput(displayName);
    setNameError(null);
    setUsernameModalOpen(true);
  };

  const openPasswordModal = () => {
    setNewPassword('');
    setConfirmPassword('');
    setPwError(null);
    setPasswordModalOpen(true);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameError(null);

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

    closeUsernameModal();
    showSuccess('Username updated.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);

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

    closePasswordModal();
    showSuccess('Password updated successfully.');
  };

  return (
    <div className="space-y-5 pb-14">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Profile
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your username, password, and app settings
        </p>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <Check size={15} />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Account Overview Card */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 font-extrabold text-lg shrink-0">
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

      {/* Account & Settings Options */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-4 space-y-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-2 pb-1">
          Account &amp; Settings
        </h2>

        {/* Change Username Option */}
        <button
          type="button"
          onClick={openUsernameModal}
          className="w-full flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.99] transition-[transform,background-color] duration-150 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
              <User size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Change Username
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {displayName || 'Set how we greet you'}
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </button>

        {/* Change Password Option */}
        <button
          type="button"
          onClick={openPasswordModal}
          className="w-full flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.99] transition-[transform,background-color] duration-150 text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
              <KeyRound size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Change Password
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Update or set a password for your account
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-400 shrink-0" />
        </button>

        {/* App Settings Option */}
        <Link
          to="/settings"
          className="w-full flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.99] transition-[transform,background-color] duration-150"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-500 shrink-0">
              <Settings size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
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
          onClick={() => setLogoutConfirmOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </section>

      <ConfirmLogoutModal
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={signOut}
      />

      {/* Change Username Modal Window */}
      {usernameModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={closeUsernameModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-username-title"
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4 max-h-[90svh] overflow-y-auto animate-sheet-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2
                id="change-username-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                Change Username
              </h2>
              <button
                type="button"
                onClick={closeUsernameModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {nameError && (
              <div className="p-3 rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400 text-xs font-medium">
                {nameError}
              </div>
            )}

            <form onSubmit={handleSaveName} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-username"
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
                    id="profile-username"
                    type="text"
                    required
                    autoFocus
                    maxLength={40}
                    placeholder="Your name or nickname"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={closeUsernameModal}
                  disabled={nameSaving}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={nameSaving}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {nameSaving ? 'Saving...' : 'Save Username'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal Window */}
      {passwordModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={closePasswordModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-password-title"
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4 max-h-[90svh] overflow-y-auto animate-sheet-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2
                  id="change-password-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-100"
                >
                  Change Password
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Update or set a password for your account
                </p>
              </div>
              <button
                type="button"
                onClick={closePasswordModal}
                aria-label="Close modal"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {pwError && (
              <div className="p-3 rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400 text-xs font-medium">
                {pwError}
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

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={closePasswordModal}
                  disabled={pwSaving}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pwSaving}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  {pwSaving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
