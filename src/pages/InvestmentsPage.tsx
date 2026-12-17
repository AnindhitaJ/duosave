import { useMemo } from 'react';
import { CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { useDuosaveStore } from '../store/useDuosaveStore';
import {
  calculateFinancialSummary,
  calculateProjectSummaries,
  sortTransactionsDesc,
} from '../utils/calculations';
import { formatDateId, formatRupiah } from '../utils/format';

export function InvestmentsPage() {
  const savings = useDuosaveStore((s) => s.savings);
  const transactions = useDuosaveStore((s) => s.transactions);

  const summary = useMemo(
    () => calculateFinancialSummary(savings, transactions),
    [savings, transactions]
  );

  const projects = useMemo(
    () => calculateProjectSummaries(transactions),
    [transactions]
  );

  const sortedTransactions = useMemo(
    () => sortTransactionsDesc(transactions),
    [transactions]
  );

  const totalNetProfit = summary.totalInvestmentIn - summary.totalInvestmentOut;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
          Portofolio Investasi
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-sm">
          Ringkasan modal keluar, bagi hasil masuk, dan status BEP per proyek.
        </p>
      </div>

      {/* Overall Investment KPIs */}
      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#18181B] sm:rounded-2xl sm:p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 sm:text-xs">
            Modal Keluar
          </p>
          <p className="tabular-nums mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-2 sm:text-2xl">
            {formatRupiah(summary.totalInvestmentOut)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#18181B] sm:rounded-2xl sm:p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 sm:text-xs">
            Bagi Hasil
          </p>
          <p className="tabular-nums mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400 sm:mt-2 sm:text-2xl">
            {formatRupiah(summary.totalInvestmentIn)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-[#18181B] sm:rounded-2xl sm:p-5">
          <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 sm:text-xs">
            Selisih
          </p>
          <p
            className={`tabular-nums mt-1 text-sm font-semibold sm:mt-2 sm:text-2xl ${
              totalNetProfit >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatRupiah(totalNetProfit, { showSign: true })}
          </p>
        </div>
      </section>

      {/* Project Cards */}
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-[#18181B] dark:text-zinc-400">
          Belum ada data transaksi investasi.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {projects.map((project) => {
            const projectTxs = sortedTransactions.filter(
              (tx) =>
                (tx.type === 'INVESTMENT_OUT' || tx.type === 'INVESTMENT_IN') &&
                (tx.projectTag?.trim() || 'Lainnya') === project.projectTag
            );
            const barWidth = Math.min(100, project.recoveryRate);

            return (
              <section
                key={project.projectTag}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                        <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div>
                        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                          {project.projectTag}
                        </h2>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {project.transactionCount} transaksi tercatat
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                        project.isBep
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                      }`}
                    >
                      {project.isBep ? (
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>{project.isBep ? 'BEP Tercapai' : 'Belum BEP'}</span>
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3 border-y border-zinc-100 py-4 dark:border-zinc-800">
                    <div>
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Modal Keluar
                      </p>
                      <p className="tabular-nums mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {formatRupiah(project.totalOut)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        Bagi Hasil
                      </p>
                      <p className="tabular-nums mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatRupiah(project.totalIn)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {project.netProfit >= 0 ? 'Net Profit' : 'Defisit'}
                      </p>
                      <p
                        className={`tabular-nums mt-1 text-sm font-semibold ${
                          project.netProfit >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {formatRupiah(project.netProfit, { showSign: true })}
                      </p>
                    </div>
                  </div>

                  {/* BEP Progress */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        Pengembalian Modal
                      </span>
                      <span className="tabular-nums font-semibold text-zinc-950 dark:text-zinc-100">
                        {project.recoveryRate}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className={`h-full transition-all duration-300 ${
                          project.isBep
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : 'bg-amber-500 dark:bg-amber-400'
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Recent Project Transactions */}
                <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <p className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Riwayat Proyek
                  </p>
                  <ul className="space-y-2">
                    {projectTxs.slice(0, 4).map((tx) => {
                      const isIn = tx.type === 'INVESTMENT_IN';
                      return (
                        <li
                          key={tx.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <div className="min-w-0 truncate pr-3">
                            <span className="tabular-nums text-zinc-400 dark:text-zinc-500">
                              {formatDateId(tx.date)}
                            </span>{' '}
                            <span className="text-zinc-700 dark:text-zinc-300">
                              {tx.title}
                            </span>
                          </div>
                          <span
                            className={`tabular-nums shrink-0 font-medium ${
                              isIn
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-zinc-900 dark:text-zinc-100'
                            }`}
                          >
                            {isIn ? '+' : '-'}
                            {formatRupiah(tx.amount)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
