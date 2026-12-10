// Fit Flow — Audio Cue Planner (SPEC v1.0 §5, PBI-0.4).
// Murni: tempo [up, hold, down] detik -> daftar cue deterministik untuk 1 set.
// Mute Total: cue tetap dihasilkan (phase utuh), soundId = null (tidak mengganti src / menghentikan planner).

import { REP_MAX, REP_MIN } from '../config/constants.js';
import type { SoundId, Tempo } from '../models/workout.js';
import { SOUND_IDS } from '../models/workout.js';
import { MS_PER_SECOND } from './driftTimer.js';

/** Sub-fase tempo ACTIVE_SET (re-render UI hanya saat nilai ini berubah). */
export type AudioPhase = 'UP' | 'HOLD' | 'DOWN' | 'REP_DONE';

export interface CuePlanInput {
  tempo: Tempo;
  reps: number;
  isMuted: boolean;
}

export interface CueEvent {
  readonly offsetMs: number;
  readonly phase: AudioPhase;
  readonly soundId: SoundId | null;
}

const COUNT_EN_PREFIX = 'count_en_';

/** Peta rep -> soundId hitungan, dibangun dari SOUND_IDS (tanpa magic string baru). */
const COUNT_BY_REP: ReadonlyMap<number, SoundId> = new Map(
  SOUND_IDS.filter((id): id is Extract<SoundId, `count_en_${string}`> => id.startsWith(COUNT_EN_PREFIX)).map(
    (id) => [Number(id.slice(COUNT_EN_PREFIX.length)), id],
  ),
);

/** Durasi 1 rep = (up + hold + down) detik. */
export function repDurationMs(tempo: Tempo): number {
  return (tempo[0] + tempo[1] + tempo[2]) * MS_PER_SECOND;
}

/** Clamp repetisi ke batas kontrak 1–20 (guard: tidak pernah count di luar 1–20). */
function clampReps(reps: number): number {
  return Math.min(Math.max(Math.trunc(reps), REP_MIN), REP_MAX);
}

/** Cue lengkap 1 set; keputusan: HOLD dilewati bila hold = 0 detik (tanpa event 0ms). */
export function planSetCues({ tempo, reps, isMuted }: CuePlanInput): CueEvent[] {
  const totalReps = clampReps(reps);
  const repLenMs = repDurationMs(tempo);
  const cues: CueEvent[] = [];
  for (let rep = 1; rep <= totalReps; rep++) pushRepCues(cues, tempo, repLenMs, rep, isMuted);
  return cues;
}

function pushRepCues(cues: CueEvent[], tempo: Tempo, repLenMs: number, rep: number, isMuted: boolean): void {
  const baseMs = (rep - 1) * repLenMs;
  const upMs = tempo[0] * MS_PER_SECOND;
  const holdMs = tempo[1] * MS_PER_SECOND;
  const sound = (id: SoundId): SoundId | null => (isMuted ? null : id);
  cues.push({ offsetMs: baseMs, phase: 'UP', soundId: sound('tick_up') });
  if (holdMs > 0) cues.push({ offsetMs: baseMs + upMs, phase: 'HOLD', soundId: null });
  cues.push({ offsetMs: baseMs + upMs + holdMs, phase: 'DOWN', soundId: sound('tick_down') });
  cues.push({ offsetMs: baseMs + repLenMs, phase: 'REP_DONE', soundId: isMuted ? null : (COUNT_BY_REP.get(rep) ?? null) });
}

/** Fase tempo pada suatu offset elapsed (murni, dipakai planner & VM). */
export function phaseAtElapsed(tempo: Tempo, elapsedMs: number): AudioPhase {
  const repLenMs = repDurationMs(tempo);
  const posInRep = ((elapsedMs % repLenMs) + repLenMs) % repLenMs;
  const upMs = tempo[0] * MS_PER_SECOND;
  const holdMs = tempo[1] * MS_PER_SECOND;
  if (posInRep < upMs) return 'UP';
  if (posInRep < upMs + holdMs) return 'HOLD';
  return 'DOWN';
}

/** Frame WebP aktif: frame `end` hanya saat fase DOWN (turunan), sisanya `start` (SPEC §5). */
export function frameAtElapsed(tempo: Tempo, elapsedMs: number): 'start' | 'end' {
  return phaseAtElapsed(tempo, elapsedMs) === 'DOWN' ? 'end' : 'start';
}
