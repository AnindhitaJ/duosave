export const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

export function formatRupiah(
  amount: number,
  options?: { showSign?: boolean }
): string {
  const rounded = Math.round(amount);
  const absFormatted = new Intl.NumberFormat('id-ID').format(Math.abs(rounded));

  if (rounded < 0) {
    return `-Rp${absFormatted}`;
  }
  if (options?.showSign && rounded > 0) {
    return `+Rp${absFormatted}`;
  }
  return `Rp${absFormatted}`;
}

export function formatDateId(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = SHORT_MONTH_NAMES[monthIdx] ?? parts[1];
  return `${day} ${monthName} ${year}`;
}

export function getMonthName(month: number): string {
  return MONTH_NAMES[month - 1] ?? `Bulan ${month}`;
}

export function getMemberLabel(member: 'dhita' | 'ferdi'): string {
  return member === 'dhita' ? 'Dhita' : 'Ferdi';
}
