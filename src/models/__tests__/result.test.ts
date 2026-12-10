import { describe, expect, it } from 'vitest';
import { SOUND_IDS } from '../workout.js';
import { err, isOk, ok, type Result } from '../result.js';

describe('result helpers', () => {
  it('ok membungkus data', () => {
    const r = ok(42);
    expect(r.ok).toBe(true);
    if (isOk(r)) expect(r.data).toBe(42);
  });

  it('err membungkus AppError', () => {
    const error = { code: 'json_parse_error', message: 'korup' } as const;
    const r = err<string>(error);
    expect(r.ok).toBe(false);
    if (!isOk(r)) expect(r.error).toBe(error);
  });

  it('isOk membedakan kedua cabang Result', () => {
    const success: Result<number> = ok(1);
    const failure: Result<number> = err({ code: 'unknown_error', message: 'x' });
    expect(isOk(success)).toBe(true);
    expect(isOk(failure)).toBe(false);
  });
});

describe('SOUND_IDS', () => {
  it('berisi 29 id unik', () => {
    expect(SOUND_IDS).toHaveLength(29);
    expect(new Set(SOUND_IDS).size).toBe(29);
  });
});
