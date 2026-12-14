// Fit Flow — Adapter & helper murni ActiveWorkout VM (PBI-2.4).
// Dipisah dari hook agar useActiveWorkoutVM.ts tetap < 150 baris.

import { currentItem } from '../engine/machineTransitions.js';
import type { EngineEffect, WorkoutState } from '../engine/machineTypes.js';
import type { Exercise } from '../models/workout.js';
import { playAudio, setAudioPhase as setNativeAudioPhase } from '../native/audioBridge.js';
import { setKeepScreenOn } from '../native/wakeLockBridge.js';
import { listExercises } from '../repositories/exerciseRepo.js';
import { clearActiveDraft, loadActiveDraft, saveActiveDraft } from '../repositories/sessionDraftRepo.js';
import { getWorkout } from '../repositories/workoutRepo.js';

import { mapEngineAudioPhase } from './activeWorkoutMappers.js';

export interface ActiveWorkoutAdapter {
  getWorkout: (id: string) => ReturnType<typeof getWorkout>;
  listExercises: () => ReturnType<typeof listExercises>;
  playAudio: typeof playAudio;
  setAudioPhase: typeof setNativeAudioPhase;
  setKeepScreenOn: typeof setKeepScreenOn;
  saveDraft: typeof saveActiveDraft;
  clearDraft: typeof clearActiveDraft;
  loadDraft?: typeof loadActiveDraft;
  now: () => number;
}

export interface ActiveWorkoutOptions {
  defaultMuted?: boolean;
  resumeDraft?: boolean;
}

export const defaultActiveAdapter: ActiveWorkoutAdapter = {
  getWorkout: (id) => getWorkout(id),
  listExercises: () => listExercises(),
  playAudio,
  setAudioPhase: setNativeAudioPhase,
  setKeepScreenOn,
  saveDraft: saveActiveDraft,
  clearDraft: clearActiveDraft,
  loadDraft: loadActiveDraft,
  now: () => Date.now(),
};

export function runEffects(effects: EngineEffect[], adapter: ActiveWorkoutAdapter): void {
  for (const fx of effects) {
    if (fx.kind === 'play_sound') void adapter.playAudio(fx.soundId);
    else void adapter.setAudioPhase(mapEngineAudioPhase(fx.phase));
  }
}

export function namesFrom(list: Exercise[]): Map<string, string> {
  return new Map(list.map((e) => [e.id, e.name]));
}

export function resolveImages(state: WorkoutState, list: Exercise[]): Exercise['images'] {
  const ex = list.find((e) => e.id === currentItem(state).exerciseId);
  return ex?.images ?? null;
}

export function tickIntervalMs(phase: WorkoutState['phase']): number | null {
  if (phase === 'REST' || phase === 'COUNTDOWN') return 1000;
  if (phase === 'ACTIVE_SET') return 200; // poll; setState only on meaningful change
  return null;
}
