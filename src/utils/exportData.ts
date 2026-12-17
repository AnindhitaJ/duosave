import * as XLSX from 'xlsx';
import type { SavingsEntry, Transaction } from '../types/finance';
import {
  calculateFinancialSummary,
  calculateProjectSummaries,
  sortTransactionsDesc,
} from './calculations';
import { getMemberLabel, getMonthName } from './format';

const TYPE_LABEL: Record<Transaction['type'], string> = {
  EXPENSE: 'Pengeluaran',
  INVESTMENT_OUT: 'Modal Investasi',
  INVESTMENT_IN: 'Bagi Hasil',
};

export function exportToXlsx(
  savings: SavingsEntry[],
  transactions: Transaction[]
): void {
  const summary = calculateFinancialSummary(savings, transactions);
  const projects = calculateProjectSummaries(transactions);
  const sortedTx = sortTransactionsDesc(transactions);

  const summaryRows = [
    { Metrik: 'Total Tabungan Dhita', Nilai: summary.totalSavingsDhita },
    { Metrik: 'Total Tabungan Ferdi', Nilai: summary.totalSavingsFerdi },
    { Metrik: 'Total Tabungan Anggota', Nilai: summary.totalSavings },
    { Metrik: 'Total Pengeluaran Murni', Nilai: summary.totalExpense },
    { Metrik: 'Total Modal Investasi', Nilai: summary.totalInvestmentOut },
    { Metrik: 'Total Bagi Hasil', Nilai: summary.totalInvestmentIn },
    { Metrik: 'Net Penggunaan', Nilai: summary.netUsage },
    { Metrik: 'Saldo Bersih', Nilai: summary.netBalance },
  ];

  const savingsRows = [...savings]
    .sort((a, b) => {
      if (a.member !== b.member) return a.member.localeCompare(b.member);
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    })
    .map((entry) => {
      const deficit = Math.max(0, entry.targetAmount - entry.savedAmount);
      return {
        Anggota: getMemberLabel(entry.member),
        Tahun: entry.year,
        Bulan: getMonthName(entry.month),
        Target: entry.targetAmount,
        'Sudah Ditabung': entry.savedAmount,
        Kurang: deficit,
        Status: deficit === 0 ? 'Lunas' : 'Kurang',
      };
    });

  const transactionRows = sortedTx.map((tx) => ({
    Tanggal: tx.date,
    Judul: tx.title,
    Tipe: TYPE_LABEL[tx.type],
    'Tag Proyek': tx.projectTag ?? '-',
    Nominal: tx.amount,
  }));

  const projectRows = projects.map((p) => ({
    Proyek: p.projectTag,
    'Modal Keluar': p.totalOut,
    'Bagi Hasil Masuk': p.totalIn,
    'Selisih Bersih': p.netProfit,
    Status: p.isBep ? 'BEP / Untung' : 'Belum BEP',
    'Pemulihan (%)': p.recoveryRate,
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(summaryRows),
    'Ringkasan'
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(savingsRows),
    'Tabungan'
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(transactionRows),
    'Transaksi'
  );
  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(projectRows),
    'Investasi'
  );

  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `duosave-${dateStamp}.xlsx`);
}

export function exportTransactionsToCsv(transactions: Transaction[]): void {
  const sortedTx = sortTransactionsDesc(transactions);
  const rows = sortedTx.map((tx) => ({
    Tanggal: tx.date,
    Judul: tx.title,
    Tipe: TYPE_LABEL[tx.type],
    'Tag Proyek': tx.projectTag ?? '',
    Nominal: tx.amount,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.setAttribute('download', `duosave-transaksi-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
