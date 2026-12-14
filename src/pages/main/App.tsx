// Fit Flow — Root shell (SPEC v1.0 §2/§8/§9, PBI-0.5).
// ErrorBoundary > RootNavigator; tema .dark pada root view.

import { useCallback, useEffect, useState } from '@lynx-js/react';

import { ErrorBoundary } from '../../components/ErrorBoundary.js';
import { useNavigationVM } from '../../viewmodels/useNavigationVM.js';
import { useSettingsVM } from '../../viewmodels/useSettingsVM.js';
import { RootNavigator } from '../../views/RootNavigator.js';

import './App.css';
import '../../styles/tokens.css';
import '../../styles/tailwind.css';

export function App(props: { onMounted?: () => void }) {
  const { onMounted } = props;
  const navigation = useNavigationVM();
  const settings = useSettingsVM();
  // Key bump: remount penuh subtree setelah ErrorBoundary reset.
  const [resetEpoch, setResetEpoch] = useState(0);

  useEffect(() => {
    onMounted?.();
  }, [onMounted]);

  const handleReset = useCallback(() => setResetEpoch((epoch) => epoch + 1), []);
  const handleGoHome = useCallback(
    () => navigation.switchTab('home'),
    [navigation.switchTab],
  );

  return (
    <view className={settings.resolvedTheme === 'dark' ? 'app-root dark' : 'app-root'}>
      <ErrorBoundary onReset={handleReset} onGoHome={handleGoHome}>
        <RootNavigator
          key={resetEpoch}
          activeTab={navigation.activeTab}
          current={navigation.current}
          settings={settings}
          onSwitchTab={navigation.switchTab}
          onPushScreen={navigation.push}
          onBack={navigation.back}
          onResetStack={navigation.resetStack}
        />
      </ErrorBoundary>
    </view>
  );
}
