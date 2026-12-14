// Fit Flow — Reducer navigasi state-based ringan (SPEC v1.0 §8, PBI-0.5).
// Murni tanpa efek samping; diuji tanpa UI/Android (SPEC §9 Pure & Composable).

export type TabRoute = 'home' | 'progress' | 'settings';
export type FullscreenRoute =
  | 'workoutDetail'
  | 'workoutEditor'
  | 'activeWorkout'
  | 'sessionSummary';

export interface NavigationState {
  activeTab: TabRoute;
  /** Stack fullscreen di atas tab; elemen terakhir = layar teratas. */
  stack: FullscreenRoute[];
}

export type NavigationAction =
  | { type: 'SWITCH_TAB'; tab: TabRoute }
  | { type: 'PUSH'; screen: FullscreenRoute }
  | { type: 'BACK' }
  | { type: 'RESET_STACK' };

export const initialNavigationState: NavigationState = {
  activeTab: 'home',
  stack: [],
};

/** Fullscreen teratas; null berarti hanya tab aktif yang tampil. */
export function currentRoute(state: NavigationState): FullscreenRoute | null {
  return state.stack[state.stack.length - 1] ?? null;
}

export function reduceNavigation(
  state: NavigationState,
  action: NavigationAction,
): NavigationState {
  switch (action.type) {
    case 'SWITCH_TAB':
      // Pindah tab selalu mengosongkan stack: fullscreen milik konteks tab sebelumnya.
      return { activeTab: action.tab, stack: [] };
    case 'PUSH':
      return { ...state, stack: [...state.stack, action.screen] };
    case 'BACK':
      // No-op saat stack kosong (SPEC §8: back tidak menutup tab).
      return state.stack.length === 0
        ? state
        : { ...state, stack: state.stack.slice(0, -1) };
    case 'RESET_STACK':
      return state.stack.length === 0 ? state : { ...state, stack: [] };
  }
}
