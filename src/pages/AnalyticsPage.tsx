import { useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Percent,
  Receipt,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useDuosaveStore } from '../store/useDuosaveStore';
import { buildAnalyticsReport } from '../utils/analytics';
import { formatDateId, formatRupiah } from '../utils/format';

export function AnalyticsPage() {
  const savings = useDuosaveStore((s) => s.savings);
  const transactions = useDuosaveStore((s) => s.transactions);

  const report = useMemo(
    () => buildAnalyticsReport(savings, transactions),
    [savings, transactions]
  );

  const maxMonthlyMagnitude = useMemo(() => {
    let max = 1;
    for (const m of report.monthlySeries) {
      const inflow = m.savingsIn + m.investmentIn;
      const outflow = m.expenseOut + m.investmentOut;
      if (inflow > max) max = inflow;
      if (outflow > max) max = outflow;
    }
    return max;
  }, [report.monthlySeries]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Analisa Keuangan
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Ringkasan performa tabungan, rasio pengeluaran, dan tren arus kas berdasarkan data tercatat.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Rasio Pengeluaran
            </span>
            <Percent className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-3 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {report.expenseRatioPct}%
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Dari total tabungan masuk
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              ROI Investasi
            </span>
            <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p
            className={`tabular-nums mt-3 text-2xl font-semibold ${
              report.investmentRoiPct >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {report.investmentRoiPct > 0 ? '+' : ''}
            {report.investmentRoiPct}%
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Akumulasi seluruh proyek
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Rata-rata Pengeluaran
            </span>
            <Receipt className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-3 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {formatRupiah(report.averageExpense)}
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Per transaksi pengeluaran
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Pengeluaran Terbesar
            </span>
            <Receipt className="h-4 w-4 text-rose-600 dark:text-rose-400" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-3 text-2xl font-semibold text-rose-600 dark:text-rose-400">
            {report.largestExpense
              ? formatRupiah(report.largestExpense.amount)
              : 'Rp0'}
          </p>
          <p className="mt-1 truncate text-xs text-zinc-500 dark:text-zinc-400">
            {report.largestExpense
              ? `${report.largestExpense.title} · ${formatDateId(report.largestExpense.date)}`
              : 'Belum ada pengeluaran'}
          </p>
        </div>
      </section>

      {/* Data-Driven Insights */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
          Sorotan Berbasis Data
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {report.insights.map((item) => {
            const Icon =
              item.tone === 'positive'
                ? CheckCircle2
                : item.tone === 'warning'
                ? AlertCircle
                : Info;
            const iconColor =
              item.tone === 'positive'
                ? 'text-emerald-600 dark:text-emerald-400'
                : item.tone === 'warning'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-zinc-500 dark:text-zinc-400';

            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-zinc-100 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`}
                  strokeWidth={1.75}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Member Consistency */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {report.memberStats.map((member) => (
          <div
            key={member.member}
            className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UserCheck className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
                <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  Konsistensi {member.label}
                </h2>
              </div>
              <span className="tabular-nums rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                {member.completionRate}% tercapai
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Periode Lunas
                </p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {member.lunasCount}/{member.monthsCount} bln
                </p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Rata-rata/Bln
                </p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {formatRupiah(member.averagePerMonth)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Total Setoran
                </p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  {formatRupiah(member.totalSaved)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Monthly Cashflow Trend */}
      <section className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B]">
        <div className="flex flex-col gap-2 border-b border-zinc-100 px-6 py-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Tren Arus Kas Bulanan
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Perbandingan dana masuk (tabungan + bagi hasil) dan dana keluar (pengeluaran + modal).
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
              Masuk
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-600 dark:bg-rose-500" />
              Keluar
            </span>
          </div>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {report.monthlySeries.map((row) => {
            const totalIn = row.savingsIn + row.investmentIn;
            const totalOut = row.expenseOut + row.investmentOut;
            const inWidth = Math.round((totalIn / maxMonthlyMagnitude) * 100);
            const outWidth = Math.round((totalOut / maxMonthlyMagnitude) * 100);

            return (
              <div
                key={row.periodKey}
                className="grid grid-cols-1 gap-3 px-6 py-3.5 sm:grid-cols-12 sm:items-center"
              >
                <div className="sm:col-span-2">
                  <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                    {row.label}
                  </p>
                </div>

                <div className="space-y-1.5 sm:col-span-7">
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                        style={{ width: `${inWidth}%` }}
                      />
                    </div>
                    <span className="tabular-nums w-24 text-right text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {formatRupiah(totalIn)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-rose-600 dark:bg-rose-500"
                        style={{ width: `${outWidth}%` }}
                      />
                    </div>
                    <span className="tabular-nums w-24 text-right text-xs font-medium text-rose-700 dark:text-rose-400">
                      {formatRupiah(totalOut)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:col-span-3 sm:justify-end">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 sm:hidden">
                    Arus Bersih
                  </span>
                  <span
                    className={`tabular-nums text-xs font-semibold ${
                      row.netFlow >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatRupiah(row.netFlow, { showSign: true })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
