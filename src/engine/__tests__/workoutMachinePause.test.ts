// Fit Flow — Jalur PAUSE/RESUME & SKIP dari PAUSED (PBI-0.4, celah reviewer).
import { describe, expect, it } from 'vitest';
import type { Workout, WorkoutItem } from '../../models/workout.js';
import type { MachineEvent, MachineResult, WorkoutState } from '../machineTypes.js';
import { createInitialState, reduceMachine } from '../workoutMachine.js';

function item(partial: Partial<WorkoutItem> = {}): WorkoutItem {
  return { exerciseId: 'ex1', sets: 3, reps: 10, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null, ...partial };
}
function workout(items: WorkoutItem[]): Workout {
  return { id: 'w1', name: 'Test Day', isBuiltIn: true, items, updatedAt: '2026-12-10T00:00:00.000Z' };
}
function ev(type: MachineEvent['type'], nowMs: number): MachineEvent {
  return { type, nowMs } as MachineEvent;
}
function run(state: WorkoutState, ...events: MachineEvent[]): MachineResult {
  return events.reduce<MachineResult>((acc, event) => reduceMachine(acc.state, event), { state, effects: [] });
}

describe('workoutMachine — pause/resume & skip dari PAUSED', () => {
  it('(a) PAUSE/RESUME saat REST: countdown beku, kompensasi jeda, advance tepat', () => {
    const started = run(createInitialState(workout([item({ restSeconds: 2 })])), ev('START', 0), ev('TICK', 3000));
    const entered = reduceMachine(started.state, ev('FINISH_SET', 4000)); // REST mulai 4000
    const mid = reduceMachine(entered.state, ev('TICK', 5000)); // elapsed 1000 < 2000
    expect(mid.state.phase).toBe('REST');
    expect(mid.state.lastElapsedMs).toBe(1000);
    const paused = reduceMachine(mid.state, ev('PAUSE', 6000));
    expect(paused.state).toMatchObject({ phase: 'PAUSED', pausedFrom: 'REST' });
    const frozen = reduceMachine(paused.state, ev('TICK', 900_000));
    expect(frozen.state.phase).toBe('PAUSED'); // countdown istirahat beku
    expect(frozen.state.lastElapsedMs).toBe(1000); // tidak maju selama pause
    const resumed = reduceMachine(frozen.state, ev('RESUME', 9000)); // jeda 3s
    expect(resumed.state.phase).toBe('REST');
    expect(resumed.state.timer.startOffset).toBe(7000); // 4000 + 3000 (kompensasi)
    const nearEnd = reduceMachine(resumed.state, ev('TICK', 8900)); // elapsed 1900 < 2000
    expect(nearEnd.state.phase).toBe('REST');
    const advanced = reduceMachine(nearEnd.state, ev('TICK', 9500)); // elapsed 2500 >= 2000
    expect(advanced.state.phase).toBe('ACTIVE_SET');
    expect(advanced.state.setIndex).toBe(1);
    expect(advanced.state.pausedFrom).toBeNull();
  });

  it('(b) PAUSE/RESUME saat COUNTDOWN: beku, aba-aba tidak dobel, lanjut ke ACTIVE_SET', () => {
    const started = reduceMachine(createInitialState(workout([item()])), ev('START', 0));
    const paused = reduceMachine(started.state, ev('PAUSE', 500));
    expect(paused.state).toMatchObject({ phase: 'PAUSED', pausedFrom: 'COUNTDOWN' });
    const frozen = reduceMachine(paused.state, ev('TICK', 999_999));
    expect(frozen.state.phase).toBe('PAUSED');
    const resumed = reduceMachine(frozen.state, ev('RESUME', 1500));
    expect(resumed.state.phase).toBe('COUNTDOWN');
    expect(resumed.state.timer.startOffset).toBe(1000); // 0 + (1500 - 500)
    const two = reduceMachine(resumed.state, ev('TICK', 2000)); // elapsed 1000 -> countdown_2
    expect(two.state.lastElapsedMs).toBe(1000);
    expect(two.effects).toEqual([{ kind: 'play_sound', soundId: 'countdown_2' }]);
    const dup = reduceMachine(two.state, ev('TICK', 2000)); // nowMs sama -> tidak dobel
    expect(dup.effects).toEqual([]);
    const go = reduceMachine(dup.state, ev('TICK', 4000)); // elapsed 3000 -> mulai
    expect(go.state.phase).toBe('ACTIVE_SET');
    expect(go.effects.map((e) => (e.kind === 'play_sound' ? e.soundId : null))).toContain('countdown_go');
  });

  it('(c) SKIP_EXERCISE dari PAUSED: COUNTDOWN gerakan berikutnya, RESUME terlambat diabaikan', () => {
    const items = [item({ exerciseId: 'ex1' }), item({ exerciseId: 'ex2' })];
    const started = run(createInitialState(workout(items)), ev('START', 0), ev('TICK', 3000));
    const paused = reduceMachine(started.state, ev('PAUSE', 4000));
    expect(paused.state.phase).toBe('PAUSED');
    const skipped = reduceMachine(paused.state, ev('SKIP_EXERCISE', 5000));
    expect(skipped.state.phase).toBe('COUNTDOWN');
    expect(skipped.state.exerciseIndex).toBe(1);
    expect(skipped.state.setIndex).toBe(0);
    expect(skipped.state.pausedFrom).toBeNull();
    expect(skipped.state.timer).toEqual({ startOffset: 5000, pausedAt: null });
    expect(skipped.effects).toEqual([{ kind: 'play_sound', soundId: 'sfx_next_exercise' }]);
    const lateResume = reduceMachine(skipped.state, ev('RESUME', 6000));
    expect(lateResume.state).toEqual(skipped.state); // RESUME di COUNTDOWN: no-op
  });

  it('(c) SKIP_EXERCISE dari PAUSED di gerakan terakhir -> SUMMARY', () => {
    const started = run(createInitialState(workout([item()])), ev('START', 0), ev('TICK', 3000));
    const paused = reduceMachine(started.state, ev('PAUSE', 3500));
    const skipped = reduceMachine(paused.state, ev('SKIP_EXERCISE', 4000));
    expect(skipped.state.phase).toBe('SUMMARY');
    expect(skipped.effects).toEqual([{ kind: 'play_sound', soundId: 'sfx_workout_done' }]);
  });

  it('FINISH_SET dari PAUSED: catat rep penuh terakhir (beku), timer REST segar', () => {
    const started = run(createInitialState(workout([item()])), ev('START', 0), ev('TICK', 3000), ev('TICK', 7000));
    expect(started.state.completedReps).toBe(1);
    const paused = reduceMachine(started.state, ev('PAUSE', 8000)); // elapsed beku 4000, rep 1 utuh
    const finished = reduceMachine(paused.state, ev('FINISH_SET', 99_000));
    expect(finished.state.phase).toBe('REST');
    expect(finished.state.logs[0]).toMatchObject({ setIndex: 0, completedReps: 1 });
    expect(finished.state.timer.startOffset).toBe(99_000);
    expect(finished.state.pausedFrom).toBeNull();
  });

  it('TICK mundur (nowMs < lastElapsed) tidak merusak state', () => {
    const started = run(createInitialState(workout([item()])), ev('START', 0), ev('TICK', 3000), ev('TICK', 7000));
    const back = reduceMachine(started.state, ev('TICK', 5000)); // elapsed 2000 < 4000
    expect(back.state).toEqual(started.state);
    expect(back.effects).toEqual([]);
  });
});
