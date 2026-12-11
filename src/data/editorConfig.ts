// Fit Flow — Konfigurasi statis & util format editor (PBI-2.3, DESIGN §4.5).
// Dipisah dari mockFullscreen agar tiap file <150 baris. Tanpa logic UI.
// Re-export tipe editor dari mockFullscreen agar pemakai cukup impor 1 modul.

import type { EditorExercise, EditorRestSec, EditorTempo } from './mockFullscreen.js';

export type { EditorExercise, EditorRestSec, EditorTempo };

/** Draft awal editor (create/edit/copy) sebelum dimuat. */
export interface EditorDraftInit {
  name: string;
  exercises: EditorExercise[];
}

/** EDITOR default untuk workout baru (tanpa gerakan). */
export const EMPTY_EDITOR_WORKOUT: EditorDraftInit = { name: '', exercises: [] };

/** Tone allowed + default untuk editor (DESIGN §4.5). */
export const EDITOR_TEMPO_OPTIONS: EditorTempo[] = ['2-0-2', '3-1-2', '2-1-2', '2-0-4'];
export const EDITOR_REST_OPTIONS: EditorRestSec[] = [30, 60, 90, 120];

/** kebab index 0..n-1 sebagai label "01".."0n" (maks 99). */
export function twoDigitIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/** Format kg ke label "12,5 kg" / "12,0 kg"; null -> "Berat badan". */
export function formatKgMultiplier(kg: number | null): string {
  if (kg === null) return 'Berat badan';
  return `${kg.toFixed(1).replace('.', ',')} kg`;
}
