// Fit Flow — Test workoutRepo (PBI-2.2): CRUD custom, salin, validasi.
import { describe, expect, it } from 'vitest';

import { STORAGE_KEYS } from '../../config/constants.js';
import type { Workout } from '../../models/workout.js';

import {
  copyBuiltIn,
  deleteCustom,
  duplicateWorkout,
  listWorkouts,
  saveCustom,
} from '../workoutRepo.js';
import { createFakeAdapter } from './fakeAdapter.js';

function customWorkout(overrides: Partial<Workout> = {}): Workout {
  return {
    id: 'custom-1',
    name: 'My Workout',
    isBuiltIn: false,
    items: [
      {
        exerciseId: 'push-up',
        sets: 3,
        reps: 12,
        tempo: [2, 0, 2],
        restSeconds: 60,
        defaultWeightKg: null,
      },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('workoutRepo.listWorkouts', () => {
  it('3 bawaan tanpa custom', async () => {
    const res = await listWorkouts(createFakeAdapter());
    if (!res.ok) throw new Error('expected ok');
    expect(res.data).toHaveLength(3);
    expect(res.data.every((w) => w.isBuiltIn)).toBe(true);
  });

  it('bawaan + custom', async () => {
    const adapter = createFakeAdapter({
      [STORAGE_KEYS.workoutsCustom]: JSON.stringify([customWorkout()]),
    });
    const res = await listWorkouts(adapter);
    if (!res.ok) throw new Error('expected ok');
    expect(res.data).toHaveLength(4);
  });

  it('JSON korup -> error tanpa menghapus', async () => {
    const corrupt = 'BROKEN';
    const adapter = createFakeAdapter({ [STORAGE_KEYS.workoutsCustom]: corrupt });
    const res = await listWorkouts(adapter);
    expect(res.ok).toBe(false);
    expect(adapter.dump()[STORAGE_KEYS.workoutsCustom]).toBe(corrupt);
  });
});

describe('workoutRepo.copy & duplicate', () => {
  it('copy bawaan -> id baru + copiedFromId', async () => {
    const adapter = createFakeAdapter();
    const res = await copyBuiltIn('chest-day', adapter);
    if (!res.ok) throw new Error('expected ok');
    expect(res.data.id).not.toBe('chest-day');
    expect(res.data.copiedFromId).toBe('chest-day');
    expect(res.data.isBuiltIn).toBe(false);
    expect(res.data.items).toHaveLength(5);
  });

  it('duplicate menambah custom ke daftar', async () => {
    const adapter = createFakeAdapter();
    await duplicateWorkout('leg-day', adapter);
    const list = await listWorkouts(adapter);
    if (!list.ok) throw new Error('expected ok');
    expect(list.data).toHaveLength(4);
  });
});

describe('workoutRepo.saveCustom validasi', () => {
  it('reps 0 gagal', async () => {
    const bad = customWorkout();
    bad.items[0].reps = 0;
    const res = await saveCustom(bad, createFakeAdapter());
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('validation_error');
  });

  it('reps 21 gagal', async () => {
    const bad = customWorkout();
    bad.items[0].reps = 21;
    const res = await saveCustom(bad, createFakeAdapter());
    expect(res.ok).toBe(false);
  });

  it('sets 0 gagal', async () => {
    const bad = customWorkout();
    bad.items[0].sets = 0;
    const res = await saveCustom(bad, createFakeAdapter());
    expect(res.ok).toBe(false);
  });

  it('nama kosong gagal', async () => {
    const res = await saveCustom(customWorkout({ name: '   ' }), createFakeAdapter());
    expect(res.ok).toBe(false);
  });

  it('valid tersimpan (buat lalu ubah, tidak duplikat)', async () => {
    const adapter = createFakeAdapter();
    await saveCustom(customWorkout(), adapter);
    await saveCustom(customWorkout({ name: 'Renamed' }), adapter);
    const list = await listWorkouts(adapter);
    if (!list.ok) throw new Error('expected ok');
    const mine = list.data.filter((w) => w.id === 'custom-1');
    expect(mine).toHaveLength(1);
    expect(mine[0].name).toBe('Renamed');
  });
});

describe('workoutRepo.deleteCustom', () => {
  it('hapus hanya custom yang diminta', async () => {
    const adapter = createFakeAdapter({
      [STORAGE_KEYS.workoutsCustom]: JSON.stringify([
        customWorkout({ id: 'a' }),
        customWorkout({ id: 'b' }),
      ]),
    });
    const res = await deleteCustom('a', adapter);
    expect(res.ok).toBe(true);
    const list = await listWorkouts(adapter);
    if (!list.ok) throw new Error('expected ok');
    const custom = list.data.filter((w) => !w.isBuiltIn);
    expect(custom).toHaveLength(1);
    expect(custom[0].id).toBe('b');
  });

  it('hapus id tak ada -> not_found', async () => {
    const res = await deleteCustom('ghost', createFakeAdapter());
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe('not_found');
  });
});
