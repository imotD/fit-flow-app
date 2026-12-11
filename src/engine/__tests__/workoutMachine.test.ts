import { describe, expect, it } from 'vitest';
import type { Workout, WorkoutItem } from '../../models/workout.js';
import { createInitialState, reduceMachine } from '../workoutMachine.js';
import type { MachineResult, WorkoutState } from '../machineTypes.js';

function item(partial: Partial<WorkoutItem> = {}): WorkoutItem {
  return { exerciseId: 'ex1', sets: 3, reps: 10, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null, ...partial };
}
function workout(items: WorkoutItem[]): Workout {
  return { id: 'w1', name: 'Test Day', isBuiltIn: true, items, updatedAt: '2026-12-10T00:00:00.000Z' };
}

type MachineEvent = Parameters<typeof reduceMachine>[1];
function ev(type: MachineEvent['type'], nowMs: number): MachineEvent {
  return { type, nowMs } as MachineEvent;
}

function run(state: WorkoutState, ...events: MachineEvent[]): MachineResult {
  return events.reduce<MachineResult>((acc, event) => reduceMachine(acc.state, event), { state, effects: [] });
}

function activeState(items: WorkoutItem[], isMuted = false): WorkoutState {
  const started = run(createInitialState(workout(items), isMuted), ev('START', 0), ev('TICK', 3000));
  return started.state;
}

const SINGLE = [item({ sets: 1, reps: 1 })];

describe('workoutMachine', () => {
  it('START -> COUNTDOWN (countdown_3) -> TICK 3 detik -> ACTIVE_SET (countdown_go + fase UP)', () => {
    const start = reduceMachine(createInitialState(workout(SINGLE)), ev('START', 0));
    expect(start.state.phase).toBe('COUNTDOWN');
    expect(start.effects).toEqual([{ kind: 'play_sound', soundId: 'countdown_3' }]);
    const step = reduceMachine(start.state, ev('TICK', 1000));
    expect(step.effects).toEqual([{ kind: 'play_sound', soundId: 'countdown_2' }]);
    const go = reduceMachine(step.state, ev('TICK', 3000));
    expect(go.state.phase).toBe('ACTIVE_SET');
    expect(go.effects.slice(-2)).toEqual([
      { kind: 'play_sound', soundId: 'countdown_go' },
      { kind: 'set_audio_phase', phase: 'UP' },
    ]);
  });

  it('TICK menambah rep tepat sekali per 4 detik; TICK now sama tidak dobel', () => {
    const s0 = activeState(SINGLE);
    const t0 = reduceMachine(s0, ev('TICK', 3000));
    expect(t0.state.completedReps).toBe(0);
    const dup = reduceMachine(t0.state, ev('TICK', 3000));
    expect(dup.state.completedReps).toBe(0);
    expect(dup.effects).toEqual([]);
    const t1 = reduceMachine(dup.state, ev('TICK', 7000));
    expect(t1.state.completedReps).toBe(1);
    expect(t1.effects.map((e) => e.kind === 'play_sound' && e.soundId)).toContain('count_en_1');
    const dupAgain = reduceMachine(t1.state, ev('TICK', 7000));
    expect(dupAgain.state.completedReps).toBe(1);
  });

  it('PAUSE di tengah rep lalu RESUME: rep selama pause tidak terhitung dan lanjut tepat', () => {
    const s0 = activeState([item()]);
    const s1 = run(s0, ev('TICK', 3000), ev('TICK', 7000)); // rep 1 tuntas (elapsed 4000)
    const paused = reduceMachine(s1.state, ev('PAUSE', 9000));
    expect(paused.state.phase).toBe('PAUSED');
    const stalled = reduceMachine(paused.state, ev('TICK', 60_000));
    expect(stalled.state.completedReps).toBe(1);
    const resumed = reduceMachine(stalled.state, ev('RESUME', 12_000));
    expect(resumed.state.phase).toBe('ACTIVE_SET');
    expect(resumed.state.pausedFrom).toBeNull();
    const midRep = reduceMachine(resumed.state, ev('TICK', 13_000)); // elapsed 7000: belum REP_DONE
    expect(midRep.state.completedReps).toBe(1);
    const rep2 = reduceMachine(midRep.state, ev('TICK', 15_000)); // elapsed 9000: rep 2 tuntas
    expect(rep2.state.completedReps).toBe(2);
  });

  it('FINISH_SET di tengah rep ke-9 -> SetLog completedReps 8, fase REST bersuara sfx_rest', () => {
    const s0 = activeState([item()]);
    const s1 = run(s0, ...Array.from({ length: 9 }, (_, i) => ev('TICK', 3000 + i * 4000)));
    expect(s1.state.completedReps).toBe(8);
    const finished = reduceMachine(s1.state, ev('FINISH_SET', 36_500));
    expect(finished.state.phase).toBe('REST');
    expect(finished.state.logs).toEqual([
      { exerciseId: 'ex1', setIndex: 0, targetReps: 10, completedReps: 8, weightKg: null },
    ]);
    expect(finished.effects).toEqual([{ kind: 'play_sound', soundId: 'sfx_rest' }]);
  });

  it('set penuh -> REST otomatis; REST habis -> set berikutnya dengan rep reset', () => {
    const s0 = activeState([item()]);
    const done = reduceMachine(s0, ev('TICK', 43_000)); // elapsed 40000: rep ke-10 tuntas
    expect(done.state.phase).toBe('REST');
    expect(done.state.setIndex).toBe(0);
    const nextSet = reduceMachine(done.state, ev('TICK', 103_000)); // rest 60 detik lewat
    expect(nextSet.state.phase).toBe('ACTIVE_SET');
    expect(nextSet.state.setIndex).toBe(1);
    expect(nextSet.state.completedReps).toBe(0);
    expect(nextSet.state.audioPhase).toBe('UP');
  });

  it('gerakan terakhir selesai -> SUMMARY; SAVE_COMPLETE -> COMPLETED dengan session completed', () => {
    const s0 = activeState(SINGLE);
    const rested = run(s0, ev('TICK', 3000), ev('TICK', 7000), ev('TICK', 67_000));
    expect(rested.state.phase).toBe('SUMMARY');
    expect(rested.effects).toEqual([{ kind: 'play_sound', soundId: 'sfx_workout_done' }]);
    const saved = reduceMachine(rested.state, ev('SAVE_COMPLETE', 68_000));
    expect(saved.state.phase).toBe('COMPLETED');
    expect(saved.state.session).toMatchObject({
      id: 'w1_0',
      workoutId: 'w1',
      workoutName: 'Test Day',
      status: 'completed',
      sets: [{ exerciseId: 'ex1', setIndex: 0, targetReps: 1, completedReps: 1, weightKg: null }],
    });
  });

  it('SKIP_EXERCISE pindah gerakan berikutnya (set 0, COUNTDOWN); di akhir -> SUMMARY', () => {
    const items = [item({ exerciseId: 'ex1', sets: 2 }), item({ exerciseId: 'ex2' })];
    const s0 = activeState(items);
    const skipped = reduceMachine(s0, ev('SKIP_EXERCISE', 4000));
    expect(skipped.state.phase).toBe('COUNTDOWN');
    expect(skipped.state.exerciseIndex).toBe(1);
    expect(skipped.state.setIndex).toBe(0);
    expect(skipped.effects).toEqual([{ kind: 'play_sound', soundId: 'sfx_next_exercise' }]);
    const skippedLast = reduceMachine(skipped.state, ev('SKIP_EXERCISE', 5000));
    expect(skippedLast.state.phase).toBe('SUMMARY');
  });

  it('SKIP_REST di tengah REST -> ACTIVE_SET set berikutnya dengan startOffset nowMs nyata', () => {
    const s0 = activeState([item({ sets: 2 })]);
    const rested = reduceMachine(s0, ev('FINISH_SET', 7500));
    expect(rested.state.phase).toBe('REST');
    const skipped = reduceMachine(rested.state, ev('SKIP_REST', 8000));
    expect(skipped.state.phase).toBe('ACTIVE_SET');
    expect(skipped.state.setIndex).toBe(1);
    expect(skipped.state.completedReps).toBe(0);
    expect(skipped.state.timer.startOffset).toBe(8000);
    expect(skipped.effects).toEqual([]);
  });

  it('SKIP_REST pada set terakhir gerakan terakhir -> SUMMARY', () => {
    const s0 = activeState(SINGLE);
    const rested = reduceMachine(s0, ev('FINISH_SET', 7500));
    expect(rested.state.phase).toBe('REST');
    const skipped = reduceMachine(rested.state, ev('SKIP_REST', 8000));
    expect(skipped.state.phase).toBe('SUMMARY');
    expect(skipped.effects).toEqual([{ kind: 'play_sound', soundId: 'sfx_workout_done' }]);
  });

  it('SKIP_REST saat bukan REST -> no-op', () => {
    const s0 = activeState([item()]);
    expect(s0.phase).toBe('ACTIVE_SET');
    const skipped = reduceMachine(s0, ev('SKIP_REST', 5000));
    expect(skipped.state).toBe(s0);
    expect(skipped.effects).toEqual([]);
  });

  it('Mute Total: tanpa efek play_sound di COUNTDOWN/ACTIVE_SET/REST, rep tetap bertambah', () => {
    const s0 = activeState(SINGLE, true);
    const seq = run(s0, ev('TICK', 3000), ev('TICK', 7000), ev('FINISH_SET', 7500));
    expect(seq.state.completedReps).toBe(1);
    expect(seq.state.phase).toBe('REST');
    const allEffects = [
      ...reduceMachine(createInitialState(workout(SINGLE), true), ev('START', 0)).effects,
      ...reduceMachine(seq.state, ev('TICK', 67_000)).effects,
    ];
    expect([...seq.effects, ...allEffects].some((e) => e.kind === 'play_sound')).toBe(false);
  });

  it('sesi parsial (FINISH_SET lebih awal + skip) -> status partial', () => {
    const items = [item({ sets: 1 }), item({ exerciseId: 'ex2' })];
    const s0 = activeState(items);
    const finished = reduceMachine(s0, ev('FINISH_SET', 3100));
    expect(finished.state.logs[0].completedReps).toBe(0);
    const rested = reduceMachine(finished.state, ev('TICK', 63_100));
    const skipped = reduceMachine(rested.state, ev('SKIP_EXERCISE', 63_200));
    expect(skipped.state.phase).toBe('SUMMARY');
    const saved = reduceMachine(skipped.state, ev('SAVE_COMPLETE', 64_000));
    const session = saved.state.session;
    expect(session).toMatchObject({ status: 'partial', sets: [{ exerciseId: 'ex1', completedReps: 0 }] });
  });
});
