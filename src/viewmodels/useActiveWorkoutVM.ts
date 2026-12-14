// Fit Flow — ViewModel ActiveWorkout (PBI-2.4). FSM + bridge + autosave draft.
import { useCallback, useEffect, useRef, useState } from '@lynx-js/react';

import { createInitialState, reduceMachine } from '../engine/workoutMachine.js';
import type { EngineEffect, MachineEvent, WorkoutState } from '../engine/machineTypes.js';
import { isOk } from '../models/result.js';
import type { Exercise, Workout } from '../models/workout.js';

import {
  defaultActiveAdapter, namesFrom, resolveImages, runEffects, tickIntervalMs,
  type ActiveWorkoutAdapter, type ActiveWorkoutOptions,
} from './activeWorkoutHelpers.js';
import {
  bridgePhase, isSetLogged, mkTick, restoreStateFromDraft, shouldRenderTick,
  toDraft, toUi, toUiPhase, type ActiveWorkoutUi, type UiPhase,
} from './activeWorkoutMappers.js';

export type { ActiveWorkoutAdapter, ActiveWorkoutOptions };
export { defaultActiveAdapter };

export interface ActiveWorkoutVM {
  ui: ActiveWorkoutUi | null;
  phase: UiPhase;
  images: Exercise['images'];
  loading: boolean;
  errorMessage: string | null;
  onPause: () => void; onResume: () => void; onFinishSet: () => void;
  onSkipExercise: () => void; onSkipRest: () => void; onToggleMute: () => void;
  onFinish: () => Promise<void>; onWeightChange: (next: number) => void;
}

const EMPTY_NAMES = new Map<string, string>();

export function useActiveWorkoutVM(
  workoutId: string | null,
  adapter: ActiveWorkoutAdapter = defaultActiveAdapter,
  options: ActiveWorkoutOptions = {},
): ActiveWorkoutVM {
  const { defaultMuted = false, resumeDraft = false } = options;
  const [state, setState] = useState<WorkoutState | null>(null);
  const [names, setNames] = useState<Map<string, string>>(EMPTY_NAMES);
  const [images, setImages] = useState<Exercise['images']>(null);
  const [loading, setLoading] = useState(workoutId !== null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const stateRef = useRef<WorkoutState | null>(null);
  const exercisesRef = useRef<Exercise[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const syncState = useCallback((next: WorkoutState): void => {
    stateRef.current = next; setState(next); setImages(resolveImages(next, exercisesRef.current));
  }, []);
  const commit = useCallback((prev: WorkoutState, next: WorkoutState, effects: EngineEffect[]) => {
    runEffects(effects, adapter);
    stateRef.current = next;
    void adapter.setAudioPhase(bridgePhase(next));
    if (next.phase === 'SUMMARY') {
      void adapter.setKeepScreenOn(false);
      void adapter.saveDraft(toDraft(next, adapter.now())).then(() => {
        setState(next); setImages(resolveImages(next, exercisesRef.current));
      });
      return;
    }
    if (isSetLogged(prev, next)) void adapter.saveDraft(toDraft(next, adapter.now()));
    if (shouldRenderTick(prev, next)) { setState(next); setImages(resolveImages(next, exercisesRef.current)); }
  }, [adapter]);
  const apply = useCallback((event: MachineEvent) => {
    const prev = stateRef.current; if (prev === null) return;
    const result = reduceMachine(prev, event);
    if (result.state !== prev || result.effects.length > 0) commit(prev, result.state, result.effects);
  }, [commit]);

  useEffect(() => {
    if (workoutId === null) { setLoading(false); return; }
    let active = true;
    void (async () => {
      const [wRes, exRes] = await Promise.all([adapter.getWorkout(workoutId), adapter.listExercises()]);
      if (!active) return;
      if (!isOk(wRes)) { setErrorMessage(wRes.error.message); setLoading(false); return; }
      if (!isOk(exRes)) { setErrorMessage(exRes.error.message); setLoading(false); return; }
      const workout: Workout = wRes.data; exercisesRef.current = exRes.data; setNames(namesFrom(exRes.data));
      const nowMs = adapter.now();
      const draftRes = resumeDraft && adapter.loadDraft ? await adapter.loadDraft() : null;
      if (!active) return;
      const restored = draftRes && isOk(draftRes) && draftRes.data
        ? restoreStateFromDraft(workout, draftRes.data, defaultMuted, nowMs)
        : null;
      const started = restored
        ? { state: restored, effects: [] as EngineEffect[] }
        : reduceMachine(createInitialState(workout, defaultMuted), { type: 'START', nowMs });
      runEffects(started.effects, adapter); void adapter.setKeepScreenOn(true); void adapter.setAudioPhase(bridgePhase(started.state));
      stateRef.current = started.state; setState(started.state); setImages(resolveImages(started.state, exRes.data)); setLoading(false);
    })();
    return () => { active = false; };
  }, [workoutId, adapter, defaultMuted, resumeDraft]);

  useEffect(() => {
    if (timerRef.current !== null) { clearInterval(timerRef.current); timerRef.current = null; }
    const ms = state?.phase ? tickIntervalMs(state.phase) : null;
    if (ms === null) return;
    timerRef.current = setInterval(() => {
      const cur = stateRef.current; if (cur === null) return;
      if (cur.phase !== 'REST' && cur.phase !== 'COUNTDOWN' && cur.phase !== 'ACTIVE_SET') return;
      apply(mkTick(adapter.now()));
    }, ms);
    return () => { if (timerRef.current !== null) { clearInterval(timerRef.current); timerRef.current = null; } };
  }, [state?.phase, apply, adapter]);

  useEffect(() => () => {
    if (timerRef.current !== null) { clearInterval(timerRef.current); timerRef.current = null; }
    void adapter.setKeepScreenOn(false);
    const phase = stateRef.current?.phase;
    if (phase !== 'SUMMARY' && phase !== 'COMPLETED') void adapter.clearDraft();
  }, [adapter]);

  const onPause = useCallback(() => apply({ type: 'PAUSE', nowMs: adapter.now() }), [apply, adapter]);
  const onResume = useCallback(() => apply({ type: 'RESUME', nowMs: adapter.now() }), [apply, adapter]);
  const onFinishSet = useCallback(() => apply({ type: 'FINISH_SET', nowMs: adapter.now() }), [apply, adapter]);
  const onSkipExercise = useCallback(() => apply({ type: 'SKIP_EXERCISE', nowMs: adapter.now() }), [apply, adapter]);
  const onSkipRest = useCallback(() => {
    const cur = stateRef.current; if (!cur || cur.phase !== 'REST') return;
    apply({ type: 'SKIP_REST', nowMs: adapter.now() });
  }, [apply, adapter]);
  const onToggleMute = useCallback(() => { const cur = stateRef.current; if (!cur) return; const next: WorkoutState = { ...cur, isMuted: !cur.isMuted }; void adapter.setAudioPhase(bridgePhase(next)); syncState(next); }, [adapter, syncState]);
  const onFinish = useCallback(async () => {
    const cur = stateRef.current; if (!cur || cur.phase === 'SUMMARY' || cur.phase === 'COMPLETED') return;
    let s = cur; let guard = 0; const now = adapter.now();
    while (s.phase !== 'SUMMARY' && s.phase !== 'COMPLETED' && guard < 20) { s = reduceMachine(s, { type: 'SKIP_EXERCISE', nowMs: now }).state; guard += 1; }
    await adapter.saveDraft(toDraft(s, now));
    void adapter.setKeepScreenOn(false); void adapter.setAudioPhase(bridgePhase(s)); syncState(s);
  }, [adapter, syncState]);
  const onWeightChange = useCallback((nextKg: number) => {
    const cur = stateRef.current; if (!cur) return;
    const items = cur.workout.items.map((it, idx) => idx === cur.exerciseIndex ? { ...it, defaultWeightKg: nextKg } : it);
    syncState({ ...cur, workout: { ...cur.workout, items } });
  }, [syncState]);

  const ui = state ? toUi(state, names, adapter.now()) : null;
  return { ui, phase: state ? toUiPhase(state.phase) : 'active', images, loading, errorMessage, onPause, onResume, onFinishSet, onSkipExercise, onSkipRest, onToggleMute, onFinish, onWeightChange };
}
