import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Layers,
  Percent,
  Receipt,
  TrendingUp,
} from 'lucide-react';
import { useDuosaveStore } from '../store/useDuosaveStore';
import { buildAnalyticsReport } from '../utils/analytics';
import { formatDateId, formatRupiah } from '../utils/format';

export function AnalyticsPage() {
  const savings = useDuosaveStore((s) => s.savings);
  const transactions = useDuosaveStore((s) => s.transactions);

  const [spendingTab, setSpendingTab] = useState<'clusters' | 'sessions'>('clusters');
  const [showAllMonths, setShowAllMonths] = useState(false);

  const report = useMemo(
    () => buildAnalyticsReport(savings, transactions),
    [savings, transactions]
  );

  const visibleMonths = useMemo(
    () => (showAllMonths ? report.monthlySeries : report.monthlySeries.slice(0, 6)),
    [report.monthlySeries, showAllMonths]
  );

  const maxMonthlyMagnitude = useMemo(() => {
    let max = 1;
    for (const m of visibleMonths) {
      const inflow = m.savingsIn + m.investmentIn;
      const outflow = m.expenseOut + m.investmentOut;
      if (inflow > max) max = inflow;
      if (outflow > max) max = outflow;
    }
    return max;
  }, [visibleMonths]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
            Analisa Keuangan
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-sm">
            Alokasi dana, pola pengeluaran, dan proyeksi saldo dari data tercatat.
          </p>
        </div>

        <span
          className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium ${
            report.healthStatus === 'Sehat'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
              : report.healthStatus === 'Waspada'
              ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
          }`}
        >
          Kas {report.healthStatus}
        </span>
      </div>

      {/* Alokasi Dana Bersama */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#18181B] sm:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 sm:text-base">
            Alokasi Total Tabungan
          </h2>
          <span className="tabular-nums text-xs font-semibold text-zinc-900 dark:text-zinc-100 sm:text-sm">
            {formatRupiah(report.allocation.totalPool)}
          </span>
        </div>

        <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <div
            className="bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            style={{ width: `${report.allocation.netBalancePct}%` }}
            title={`Saldo Tersedia: ${report.allocation.netBalancePct}%`}
          />
          <div
            className="bg-rose-600 transition-all duration-300 dark:bg-rose-500"
            style={{ width: `${report.allocation.expensePct}%` }}
            title={`Pengeluaran: ${report.allocation.expensePct}%`}
          />
          <div
            className="bg-amber-500 transition-all duration-300 dark:bg-amber-400"
            style={{ width: `${report.allocation.lockedPct}%` }}
            title={`Modal Tertahan: ${report.allocation.lockedPct}%`}
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
              Tersedia ({report.allocation.netBalancePct}%)
            </span>
            <p className="tabular-nums mt-0.5 font-semibold text-zinc-950 dark:text-zinc-50">
              {formatRupiah(report.allocation.netBalance)}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-xs bg-rose-600 dark:bg-rose-500" />
              Terpakai ({report.allocation.expensePct}%)
            </span>
            <p className="tabular-nums mt-0.5 font-semibold text-zinc-950 dark:text-zinc-50">
              {formatRupiah(report.allocation.totalExpense)}
            </p>
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-xs bg-amber-500 dark:bg-amber-400" />
              Tertahan ({report.allocation.lockedPct}%)
            </span>
            <p className="tabular-nums mt-0.5 font-semibold text-zinc-950 dark:text-zinc-50">
              {formatRupiah(report.allocation.lockedCapital)}
            </p>
          </div>
        </div>
      </section>

      {/* 4 Smart KPI Cards */}
      <section className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#18181B] sm:p-5">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider sm:text-xs">
              Proyeksi +3 Bln
            </span>
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 sm:h-4 sm:w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-2xl">
            {formatRupiah(report.projectedBalance3Months)}
          </p>
          <p className="tabular-nums mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
            Setoran +{formatRupiah(report.projectedMonthlySavings)}/bln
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
            Jika BEP: {formatRupiah(report.potentialBalanceAfterBep)}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#18181B] sm:p-5">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider sm:text-xs">
              Keluar/Bln Aktif
            </span>
            <Receipt className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-2xl">
            {formatRupiah(report.avgActiveExpenseMonth)}
          </p>
          <p className="tabular-nums mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
            {formatRupiah(report.averageExpensePerSession)}/sesi ({report.topExpenseSessions.length}x)
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-[#18181B] sm:p-5">
          <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
            <span className="text-[11px] font-medium uppercase tracking-wider sm:text-xs">
              Rasio &amp; ROI
            </span>
            <Percent className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
          </div>
          <p className="tabular-nums mt-2 text-lg font-semibold text-zinc-950 dark:text-zinc-50 sm:mt-3 sm:text-2xl">
            {report.expenseRatioPct}% keluar
          </p>
          <p className="tabular-nums mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-xs">
            ROI Investasi: {report.investmentRoiPct > 0 ? '+' : ''}
            {report.investmentRoiPct}%
          </p>
        </div>
      </section>

      {/* Diagnosa & Proyeksi */}
      <section className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B]">
        <div className="border-b border-zinc-100 px-4 py-3 dark:border-zinc-800 sm:px-6 sm:py-4">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 sm:text-base">
            Diagnosa &amp; Proyeksi
          </h2>
        </div>
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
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
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <Icon
                    className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`}
                    strokeWidth={1.75}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {item.detail}
                    </p>
                  </div>
                </div>
                {item.metric && (
                  <span className="tabular-nums shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {item.metric}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Pola Pengeluaran: Mobile Tabs, Desktop Side-by-Side */}
      <section className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
        {/* Mobile Tab Switcher */}
        <div className="grid grid-cols-2 rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#18181B] lg:hidden">
          <button
            type="button"
            onClick={() => setSpendingTab('clusters')}
            className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
              spendingTab === 'clusters'
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Pos Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setSpendingTab('sessions')}
            className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
              spendingTab === 'sessions'
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Sesi Terbesar
          </button>
        </div>

        <div
          className={`rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#18181B] sm:p-6 ${
            spendingTab === 'clusters' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 sm:text-base">
              Pos Pengeluaran Terbesar
            </h2>
          </div>

          <div className="mt-4 space-y-3">
            {report.topExpenseClusters.slice(0, 5).map((cluster) => (
              <div key={cluster.title} className="space-y-1">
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

        <div
          className={`rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#18181B] sm:p-6 ${
            spendingTab === 'sessions' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 sm:text-base">
              Sesi Pengeluaran Terbesar
            </h2>
          </div>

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

      {/* Arus Kas Bulanan (Ringkas, 6 bulan terbaru + toggle) */}
      <section className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B]">
        <div className="flex items-center justify-between gap-2 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800 sm:px-6 sm:py-4">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 sm:text-base">
              Arus Kas Bulanan
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
              Dana masuk vs keluar per bulan (terbaru di atas).
            </p>
          </div>
          {report.monthlySeries.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllMonths((prev) => !prev)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <span>
                {showAllMonths
                  ? 'Ringkas'
                  : `Semua (${report.monthlySeries.length})`}
              </span>
              {showAllMonths ? (
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          )}
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {visibleMonths.map((row) => {
            const totalIn = row.savingsIn + row.investmentIn;
            const totalOut = row.expenseOut + row.investmentOut;
            const inWidth = Math.round((totalIn / maxMonthlyMagnitude) * 100);
            const outWidth = Math.round((totalOut / maxMonthlyMagnitude) * 100);

            return (
              <div
                key={row.periodKey}
                className="grid grid-cols-12 items-center gap-2 px-4 py-2.5 sm:gap-3 sm:px-6 sm:py-3"
              >
                <div className="col-span-3 sm:col-span-2">
                  <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50 sm:text-sm">
                    {row.label}
                  </p>
                </div>

                <div className="col-span-6 space-y-1 sm:col-span-7">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                        style={{ width: `${inWidth}%` }}
                      />
                    </div>
                    <span className="tabular-nums hidden w-24 text-right text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:inline">
                      {formatRupiah(totalIn)}
                    </span>
                  </div>

                  {totalOut > 0 && (
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-rose-600 dark:bg-rose-500"
                          style={{ width: `${outWidth}%` }}
                        />
                      </div>
                      <span className="tabular-nums hidden w-24 text-right text-xs font-medium text-rose-700 dark:text-rose-400 sm:inline">
                        {formatRupiah(totalOut)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="col-span-3 text-right">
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
