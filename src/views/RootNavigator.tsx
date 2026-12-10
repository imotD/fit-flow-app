// Fit Flow — Navigator root presentasional (SPEC v1.0 §8, PBI-1.3).
// 3 tab utama = view nyata (mock); 4 fullscreen masih placeholder (PBI-1.4).

import type { FullscreenRoute, TabRoute } from '../viewmodels/navigationReducer.js';

import { BottomTabBar } from '../components/BottomTabBar.js';
import { MainTabs } from './MainTabs.js';

import './RootNavigator.css';

export interface RootNavigatorProps {
  activeTab: TabRoute;
  /** Fullscreen teratas; null = tampilkan tab aktif + tab bar. */
  current: FullscreenRoute | null;
  onSwitchTab: (tab: TabRoute) => void;
  /** Tumpuk layar fullscreen (dipakai tab Home). */
  onPushScreen: (screen: FullscreenRoute) => void;
  onBack: () => void;
}

const FULLSCREEN_TITLES: Record<FullscreenRoute, string> = {
  workoutDetail: 'Workout Detail',
  workoutEditor: 'Workout Editor',
  activeWorkout: 'Latihan Aktif',
  sessionSummary: 'Ringkasan Sesi',
};

const SPRINT_NOTE = 'Slice UI nyata di PBI-1.4';

function FullscreenPlaceholder({ screen, onBack }: {
  screen: FullscreenRoute;
  onBack: () => void;
}) {
  return (
    <view className="placeholder">
      <text className="placeholder__title">{FULLSCREEN_TITLES[screen]}</text>
      <text className="placeholder__note">{SPRINT_NOTE}</text>
      <text className="placeholder__back" bindtap={onBack}>
        Kembali
      </text>
    </view>
  );
}

export function RootNavigator(props: RootNavigatorProps) {
  const { activeTab, current, onSwitchTab, onPushScreen, onBack } = props;

  // Fullscreen menumpuk di atas tab dan menyembunyikan tab bar (DESIGN §navigasi).
  if (current !== null) {
    return (
      <view className="root-nav">
        <FullscreenPlaceholder screen={current} onBack={onBack} />
      </view>
    );
  }

  return (
    <view className="root-nav">
      <MainTabs activeTab={activeTab} onPushScreen={onPushScreen} />
      <BottomTabBar activeTab={activeTab} onSelect={onSwitchTab} />
    </view>
  );
}
