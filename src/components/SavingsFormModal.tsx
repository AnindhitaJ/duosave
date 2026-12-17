import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from './Modal';
import type { MemberId, SavingsEntry } from '../types/finance';
import { MONTH_NAMES } from '../utils/format';
import { useDuosaveStore } from '../store/useDuosaveStore';

interface SavingsFormModalProps {
  open: boolean;
  onClose: () => void;
  defaultMember: MemberId;
  editingEntry?: SavingsEntry | null;
}

export function SavingsFormModal({
  open,
  onClose,
  defaultMember,
  editingEntry,
}: SavingsFormModalProps) {
  const upsertSavings = useDuosaveStore((s) => s.upsertSavings);

  const [member, setMember] = useState<MemberId>(defaultMember);
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [targetAmount, setTargetAmount] = useState<string>('100000');
  const [amount, setAmount] = useState<string>('100000');
  const [mode, setMode] = useState<'add' | 'set'>('set');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingEntry) {
      setMember(editingEntry.member);
      setMonth(editingEntry.month);
      setYear(editingEntry.year);
      setTargetAmount(String(editingEntry.targetAmount));
      setAmount(String(editingEntry.savedAmount));
      setMode('set');
    } else {
      setMember(defaultMember);
      setMonth(new Date().getMonth() + 1);
      setYear(new Date().getFullYear());
      setTargetAmount('100000');
      setAmount('100000');
      setMode('add');
    }
  }, [open, editingEntry, defaultMember]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedTarget = Number(targetAmount);
    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      setError('Target bulanan harus lebih dari Rp0.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Nominal setoran harus lebih dari Rp0.');
      return;
    }
    if (!Number.isInteger(year) || year < 2020 || year > 2100) {
      setError('Tahun tidak valid.');
      return;
    }

    upsertSavings({
      member,
      year,
      month,
      targetAmount: Math.round(parsedTarget),
      amount: Math.round(parsedAmount),
      mode,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingEntry ? 'Ubah Setoran Bulanan' : 'Catat Setoran Tabungan'}
      description="Tambah cicilan baru atau perbarui nominal tabungan bulanan."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Anggota
            </label>
            <select
              value={member}
              onChange={(e) => setMember(e.target.value as MemberId)}
              disabled={Boolean(editingEntry)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="dhita">Dhita</option>
              <option value="ferdi">Ferdi</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Mode Input
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as 'add' | 'set')}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              <option value="add">Tambah Cicilan (+)</option>
              <option value="set">Atur Nominal Langsung</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Bulan
            </label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              disabled={Boolean(editingEntry)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Tahun
            </label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              disabled={Boolean(editingEntry)}
              min={2020}
              max={2100}
              className="tabular-nums w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Target Bulanan (Rp)
          </label>
          <input
            type="number"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            min={1}
            step={1000}
            className="tabular-nums w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
            {mode === 'add' ? 'Nominal Cicilan Masuk (Rp)' : 'Total Sudah Ditabung (Rp)'}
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
            Simpan
          </button>
        </div>
      </form>
    </Modal>
  );
}
