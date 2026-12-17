import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SEED_SAVINGS, SEED_TRANSACTIONS } from '../data/seed';
import type { MemberId, SavingsEntry, Transaction, TransactionType } from '../types/finance';

export interface UpsertSavingsInput {
  member: MemberId;
  year: number;
  month: number;
  targetAmount: number;
  amount: number;
  mode: 'set' | 'add';
}

export interface TransactionInput {
  date: string;
  title: string;
  type: TransactionType;
  projectTag?: string;
  amount: number;
}

interface DuosaveState {
  savings: SavingsEntry[];
  transactions: Transaction[];
  projectTags: string[];
  theme: 'light' | 'dark';

  // Actions
  upsertSavings: (input: UpsertSavingsInput) => void;
  deleteSavings: (id: string) => void;
  addTransaction: (input: TransactionInput) => void;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  addProjectTag: (tag: string) => void;
  removeProjectTag: (tag: string) => void;
  toggleTheme: () => void;
  resetToSeed: () => void;
}

const DEFAULT_PROJECT_TAGS = ['Ketan Susu', 'Photobooth'];

function mergeProjectTag(tags: string[], rawTag?: string): string[] {
  const cleaned = rawTag?.trim();
  if (!cleaned) return tags;
  const exists = tags.some((t) => t.toLowerCase() === cleaned.toLowerCase());
  if (exists) return tags;
  return [...tags, cleaned].sort((a, b) => a.localeCompare(b));
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useDuosaveStore = create<DuosaveState>()(
  persist(
    (set) => ({
      savings: SEED_SAVINGS,
      transactions: SEED_TRANSACTIONS,
      projectTags: DEFAULT_PROJECT_TAGS,
      theme: 'light',

      upsertSavings: ({ member, year, month, targetAmount, amount, mode }) =>
        set((state) => {
          const paddedMonth = String(month).padStart(2, '0');
          const id = `${member}-${year}-${paddedMonth}`;
          const now = new Date().toISOString();
          const existingIndex = state.savings.findIndex((item) => item.id === id);

          if (existingIndex >= 0) {
            const updated = [...state.savings];
            const current = updated[existingIndex];
            const nextSaved =
              mode === 'add' ? current.savedAmount + amount : amount;

            updated[existingIndex] = {
              ...current,
              targetAmount,
              savedAmount: Math.max(0, nextSaved),
              updatedAt: now,
            };
            return { savings: updated };
          }

          const newEntry: SavingsEntry = {
            id,
            member,
            year,
            month,
            targetAmount,
            savedAmount: Math.max(0, amount),
            updatedAt: now,
          };

          return { savings: [...state.savings, newEntry] };
        }),

      deleteSavings: (id) =>
        set((state) => ({
          savings: state.savings.filter((item) => item.id !== id),
        })),

      addTransaction: (input) =>
        set((state) => {
          const cleanedTag = input.projectTag?.trim();
          const newTx: Transaction = {
            id: generateId('tx'),
            date: input.date,
            title: input.title.trim(),
            type: input.type,
            projectTag:
              input.type === 'EXPENSE' ? undefined : cleanedTag || undefined,
            amount: input.amount,
            createdAt: new Date().toISOString(),
          };
          return {
            transactions: [newTx, ...state.transactions],
            projectTags:
              input.type === 'EXPENSE'
                ? state.projectTags
                : mergeProjectTag(state.projectTags, cleanedTag),
          };
        }),

      updateTransaction: (id, input) =>
        set((state) => {
          const cleanedTag = input.projectTag?.trim();
          return {
            transactions: state.transactions.map((tx) =>
              tx.id === id
                ? {
                    ...tx,
                    date: input.date,
                    title: input.title.trim(),
                    type: input.type,
                    projectTag:
                      input.type === 'EXPENSE'
                        ? undefined
                        : cleanedTag || undefined,
                    amount: input.amount,
                  }
                : tx
            ),
            projectTags:
              input.type === 'EXPENSE'
                ? state.projectTags
                : mergeProjectTag(state.projectTags, cleanedTag),
          };
        }),

      deleteTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        })),

      addProjectTag: (tag) =>
        set((state) => ({
          projectTags: mergeProjectTag(state.projectTags, tag),
        })),

      removeProjectTag: (tag) =>
        set((state) => ({
          projectTags: state.projectTags.filter((t) => t !== tag),
        })),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),

      resetToSeed: () =>
        set({
          savings: SEED_SAVINGS,
          transactions: SEED_TRANSACTIONS,
          projectTags: DEFAULT_PROJECT_TAGS,
        }),
    }),
    {
      name: 'duosave-storage-v1',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState) => {
        const state = persistedState as Partial<DuosaveState> | undefined;
        if (!state) return state;
        return {
          ...state,
          projectTags:
            Array.isArray(state.projectTags) && state.projectTags.length > 0
              ? state.projectTags
              : DEFAULT_PROJECT_TAGS,
        };
      },
      partialize: (state) => ({
        savings: state.savings,
        transactions: state.transactions,
        projectTags: state.projectTags,
        theme: state.theme,
      }),
    }
  )
);
