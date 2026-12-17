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
  remainingToBep: number;
  isBep: boolean;
  recoveryRate: number;
  payoutCount: number;
  averagePayout: number;
  estimatedPayoutsLeft: number | null;
  averageIntervalDays: number | null;
  estimatedBepDate: string | null;
}

export interface SmartInsight {
  id: string;
  category: 'cashflow' | 'investment' | 'spending' | 'savings';
  tone: 'positive' | 'warning' | 'neutral';
  title: string;
  detail: string;
  impact?: string;
}

export interface AnalyticsReport {
  expenseRatioPct: number;
  investmentRoiPct: number;
  lockedCapital: number;
  potentialBalanceAfterBep: number;
  averageExpensePerSession: number;
  avgMonthlyBurn: number;
  runwayMonths: number | null;
  largestExpense: Transaction | null;
  highestExpenseMonth: MonthlyBreakdown | null;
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

  const expenses = transactions.filter((tx) => tx.type === 'EXPENSE');
  const largestExpense =
    expenses.length > 0
      ? expenses.reduce((max, tx) => (tx.amount > max.amount ? tx : max))
      : null;

  // Group expenses by normalized title (recurring activity driver)
  const clusterMap = new Map<string, { title: string; count: number; totalAmount: number }>();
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

  // Group expenses by date (outing / date session)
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
    .sort((a, b) => a.periodKey.localeCompare(b.periodKey));

  const monthsWithExpense = monthlySeries.filter((m) => m.expenseOut > 0);
  const highestExpenseMonth =
    monthsWithExpense.length > 0
      ? monthsWithExpense.reduce((max, m) =>
          m.expenseOut > max.expenseOut ? m : max
        )
      : null;

  // Burn rate across active span (from first month to last month)
  const activeSpanMonths = Math.max(1, monthlySeries.length);
  const avgMonthlyBurn = Math.round(summary.totalExpense / activeSpanMonths);
  const runwayMonths =
    avgMonthlyBurn > 0 && summary.netBalance > 0
      ? Number((summary.netBalance / avgMonthlyBurn).toFixed(1))
      : null;

  // Project BEP Forecast based on actual payout cadence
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

  // Smart Data-Driven Insights & Actionable Recommendations
  const insights: SmartInsight[] = [];

  if (lockedCapital > 0) {
    insights.push({
      id: 'locked-capital',
      category: 'investment',
      tone: 'warning',
      title: `${formatRupiah(lockedCapital)} modal masih tertahan di investasi`,
      detail: `Dana tersebut belum kembali sebagai bagi hasil. Jika seluruh proyek mencapai BEP, Saldo Bersih akan naik menjadi ${formatRupiah(potentialBalanceAfterBep)}.`,
      impact: `Potensi saldo +${formatRupiah(lockedCapital)}`,
    });
  } else if (summary.totalInvestmentOut > 0) {
    insights.push({
      id: 'all-bep',
      category: 'investment',
      tone: 'positive',
      title: 'Seluruh modal investasi sudah kembali (100% BEP)',
      detail: `Tidak ada modal yang tertahan. Total bagi hasil masuk sebesar ${formatRupiah(summary.totalInvestmentIn)}.`,
    });
  }

  for (const pf of projectForecasts) {
    if (!pf.isBep && pf.estimatedPayoutsLeft !== null) {
      const dateHint = pf.estimatedBepDate
        ? ` (estimasi sekitar ${formatDateId(pf.estimatedBepDate)} jika ritme bagi hasil tetap)`
        : '';
      insights.push({
        id: `forecast-${pf.projectTag}`,
        category: 'investment',
        tone: 'neutral',
        title: `Proyeksi BEP ${pf.projectTag}: ~${pf.estimatedPayoutsLeft}x bagi hasil lagi`,
        detail: `Rata-rata bagi hasil ${formatRupiah(pf.averagePayout)} per pencairan${pf.averageIntervalDays ? ` setiap ~${pf.averageIntervalDays} hari` : ''}${dateHint}.`,
        impact: `Sisa modal ${formatRupiah(pf.remainingToBep)}`,
      });
    }
  }

  if (topExpenseClusters.length > 0 && summary.totalExpense > 0) {
    const top = topExpenseClusters[0];
    insights.push({
      id: 'top-expense-driver',
      category: 'spending',
      tone: top.sharePct >= 50 ? 'warning' : 'neutral',
      title: `Pos "${top.title}" mendominasi ${top.sharePct}% pengeluaran`,
      detail: `Tercatat ${top.count}x dengan total ${formatRupiah(top.totalAmount)} dari total pengeluaran murni ${formatRupiah(summary.totalExpense)}.`,
      impact:
        topExpenseSessions.length > 0
          ? `Sesi terbesar: ${formatDateId(topExpenseSessions[0].date)} (${formatRupiah(topExpenseSessions[0].totalAmount)})`
          : undefined,
    });
  }

  const [dhita, ferdi] = memberStats;
  if (dhita && ferdi) {
    const diff = Math.abs(dhita.totalSaved - ferdi.totalSaved);
    if (diff === 0 && dhita.deficit === 0 && ferdi.deficit === 0) {
      insights.push({
        id: 'savings-balanced',
        category: 'savings',
        tone: 'positive',
        title: 'Kontribusi tabungan Dhita & Ferdi seimbang 50:50',
        detail: `Keduanya telah melunasi ${dhita.lunasCount + ferdi.lunasCount} periode bulanan dengan total masing-masing ${formatRupiah(dhita.totalSaved)}.`,
      });
    } else {
      const leader = dhita.totalSaved >= ferdi.totalSaved ? dhita : ferdi;
      const trailer = dhita.totalSaved >= ferdi.totalSaved ? ferdi : dhita;
      insights.push({
        id: 'savings-gap',
        category: 'savings',
        tone: 'warning',
        title: `Selisih kontribusi ${formatRupiah(diff)} (${leader.label} lebih unggul)`,
        detail: `${trailer.label} memiliki total ${formatRupiah(trailer.totalSaved)}${trailer.deficit > 0 ? ` dengan tunggakan target ${formatRupiah(trailer.deficit)}` : ''}.`,
      });
    }
  }

  return {
    expenseRatioPct,
    investmentRoiPct,
    lockedCapital,
    potentialBalanceAfterBep,
    averageExpensePerSession,
    avgMonthlyBurn,
    runwayMonths,
    largestExpense,
    highestExpenseMonth,
    topExpenseClusters,
    topExpenseSessions,
    projectForecasts,
    monthlySeries,
    memberStats,
    insights,
  };
}
