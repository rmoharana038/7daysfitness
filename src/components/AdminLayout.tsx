import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Users,
  ShoppingBag,
  Settings2,
  LayoutDashboard,
  LogOut,
  Lock,
  ArrowLeft,
  Download,
  Upload,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadJSON } from '../utils/helpers';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    isAdminAuth,
    loginAdmin,
    logoutAdmin,
    siteContent,
    products,
    clients,
    orders,
    importFullBackup,
    showToast,
  } = useApp();
  const [passcode, setPasscode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [lockRemaining, setLockRemaining] = useState(0);
  const location = useLocation();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (lockUntil <= Date.now()) {
      setLockRemaining(0);
      return;
    }
    const tick = () => {
      const secs = Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
      setLockRemaining(secs);
      if (secs === 0) setLockUntil(0);
    };
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [lockUntil]);

  if (!isAdminAuth) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center p-4 hero-grid">
        <div className="w-full max-w-md rounded-3xl bg-surface border border-border p-8 shadow-2xl">
          <div className="text-center mb-6">
            <img
              src="/assets/logo.jpg"
              alt="7 Days Fitness"
              className="w-16 h-16 rounded-2xl mx-auto mb-4 border border-crimson/50 shadow-lg"
            />
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-gold bg-gold/10 border border-gold/30 px-3 py-1 rounded-full mb-2">
              <Lock className="w-3 h-3" /> Owner Access Only
            </div>
            <h1 className="font-display text-4xl font-extrabold uppercase text-white">
              Admin Portal
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Manage gym clients, supplement products, sales tracking & editable site content.
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (lockRemaining > 0) return;
              const ok = await loginAdmin(passcode);
              if (ok) {
                setFailedAttempts(0);
                setPasscode('');
              } else {
                const next = failedAttempts + 1;
                setFailedAttempts(next);
                if (next >= 5) {
                  setLockUntil(Date.now() + 30_000);
                  setFailedAttempts(0);
                }
              }
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Admin Passcode
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  autoComplete="current-password"
                  disabled={lockRemaining > 0}
                  autoFocus
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 pr-10 text-sm text-white focus:outline-none focus:border-crimson disabled:opacity-50"
                />
                <button
                  type="button"
                  aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {lockRemaining > 0 && (
                <p className="text-xs text-red-400 mt-2 font-semibold">
                  Too many failed attempts. Please wait {lockRemaining}s before trying again.
                </p>
              )}
              <p className="text-[11px] text-zinc-500 mt-2">
                For production multi-device access, connect server-side authentication (e.g. Supabase Auth or Netlify Identity).
              </p>
            </div>

            <button
              type="submit"
              disabled={lockRemaining > 0}
              className="w-full bg-crimson hover:bg-crimson-dark disabled:opacity-50 text-white font-bold py-3.5 rounded-xl shadow-[0_6px_25px_rgba(225,29,42,0.35)] transition-all"
            >
              {lockRemaining > 0 ? `Locked (${lockRemaining}s)` : 'Unlock Admin Dashboard'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border text-center">
            <Link to="/" className="text-xs text-zinc-400 hover:text-white inline-flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { to: '/admin/clients', label: 'Clients Admin', icon: Users },
    { to: '/admin/store', label: 'Store & Sales Admin', icon: ShoppingBag },
    { to: '/admin/editor', label: 'Website Editor', icon: Settings2 },
  ];

  const handleExportAll = () => {
    downloadJSON(`7days-fitness-backup-${new Date().toISOString().split('T')[0]}.json`, {
      siteContent,
      products,
      clients,
      orders,
      exportedAt: new Date().toISOString(),
    });
    showToast('Full backup JSON downloaded!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Backup file is too large (max 5 MB).', 'error');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          showToast('Invalid backup format.', 'error');
          return;
        }
        importFullBackup(parsed);
      } catch {
        showToast('Invalid JSON backup file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-obsidian text-zinc-100 flex flex-col">
      {/* Admin Topbar */}
      <header className="sticky top-0 z-30 glass-panel border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="shrink-0">
              <img src="/assets/logo.jpg" alt="7DF" className="w-9 h-9 rounded-lg border border-crimson/40" />
            </Link>
            <div className="hidden sm:block leading-tight">
              <div className="font-display font-extrabold text-xl uppercase text-white">
                7DF <span className="text-crimson">Admin</span>
              </div>
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest">
                Management Console
              </div>
            </div>
          </div>

          {/* Nav tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto py-1">
            {navItems.map((item) => {
              const active = item.exact
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-crimson text-white shadow-md'
                      : 'text-zinc-400 hover:text-white hover:bg-card'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportAll}
              title="Export full JSON backup"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-border hover:border-gold text-xs font-semibold text-zinc-200"
            >
              <Download className="w-3.5 h-3.5 text-gold" /> Backup
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              title="Import JSON backup"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-border hover:border-zinc-500 text-xs font-semibold text-zinc-200"
            >
              <Upload className="w-3.5 h-3.5" /> Restore
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
            <Link
              to="/"
              className="px-3 py-2 rounded-xl bg-card border border-border hover:text-white text-xs font-semibold text-zinc-300"
            >
              View Site
            </Link>
            <button
              onClick={logoutAdmin}
              title="Sign Out"
              className="p-2 rounded-xl bg-card border border-border hover:border-crimson text-zinc-400 hover:text-crimson"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Local Persistence Info Strip */}
        <div className="mb-6 px-4 py-2.5 rounded-xl bg-gold/10 border border-gold/25 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Local Browser Mode:</strong> All edits, clients, products & orders save immediately in this browser.
            Use <strong>Backup</strong> to export JSON anytime for your git repo / Netlify backup.
          </span>
          <span className="text-[11px] opacity-80">Ready for Netlify deployment</span>
        </div>
        {children}
      </main>
    </div>
  );
};
