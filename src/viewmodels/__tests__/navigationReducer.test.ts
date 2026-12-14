import { describe, expect, it } from 'vitest';

import {
  currentRoute,
  initialNavigationState,
  reduceNavigation,
} from '../navigationReducer.js';

describe('navigationReducer', () => {
  it('state awal: tab home tanpa fullscreen', () => {
    expect(initialNavigationState).toEqual({ activeTab: 'home', stack: [] });
    expect(currentRoute(initialNavigationState)).toBeNull();
  });

  it('push menumpuk fullscreen dan current mengambil teratas', () => {
    const pushed = reduceNavigation(initialNavigationState, {
      type: 'PUSH',
      screen: 'workoutDetail',
    });
    const stacked = reduceNavigation(pushed, {
      type: 'PUSH',
      screen: 'activeWorkout',
    });

    expect(stacked.stack).toEqual(['workoutDetail', 'activeWorkout']);
    expect(currentRoute(stacked)).toBe('activeWorkout');
    expect(stacked.activeTab).toBe('home');
  });

  it('back meng-pop satu layar dan no-op saat stack kosong', () => {
    const pushed = reduceNavigation(initialNavigationState, {
      type: 'PUSH',
      screen: 'workoutEditor',
    });
    const popped = reduceNavigation(pushed, { type: 'BACK' });

    expect(popped).toEqual(initialNavigationState);

    expect(reduceNavigation(popped, { type: 'BACK' })).toBe(popped);
    expect(reduceNavigation(initialNavigationState, { type: 'BACK' })).toBe(
      initialNavigationState,
    );
  });

  it('switchTab mengganti tab aktif dan mereset stack', () => {
    const stacked = reduceNavigation(initialNavigationState, {
      type: 'PUSH',
      screen: 'workoutDetail',
    });
    const switched = reduceNavigation(stacked, {
      type: 'SWITCH_TAB',
      tab: 'progress',
    });

    expect(switched).toEqual({ activeTab: 'progress', stack: [] });
    expect(currentRoute(switched)).toBeNull();
  });

  it('reducer tidak memutasi state asal (immutabel)', () => {
    const pushed = reduceNavigation(initialNavigationState, {
      type: 'PUSH',
      screen: 'sessionSummary',
    });
    expect(initialNavigationState.stack).toEqual([]);
    expect(pushed).not.toBe(initialNavigationState);
  });

  it('resetStack mengosongkan seluruh tumpukan fullscreen', () => {
    const s1 = reduceNavigation(initialNavigationState, { type: 'PUSH', screen: 'workoutDetail' });
    const s2 = reduceNavigation(s1, { type: 'PUSH', screen: 'activeWorkout' });
    const s3 = reduceNavigation(s2, { type: 'PUSH', screen: 'sessionSummary' });
    const reset = reduceNavigation(s3, { type: 'RESET_STACK' });
    expect(reset).toEqual({ activeTab: 'home', stack: [] });
    expect(currentRoute(reset)).toBeNull();
  });
});
