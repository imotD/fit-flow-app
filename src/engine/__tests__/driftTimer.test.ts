import { describe, expect, it } from 'vitest';
import {
  createDriftTimer,
  elapsedMs,
  elapsedSeconds,
  isPaused,
  pauseTimer,
  resumeTimer,
} from '../driftTimer.js';

describe('driftTimer', () => {
  it('elapsed akurat lintas 1 jam tanpa reset periodik', () => {
    const timer = createDriftTimer(1_000);
    expect(elapsedMs(timer, 1_000 + 3_600_000)).toBe(3_600_000);
    expect(elapsedSeconds(timer, 1_000 + 3_600_000 + 999)).toBe(3_600);
  });

  it('pause 10 detik membekukan elapsed', () => {
    const timer = pauseTimer(createDriftTimer(100_000), 110_000);
    expect(isPaused(timer)).toBe(true);
    expect(elapsedMs(timer, 500_000)).toBe(10_000);
    expect(elapsedSeconds(timer, 500_000)).toBe(10);
  });

  it('resume mengompensasi durasi jeda (drift tetap nol)', () => {
    const paused = pauseTimer(createDriftTimer(0), 1_000);
    const resumed = resumeTimer(paused, 61_000);
    expect(isPaused(resumed)).toBe(false);
    expect(resumed.startOffset).toBe(60_000);
    expect(elapsedMs(resumed, 3_600_000)).toBe(3_600_000 - 60_000);
  });

  it('pause/resume idempoten dan tidak memutasi timer asal', () => {
    const timer = createDriftTimer(5_000);
    const pausedTwice = pauseTimer(pauseTimer(timer, 6_000), 7_000);
    expect(pausedTwice.pausedAt).toBe(6_000);
    expect(resumeTimer(timer, 8_000)).toEqual(timer);
    expect(timer.startOffset).toBe(5_000);
    expect(timer.pausedAt).toBeNull();
  });
});
