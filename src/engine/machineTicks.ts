// Fit Flow — Reducer TICK per fase (PBI-0.4). Murni, idempoten: TICK dengan
// nowMs sama tidak menggandakan rep karena jendela cue (last, now].

import type { SoundId } from '../models/workout.js';
import { planSetCues, type CueEvent } from './audioCuePlanner.js';
import { elapsedMs, MS_PER_SECOND } from './driftTimer.js';
import {
  advanceAfterRest,
  currentItem,
  enterActiveSet,
  enterRest,
  entryEffects,
  logCurrentSet,
} from './machineTransitions.js';
import {
  COUNTDOWN_MS,
  playSound,
  setAudioPhase,
  type EngineEffect,
  type MachineResult,
  type WorkoutState,
} from './machineTypes.js';

/** Aba-aba countdown per detik; "countdown_3" disuarakan saat START (SPEC §5). */
const COUNTDOWN_TICKS: ReadonlyArray<{ atMs: number; soundId: SoundId }> = [
  { atMs: MS_PER_SECOND, soundId: 'countdown_2' },
  { atMs: 2 * MS_PER_SECOND, soundId: 'countdown_1' },
];

export function tickCountdown(state: WorkoutState, nowMs: number): MachineResult {
  const elapsed = elapsedMs(state.timer, nowMs);
  if (elapsed <= state.lastElapsedMs) return { state, effects: [] };
  const fired = COUNTDOWN_TICKS.filter((tick) => state.lastElapsedMs < tick.atMs && elapsed >= tick.atMs);
  const effects = fired.flatMap((tick) => (state.isMuted ? [] : [playSound(tick.soundId)]));
  if (elapsed >= COUNTDOWN_MS) {
    const done = [...effects, ...(state.isMuted ? [] : [playSound('countdown_go')]), setAudioPhase('UP')];
    return { state: enterActiveSet(state, nowMs), effects: done };
  }
  return { state: { ...state, lastElapsedMs: elapsed }, effects };
}

function hasSound(cue: CueEvent): cue is CueEvent & { soundId: SoundId } {
  return cue.soundId !== null;
}

export function tickActiveSet(state: WorkoutState, nowMs: number): MachineResult {
  const elapsed = elapsedMs(state.timer, nowMs);
  if (elapsed <= state.lastElapsedMs) return { state, effects: [] };
  const item = currentItem(state);
  const cues = planSetCues({ tempo: item.tempo, reps: item.reps, isMuted: state.isMuted });
  const fired = cues.filter((cue) => cue.offsetMs > state.lastElapsedMs && cue.offsetMs <= elapsed);
  const soundEffects: EngineEffect[] = fired.filter(hasSound).map((cue) => playSound(cue.soundId));
  const repDoneCount = fired.reduce((total, cue) => (cue.phase === 'REP_DONE' ? total + 1 : total), 0);
  const completedReps = state.completedReps + repDoneCount;
  const audioPhase = fired.length > 0 ? fired[fired.length - 1].phase : state.audioPhase;
  const phaseEffect: EngineEffect[] =
    audioPhase !== null && audioPhase !== state.audioPhase ? [setAudioPhase(audioPhase)] : [];
  const next: WorkoutState = { ...state, lastElapsedMs: elapsed, completedReps, audioPhase };
  if (completedReps >= item.reps) {
    const logged: WorkoutState = { ...next, logs: [...next.logs, logCurrentSet(next)] };
    const rest = enterRest(logged, nowMs);
    return { state: rest, effects: [...soundEffects, ...phaseEffect, ...entryEffects('REST', state.isMuted)] };
  }
  return { state: next, effects: [...soundEffects, ...phaseEffect] };
}

export function tickRest(state: WorkoutState, nowMs: number): MachineResult {
  const elapsed = elapsedMs(state.timer, nowMs);
  if (elapsed <= state.lastElapsedMs) return { state, effects: [] };
  if (elapsed >= currentItem(state).restSeconds * MS_PER_SECOND) {
    const next = advanceAfterRest(state, nowMs);
    return { state: next, effects: entryEffects(next.phase, state.isMuted) };
  }
  return { state: { ...state, lastElapsedMs: elapsed }, effects: [] };
}
