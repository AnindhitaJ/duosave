import type { TransactionType } from '../types/finance';

interface TransactionBadgeProps {
  type: TransactionType;
}

const BADGE_CONFIG: Record<
  TransactionType,
  { label: string; className: string }
> = {
  EXPENSE: {
    label: 'Pengeluaran',
    className:
      'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400',
  },
  INVESTMENT_OUT: {
    label: 'Modal Keluar',
    className:
      'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400',
  },
  INVESTMENT_IN: {
    label: 'Bagi Hasil',
    className:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
};

export function TransactionBadge({ type }: TransactionBadgeProps) {
  const config = BADGE_CONFIG[type];
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
