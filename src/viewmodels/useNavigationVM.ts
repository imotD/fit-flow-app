// Fit Flow — ViewModel navigasi root (SPEC v1.0 §8, PBI-0.5).
// Hook tipis di atas reducer murni; tanpa import view.

import { useCallback, useMemo, useReducer } from '@lynx-js/react';

import {
  currentRoute,
  initialNavigationState,
  reduceNavigation,
  type FullscreenRoute,
  type TabRoute,
} from './navigationReducer.js';

export type { FullscreenRoute, TabRoute };

export interface NavigationVM {
  activeTab: TabRoute;
  /** Fullscreen teratas (stack top); null saat hanya tab yang tampil. */
  current: FullscreenRoute | null;
  /** Ganti tab aktif; selalu reset stack fullscreen. */
  switchTab: (tab: TabRoute) => void;
  /** Tumpuk layar fullscreen di atas tab. */
  push: (screen: FullscreenRoute) => void;
  /** Pop satu layar; no-op saat stack kosong. */
  back: () => void;
  /** Kosongkan seluruh stack fullscreen dan kembali ke tab aktif. */
  resetStack: () => void;
}

export function useNavigationVM(): NavigationVM {
  const [state, dispatch] = useReducer(reduceNavigation, initialNavigationState);

  const switchTab = useCallback(
    (tab: TabRoute) => dispatch({ type: 'SWITCH_TAB', tab }),
    [],
  );
  const push = useCallback(
    (screen: FullscreenRoute) => dispatch({ type: 'PUSH', screen }),
    [],
  );
  const back = useCallback(() => dispatch({ type: 'BACK' }), []);
  const resetStack = useCallback(() => dispatch({ type: 'RESET_STACK' }), []);

  const current = useMemo<FullscreenRoute | null>(
    () => currentRoute(state),
    [state],
  );

  return { activeTab: state.activeTab, current, switchTab, push, back, resetStack };
}
