// Fit Flow — FSM sesi latihan (SPEC v1.0 §5, PBI-0.4).
// Reducer murni: waktu di-inject (nowMs), efek dikembalikan tanpa dieksekusi.

import type { Workout } from '../models/workout.js';
import { pauseTimer, resumeTimer } from './driftTimer.js';
import { tickActiveSet, tickCountdown, tickRest } from './machineTicks.js';
import {
  advanceAfterRest,
  advanceExercise,
  buildSession,
  enterCountdown,
  enterRest,
  entryEffects,
  logCurrentSet,
} from './machineTransitions.js';
import { playSoundIf, type MachineEvent, type MachineResult, type WorkoutState } from './machineTypes.js';

/** ponytail: asumsi workout.items tidak kosong (repo/VM memvalidasi); tambah guard IDLE->ERROR saat ada kontrak fase error. */
export function createInitialState(workout: Workout, isMuted = false): WorkoutState {
  return {
    phase: 'IDLE',
    workout,
    exerciseIndex: 0,
    setIndex: 0,
    completedReps: 0,
    logs: [],
    isMuted,
    timer: { startOffset: 0, pausedAt: null },
    lastElapsedMs: 0,
    audioPhase: null,
    pausedFrom: null,
    startedAtMs: null,
    session: null,
  };
}

export function reduceMachine(state: WorkoutState, event: MachineEvent): MachineResult {
  switch (state.phase) {
    case 'IDLE':
      return reduceIdle(state, event);
    case 'COUNTDOWN':
      return reduceCountdown(state, event);
    case 'ACTIVE_SET':
      return reduceActiveSet(state, event);
    case 'PAUSED':
      return reducePaused(state, event);
    case 'REST':
      return reduceRest(state, event);
    case 'SUMMARY':
      return reduceSummary(state, event);
    case 'COMPLETED':
      return { state, effects: [] };
  }
}

function noChange(state: WorkoutState): MachineResult {
  return { state, effects: [] };
}

function reduceIdle(state: WorkoutState, event: MachineEvent): MachineResult {
  if (event.type !== 'START') return noChange(state);
  const next = enterCountdown({ ...state, startedAtMs: event.nowMs }, event.nowMs);
  return { state: next, effects: playSoundIf('countdown_3', state.isMuted) };
}

function reduceCountdown(state: WorkoutState, event: MachineEvent): MachineResult {
  if (event.type === 'TICK') return tickCountdown(state, event.nowMs);
  if (event.type === 'PAUSE') return pauseFrom(state, event.nowMs);
  if (event.type === 'SKIP_EXERCISE') return skipExercise(state, event.nowMs);
  return noChange(state);
}

function reduceActiveSet(state: WorkoutState, event: MachineEvent): MachineResult {
  if (event.type === 'TICK') return tickActiveSet(state, event.nowMs);
  if (event.type === 'PAUSE') return pauseFrom(state, event.nowMs);
  if (event.type === 'FINISH_SET') return finishSet(state, event.nowMs);
  if (event.type === 'SKIP_EXERCISE') return skipExercise(state, event.nowMs);
  return noChange(state);
}

function reducePaused(state: WorkoutState, event: MachineEvent): MachineResult {
  if (event.type === 'RESUME') return resumeTo(state, event.nowMs);
  if (event.type === 'FINISH_SET') return finishSet(state, event.nowMs);
  if (event.type === 'SKIP_EXERCISE') return skipExercise(state, event.nowMs);
  return noChange(state);
}

function reduceRest(state: WorkoutState, event: MachineEvent): MachineResult {
  if (event.type === 'TICK') return tickRest(state, event.nowMs);
  if (event.type === 'PAUSE') return pauseFrom(state, event.nowMs);
  if (event.type === 'SKIP_REST') return skipRest(state, event.nowMs);
  if (event.type === 'SKIP_EXERCISE') return skipExercise(state, event.nowMs);
  return noChange(state);
}

/** Lewati sisa istirahat: lanjut set/gerakan pakai nowMs nyata (bukan tick masa depan). */
function skipRest(state: WorkoutState, nowMs: number): MachineResult {
  const next = advanceAfterRest(state, nowMs);
  return { state: next, effects: entryEffects(next.phase, state.isMuted) };
}

function reduceSummary(state: WorkoutState, event: MachineEvent): MachineResult {
  if (event.type !== 'SAVE_COMPLETE') return noChange(state);
  return { state: { ...state, phase: 'COMPLETED', session: buildSession(state, event.nowMs) }, effects: [] };
}

function pauseFrom(state: WorkoutState, nowMs: number): MachineResult {
  const next = { ...state, phase: 'PAUSED' as const, pausedFrom: state.phase, timer: pauseTimer(state.timer, nowMs) };
  return { state: next, effects: [] };
}

function resumeTo(state: WorkoutState, nowMs: number): MachineResult {
  if (state.pausedFrom === null) return noChange(state);
  const next = { ...state, phase: state.pausedFrom, pausedFrom: null, timer: resumeTimer(state.timer, nowMs) };
  return { state: next, effects: [] };
}

/** Selesaikan Set Ini: catat rep penuh terakhir, lalu REST / SUMMARY (SPEC §5). */
function finishSet(state: WorkoutState, nowMs: number): MachineResult {
  const logged: WorkoutState = { ...state, logs: [...state.logs, logCurrentSet(state)] };
  const next = enterRest(logged, nowMs);
  return { state: next, effects: entryEffects('REST', state.isMuted) };
}

function skipExercise(state: WorkoutState, nowMs: number): MachineResult {
  const next = advanceExercise(state, nowMs);
  return { state: next, effects: entryEffects(next.phase, state.isMuted) };
}
