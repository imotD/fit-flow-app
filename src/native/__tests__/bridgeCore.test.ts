import { beforeEach, describe, expect, it, vi } from 'vitest';

const { callAsync } = vi.hoisted(() => ({ callAsync: vi.fn() }));

vi.mock('sparkling-method', () => ({ default: { callAsync } }));

import { callNative } from '../bridgeCore.js';

describe('callNative', () => {
  beforeEach(() => {
    callAsync.mockReset();
  });

  it('resolve objek -> ok(data)', async () => {
    callAsync.mockResolvedValue({ keys: ['a', 'b'] });
    const r = await callNative<{ keys: string[] }>('workout.storage.getAllKeys', {});
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toEqual({ keys: ['a', 'b'] });
  });

  it('reject cancelled -> code cancelled + message bersih', async () => {
    callAsync.mockRejectedValue(new Error('Pipe call failed: cancelled'));
    const r = await callNative<unknown>('saf.import', {});
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.code).toBe('cancelled');
      expect(r.error.message).toBe('cancelled');
    }
  });

  it('reject no_context -> native_bridge_error + message bersih', async () => {
    callAsync.mockRejectedValue(new Error('Pipe call failed: no_context'));
    const r = await callNative<unknown>('workout.audio.preload', {});
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.code).toBe('native_bridge_error');
      expect(r.error.message).toBe('no_context');
    }
  });
});
