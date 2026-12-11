// Fit Flow — Test historyRepo (PBI-3.2)
import { describe, expect, it } from 'vitest';

import { STORAGE_KEYS, historyKey } from '../../config/constants.js';
import type { WorkoutSession } from '../../models/progress.js';
import type { Exercise } from '../../models/workout.js';
import {
  appendCompletedSession,
  clearActiveDraft,
  loadActiveDraft,
  loadMonthHistory,
  loadPersonalRecords,
  loadUserGoals,
  monthFromIso,
  saveUserGoals,
} from '../historyRepo.js';
import { createFakeAdapter } from './fakeAdapter.js';

const ex: Exercise[] = [
  { id: 'push-up', name: 'Push Up', equipment: 'bodyweight', muscleGroup: 'chest', targetMuscles: ['chest'], isUnilateral: false, instructions: [], images: null, isBuiltIn: true },
  { id: 'db-curl', name: 'DB Curl', equipment: 'dumbbell', muscleGroup: 'arms', targetMuscles: ['biceps'], isUnilateral: false, instructions: [], images: null, isBuiltIn: true },
];

function session(overrides: Partial<WorkoutSession> = {}): WorkoutSession {
  return {
    id: 's1',
    workoutId: 'w1',
    workoutName: 'W1',
    startedAt: '2026-06-10T10:00:00.000Z',
    finishedAt: '2026-06-10T10:30:00.000Z',
    status: 'completed',
    sets: [
      { exerciseId: 'push-up', setIndex: 0, targetReps: 10, completedReps: 10, weightKg: null },
      { exerciseId: 'db-curl', setIndex: 0, targetReps: 10, completedReps: 8, weightKg: 12 },
    ],
    ...overrides,
  };
}

describe('historyRepo month/history', () => {
  it('monthFromIso returns YYYY-MM UTC', () => {
    const r = monthFromIso('2026-06-10T10:30:00.000Z');
    expect(r.ok && r.data).toBe('2026-06');
  });

  it('loadMonthHistory empty when missing', async () => {
    const r = await loadMonthHistory('2026-06', createFakeAdapter());
    expect(r.ok && r.data).toEqual([]);
  });

  it('appendCompletedSession writes history, last_weights, PR', async () => {
    const adapter = createFakeAdapter();
    const res = await appendCompletedSession(session(), ex, adapter);
    expect(res.ok).toBe(true);
    const hist = await loadMonthHistory('2026-06', adapter);
    expect(hist.ok && hist.data).toHaveLength(1);
    const lw = JSON.parse(adapter.dump()[STORAGE_KEYS.lastWeights]);
    expect(lw['db-curl']).toBe(12);
    const pr = await loadPersonalRecords(adapter);
    expect(pr.ok && pr.data['push-up'].repsAtMax).toBe(10);
    expect(pr.ok && pr.data['db-curl'].maxWeightKg).toBe(12);
  });

  it('append is idempotent for same session id', async () => {
    const adapter = createFakeAdapter();
    await appendCompletedSession(session(), ex, adapter);
    await appendCompletedSession(session({ sets: session().sets.slice(0, 1) }), ex, adapter);
    const hist = await loadMonthHistory('2026-06', adapter);
    expect(hist.ok && hist.data).toHaveLength(1);
    expect(hist.ok && hist.data[0].sets).toHaveLength(1);
  });
});

describe('historyRepo goals & draft', () => {
  it('loadUserGoals returns defaults when missing', async () => {
    const r = await loadUserGoals(createFakeAdapter());
    expect(r.ok && r.data.weeklySessionTarget).toBe(3);
    expect(r.ok && r.data.audioLanguage).toBe('en');
  });

  it('saveUserGoals persists', async () => {
    const adapter = createFakeAdapter();
    const base = (await loadUserGoals(adapter));
    if (!base.ok) throw new Error('x');
    const saved = await saveUserGoals({ ...base.data, weeklySessionTarget: 5 }, adapter);
    expect(saved.ok && saved.data.weeklySessionTarget).toBe(5);
    const again = await loadUserGoals(adapter);
    expect(again.ok && again.data.weeklySessionTarget).toBe(5);
  });

  it('clearActiveDraft removes key', async () => {
    const adapter = createFakeAdapter({
      [STORAGE_KEYS.activeSessionDraft]: JSON.stringify({ session: session(), currentExerciseIndex: 0, currentSetIndex: 1 }),
    });
    const before = await loadActiveDraft(adapter);
    expect(before.ok && before.data?.currentSetIndex).toBe(1);
    const cleared = await clearActiveDraft(adapter);
    expect(cleared.ok).toBe(true);
    const after = await loadActiveDraft(adapter);
    expect(after.ok && after.data).toBeNull();
  });
});
