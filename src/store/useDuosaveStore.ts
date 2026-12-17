import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SEED_SAVINGS, SEED_TRANSACTIONS } from '../data/seed';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchAllFromSupabase,
  toDbSavings,
  toDbTransaction,
} from '../lib/supabaseSync';
import type { MemberId, SavingsEntry, Transaction, TransactionType } from '../types/finance';

export interface UpsertSavingsInput {
  previousId?: string;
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

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

interface DuosaveState {
  savings: SavingsEntry[];
  transactions: Transaction[];
  projectTags: string[];
  theme: 'light' | 'dark';
  syncStatus: SyncStatus;
  syncError: string | null;

  // Actions
  initSync: () => Promise<void>;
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
    (set, get) => ({
      savings: SEED_SAVINGS,
      transactions: SEED_TRANSACTIONS,
      projectTags: DEFAULT_PROJECT_TAGS,
      theme: 'light',
      syncStatus: isSupabaseConfigured ? 'syncing' : 'local',
      syncError: null,

      initSync: async () => {
        if (!isSupabaseConfigured || !supabase) {
          set({ syncStatus: 'local', syncError: null });
          return;
        }
        set({ syncStatus: 'syncing', syncError: null });
        try {
          const remote = await fetchAllFromSupabase();
          set({
            savings: remote.savings,
            transactions: remote.transactions,
            projectTags:
              remote.projectTags.length > 0
                ? remote.projectTags
                : DEFAULT_PROJECT_TAGS,
            syncStatus: 'synced',
            syncError: null,
          });
        } catch (err) {
          set({
            syncStatus: 'error',
            syncError:
              err instanceof Error ? err.message : 'Gagal sinkronisasi Supabase',
          });
        }
      },

      upsertSavings: ({
        previousId,
        member,
        year,
        month,
        targetAmount,
        amount,
        mode,
      }) => {
        const paddedMonth = String(month).padStart(2, '0');
        const id = `${member}-${year}-${paddedMonth}`;
        const now = new Date().toISOString();
        const existing = get().savings.find((item) => item.id === id);
        const nextSaved = existing
          ? Math.max(0, mode === 'add' ? existing.savedAmount + amount : amount)
          : Math.max(0, amount);

        const nextEntry: SavingsEntry = {
          id,
          member,
          year,
          month,
          targetAmount,
          savedAmount: nextSaved,
          updatedAt: now,
        };

        set((state) => {
          const base =
            previousId && previousId !== id
              ? state.savings.filter((item) => item.id !== previousId)
              : state.savings;
          const idx = base.findIndex((item) => item.id === id);
          if (idx >= 0) {
            const updated = [...base];
            updated[idx] = nextEntry;
            return { savings: updated };
          }
          return { savings: [...base, nextEntry] };
        });

        if (supabase) {
          if (previousId && previousId !== id) {
            void supabase.from('duosave_savings').delete().eq('id', previousId);
          }
          void supabase
            .from('duosave_savings')
            .upsert(toDbSavings(nextEntry))
            .then(({ error }) => {
              if (error) set({ syncStatus: 'error', syncError: error.message });
              else set({ syncStatus: 'synced', syncError: null });
            });
        }
      },

      deleteSavings: (id) => {
        set((state) => ({
          savings: state.savings.filter((item) => item.id !== id),
        }));
        if (supabase) {
          void supabase
            .from('duosave_savings')
            .delete()
            .eq('id', id)
            .then(({ error }) => {
              if (error) set({ syncStatus: 'error', syncError: error.message });
              else set({ syncStatus: 'synced', syncError: null });
            });
        }
      },

      addTransaction: (input) => {
        const cleanedTag = input.projectTag?.trim();
        const resolvedTag =
          input.type === 'EXPENSE' ? undefined : cleanedTag || undefined;
        const newTx: Transaction = {
          id: generateId('tx'),
          date: input.date,
          title: input.title.trim(),
          type: input.type,
          projectTag: resolvedTag,
          amount: input.amount,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          transactions: [newTx, ...state.transactions],
          projectTags:
            input.type === 'EXPENSE'
              ? state.projectTags
              : mergeProjectTag(state.projectTags, cleanedTag),
        }));

        if (supabase) {
          void supabase
            .from('duosave_transactions')
            .insert(toDbTransaction(newTx))
            .then(({ error }) => {
              if (error) set({ syncStatus: 'error', syncError: error.message });
              else set({ syncStatus: 'synced', syncError: null });
            });
          if (resolvedTag) {
            void supabase
              .from('duosave_project_tags')
              .upsert({ name: resolvedTag }, { onConflict: 'name' });
          }
        }
      },

      updateTransaction: (id, input) => {
        const cleanedTag = input.projectTag?.trim();
        const resolvedTag =
          input.type === 'EXPENSE' ? undefined : cleanedTag || undefined;
        let updatedTx: Transaction | null = null;

        set((state) => ({
          transactions: state.transactions.map((tx) => {
            if (tx.id !== id) return tx;
            updatedTx = {
              ...tx,
              date: input.date,
              title: input.title.trim(),
              type: input.type,
              projectTag: resolvedTag,
              amount: input.amount,
            };
            return updatedTx;
          }),
          projectTags:
            input.type === 'EXPENSE'
              ? state.projectTags
              : mergeProjectTag(state.projectTags, cleanedTag),
        }));

        if (supabase && updatedTx) {
          void supabase
            .from('duosave_transactions')
            .update(toDbTransaction(updatedTx))
            .eq('id', id)
            .then(({ error }) => {
              if (error) set({ syncStatus: 'error', syncError: error.message });
              else set({ syncStatus: 'synced', syncError: null });
            });
          if (resolvedTag) {
            void supabase
              .from('duosave_project_tags')
              .upsert({ name: resolvedTag }, { onConflict: 'name' });
          }
        }
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        }));
        if (supabase) {
          void supabase
            .from('duosave_transactions')
            .delete()
            .eq('id', id)
            .then(({ error }) => {
              if (error) set({ syncStatus: 'error', syncError: error.message });
              else set({ syncStatus: 'synced', syncError: null });
            });
        }
      },

      addProjectTag: (tag) => {
        const cleaned = tag.trim();
        if (!cleaned) return;
        set((state) => ({
          projectTags: mergeProjectTag(state.projectTags, cleaned),
        }));
        if (supabase) {
          void supabase
            .from('duosave_project_tags')
            .upsert({ name: cleaned }, { onConflict: 'name' })
            .then(({ error }) => {
              if (error) set({ syncStatus: 'error', syncError: error.message });
            });
        }
      },

      removeProjectTag: (tag) => {
        set((state) => ({
          projectTags: state.projectTags.filter((t) => t !== tag),
        }));
        if (supabase) {
          void supabase
            .from('duosave_project_tags')
            .delete()
            .eq('name', tag)
            .then(({ error }) => {
              if (error) set({ syncStatus: 'error', syncError: error.message });
            });
        }
      },

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'light' ? 'dark' : 'light',
        })),

      resetToSeed: () => {
        set({
          savings: SEED_SAVINGS,
          transactions: SEED_TRANSACTIONS,
          projectTags: DEFAULT_PROJECT_TAGS,
        });
        if (supabase) {
          const client = supabase;
          set({ syncStatus: 'syncing', syncError: null });
          void (async () => {
            try {
              await client.from('duosave_transactions').delete().neq('id', '');
              await client.from('duosave_savings').delete().neq('id', '');
              await client.from('duosave_project_tags').delete().neq('name', '');
              await client.from('duosave_project_tags').insert(
                DEFAULT_PROJECT_TAGS.map((name) => ({ name }))
              );
              await client
                .from('duosave_savings')
                .insert(SEED_SAVINGS.map(toDbSavings));
              await client
                .from('duosave_transactions')
                .insert(SEED_TRANSACTIONS.map(toDbTransaction));
              set({ syncStatus: 'synced', syncError: null });
            } catch (err) {
              set({
                syncStatus: 'error',
                syncError:
                  err instanceof Error ? err.message : 'Gagal reset Supabase',
              });
            }
          })();
        }
      },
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
