// Fit Flow — Drift-compensating timer (SPEC v1.0 §5, PBI-0.4).
// Murni: waktu di-inject (nowMs), tanpa Date.now(). Elapsed = now - (start + pausedAccum)
// tetap akurat lintas 1 jam tanpa reset periodik.

/** Satuan konversi detik -> ms (terpusat untuk seluruh engine). */
export const MS_PER_SECOND = 1000;

/**
 * Timer referensi absolut. `startOffset` = waktu absolut "nol" fase aktif;
 * saat resume, durasi jeda ditambahkan ke offset (kompensasi pause SPEC §5).
 */
export interface DriftTimer {
  readonly startOffset: number;
  readonly pausedAt: number | null;
}

export function createDriftTimer(startNowMs: number): DriftTimer {
  return { startOffset: startNowMs, pausedAt: null };
}

/** Elapsed ms fase aktif; saat pause membeku di nilai `pausedAt`. */
export function elapsedMs(timer: DriftTimer, nowMs: number): number {
  const reference = timer.pausedAt ?? nowMs;
  return reference - timer.startOffset;
}

/** Elapsed detik bulat ke bawah (untuk countdown REST & UI 1 detik). */
export function elapsedSeconds(timer: DriftTimer, nowMs: number): number {
  return Math.floor(elapsedMs(timer, nowMs) / MS_PER_SECOND);
}

/** Masuk pause: catat `pausedAt`; idempoten (pause dua kali tidak menggeser pausedAt). */
export function pauseTimer(timer: DriftTimer, nowMs: number): DriftTimer {
  if (timer.pausedAt !== null) return timer;
  return { startOffset: timer.startOffset, pausedAt: nowMs };
}

/** Resume: geser startOffset sebesar durasi jeda sehingga elapsed lanjut persis. */
export function resumeTimer(timer: DriftTimer, nowMs: number): DriftTimer {
  if (timer.pausedAt === null) return timer;
  return { startOffset: timer.startOffset + (nowMs - timer.pausedAt), pausedAt: null };
}

export function isPaused(timer: DriftTimer): boolean {
  return timer.pausedAt !== null;
}
