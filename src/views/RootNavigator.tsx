// Fit Flow — Navigator root presentasional (SPEC v1.0 §8, PBI-0.5).
// Placeholder ringan 7 layar; UI slicing nyata di Sprint 1 (PBI-1.3/1.4).
// Semua callback navigasi dilewatkan parent; tanpa import viewmodel/view lain.

import type { FullscreenRoute, TabRoute } from '../viewmodels/navigationReducer.js';

import './RootNavigator.css';

export interface RootNavigatorProps {
  activeTab: TabRoute;
  /** Fullscreen teratas; null = tampilkan tab aktif + tab bar. */
  current: FullscreenRoute | null;
  onSwitchTab: (tab: TabRoute) => void;
  onBack: () => void;
}

const TAB_ORDER: readonly TabRoute[] = ['home', 'progress', 'settings'];

const TAB_LABELS: Record<TabRoute, string> = {
  home: 'Home',
  progress: 'Progress',
  settings: 'Settings',
};

const FULLSCREEN_TITLES: Record<FullscreenRoute, string> = {
  workoutDetail: 'Workout Detail',
  workoutEditor: 'Workout Editor',
  activeWorkout: 'Latihan Aktif',
  sessionSummary: 'Ringkasan Sesi',
};

const SPRINT_NOTE = 'Slice UI nyata di Sprint 1';

function TabPlaceholder({ route }: { route: TabRoute }) {
  if (route === 'home') {
    return (
      <view className="placeholder flex flex-col items-center justify-center">
        <text className="placeholder__brand">Fit Flow</text>
        <text className="placeholder__title">{TAB_LABELS.home}</text>
        <text className="placeholder__note text-sm">{SPRINT_NOTE}</text>
      </view>
    );
  }
  return (
    <view className="placeholder flex flex-col items-center justify-center">
      <text className="placeholder__title">{TAB_LABELS[route]}</text>
      <text className="placeholder__note text-sm">{SPRINT_NOTE}</text>
    </view>
  );
}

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
  const { activeTab, current, onSwitchTab, onBack } = props;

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
      <TabPlaceholder route={activeTab} />
      <view className="tab-bar bg-surface">
        {TAB_ORDER.map((tab) => (
          <text
            key={tab}
            className={
              tab === activeTab
                ? 'tab-bar__item tab-bar__item--active flex-1 min-h-touch'
                : 'tab-bar__item flex-1 min-h-touch'
            }
            bindtap={() => onSwitchTab(tab)}
          >
            {TAB_LABELS[tab]}
          </text>
        ))}
      </view>
    </view>
  );
}
