import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  PiggyBank,
  Receipt,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useDuosaveStore } from '../store/useDuosaveStore';
import {
  calculateFinancialSummary,
  sortTransactionsDesc,
} from '../utils/calculations';
import { formatDateId, formatRupiah } from '../utils/format';
import { TransactionBadge } from '../components/TransactionBadge';

export function DashboardPage() {
  const savings = useDuosaveStore((s) => s.savings);
  const transactions = useDuosaveStore((s) => s.transactions);

  const summary = useMemo(
    () => calculateFinancialSummary(savings, transactions),
    [savings, transactions]
  );

  const recentTransactions = useMemo(
    () => sortTransactionsDesc(transactions).slice(0, 5),
    [transactions]
  );

  const dhitaPct =
    summary.totalSavings > 0
      ? Math.round((summary.totalSavingsDhita / summary.totalSavings) * 100)
      : 50;
  const ferdiPct = 100 - dhitaPct;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Ringkasan Keuangan
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Pantauan saldo bersih, kontribusi tabungan, dan arus investasi Dhita &amp; Ferdi.
        </p>
      </div>

      {/* Hero Card: Saldo Bersih */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            <Wallet className="h-4 w-4" strokeWidth={1.75} />
            <span>Saldo Bersih Tersedia</span>
          </div>
          <span
            className={`rounded-md px-2.5 py-0.5 text-xs font-medium ${
              summary.netBalance >= 0
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
            }`}
          >
            {summary.netBalance >= 0 ? 'Surplus' : 'Defisit'}
          </span>
        </div>

        <p className="tabular-nums mt-3 text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
          {formatRupiah(summary.netBalance)}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          <div>
            Total Tabungan:{' '}
            <span className="tabular-nums font-semibold text-zinc-900 dark:text-zinc-100">
              {formatRupiah(summary.totalSavings)}
            </span>
          </div>
          <div>
            Net Penggunaan:{' '}
            <span className="tabular-nums font-semibold text-zinc-900 dark:text-zinc-100">
              {formatRupiah(summary.netUsage)}
            </span>
          </div>
        </div>
      </section>

      {/* 3 KPI Mini Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Total Tabungan
            </span>
            <PiggyBank className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-3 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {formatRupiah(summary.totalSavings)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Akumulasi setoran bersama
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Pengeluaran Murni
            </span>
            <Receipt className="h-4 w-4 text-rose-600 dark:text-rose-400" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-3 text-2xl font-semibold tracking-tight text-rose-600 dark:text-rose-400">
            {formatRupiah(summary.totalExpense)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Kencan &amp; operasional
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Investasi (Modal vs Hasil)
            </span>
            <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div className="mt-3 space-y-1">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">Modal Keluar</span>
              <span className="tabular-nums font-semibold text-zinc-950 dark:text-zinc-50">
                {formatRupiah(summary.totalInvestmentOut)}
              </span>
            </div>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-zinc-500 dark:text-zinc-400">Bagi Hasil</span>
              <span className="tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                {formatRupiah(summary.totalInvestmentIn)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Kontribusi Dhita vs Ferdi */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Perbandingan Kontribusi Tabungan
          </h2>
          <Link
            to="/savings"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span>Detail</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Dhita ({dhitaPct}%)
            </p>
            <p className="tabular-nums mt-1 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              {formatRupiah(summary.totalSavingsDhita)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Ferdi ({ferdiPct}%)
            </p>
            <p className="tabular-nums mt-1 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
              {formatRupiah(summary.totalSavingsFerdi)}
            </p>
          </div>
        </div>

        <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <div
            className="bg-zinc-950 transition-all duration-300 dark:bg-zinc-100"
            style={{ width: `${dhitaPct}%` }}
            aria-label={`Dhita ${dhitaPct}%`}
          />
          <div
            className="bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            style={{ width: `${ferdiPct}%` }}
            aria-label={`Ferdi ${ferdiPct}%`}
          />
        </div>
      </section>

      {/* 5 Transaksi Terbaru */}
      <section className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4 dark:border-zinc-800">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
            Transaksi Terbaru
          </h2>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span>Lihat semua</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Belum ada transaksi tercatat.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {recentTransactions.map((tx) => {
              const isPositive = tx.type === 'INVESTMENT_IN';
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium text-zinc-950 dark:text-zinc-50">
                        {tx.title}
                      </p>
                      {tx.projectTag && (
                        <span className="hidden rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 sm:inline-block">
                          {tx.projectTag}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="tabular-nums text-xs text-zinc-500 dark:text-zinc-400">
                        {formatDateId(tx.date)}
                      </span>
                      <TransactionBadge type={tx.type} />
                    </div>
                  </div>
                  <p
                    className={`tabular-nums shrink-0 text-sm font-semibold ${
                      isPositive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : tx.type === 'EXPENSE'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-zinc-950 dark:text-zinc-100'
                    }`}
                  >
                    {isPositive ? '+' : '-'}
                    {formatRupiah(tx.amount)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
