import { useEffect, useState, type FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import { Modal } from './Modal';
import type { Transaction, TransactionType } from '../types/finance';
import { useDuosaveStore } from '../store/useDuosaveStore';

interface TransactionFormModalProps {
  open: boolean;
  onClose: () => void;
  editingTx?: Transaction | null;
}

export function TransactionFormModal({
  open,
  onClose,
  editingTx,
}: TransactionFormModalProps) {
  const projectTags = useDuosaveStore((s) => s.projectTags);
  const addProjectTag = useDuosaveStore((s) => s.addProjectTag);
  const removeProjectTag = useDuosaveStore((s) => s.removeProjectTag);
  const addTransaction = useDuosaveStore((s) => s.addTransaction);
  const updateTransaction = useDuosaveStore((s) => s.updateTransaction);

  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [projectTag, setProjectTag] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const trimmedTag = projectTag.trim();
  const canSaveNewTag =
    trimmedTag.length > 0 &&
    !projectTags.some((t) => t.toLowerCase() === trimmedTag.toLowerCase());

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingTx) {
      setDate(editingTx.date);
      setTitle(editingTx.title);
      setType(editingTx.type);
      setProjectTag(editingTx.projectTag ?? '');
      setAmount(String(editingTx.amount));
    } else {
      setDate(new Date().toISOString().slice(0, 10));
      setTitle('');
      setType('EXPENSE');
      setProjectTag('');
      setAmount('');
    }
  }, [open, editingTx]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!date.trim()) {
      setError('Tanggal wajib diisi.');
      return;
    }
    if (!title.trim()) {
      setError('Judul transaksi tidak boleh kosong.');
      return;
    }
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Nominal transaksi harus lebih dari Rp0.');
      return;
    }

    const payload = {
      date: date.trim(),
      title: title.trim(),
      type,
      projectTag: type === 'EXPENSE' ? undefined : projectTag.trim() || undefined,
      amount: Math.round(parsedAmount),
    };

    if (editingTx) {
      updateTransaction(editingTx.id, payload);
    } else {
      addTransaction(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTx ? 'Edit Transaksi' : 'Tambah Transaksi'}
      description="Catat pengeluaran bersama, modal investasi keluar, atau bagi hasil masuk."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Tanggal
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="tabular-nums w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Tipe Transaksi
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as TransactionType)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="EXPENSE">Pengeluaran</option>
              <option value="INVESTMENT_OUT">Modal Investasi</option>
              <option value="INVESTMENT_IN">Bagi Hasil Masuk</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Judul Transaksi
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Nonton, Investasi Photobooth"
            className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
        </div>

        {type !== 'EXPENSE' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Tag Proyek (Opsional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={projectTag}
                onChange={(e) => setProjectTag(e.target.value)}
                placeholder="Contoh: Photobooth, Ketan Susu"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
              />
              {canSaveNewTag && (
                <button
                  type="button"
                  onClick={() => addProjectTag(trimmedTag)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Simpan</span>
                </button>
              )}
            </div>
            {projectTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {projectTags.map((tag) => {
                  const isSelected = projectTag === tag;
                  return (
                    <div
                      key={tag}
                      className={`inline-flex items-center rounded-lg border text-xs font-medium transition-colors ${
                        isSelected
                          ? 'border-zinc-950 bg-zinc-950 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-zinc-200 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setProjectTag(tag)}
                        className="px-2.5 py-1 hover:opacity-80"
                      >
                        {tag}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          removeProjectTag(tag);
                          if (projectTag === tag) {
                            setProjectTag('');
                          }
                        }}
                        aria-label={`Hapus tag ${tag}`}
                        className={`mr-1 rounded p-0.5 transition-colors ${
                          isSelected
                            ? 'hover:bg-white/20 dark:hover:bg-zinc-950/20'
                            : 'hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                        }`}
                      >
                        <X className="h-3 w-3" strokeWidth={1.75} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Nominal (Rp)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            min={1}
            step={1000}
            placeholder="100000"
            className="tabular-nums w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Batal
          </button>
          <button
            type="submit"
            className="rounded-xl bg-zinc-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            {editingTx ? 'Simpan Perubahan' : 'Tambah Transaksi'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
