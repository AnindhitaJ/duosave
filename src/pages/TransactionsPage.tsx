import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useDuosaveStore } from '../store/useDuosaveStore';
import type { Transaction, TransactionType } from '../types/finance';
import { sortTransactionsDesc } from '../utils/calculations';
import { formatDateId, formatRupiah } from '../utils/format';
import { TransactionBadge } from '../components/TransactionBadge';
import { TransactionFormModal } from '../components/TransactionFormModal';

type TypeFilter = 'ALL' | TransactionType;

export function TransactionsPage() {
  const transactions = useDuosaveStore((s) => s.transactions);
  const deleteTransaction = useDuosaveStore((s) => s.deleteTransaction);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [projectFilter, setProjectFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const projectTags = useMemo(() => {
    const tags = new Set<string>();
    for (const tx of transactions) {
      if (tx.projectTag?.trim()) {
        tags.add(tx.projectTag.trim());
      }
    }
    return Array.from(tags).sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sorted = sortTransactionsDesc(transactions);

    return sorted.filter((tx) => {
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) {
        return false;
      }
      if (projectFilter !== 'ALL' && tx.projectTag !== projectFilter) {
        return false;
      }
      if (query) {
        const matchesTitle = tx.title.toLowerCase().includes(query);
        const matchesTag = tx.projectTag?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesTag) return false;
      }
      return true;
    });
  }, [transactions, search, typeFilter, projectFilter]);

  const handleOpenAdd = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    deleteTransaction(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
            Transaksi
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 sm:mt-1 sm:text-sm">
            Pengeluaran, modal keluar, &amp; bagi hasil.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Tambah</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-12 sm:gap-3">
        <div className="relative col-span-2 sm:col-span-6">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau tag proyek..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-[#18181B] dark:text-zinc-100 dark:focus:border-zinc-400 sm:py-2.5"
          />
        </div>

        <div className="col-span-1 sm:col-span-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            aria-label="Filter tipe transaksi"
            className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-[#18181B] dark:text-zinc-100 dark:focus:border-zinc-400 sm:px-3 sm:py-2.5 sm:text-sm"
          >
            <option value="ALL">Semua Tipe</option>
            <option value="EXPENSE">Pengeluaran</option>
            <option value="INVESTMENT_OUT">Modal Investasi</option>
            <option value="INVESTMENT_IN">Bagi Hasil</option>
          </select>
        </div>

        <div className="col-span-1 sm:col-span-3">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            aria-label="Filter proyek"
            className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-[#18181B] dark:text-zinc-100 dark:focus:border-zinc-400 sm:px-3 sm:py-2.5 sm:text-sm"
          >
            <option value="ALL">Semua Proyek</option>
            {projectTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Transaction List */}
      <div className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B]">
        {filteredTransactions.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400 sm:px-6 sm:py-12">
            Tidak ada transaksi yang sesuai dengan filter.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filteredTransactions.map((tx) => {
              const isPositive = tx.type === 'INVESTMENT_IN';
              const isConfirming = confirmDeleteId === tx.id;
              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {tx.title}
                      </p>
                      {tx.projectTag && (
                        <span className="hidden rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 sm:inline-block">
                          {tx.projectTag}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                      <span className="tabular-nums text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                        {formatDateId(tx.date)}
                      </span>
                      <TransactionBadge type={tx.type} />
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-4">
                    <p
                      className={`tabular-nums text-xs font-semibold sm:text-sm ${
                        isPositive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : tx.type === 'EXPENSE'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-zinc-950 dark:text-zinc-100'
                      }`}
                    >
                      {isPositive ? '+' : '-'}
                      {formatRupiah(tx.amount)}
                    </p>

                    <div className="flex items-center gap-0.5 sm:gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(tx)}
                        aria-label={`Edit ${tx.title}`}
                        className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 sm:p-2"
                      >
                        <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tx.id)}
                        aria-label={`Hapus ${tx.title}`}
                        className={`rounded-lg px-1.5 py-1.5 text-xs font-medium transition-colors sm:px-2 ${
                          isConfirming
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400'
                        }`}
                      >
                        {isConfirming ? (
                          'Hapus?'
                        ) : (
                          <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <TransactionFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingTx={editingTx}
      />
    </div>
  );
}
