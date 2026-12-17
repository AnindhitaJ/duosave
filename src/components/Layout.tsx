import { useEffect, useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  Cloud,
  CloudOff,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  Moon,
  PiggyBank,
  RefreshCw,
  RotateCcw,
  Sun,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useDuosaveStore } from '../store/useDuosaveStore';
import { exportToXlsx, exportTransactionsToCsv } from '../utils/exportData';

interface LayoutProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Ringkasan', icon: LayoutDashboard },
  { to: '/savings', label: 'Tabungan', icon: PiggyBank },
  { to: '/transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { to: '/investments', label: 'Investasi', icon: TrendingUp },
  { to: '/analytics', label: 'Analisa', icon: BarChart3 },
] as const;

export function Layout({ children }: LayoutProps) {
  const theme = useDuosaveStore((s) => s.theme);
  const toggleTheme = useDuosaveStore((s) => s.toggleTheme);
  const savings = useDuosaveStore((s) => s.savings);
  const transactions = useDuosaveStore((s) => s.transactions);
  const resetToSeed = useDuosaveStore((s) => s.resetToSeed);
  const syncStatus = useDuosaveStore((s) => s.syncStatus);
  const syncError = useDuosaveStore((s) => s.syncError);
  const initSync = useDuosaveStore((s) => s.initSync);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    resetToSeed();
    setConfirmReset(false);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-zinc-50">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-zinc-200 bg-white px-4 py-6 dark:border-zinc-800 dark:bg-[#18181B] md:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950">
            <Wallet className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight">Duosave</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Dhita &amp; Ferdi
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                }`
              }
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => void initSync()}
            title={syncError ?? undefined}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800/70"
          >
            {syncStatus === 'syncing' ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} />
            ) : syncStatus === 'synced' ? (
              <Cloud className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
            ) : syncStatus === 'error' ? (
              <CloudOff className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" strokeWidth={1.75} />
            ) : (
              <CloudOff className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>
              {syncStatus === 'syncing'
                ? 'Menyinkronkan...'
                : syncStatus === 'synced'
                ? 'Supabase Tersinkron'
                : syncStatus === 'error'
                ? 'Gagal Sinkron (Coba Lagi)'
                : 'Mode Lokal'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => exportToXlsx(savings, transactions)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
          >
            <FileSpreadsheet className="h-4 w-4" strokeWidth={1.75} />
            <span>Export Excel (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={() => exportTransactionsToCsv(transactions)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            )}
            <span>{theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>
              {confirmReset ? 'Klik lagi untuk reset data awal' : 'Reset ke Data Awal'}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur-xs dark:border-zinc-800 dark:bg-[#18181B]/95 md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950">
            <Wallet className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight">Duosave</p>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Dhita &amp; Ferdi
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowExportMenu((prev) => !prev)}
            aria-label="Menu export"
            className="rounded-lg border border-zinc-200 p-2 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ubah tema"
            className="rounded-lg border border-zinc-200 p-2 text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          {showExportMenu && (
            <div className="absolute right-0 top-11 z-40 w-48 rounded-xl border border-zinc-200 bg-white p-1.5 dark:border-zinc-800 dark:bg-[#18181B]">
              <button
                type="button"
                onClick={() => {
                  exportToXlsx(savings, transactions);
                  setShowExportMenu(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <FileSpreadsheet className="h-4 w-4" strokeWidth={1.75} />
                <span>Export Excel (.xlsx)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  exportTransactionsToCsv(transactions);
                  setShowExportMenu(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Download className="h-4 w-4" strokeWidth={1.75} />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{confirmReset ? 'Konfirmasi Reset' : 'Reset Data Awal'}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20 md:pl-64 md:pb-10">
        <div className="mx-auto max-w-5xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs dark:border-zinc-800 dark:bg-[#18181B]/95 md:hidden"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'text-zinc-950 dark:text-zinc-50'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`rounded-full px-3 py-1 transition-colors ${
                      isActive
                        ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : ''
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
