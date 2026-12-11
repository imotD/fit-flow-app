// Fit Flow — Tipe kontrak workoutMachine (SPEC v1.0 §5, PBI-0.4).
// Pure types + efek deklaratif; tanpa logika, tanpa import UI/native/repositories.

import type { SoundId, Workout } from '../models/workout.js';
import type { SetLog, WorkoutSession } from '../models/progress.js';
import type { AudioPhase } from './audioCuePlanner.js';
import type { DriftTimer } from './driftTimer.js';

/** Fase FSM sesi latihan (SPEC §5 diagram). */
export type Phase = 'IDLE' | 'COUNTDOWN' | 'ACTIVE_SET' | 'PAUSED' | 'REST' | 'SUMMARY' | 'COMPLETED';

/** Efek samping deklaratif; ViewModel yang mengeksekusi (reducer murni tidak). */
export type EngineEffect =
  | { kind: 'play_sound'; soundId: SoundId }
  | { kind: 'set_audio_phase'; phase: AudioPhase };

export type MachineEvent =
  | { type: 'START'; nowMs: number }
  | { type: 'TICK'; nowMs: number }
  | { type: 'PAUSE'; nowMs: number }
  | { type: 'RESUME'; nowMs: number }
  | { type: 'FINISH_SET'; nowMs: number }
  | { type: 'SKIP_EXERCISE'; nowMs: number }
  | { type: 'SKIP_REST'; nowMs: number }
  | { type: 'SAVE_COMPLETE'; nowMs: number };

/** State penuh FSM; timer internal disimpan di sini (SPEC §4, bukan loop 60fps). */
export interface WorkoutState {
  phase: Phase;
  workout: Workout;
  exerciseIndex: number;
  setIndex: number;
  completedReps: number;
  logs: SetLog[];
  isMuted: boolean;
  timer: DriftTimer;
  /** Kursor jendela cue TICK terakhir (idempoten: jendela (last, now]). */
  lastElapsedMs: number;
  audioPhase: AudioPhase | null;
  /** Fase asal saat PAUSED (ACTIVE_SET / COUNTDOWN / REST). */
  pausedFrom: Phase | null;
  startedAtMs: number | null;
  session: WorkoutSession | null;
}

export interface MachineResult {
  state: WorkoutState;
  effects: EngineEffect[];
}

/** Durasi hitung mundur 3 detik sebelum ACTIVE_SET (SPEC §5: "3, 2, 1, mulai"). */
export const COUNTDOWN_MS = 3000;

/** Kursor awal jendela cue: -1 agar cue di offsetMs 0 (tick_up) ikut terbakar. */
export const WINDOW_START_MS = -1;

export function playSound(soundId: SoundId): EngineEffect {
  return { kind: 'play_sound', soundId };
}

export function setAudioPhase(phase: AudioPhase): EngineEffect {
  return { kind: 'set_audio_phase', phase };
}

/** Mute Total: play_sound dilewati; FSM, timer & efek fase visual tetap jalan (SPEC §5). */
export function playSoundIf(soundId: SoundId | null, isMuted: boolean): EngineEffect[] {
  return !isMuted && soundId !== null ? [playSound(soundId)] : [];
}
