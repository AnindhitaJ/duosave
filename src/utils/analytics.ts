import type { SavingsEntry, Transaction } from '../types/finance';
import {
  calculateFinancialSummary,
  calculateProjectSummaries,
} from './calculations';
import { formatRupiah, SHORT_MONTH_NAMES } from './format';

export interface MonthlyBreakdown {
  periodKey: string; // YYYY-MM
  label: string; // e.g. "Apr 2026"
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
  monthsCount: number;
  lunasCount: number;
  completionRate: number;
  averagePerMonth: number;
}

export interface DataInsight {
  id: string;
  tone: 'positive' | 'warning' | 'neutral';
  title: string;
  detail: string;
}

export interface AnalyticsReport {
  expenseRatioPct: number;
  investmentRoiPct: number;
  averageExpense: number;
  largestExpense: Transaction | null;
  highestExpenseMonth: MonthlyBreakdown | null;
  monthlySeries: MonthlyBreakdown[];
  memberStats: MemberAnalytics[];
  insights: DataInsight[];
}

function formatPeriodLabel(periodKey: string): string {
  const [yearStr, monthStr] = periodKey.split('-');
  const monthIdx = Number(monthStr) - 1;
  const shortMonth = SHORT_MONTH_NAMES[monthIdx] ?? monthStr;
  return `${shortMonth} ${yearStr}`;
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

  const expenses = transactions.filter((tx) => tx.type === 'EXPENSE');
  const averageExpense =
    expenses.length > 0 ? Math.round(summary.totalExpense / expenses.length) : 0;

  const largestExpense =
    expenses.length > 0
      ? expenses.reduce((max, tx) => (tx.amount > max.amount ? tx : max))
      : null;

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
    const bucket = ensurePeriod(periodKey);
    bucket.savingsIn += entry.savedAmount;
  }

  for (const tx of transactions) {
    const periodKey = tx.date.slice(0, 7);
    if (periodKey.length !== 7) continue;
    const bucket = ensurePeriod(periodKey);
    if (tx.type === 'EXPENSE') {
      bucket.expenseOut += tx.amount;
    } else if (tx.type === 'INVESTMENT_OUT') {
      bucket.investmentOut += tx.amount;
    } else if (tx.type === 'INVESTMENT_IN') {
      bucket.investmentIn += tx.amount;
    }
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

  // Member consistency stats
  const memberStats: MemberAnalytics[] = (['dhita', 'ferdi'] as const).map(
    (member) => {
      const entries = savings.filter((s) => s.member === member);
      const totalSaved = entries.reduce((acc, s) => acc + s.savedAmount, 0);
      const totalTarget = entries.reduce((acc, s) => acc + s.targetAmount, 0);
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
        monthsCount: entries.length,
        lunasCount,
        completionRate,
        averagePerMonth,
      };
    }
  );

  // Rule-based insights strictly from real data
  const insights: DataInsight[] = [];

  if (summary.totalSavings > 0) {
    insights.push({
      id: 'expense-ratio',
      tone: expenseRatioPct <= 40 ? 'positive' : 'warning',
      title: `Rasio pengeluaran ${expenseRatioPct}% dari total tabungan`,
      detail: `Dari ${formatRupiah(summary.totalSavings)} tabungan terkumpul, sebesar ${formatRupiah(summary.totalExpense)} dipakai untuk pengeluaran murni.`,
    });
  }

  for (const project of projects) {
    if (project.isBep) {
      insights.push({
        id: `bep-${project.projectTag}`,
        tone: 'positive',
        title: `Proyek ${project.projectTag} sudah mencapai BEP`,
        detail:
          project.netProfit > 0
            ? `Modal ${formatRupiah(project.totalOut)} telah kembali dengan profit bersih ${formatRupiah(project.netProfit)}.`
            : `Modal ${formatRupiah(project.totalOut)} telah kembali 100% (${formatRupiah(project.totalIn)}).`,
      });
    } else {
      const remaining = Math.max(0, project.totalOut - project.totalIn);
      insights.push({
        id: `deficit-${project.projectTag}`,
        tone: 'warning',
        title: `Proyek ${project.projectTag} butuh ${formatRupiah(remaining)} lagi untuk BEP`,
        detail: `Baru kembali ${project.recoveryRate}% (${formatRupiah(project.totalIn)} dari modal ${formatRupiah(project.totalOut)}).`,
      });
    }
  }

  if (highestExpenseMonth) {
    insights.push({
      id: 'peak-expense',
      tone: 'neutral',
      title: `Pengeluaran tertinggi pada ${highestExpenseMonth.label}`,
      detail: `Total pengeluaran murni pada bulan tersebut mencapai ${formatRupiah(highestExpenseMonth.expenseOut)}.`,
    });
  }

  return {
    expenseRatioPct,
    investmentRoiPct,
    averageExpense,
    largestExpense,
    highestExpenseMonth,
    monthlySeries,
    memberStats,
    insights,
  };
}
