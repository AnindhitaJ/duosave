import { supabase } from './supabase';
import type { MemberId, SavingsEntry, Transaction, TransactionType } from '../types/finance';

interface DbSavingsRow {
  id: string;
  member: MemberId;
  year: number;
  month: number;
  target_amount: number;
  saved_amount: number;
  updated_at: string;
}

interface DbTransactionRow {
  id: string;
  date: string;
  title: string;
  type: TransactionType;
  project_tag: string | null;
  amount: number;
  created_at: string;
}

interface DbProjectTagRow {
  name: string;
}

export function toDbSavings(entry: SavingsEntry): DbSavingsRow {
  return {
    id: entry.id,
    member: entry.member,
    year: entry.year,
    month: entry.month,
    target_amount: entry.targetAmount,
    saved_amount: entry.savedAmount,
    updated_at: entry.updatedAt,
  };
}

export function fromDbSavings(row: DbSavingsRow): SavingsEntry {
  return {
    id: row.id,
    member: row.member,
    year: row.year,
    month: row.month,
    targetAmount: row.target_amount,
    savedAmount: row.saved_amount,
    updatedAt: row.updated_at,
  };
}

export function toDbTransaction(tx: Transaction): DbTransactionRow {
  return {
    id: tx.id,
    date: tx.date,
    title: tx.title,
    type: tx.type,
    project_tag: tx.projectTag ?? null,
    amount: tx.amount,
    created_at: tx.createdAt,
  };
}

export function fromDbTransaction(row: DbTransactionRow): Transaction {
  return {
    id: row.id,
    date: row.date,
    title: row.title,
    type: row.type,
    projectTag: row.project_tag ?? undefined,
    amount: row.amount,
    createdAt: row.created_at,
  };
}

export async function fetchAllFromSupabase(): Promise<{
  savings: SavingsEntry[];
  transactions: Transaction[];
  projectTags: string[];
}> {
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi.');
  }

  const [savingsRes, txRes, tagsRes] = await Promise.all([
    supabase.from('duosave_savings').select('*'),
    supabase
      .from('duosave_transactions')
      .select('*')
      .order('date', { ascending: false }),
    supabase
      .from('duosave_project_tags')
      .select('name')
      .order('name', { ascending: true }),
  ]);

  if (savingsRes.error) throw savingsRes.error;
  if (txRes.error) throw txRes.error;
  if (tagsRes.error) throw tagsRes.error;

  return {
    savings: (savingsRes.data as DbSavingsRow[]).map(fromDbSavings),
    transactions: (txRes.data as DbTransactionRow[]).map(fromDbTransaction),
    projectTags: (tagsRes.data as DbProjectTagRow[]).map((r) => r.name),
  };
}
