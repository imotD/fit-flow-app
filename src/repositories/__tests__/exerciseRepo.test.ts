// Fit Flow — Test exerciseRepo (PBI-2.2): merge bawaan + custom.
import { describe, expect, it } from 'vitest';

import type { Exercise } from '../../models/workout.js';
import { STORAGE_KEYS } from '../../config/constants.js';

import { getExercise, listExercises } from '../exerciseRepo.js';
import { createFakeAdapter } from './fakeAdapter.js';

function customExercise(id: string, name: string): Exercise {
  return {
    id,
    name,
    equipment: 'bodyweight',
    muscleGroup: 'core',
    targetMuscles: ['Core'],
    isUnilateral: false,
    instructions: ['x'],
    images: null,
    isBuiltIn: false,
  };
}

describe('exerciseRepo.listExercises', () => {
  it('20 bawaan + custom tergabung', async () => {
    const adapter = createFakeAdapter({
      [STORAGE_KEYS.exercisesCustom]: JSON.stringify([customExercise('my-plank', 'Plank')]),
    });
    const res = await listExercises(adapter);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data).toHaveLength(21);
  });

  it('custom id bentrok menimpa bawaan', async () => {
    const adapter = createFakeAdapter({
      [STORAGE_KEYS.exercisesCustom]: JSON.stringify([
        customExercise('push-up', 'Push-Up Custom'),
      ]),
    });
    const res = await listExercises(adapter);
    if (!res.ok) throw new Error('expected ok');
    const pushUp = res.data.find((e) => e.id === 'push-up');
    expect(pushUp?.name).toBe('Push-Up Custom');
    expect(res.data).toHaveLength(20);
  });

  it('images bawaan ter-resolve (non-null), custom tanpa image tetap null', async () => {
    const adapter = createFakeAdapter({
      [STORAGE_KEYS.exercisesCustom]: JSON.stringify([customExercise('my-plank', 'Plank')]),
    });
    const res = await listExercises(adapter);
    if (!res.ok) throw new Error('expected ok');
    const pushUp = res.data.find((e) => e.id === 'push-up');
    expect(pushUp?.images).not.toBeNull();
    const plank = res.data.find((e) => e.id === 'my-plank');
    expect(plank?.images).toBeNull();
  });

  it('JSON korup -> json_parse_error tanpa menghapus data', async () => {
    const corrupt = '{ not json';
    const adapter = createFakeAdapter({ [STORAGE_KEYS.exercisesCustom]: corrupt });
    const res = await listExercises(adapter);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('json_parse_error');
    expect(adapter.dump()[STORAGE_KEYS.exercisesCustom]).toBe(corrupt);
  });

  it('getExercise id tak ada -> not_found', async () => {
    const res = await getExercise('nope', createFakeAdapter());
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('not_found');
  });
});
