// Fit Flow — Bottom tab bar 3 tab utama (DESIGN v1.0 §3).
// Tab aktif: pill --brand-surface + ikon/label --brand-primary.
// Presentasional murni: state & callback dari ViewModel/parent (SPEC §2).

import type { TabRoute } from '../viewmodels/navigationReducer.js';

import './BottomTabBar.css';

export interface BottomTabBarProps {
  activeTab: TabRoute;
  onSelect: (tab: TabRoute) => void;
}

interface TabDef {
  route: TabRoute;
  label: string;
  icon: string;
}

const TABS: readonly TabDef[] = [
  { route: 'home', label: 'Beranda', icon: '⌂' },
  { route: 'progress', label: 'Progres', icon: '◔' },
  { route: 'settings', label: 'Pengaturan', icon: '⚙' },
];

interface TabItemProps {
  tab: TabDef;
  active: boolean;
  onSelect: (tab: TabRoute) => void;
}

function TabItem(props: TabItemProps) {
  const { tab, active, onSelect } = props;
  const pillClass = active
    ? 'bottom-tab__pill bottom-tab__pill--active'
    : 'bottom-tab__pill';
  const iconClass = active
    ? 'bottom-tab__icon bottom-tab__icon--active'
    : 'bottom-tab__icon';
  const labelClass = active
    ? 'bottom-tab__label bottom-tab__label--active'
    : 'bottom-tab__label';
  return (
    <view
      className="bottom-tab"
      data-testid={`bottom-tab-${tab.route}`}
      bindtap={() => onSelect(tab.route)}
    >
      <view className={pillClass} data-testid={`bottom-tab-pill-${tab.route}`}>
        <text className={iconClass}>{tab.icon}</text>
      </view>
      <text className={labelClass}>{tab.label}</text>
    </view>
  );
}

export function BottomTabBar(props: BottomTabBarProps) {
  const { activeTab, onSelect } = props;
  return (
    <view className="bottom-tab-bar" data-testid="bottom-tab-bar">
      {TABS.map((tab) => (
        <TabItem
          key={tab.route}
          tab={tab}
          active={tab.route === activeTab}
          onSelect={onSelect}
        />
      ))}
    </view>
  );
}
