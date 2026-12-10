import { describe, expect, it } from 'vitest';
import { isBridgeResponse, mapBridgeResult } from '../bridgeResponse.js';

describe('isBridgeResponse (type guard)', () => {
  it('menerima bentuk {code,msg,data}', () => {
    expect(isBridgeResponse({ code: 1, msg: 'ok', data: {} })).toBe(true);
    expect(isBridgeResponse({ code: 0, msg: 'cancelled' })).toBe(true);
    expect(isBridgeResponse({ code: 0 })).toBe(true);
  });

  it('menolak bentuk non-bridge', () => {
    expect(isBridgeResponse(null)).toBe(false);
    expect(isBridgeResponse(undefined)).toBe(false);
    expect(isBridgeResponse('code=1')).toBe(false);
    expect(isBridgeResponse({ code: '1' })).toBe(false);
    expect(isBridgeResponse({ code: 1, msg: 5 })).toBe(false);
  });
});

describe('mapBridgeResult (error mapper)', () => {
  it('code 1 -> ok(data)', () => {
    const r = mapBridgeResult<{ keys: string[] }>({ code: 1, msg: 'ok', data: { keys: ['a'] } });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toEqual({ keys: ['a'] });
  });

  it('code 1 tanpa data -> ok(undefined)', () => {
    const r = mapBridgeResult<void>({ code: 1, msg: 'ok' });
    expect(r.ok).toBe(true);
  });

  it('msg "cancelled" -> AppError cancelled', () => {
    const r = mapBridgeResult<unknown>({ code: 0, msg: 'cancelled' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('cancelled');
  });

  it('gagal lain -> native_bridge_error dengan msg', () => {
    const r = mapBridgeResult<unknown>({ code: 0, msg: 'sound_not_loaded' });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.code).toBe('native_bridge_error');
      expect(r.error.message).toBe('sound_not_loaded');
    }
  });

  it('respons non-standar -> native_bridge_error malformed', () => {
    const r = mapBridgeResult<unknown>('garbage');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.message).toBe('Malformed native bridge response');
  });
});
