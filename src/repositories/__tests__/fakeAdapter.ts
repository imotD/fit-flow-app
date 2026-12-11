// Fit Flow — Fake in-memory StorageAdapter untuk test repository (PBI-2.2).
import { err, ok, type Result } from '../../models/result.js';
import type { StorageAdapter } from '../storageJson.js';

/** Adapter palsu: Map<string,string> di memori, bisa disuntik JSON korup. */
export function createFakeAdapter(seed: Record<string, string> = {}): StorageAdapter & {
  dump(): Record<string, string>;
} {
  const store = new Map<string, string>(Object.entries(seed));
  return {
    get(key: string): Promise<Result<string | null>> {
      return Promise.resolve(ok(store.has(key) ? (store.get(key) as string) : null));
    },
    set(key: string, value: string): Promise<Result<void>> {
      store.set(key, value);
      return Promise.resolve(ok(undefined));
    },
    remove(key: string): Promise<Result<void>> {
      store.delete(key);
      return Promise.resolve(ok(undefined));
    },
    dump(): Record<string, string> {
      return Object.fromEntries(store);
    },
  };
}

/** Adapter yang selalu gagal get (uji propagasi error native). */
export function createFailingAdapter(): StorageAdapter {
  const fail = (): Promise<Result<never>> =>
    Promise.resolve(err({ code: 'native_bridge_error', message: 'boom' }));
  return {
    get: () => fail(),
    set: () => fail(),
    remove: () => fail(),
  };
}
