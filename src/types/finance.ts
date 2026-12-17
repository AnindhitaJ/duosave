export type MemberId = 'dhita' | 'ferdi';

export type TransactionType = 'EXPENSE' | 'INVESTMENT_OUT' | 'INVESTMENT_IN';

export interface SavingsEntry {
  id: string;
  member: MemberId;
  year: number;
  month: number; // 1 - 12
  targetAmount: number;
  savedAmount: number;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  type: TransactionType;
  projectTag?: string;
  amount: number;
  createdAt: string;
}

export interface FinancialSummary {
  totalSavingsDhita: number;
  totalSavingsFerdi: number;
  totalSavings: number;
  totalExpense: number;
  totalInvestmentOut: number;
  totalInvestmentIn: number;
  netUsage: number;
  netBalance: number;
}

export interface ProjectSummary {
  projectTag: string;
  totalOut: number;
  totalIn: number;
  netProfit: number;
  isBep: boolean;
  recoveryRate: number;
  transactionCount: number;
}
