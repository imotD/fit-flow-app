// Fit Flow — Navigator root presentasional (SPEC v1.0 §8, PBI-1.4).
// 3 tab utama + 4 layar fullscreen; settings VM di-hoist dari App (tema global).

import type { FullscreenRoute, TabRoute } from '../viewmodels/navigationReducer.js';
import type { SettingsVM } from '../viewmodels/useSettingsVM.js';

import { BottomTabBar } from '../components/BottomTabBar.js';
import { FullscreenRouter } from './FullscreenRouter.js';
import { MainTabs } from './MainTabs.js';

import './RootNavigator.css';

export interface RootNavigatorProps {
  activeTab: TabRoute;
  /** Fullscreen teratas; null = tampilkan tab aktif + tab bar. */
  current: FullscreenRoute | null;
  settings: SettingsVM;
  onSwitchTab: (tab: TabRoute) => void;
  /** Tumpuk layar fullscreen (dipakai tab Home). */
  onPushScreen: (screen: FullscreenRoute) => void;
  onBack: () => void;
  onResetStack: () => void;
}

export function RootNavigator(props: RootNavigatorProps) {
  const { activeTab, current, settings, onSwitchTab, onPushScreen, onBack, onResetStack } = props;

  // Fullscreen menumpuk di atas tab dan menyembunyikan tab bar (DESIGN §navigasi).
  if (current !== null) {
    return (
      <view className="root-nav">
        <FullscreenRouter
          key={current}
          current={current}
          defaultMuted={settings.goals.defaultMuted}
          onPushScreen={onPushScreen}
          onBack={onBack}
          onResetStack={onResetStack}
        />
      </view>
    );
  }

  return (
    <view className="root-nav">
      <MainTabs activeTab={activeTab} settings={settings} onPushScreen={onPushScreen} />
      <BottomTabBar activeTab={activeTab} onSelect={onSwitchTab} />
    </view>
  );
}
