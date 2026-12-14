// Fit Flow — Mapper murni ActiveWorkout VM (PBI-2.4). Tanpa React/native.
import type { AudioPhase as BridgeAudioPhase } from '../models/bridge.js';
import type { ActiveSessionDraft } from '../models/progress.js';
import type { Exercise, Workout } from '../models/workout.js';
import { MS_PER_SECOND, elapsedMs } from '../engine/driftTimer.js';
import { advanceAfterRest, buildSession, currentItem, enterCountdown } from '../engine/machineTransitions.js';
import { createInitialState } from '../engine/workoutMachine.js';
import type { AudioPhase as EngineAudioPhase } from '../engine/audioCuePlanner.js';
import type { MachineEvent, Phase, WorkoutState } from '../engine/machineTypes.js';

export type UiPhase = 'active' | 'paused' | 'rest';
export interface ActiveWorkoutUi {
  workoutName: string; exerciseName: string; setIndex: number; setTotal: number;
  repsTarget: number; currentRep: number; tempoLabel: string; muted: boolean;
  restSecondsLabel: string; next: { name: string; setLabel: string };
  weightKg: number; weightLabel: 'DUMBBELL' | 'KG'; frame: 'start' | 'end';
  showSummary: boolean;
}

export function toUiPhase(phase: Phase): UiPhase {
  if (phase === 'REST') return 'rest';
  if (phase === 'PAUSED') return 'paused';
  return 'active';
}
export function restRemainingSec(state: WorkoutState, nowMs: number): number {
  const item = currentItem(state);
  const left = item.restSeconds * MS_PER_SECOND - elapsedMs(state.timer, nowMs);
  return Math.max(0, Math.ceil(left / MS_PER_SECOND));
}
function pad2(value: number): string { return value < 10 ? `0${value}` : String(value); }
export function formatRest(sec: number): string { return `${pad2(Math.floor(sec / 60))}:${pad2(sec % 60)}`; }

export function nextLabel(state: WorkoutState, names: Map<string, string>): { name: string; setLabel: string } {
  const item = currentItem(state);
  const nextSet = state.setIndex + 1;
  if (nextSet < item.sets) return { name: names.get(item.exerciseId) ?? item.exerciseId, setLabel: `Set ${nextSet + 1} dari ${item.sets}` };
  const ni = state.exerciseIndex + 1;
  if (ni < state.workout.items.length) {
    const next = state.workout.items[ni];
    return { name: names.get(next.exerciseId) ?? next.exerciseId, setLabel: `Set 1 dari ${next.sets}` };
  }
  return { name: 'Selesai', setLabel: 'Semua set tuntas' };
}

export function toUi(state: WorkoutState, names: Map<string, string>, nowMs: number): ActiveWorkoutUi {
  const item = currentItem(state);
  const restSec = state.phase === 'REST' ? restRemainingSec(state, nowMs) : item.restSeconds;
  return {
    workoutName: state.workout.name,
    exerciseName: names.get(item.exerciseId) ?? item.exerciseId,
    setIndex: state.setIndex + 1, setTotal: item.sets,
    repsTarget: item.reps, currentRep: state.completedReps,
    tempoLabel: `${item.tempo[0]} · ${item.tempo[1]} · ${item.tempo[2]}`,
    muted: state.isMuted, restSecondsLabel: formatRest(restSec),
    next: nextLabel(state, names),
    weightKg: item.defaultWeightKg ?? 0,
    weightLabel: item.defaultWeightKg === null ? 'KG' : 'DUMBBELL',
    frame: state.audioPhase === 'DOWN' ? 'end' : 'start',
    showSummary: state.phase === 'SUMMARY' || state.phase === 'COMPLETED',
  };
}

export function toDraft(state: WorkoutState, nowMs: number): ActiveSessionDraft {
  return { session: buildSession(state, nowMs), currentExerciseIndex: state.exerciseIndex, currentSetIndex: state.setIndex };
}
export function mapEngineAudioPhase(phase: EngineAudioPhase): BridgeAudioPhase {
  if (phase === 'HOLD') return 'transition';
  return 'active';
}
export function bridgePhase(state: WorkoutState): BridgeAudioPhase {
  if (state.isMuted) return 'idle';
  if (state.phase === 'PAUSED' || state.phase === 'SUMMARY' || state.phase === 'COMPLETED' || state.phase === 'IDLE') return 'idle';
  if (state.phase === 'ACTIVE_SET') return state.audioPhase === 'HOLD' ? 'transition' : 'active';
  return 'transition';
}
export function isSetLogged(prev: WorkoutState, next: WorkoutState): boolean { return next.logs.length > prev.logs.length; }
export function mkTick(nowMs: number): MachineEvent { return { type: 'TICK', nowMs }; }
/** Re-render only on phase/rep/rest-second boundary changes (zero 60fps). */
export function shouldRenderTick(prev: WorkoutState, next: WorkoutState): boolean {
  if (prev.phase !== next.phase) return true;
  if (prev.completedReps !== next.completedReps) return true;
  if (prev.audioPhase !== next.audioPhase) return true;
  if (prev.exerciseIndex !== next.exerciseIndex || prev.setIndex !== next.setIndex) return true;
  if (prev.isMuted !== next.isMuted) return true;
  if (next.phase === 'REST') return prev.lastElapsedMs !== next.lastElapsedMs;
  return false;
}

/** Pulihkan WorkoutState dari draft tersimpan (lanjut ke set berikutnya + countdown). */
export function restoreStateFromDraft(
  workout: Workout,
  draft: ActiveSessionDraft,
  isMuted: boolean,
  nowMs: number,
): WorkoutState | null {
  if (draft.session.workoutId !== workout.id || workout.items.length === 0) return null;
  const exerciseIndex = Math.max(0, Math.min(draft.currentExerciseIndex, workout.items.length - 1));
  const item = workout.items[exerciseIndex];
  const setIndex = Math.max(0, Math.min(draft.currentSetIndex, item.sets - 1));
  const parsedStart = Date.parse(draft.session.startedAt);
  const base: WorkoutState = {
    ...createInitialState(workout, isMuted),
    exerciseIndex,
    setIndex,
    logs: draft.session.sets,
    startedAtMs: Number.isNaN(parsedStart) ? nowMs : parsedStart,
  };
  const alreadyLogged = draft.session.sets.some(
    (s) => s.exerciseId === item.exerciseId && s.setIndex === setIndex,
  );
  const next = alreadyLogged ? advanceAfterRest(base, nowMs) : enterCountdown(base, nowMs);
  return next.phase === 'ACTIVE_SET' ? enterCountdown(next, nowMs) : next;
}
