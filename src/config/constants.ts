// Fit Flow — Konstanta terpusat (SPEC v1.0 §5, §7, §9)
// Dilarang magic values di luar file ini; semua waktu/interval/key dirujuk ke sini.

/** Batas repetisi per set (WorkoutEditorView & rekaman suara AI). */
export const REP_MIN = 1
export const REP_MAX = 20

/** Tempo default [naik, tahan, turun] dalam detik. */
export const DEFAULT_TEMPO: readonly [number, number, number] = [2, 0, 2]

/**
 * Key SharedPreferences privat aplikasi (workout.storage).
 * Catatan: themeMode / audioLanguage / defaultMuted adalah field di dalam
 * JSON `user_goals`, bukan key storage terpisah (SPEC v1.0 §7).
 */
export const STORAGE_KEYS = {
  exercisesCustom: 'exercises_custom',
  workoutsCustom: 'workouts_custom',
  lastWeights: 'last_weights',
  personalRecords: 'personal_records',
  userGoals: 'user_goals',
  activeSessionDraft: 'active_session_draft',
} as const

/** Prefix key riwayat per bulan: `history_YYYY_MM`. */
export const HISTORY_KEY_PREFIX = 'history_'

/** Bangun key riwayat `history_YYYY_MM` dari bulan berformat `YYYY-MM`. */
export function historyKey(month: string): string {
  return `${HISTORY_KEY_PREFIX}${month.replace(/-/g, '_')}`
}
