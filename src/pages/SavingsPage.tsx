import { useMemo, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Trash2 } from 'lucide-react';
import { useDuosaveStore } from '../store/useDuosaveStore';
import type { MemberId, SavingsEntry } from '../types/finance';
import { formatRupiah, getMemberLabel, getMonthName } from '../utils/format';
import { SavingsFormModal } from '../components/SavingsFormModal';

export function SavingsPage() {
  const savings = useDuosaveStore((s) => s.savings);
  const deleteSavings = useDuosaveStore((s) => s.deleteSavings);
  const [activeMember, setActiveMember] = useState<MemberId>('dhita');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<SavingsEntry | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const memberSavings = useMemo(() => {
    return savings
      .filter((entry) => entry.member === activeMember)
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      });
  }, [savings, activeMember]);

  const stats = useMemo(() => {
    let totalSaved = 0;
    let totalTarget = 0;
    let lunasCount = 0;

    for (const entry of memberSavings) {
      totalSaved += entry.savedAmount;
      totalTarget += entry.targetAmount;
      if (entry.savedAmount >= entry.targetAmount) {
        lunasCount += 1;
      }
    }

    return {
      totalSaved,
      totalTarget,
      lunasCount,
      totalMonths: memberSavings.length,
    };
  }, [memberSavings]);

  const handleOpenAdd = () => {
    setEditingEntry(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (entry: SavingsEntry) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    deleteSavings(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Tabungan Bulanan
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Pantau target dan setoran bulanan masing-masing anggota.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          <span>Catat Setoran</span>
        </button>
      </div>

      {/* Member Toggle */}
      <div className="inline-flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#18181B]">
        {(['dhita', 'ferdi'] as const).map((member) => {
          const isActive = activeMember === member;
          return (
            <button
              key={member}
              type="button"
              onClick={() => setActiveMember(member)}
              className={`rounded-lg px-5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {getMemberLabel(member)}
            </button>
          );
        })}
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Terkumpul ({getMemberLabel(activeMember)})
          </p>
          <p className="tabular-nums mt-2 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {formatRupiah(stats.totalSaved)}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Total Target
          </p>
          <p className="tabular-nums mt-2 text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {formatRupiah(stats.totalTarget)}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-[#18181B]">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Status Periode
          </p>
          <p className="tabular-nums mt-2 flex items-center gap-2 text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
            <span>
              {stats.lunasCount}/{stats.totalMonths} Lunas
            </span>
          </p>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#18181B] sm:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50/70 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
              <th className="px-6 py-3.5">Periode</th>
              <th className="px-6 py-3.5 text-right">Target</th>
              <th className="px-6 py-3.5 text-right">Sudah Ditabung</th>
              <th className="px-6 py-3.5 text-right">Kurang</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {memberSavings.map((entry) => {
              const deficit = Math.max(0, entry.targetAmount - entry.savedAmount);
              const isPaid = deficit === 0;
              return (
                <tr
                  key={entry.id}
                  className="transition-colors hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40"
                >
                  <td className="px-6 py-3.5 font-medium text-zinc-950 dark:text-zinc-50">
                    {getMonthName(entry.month)}{' '}
                    <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                      {entry.year}
                    </span>
                  </td>
                  <td className="tabular-nums px-6 py-3.5 text-right text-zinc-600 dark:text-zinc-400">
                    {formatRupiah(entry.targetAmount)}
                  </td>
                  <td className="tabular-nums px-6 py-3.5 text-right font-semibold text-zinc-950 dark:text-zinc-50">
                    {formatRupiah(entry.savedAmount)}
                  </td>
                  <td className="tabular-nums px-6 py-3.5 text-right text-zinc-600 dark:text-zinc-400">
                    {formatRupiah(deficit)}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium tabular-nums ${
                        isPaid
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                      }`}
                    >
                      {isPaid ? 'Lunas' : `Kurang ${formatRupiah(deficit)}`}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(entry)}
                        aria-label={`Edit setoran ${getMonthName(entry.month)} ${entry.year}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        aria-label={`Hapus setoran ${getMonthName(entry.month)} ${entry.year}`}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          confirmDeleteId === entry.id
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'border border-zinc-200 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400'
                        }`}
                      >
                        {confirmDeleteId === entry.id ? (
                          <span>Hapus?</span>
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 sm:hidden">
        {memberSavings.map((entry) => {
          const deficit = Math.max(0, entry.targetAmount - entry.savedAmount);
          const isPaid = deficit === 0;
          return (
            <div
              key={entry.id}
              className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-[#18181B]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {getMonthName(entry.month)} {entry.year}
                  </p>
                  <p className="tabular-nums mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Target {formatRupiah(entry.targetAmount)}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium tabular-nums ${
                    isPaid
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                  }`}
                >
                  {isPaid ? 'Lunas' : `Kurang ${formatRupiah(deficit)}`}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
                <div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Sudah Ditabung
                  </p>
                  <p className="tabular-nums text-base font-semibold text-zinc-950 dark:text-zinc-50">
                    {formatRupiah(entry.savedAmount)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(entry)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Ubah</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    aria-label={`Hapus setoran ${getMonthName(entry.month)} ${entry.year}`}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      confirmDeleteId === entry.id
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'border border-zinc-200 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400'
                    }`}
                  >
                    {confirmDeleteId === entry.id ? (
                      <span>Hapus?</span>
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <SavingsFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultMember={activeMember}
        editingEntry={editingEntry}
      />
    </div>
  );
}
