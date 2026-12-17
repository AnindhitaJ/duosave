import { useMemo } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Info,
  Layers,
  Percent,
  Receipt,
  ShieldCheck,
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
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
          Analisa Keuangan
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-sm">
          Diagnosa otomatis pola pengeluaran, ketahanan kas, dan proyeksi BEP investasi.
        </p>
      </div>

      {/* 4 Smart KPI Cards */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#18181B] sm:p-5">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider sm:text-xs">
              Runway Kas
            </span>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 sm:h-4 sm:w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-2xl">
            {report.runwayMonths !== null ? `${report.runwayMonths} bln` : '-'}
          </p>
          <p className="tabular-nums mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
            Burn {formatRupiah(report.avgMonthlyBurn)}/bln
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#18181B] sm:p-5">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider sm:text-xs">
              Modal Tertahan
            </span>
            <Layers className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 sm:h-4 sm:w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-2xl">
            {formatRupiah(report.lockedCapital)}
          </p>
          <p className="tabular-nums mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
            BEP: {formatRupiah(report.potentialBalanceAfterBep)}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#18181B] sm:p-5">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider sm:text-xs">
              Biaya/Sesi
            </span>
            <Receipt className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-2xl">
            {formatRupiah(report.averageExpensePerSession)}
          </p>
          <p className="tabular-nums mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
            {report.topExpenseSessions.length} tanggal sesi
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#18181B] sm:p-5">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider sm:text-xs">
              Rasio Keluar
            </span>
            <Percent className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-2xl">
            {report.expenseRatioPct}%
          </p>
          <p className="tabular-nums mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
            ROI: {report.investmentRoiPct > 0 ? '+' : ''}
            {report.investmentRoiPct}%
          </p>
        </div>
      </section>

      {/* Diagnosa & Proyeksi Cerdas */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
          Diagnosa &amp; Proyeksi Cerdas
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
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                      {item.title}
                    </p>
                    {item.impact && (
                      <span className="tabular-nums rounded-md bg-zinc-200/70 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.impact}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pola Pengeluaran: Pos Terbesar & Sesi Terbesar */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Pos Pengeluaran Terbesar
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Pengelompokan otomatis berdasarkan judul pengeluaran yang berulang.
          </p>

          <div className="mt-4 space-y-3">
            {report.topExpenseClusters.slice(0, 5).map((cluster) => (
              <div key={cluster.title} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-900 dark:text-zinc-100">
                    {cluster.title}{' '}
                    <span className="text-zinc-400 dark:text-zinc-500">
                      ({cluster.count}x)
                    </span>
                  </span>
                  <span className="tabular-nums font-semibold text-zinc-950 dark:text-zinc-50">
                    {formatRupiah(cluster.totalAmount)}{' '}
                    <span className="font-normal text-zinc-500 dark:text-zinc-400">
                      ({cluster.sharePct}%)
                    </span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-rose-600 dark:bg-rose-500"
                    style={{ width: `${cluster.sharePct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Sesi Pengeluaran Terbesar
            </h2>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Total pengeluaran yang terjadi pada tanggal yang sama.
          </p>

          <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
            {report.topExpenseSessions.slice(0, 5).map((session) => (
              <li
                key={session.date}
                className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="tabular-nums text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                    {formatDateId(session.date)}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                    {session.items.join(' + ')}
                  </p>
                </div>
                <span className="tabular-nums shrink-0 text-sm font-semibold text-rose-600 dark:text-rose-400">
                  {formatRupiah(session.totalAmount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Proyeksi BEP Investasi */}
      {report.projectForecasts.length > 0 && (
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-[#18181B]">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
            <h2 className="text-base font-semibold text-zinc-950 dark:text-zinc-50">
              Proyeksi Pengembalian Modal (BEP)
            </h2>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {report.projectForecasts.map((pf) => (
              <div
                key={pf.projectTag}
                className="rounded-xl border border-zinc-100 p-4 dark:border-zinc-800"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {pf.projectTag}
                  </p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
                      pf.isBep
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                    }`}
                  >
                    {pf.isBep ? (
                      <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                    ) : (
                      <Clock className="h-3 w-3" strokeWidth={1.75} />
                    )}
                    <span>{pf.isBep ? 'BEP 100%' : `${pf.recoveryRate}% kembali`}</span>
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <div>
                    Rata-rata bagi hasil:{' '}
                    <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-100">
                      {pf.payoutCount > 0 ? formatRupiah(pf.averagePayout) : '-'}
                    </span>
                  </div>
                  <div>
                    Ritme pencairan:{' '}
                    <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-100">
                      {pf.averageIntervalDays ? `~${pf.averageIntervalDays} hari` : `${pf.payoutCount}x`}
                    </span>
                  </div>
                </div>

                {!pf.isBep && pf.estimatedPayoutsLeft !== null && (
                  <p className="mt-2.5 border-t border-zinc-100 pt-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
                    Butuh{' '}
                    <span className="tabular-nums font-semibold">
                      ~{pf.estimatedPayoutsLeft}x bagi hasil lagi
                    </span>{' '}
                    ({formatRupiah(pf.remainingToBep)})
                    {pf.estimatedBepDate
                      ? `, estimasi BEP ${formatDateId(pf.estimatedBepDate)}.`
                      : '.'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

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
