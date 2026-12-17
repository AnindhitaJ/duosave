import type { SavingsEntry, Transaction } from '../types/finance';
import {
  calculateFinancialSummary,
  calculateProjectSummaries,
} from './calculations';
import { formatDateId, formatRupiah, SHORT_MONTH_NAMES } from './format';

export interface MonthlyBreakdown {
  periodKey: string; // YYYY-MM
  label: string;
  savingsIn: number;
  expenseOut: number;
  investmentOut: number;
  investmentIn: number;
  netFlow: number;
}

export interface MemberAnalytics {
  member: 'dhita' | 'ferdi';
  label: string;
  totalSaved: number;
  totalTarget: number;
  deficit: number;
  monthsCount: number;
  lunasCount: number;
  completionRate: number;
  averagePerMonth: number;
}

export interface ExpenseCluster {
  title: string;
  count: number;
  totalAmount: number;
  sharePct: number;
}

export interface ExpenseSession {
  date: string;
  items: string[];
  totalAmount: number;
}

export interface ProjectForecast {
  projectTag: string;
  totalOut: number;
  totalIn: number;
  netProfit: number;
  remainingToBep: number;
  isBep: boolean;
  recoveryRate: number;
  payoutCount: number;
  averagePayout: number;
  estimatedPayoutsLeft: number | null;
  averageIntervalDays: number | null;
  estimatedBepDate: string | null;
}

export interface FundAllocation {
  netBalance: number;
  netBalancePct: number;
  totalExpense: number;
  expensePct: number;
  lockedCapital: number;
  lockedPct: number;
  totalPool: number;
}

export interface SmartInsight {
  id: string;
  tone: 'positive' | 'warning' | 'neutral';
  title: string;
  detail: string;
  metric?: string;
}

export interface AnalyticsReport {
  healthStatus: 'Sehat' | 'Waspada' | 'Defisit';
  expenseRatioPct: number;
  investmentRoiPct: number;
  netBalance: number;
  lockedCapital: number;
  potentialBalanceAfterBep: number;
  projectedBalance3Months: number;
  projectedMonthlySavings: number;
  avgActiveExpenseMonth: number;
  averageExpensePerSession: number;
  allocation: FundAllocation;
  topExpenseClusters: ExpenseCluster[];
  topExpenseSessions: ExpenseSession[];
  projectForecasts: ProjectForecast[];
  monthlySeries: MonthlyBreakdown[];
  memberStats: MemberAnalytics[];
  insights: SmartInsight[];
}

function formatPeriodLabel(periodKey: string): string {
  const [yearStr, monthStr] = periodKey.split('-');
  const monthIdx = Number(monthStr) - 1;
  const shortMonth = SHORT_MONTH_NAMES[monthIdx] ?? monthStr;
  return `${shortMonth} ${yearStr}`;
}

function addDaysIso(dateStr: string, days: number): string {
  const date = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateStr;
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function diffDaysIso(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00Z`).getTime();
  const db = new Date(`${b}T00:00:00Z`).getTime();
  if (Number.isNaN(da) || Number.isNaN(db)) return 0;
  return Math.max(1, Math.round(Math.abs(db - da) / (1000 * 60 * 60 * 24)));
}

export function buildAnalyticsReport(
  savings: SavingsEntry[],
  transactions: Transaction[]
): AnalyticsReport {
  const summary = calculateFinancialSummary(savings, transactions);
  const projects = calculateProjectSummaries(transactions);

  const expenseRatioPct =
    summary.totalSavings > 0
      ? Math.round((summary.totalExpense / summary.totalSavings) * 100)
      : 0;

  const investmentRoiPct =
    summary.totalInvestmentOut > 0
      ? Math.round(
          ((summary.totalInvestmentIn - summary.totalInvestmentOut) /
            summary.totalInvestmentOut) *
            100
        )
      : 0;

  const lockedCapital = projects.reduce(
    (sum, p) => sum + Math.max(0, p.totalOut - p.totalIn),
    0
  );
  const potentialBalanceAfterBep = summary.netBalance + lockedCapital;

  // Fund allocation of total savings pool
  const poolBase = Math.max(1, summary.totalSavings);
  const netBalanceClamped = Math.max(0, summary.netBalance);
  const allocation: FundAllocation = {
    netBalance: summary.netBalance,
    netBalancePct: Math.min(100, Math.round((netBalanceClamped / poolBase) * 100)),
    totalExpense: summary.totalExpense,
    expensePct: Math.min(100, Math.round((summary.totalExpense / poolBase) * 100)),
    lockedCapital,
    lockedPct: Math.min(100, Math.round((lockedCapital / poolBase) * 100)),
    totalPool: summary.totalSavings,
  };

  const healthStatus: AnalyticsReport['healthStatus'] =
    summary.netBalance < 0
      ? 'Defisit'
      : expenseRatioPct > 60
      ? 'Waspada'
      : 'Sehat';

  const expenses = transactions.filter((tx) => tx.type === 'EXPENSE');

  // Group expenses by normalized title
  const clusterMap = new Map<
    string,
    { title: string; count: number; totalAmount: number }
  >();
  for (const tx of expenses) {
    const key = tx.title.trim().toLowerCase();
    const existing = clusterMap.get(key) ?? {
      title: tx.title.trim(),
      count: 0,
      totalAmount: 0,
    };
    existing.count += 1;
    existing.totalAmount += tx.amount;
    clusterMap.set(key, existing);
  }
  const topExpenseClusters: ExpenseCluster[] = Array.from(clusterMap.values())
    .map((item) => ({
      ...item,
      sharePct:
        summary.totalExpense > 0
          ? Math.round((item.totalAmount / summary.totalExpense) * 100)
          : 0,
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount);

  // Group expenses by date (session)
  const sessionMap = new Map<string, { items: string[]; totalAmount: number }>();
  for (const tx of expenses) {
    const bucket = sessionMap.get(tx.date) ?? { items: [], totalAmount: 0 };
    bucket.items.push(tx.title.trim());
    bucket.totalAmount += tx.amount;
    sessionMap.set(tx.date, bucket);
  }
  const topExpenseSessions: ExpenseSession[] = Array.from(sessionMap.entries())
    .map(([date, data]) => ({
      date,
      items: data.items,
      totalAmount: data.totalAmount,
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount);

  const averageExpensePerSession =
    topExpenseSessions.length > 0
      ? Math.round(summary.totalExpense / topExpenseSessions.length)
      : 0;

  // Monthly aggregation
  const monthMap = new Map<string, MonthlyBreakdown>();
  const ensurePeriod = (periodKey: string): MonthlyBreakdown => {
    const existing = monthMap.get(periodKey);
    if (existing) return existing;
    const created: MonthlyBreakdown = {
      periodKey,
      label: formatPeriodLabel(periodKey),
      savingsIn: 0,
      expenseOut: 0,
      investmentOut: 0,
      investmentIn: 0,
      netFlow: 0,
    };
    monthMap.set(periodKey, created);
    return created;
  };

  for (const entry of savings) {
    const periodKey = `${entry.year}-${String(entry.month).padStart(2, '0')}`;
    ensurePeriod(periodKey).savingsIn += entry.savedAmount;
  }

  for (const tx of transactions) {
    const periodKey = tx.date.slice(0, 7);
    if (periodKey.length !== 7) continue;
    const bucket = ensurePeriod(periodKey);
    if (tx.type === 'EXPENSE') bucket.expenseOut += tx.amount;
    else if (tx.type === 'INVESTMENT_OUT') bucket.investmentOut += tx.amount;
    else if (tx.type === 'INVESTMENT_IN') bucket.investmentIn += tx.amount;
  }

  const monthlySeries = Array.from(monthMap.values())
    .map((m) => ({
      ...m,
      netFlow: m.savingsIn + m.investmentIn - (m.expenseOut + m.investmentOut),
    }))
    .sort((a, b) => b.periodKey.localeCompare(a.periodKey)); // Newest first

  const monthsWithExpense = monthlySeries.filter((m) => m.expenseOut > 0);
  const avgActiveExpenseMonth =
    monthsWithExpense.length > 0
      ? Math.round(summary.totalExpense / monthsWithExpense.length)
      : 0;

  // Member consistency stats
  const memberStats: MemberAnalytics[] = (['dhita', 'ferdi'] as const).map(
    (member) => {
      const entries = savings.filter((s) => s.member === member);
      const totalSaved = entries.reduce((acc, s) => acc + s.savedAmount, 0);
      const totalTarget = entries.reduce((acc, s) => acc + s.targetAmount, 0);
      const deficit = Math.max(0, totalTarget - totalSaved);
      const lunasCount = entries.filter(
        (s) => s.savedAmount >= s.targetAmount
      ).length;
      const completionRate =
        totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
      const averagePerMonth =
        entries.length > 0 ? Math.round(totalSaved / entries.length) : 0;

      return {
        member,
        label: member === 'dhita' ? 'Dhita' : 'Ferdi',
        totalSaved,
        totalTarget,
        deficit,
        monthsCount: entries.length,
        lunasCount,
        completionRate,
        averagePerMonth,
      };
    }
  );

  // 3-month balance projection based on combined monthly savings pace vs overall expense rate
  const projectedMonthlySavings = memberStats.reduce(
    (sum, m) => sum + m.averagePerMonth,
    0
  );
  const avgOverallExpensePerMonth =
    monthlySeries.length > 0
      ? Math.round(summary.totalExpense / monthlySeries.length)
      : 0;
  const netMonthlyPace = projectedMonthlySavings - avgOverallExpensePerMonth;
  const projectedBalance3Months = summary.netBalance + netMonthlyPace * 3;

  // Project BEP Forecast
  const projectForecasts: ProjectForecast[] = projects.map((project) => {
    const payouts = transactions
      .filter(
        (tx) =>
          tx.type === 'INVESTMENT_IN' &&
          (tx.projectTag?.trim() || 'Lainnya') === project.projectTag
      )
      .sort((a, b) => a.date.localeCompare(b.date));

    const remainingToBep = Math.max(0, project.totalOut - project.totalIn);
    const payoutCount = payouts.length;
    const averagePayout =
      payoutCount > 0 ? Math.round(project.totalIn / payoutCount) : 0;

    let averageIntervalDays: number | null = null;
    if (payoutCount >= 2) {
      let totalDays = 0;
      for (let i = 1; i < payoutCount; i++) {
        totalDays += diffDaysIso(payouts[i - 1].date, payouts[i].date);
      }
      averageIntervalDays = Math.round(totalDays / (payoutCount - 1));
    }

    const estimatedPayoutsLeft =
      !project.isBep && averagePayout > 0
        ? Math.ceil(remainingToBep / averagePayout)
        : null;

    let estimatedBepDate: string | null = null;
    if (
      !project.isBep &&
      estimatedPayoutsLeft !== null &&
      averageIntervalDays !== null &&
      payoutCount > 0
    ) {
      const lastPayoutDate = payouts[payoutCount - 1].date;
      estimatedBepDate = addDaysIso(
        lastPayoutDate,
        estimatedPayoutsLeft * averageIntervalDays
      );
    }

    return {
      projectTag: project.projectTag,
      totalOut: project.totalOut,
      totalIn: project.totalIn,
      netProfit: project.netProfit,
      remainingToBep,
      isBep: project.isBep,
      recoveryRate: project.recoveryRate,
      payoutCount,
      averagePayout,
      estimatedPayoutsLeft,
      averageIntervalDays,
      estimatedBepDate,
    };
  });

  // Concise, high-signal insights
  const insights: SmartInsight[] = [];

  if (lockedCapital > 0) {
    insights.push({
      id: 'locked-capital',
      tone: 'warning',
      title: 'Modal investasi masih tertahan',
      detail: `Jika seluruh proyek aktif BEP, Saldo Bersih naik menjadi ${formatRupiah(potentialBalanceAfterBep)}.`,
      metric: formatRupiah(lockedCapital),
    });
  } else if (summary.totalInvestmentOut > 0) {
    insights.push({
      id: 'all-bep',
      tone: 'positive',
      title: 'Semua investasi sudah BEP',
      detail: `Seluruh modal keluar (${formatRupiah(summary.totalInvestmentOut)}) telah kembali.`,
      metric: '100%',
    });
  }

  for (const pf of projectForecasts) {
    if (!pf.isBep && pf.estimatedPayoutsLeft !== null) {
      insights.push({
        id: `forecast-${pf.projectTag}`,
        tone: 'neutral',
        title: `Estimasi BEP ${pf.projectTag}`,
        detail: `Butuh ~${pf.estimatedPayoutsLeft}x bagi hasil lagi (rata-rata ${formatRupiah(pf.averagePayout)}${pf.estimatedBepDate ? `, target ${formatDateId(pf.estimatedBepDate)}` : ''}).`,
        metric: `-${formatRupiah(pf.remainingToBep)}`,
      });
    }
  }

  if (topExpenseClusters.length > 0 && summary.totalExpense > 0) {
    const top = topExpenseClusters[0];
    insights.push({
      id: 'top-driver',
      tone: top.sharePct >= 50 ? 'warning' : 'neutral',
      title: `Pos terbesar: ${top.title}`,
      detail: `Tercatat ${top.count}x dan menyumbang ${top.sharePct}% dari total pengeluaran murni.`,
      metric: formatRupiah(top.totalAmount),
    });
  }

  const [dhita, ferdi] = memberStats;
  if (dhita && ferdi) {
    const diff = Math.abs(dhita.totalSaved - ferdi.totalSaved);
    if (diff === 0 && dhita.deficit === 0 && ferdi.deficit === 0) {
      insights.push({
        id: 'balanced',
        tone: 'positive',
        title: 'Kontribusi tabungan seimbang 50:50',
        detail: `Dhita dan Ferdi masing-masing telah melunasi ${dhita.lunasCount} dan ${ferdi.lunasCount} bulan.`,
        metric: formatRupiah(dhita.totalSaved),
      });
    } else {
      const leader = dhita.totalSaved >= ferdi.totalSaved ? dhita : ferdi;
      const trailer = dhita.totalSaved >= ferdi.totalSaved ? ferdi : dhita;
      insights.push({
        id: 'gap',
        tone: 'warning',
        title: `${leader.label} unggul ${formatRupiah(diff)}`,
        detail: `${trailer.label} memiliki total ${formatRupiah(trailer.totalSaved)}${trailer.deficit > 0 ? ` (kurang target ${formatRupiah(trailer.deficit)})` : ''}.`,
        metric: formatRupiah(diff),
      });
    }
  }

  return {
    healthStatus,
    expenseRatioPct,
    investmentRoiPct,
    netBalance: summary.netBalance,
    lockedCapital,
    potentialBalanceAfterBep,
    projectedBalance3Months,
    projectedMonthlySavings,
    avgActiveExpenseMonth,
    averageExpensePerSession,
    allocation,
    topExpenseClusters,
    topExpenseSessions,
    projectForecasts,
    monthlySeries,
    memberStats,
    insights,
  };
}
