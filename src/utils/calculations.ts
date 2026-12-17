import type {
  FinancialSummary,
  ProjectSummary,
  SavingsEntry,
  Transaction,
} from '../types/finance';

export function calculateFinancialSummary(
  savings: SavingsEntry[],
  transactions: Transaction[]
): FinancialSummary {
  let totalSavingsDhita = 0;
  let totalSavingsFerdi = 0;

  for (const entry of savings) {
    if (entry.member === 'dhita') {
      totalSavingsDhita += entry.savedAmount;
    } else if (entry.member === 'ferdi') {
      totalSavingsFerdi += entry.savedAmount;
    }
  }

  const totalSavings = totalSavingsDhita + totalSavingsFerdi;

  let totalExpense = 0;
  let totalInvestmentOut = 0;
  let totalInvestmentIn = 0;

  for (const tx of transactions) {
    if (tx.type === 'EXPENSE') {
      totalExpense += tx.amount;
    } else if (tx.type === 'INVESTMENT_OUT') {
      totalInvestmentOut += tx.amount;
    } else if (tx.type === 'INVESTMENT_IN') {
      totalInvestmentIn += tx.amount;
    }
  }

  const netUsage = totalExpense + totalInvestmentOut - totalInvestmentIn;
  const netBalance = totalSavings - netUsage;

  return {
    totalSavingsDhita,
    totalSavingsFerdi,
    totalSavings,
    totalExpense,
    totalInvestmentOut,
    totalInvestmentIn,
    netUsage,
    netBalance,
  };
}

export function calculateProjectSummaries(
  transactions: Transaction[]
): ProjectSummary[] {
  const projectMap = new Map<
    string,
    { totalOut: number; totalIn: number; transactionCount: number }
  >();

  for (const tx of transactions) {
    if (tx.type !== 'INVESTMENT_OUT' && tx.type !== 'INVESTMENT_IN') {
      continue;
    }
    const tag = tx.projectTag?.trim() || 'Lainnya';
    const current = projectMap.get(tag) ?? {
      totalOut: 0,
      totalIn: 0,
      transactionCount: 0,
    };

    if (tx.type === 'INVESTMENT_OUT') {
      current.totalOut += tx.amount;
    } else {
      current.totalIn += tx.amount;
    }
    current.transactionCount += 1;
    projectMap.set(tag, current);
  }

  return Array.from(projectMap.entries())
    .map(([projectTag, data]) => {
      const netProfit = data.totalIn - data.totalOut;
      const isBep = data.totalOut > 0 ? data.totalIn >= data.totalOut : data.totalIn > 0;
      const recoveryRate =
        data.totalOut > 0
          ? Math.min(999, Math.round((data.totalIn / data.totalOut) * 100))
          : 100;

      return {
        projectTag,
        totalOut: data.totalOut,
        totalIn: data.totalIn,
        netProfit,
        isBep,
        recoveryRate,
        transactionCount: data.transactionCount,
      };
    })
    .sort((a, b) => b.totalOut - a.totalOut);
}

export function sortTransactionsDesc(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.createdAt.localeCompare(a.createdAt);
  });
}
