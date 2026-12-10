// Fit Flow — Mock kalender aktivitas bulanan (PBI-1.3, DESIGN v1.0 §4 Progres).
// Senin-pertama; status titik: completed (hijau) / partial (oranye).

export type DayStatus = 'completed' | 'partial';

export interface MonthCalendarData {
  label: string;
  /** Jumlah sel kosong sebelum tanggal 1 (grid Senin-pertama). */
  leadingBlanks: number;
  days: Array<{ day: number; status: DayStatus | null }>;
  /** Tanggal hari ini pada bulan tsb; null jika bukan bulan berjalan. */
  todayDay: number | null;
}

type SessionDays = Record<number, DayStatus>;

/** Klamen grid: offset Senin-pertama dari getDay() Minggu-pertama. */
function mondayOffset(year: number, month1Based: number): number {
  return (new Date(year, month1Based - 1, 1).getDay() + 6) % 7;
}

function buildMonth(
  label: string,
  year: number,
  month1Based: number,
  sessions: SessionDays,
  todayDay: number | null,
): MonthCalendarData {
  const totalDays = new Date(year, month1Based, 0).getDate();
  const days = Array.from({ length: totalDays }, (_, i) => ({
    day: i + 1,
    status: sessions[i + 1] ?? null,
  }));
  return { label, leadingBlanks: mondayOffset(year, month1Based), days, todayDay };
}

export const MOCK_MONTHS: MonthCalendarData[] = [
  buildMonth('November 2026', 2026, 11, {
    2: 'completed',
    4: 'completed',
    6: 'partial',
    9: 'completed',
    11: 'completed',
    13: 'partial',
    16: 'completed',
    18: 'completed',
    23: 'partial',
    25: 'completed',
    30: 'completed',
  }, null),
  buildMonth('Desember 2026', 2026, 12, {
    1: 'completed',
    3: 'partial',
    5: 'completed',
    7: 'completed',
    9: 'partial',
    10: 'completed',
    11: 'completed',
  }, 11),
];
