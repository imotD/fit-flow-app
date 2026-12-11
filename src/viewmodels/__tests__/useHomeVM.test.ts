// Fit Flow — Test hook Home dengan adapter injected (PBI-2.3). Fake, tanpa repo asli.

import { renderHook, waitFor } from '@lynx-js/react/testing-library';
import { describe, expect, it } from 'vitest';

import { err, ok, type Result } from '../../models/result.js';
import type { Workout } from '../../models/workout.js';

import type { HomeVMAdapter } from '../useHomeVM.js';
import { useHomeVM } from '../useHomeVM.js';

function workout(id: string, isBuiltIn: boolean): Workout {
  return {
    id,
    name: id,
    isBuiltIn,
    items: [{ exerciseId: 'push-up', sets: 3, reps: 12, tempo: [2, 0, 2], restSeconds: 60, defaultWeightKg: null }],
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function adapter(list: () => Promise<Result<Workout[]>>): HomeVMAdapter {
  return { listWorkouts: list, now: () => new Date('2026-12-11T00:00:00.000Z') };
}

describe('useHomeVM', () => {
  it('sukses: memisah kartu bawaan & custom', async () => {
    const injected = adapter(async () => ok([workout('chest-day', true), workout('custom-1', false)]));
    const { result } = renderHook(() => useHomeVM(injected));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.builtInWorkouts).toHaveLength(1);
    expect(result.current.customWorkouts).toHaveLength(1);
    expect(result.current.errorMessage).toBeNull();
  });

  it('error: daftar kosong + pesan dari Result', async () => {
    const injected = adapter(async () => err({ code: 'json_parse_error', message: 'rusak' }));
    const { result } = renderHook(() => useHomeVM(injected));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.builtInWorkouts).toHaveLength(0);
    expect(result.current.errorMessage).toBe('rusak');
  });
});
