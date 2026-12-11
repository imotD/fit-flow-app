import { beforeEach, describe, expect, it, vi } from 'vitest';
import { err, ok, type AppError, type Result } from '../../models/result.js';

type CallNativeMock = (
  method: string,
  params: Record<string, unknown>,
) => Promise<Result<unknown, AppError>>;

const { callNative } = vi.hoisted(() => ({
  callNative: vi.fn<CallNativeMock>(),
}));

vi.mock('../bridgeCore.js', () => ({ callNative }));

// Import dinamis setelah vi.mock agar modul memakai mock yang aktif.
const { getStorage, getAllStorageKeys, importJsonFile } = await import('../storageBridge.js');

describe('storageBridge', () => {
  beforeEach(() => {
    callNative.mockReset();
  });

  describe('getStorage', () => {
    it('payload null -> ok(null)', async () => {
      callNative.mockResolvedValue(ok(null));
      const r = await getStorage('k');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data).toBeNull();
    });

    it('payload tanpa value -> ok(null)', async () => {
      callNative.mockResolvedValue(ok({}));
      const r = await getStorage('k');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data).toBeNull();
    });

    it('payload value -> ok(value)', async () => {
      callNative.mockResolvedValue(ok({ value: 'x' }));
      const r = await getStorage('k');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data).toBe('x');
    });

    it('error native diteruskan', async () => {
      callNative.mockResolvedValue(err<unknown>({ code: 'native_bridge_error', message: 'x' }));
      const r = await getStorage('k');
      expect(r.ok).toBe(false);
      if (!r.ok) {
        expect(r.error.code).toBe('native_bridge_error');
        expect(r.error.message).toBe('x');
      }
    });
  });

  describe('getAllStorageKeys', () => {
    it('payload null -> ok([])', async () => {
      callNative.mockResolvedValue(ok(null));
      const r = await getAllStorageKeys();
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data).toEqual([]);
    });

    it('keys non-string difilter', async () => {
      callNative.mockResolvedValue(ok({ keys: ['a', 1] }));
      const r = await getAllStorageKeys();
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data).toEqual(['a']);
    });
  });

  describe('importJsonFile', () => {
    it('payload null -> err native_bridge_error', async () => {
      callNative.mockResolvedValue(ok(null));
      const r = await importJsonFile();
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error.code).toBe('native_bridge_error');
    });

    it('payload contentJson -> ok(contentJson)', async () => {
      callNative.mockResolvedValue(ok({ contentJson: '{}' }));
      const r = await importJsonFile();
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.data).toBe('{}');
    });
  });
});
