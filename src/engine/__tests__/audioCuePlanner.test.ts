import { describe, expect, it } from 'vitest';
import { frameAtElapsed, phaseAtElapsed, planSetCues, repDurationMs, type CueEvent } from '../audioCuePlanner.js';

const TEMPO: [number, number, number] = [2, 0, 2];

describe('audioCuePlanner', () => {
  it('tempo [2,0,2]: tick_up 0ms, tick_down 2000ms, REP_DONE 4000ms = count_en_1', () => {
    const cues = planSetCues({ tempo: TEMPO, reps: 1, isMuted: false });
    expect(cues.map((c) => c.offsetMs)).toEqual([0, 2000, 4000]);
    expect(cues.map((c) => c.phase)).toEqual(['UP', 'DOWN', 'REP_DONE']);
    expect(cues[0].soundId).toBe('tick_up');
    expect(cues[1].soundId).toBe('tick_down');
    expect(cues[2].soundId).toBe('count_en_1');
  });

  it('rep ke-8 bersuara count_en_8; total cue 3 per rep saat hold 0', () => {
    const cues = planSetCues({ tempo: TEMPO, reps: 8, isMuted: false });
    expect(cues).toHaveLength(24);
    const repDone = cues.filter((c: CueEvent) => c.phase === 'REP_DONE');
    expect(repDone[7].offsetMs).toBe(32_000);
    expect(repDone[7].soundId).toBe('count_en_8');
  });

  it('hold > 0 menghasilkan cue HOLD tanpa suara; hold = 0 melewatinya (keputusan konsisten)', () => {
    const withHold = planSetCues({ tempo: [1, 1, 1], reps: 1, isMuted: false });
    expect(withHold.map((c) => c.phase)).toEqual(['UP', 'HOLD', 'DOWN', 'REP_DONE']);
    const hold = withHold[1];
    expect(hold.offsetMs).toBe(1000);
    expect(hold.soundId).toBeNull();
    expect(planSetCues({ tempo: [1, 0, 1], reps: 1, isMuted: false }).some((c) => c.phase === 'HOLD')).toBe(false);
  });

  it('guard reps > 20: tidak pernah bersuara di luar count_en_1..count_en_20', () => {
    const cues = planSetCues({ tempo: TEMPO, reps: 25, isMuted: false });
    expect(cues).toHaveLength(20 * 3);
    const counts = cues.filter((c) => c.soundId?.startsWith('count_en_')).map((c) => c.soundId);
    expect(counts).toHaveLength(20);
    expect(counts[19]).toBe('count_en_20');
    expect(counts.every((id) => Number(id?.slice('count_en_'.length)) >= 1 && Number(id?.slice('count_en_'.length)) <= 20)).toBe(true);
  });

  it('tempo [2,1,2]: HOLD tepat di offset 2000; boundary upMs masuk HOLD saat hold > 0', () => {
    const cues = planSetCues({ tempo: [2, 1, 2], reps: 1, isMuted: false });
    expect(cues.find((c) => c.phase === 'HOLD')).toEqual({ offsetMs: 2000, phase: 'HOLD', soundId: null });
    expect(phaseAtElapsed([2, 1, 2], 1999)).toBe('UP');
    expect(phaseAtElapsed([2, 1, 2], 2000)).toBe('HOLD'); // vs [2,0,2] @2000 = DOWN
  });

  it('guard reps < 1: clamp ke 1 (satu siklus cue penuh)', () => {
    const cues = planSetCues({ tempo: TEMPO, reps: 0, isMuted: false });
    expect(cues).toHaveLength(3);
    expect(cues[2].soundId).toBe('count_en_1');
  });

  it('Mute Total: seluruh soundId null, urutan phase tetap identik', () => {
    const audible = planSetCues({ tempo: TEMPO, reps: 2, isMuted: false });
    const muted = planSetCues({ tempo: TEMPO, reps: 2, isMuted: true });
    expect(muted.every((c) => c.soundId === null)).toBe(true);
    expect(muted.map((c) => [c.offsetMs, c.phase])).toEqual(audible.map((c) => [c.offsetMs, c.phase]));
  });

  it('helper fase & frame: DOWN = frame end, sisanya frame start', () => {
    expect(repDurationMs(TEMPO)).toBe(4000);
    expect(phaseAtElapsed(TEMPO, 0)).toBe('UP');
    expect(phaseAtElapsed(TEMPO, 1999)).toBe('UP');
    expect(phaseAtElapsed(TEMPO, 2000)).toBe('DOWN');
    expect(phaseAtElapsed(TEMPO, 3999)).toBe('DOWN');
    expect(frameAtElapsed(TEMPO, 1000)).toBe('start');
    expect(frameAtElapsed(TEMPO, 3000)).toBe('end');
  });
});
