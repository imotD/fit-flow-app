// Fit Flow — Konten 3 tab utama + wiring Home VM (PBI-2.3).
// Progress/Settings masih mock lokal (wiring VM di PBI-3.x).

import { useState } from '@lynx-js/react';

import type { FullscreenRoute, TabRoute } from '../viewmodels/navigationReducer.js';
import { selectDetail, selectEditor } from '../viewmodels/selectionStore.js';
import { useHomeVM } from '../viewmodels/useHomeVM.js';
import { MOCK_MONTHS } from '../data/mockCalendar.js';
import { MOCK_PROGRESS, MOCK_SETTINGS_WEIGHT } from '../data/mockProgress.js';

import { HomeView } from './home/HomeView.js';
import { ProgressView } from './progress/ProgressView.js';
import { SettingsView } from './settings/SettingsView.js';
import type { AudioLanguage, ThemeMode } from './settings/SettingsView.js';

export interface MainTabsProps {
  activeTab: TabRoute;
  onPushScreen: (screen: FullscreenRoute) => void;
}

const NOOP = (): void => undefined;

export function MainTabs(props: MainTabsProps) {
  const { activeTab, onPushScreen } = props;
  const home = useHomeVM();
  const [monthIndex, setMonthIndex] = useState(MOCK_MONTHS.length - 1);
  const [selectedExercise, setSelectedExercise] = useState(0);
  const [weeklyTarget, setWeeklyTarget] = useState(3);
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [audioLanguage, setAudioLanguage] = useState<AudioLanguage>('en');
  const [defaultMuted, setDefaultMuted] = useState(false);

  if (activeTab === 'home') {
    return (
      <HomeView
        todayLabel={home.todayLabel}
        greetingName={home.greetingName}
        weeklyDone={home.weeklyDone}
        weeklyTarget={weeklyTarget}
        draft={null}
        builtInWorkouts={home.builtInWorkouts}
        customWorkouts={home.customWorkouts}
        onOpenWorkout={(id) => {
          selectDetail(id);
          onPushScreen('workoutDetail');
        }}
        onCreateWorkout={() => {
          selectEditor({ mode: 'create', workoutId: null });
          onPushScreen('workoutEditor');
        }}
        onResumeDraft={() => onPushScreen('activeWorkout')}
        onDiscardDraft={NOOP}
      />
    );
  }
  if (activeTab === 'progress') {
    return (
      <ProgressView
        months={MOCK_MONTHS}
        monthIndex={monthIndex}
        data={MOCK_PROGRESS}
        selectedExercise={selectedExercise}
        onPrevMonth={() => setMonthIndex((i) => Math.max(0, i - 1))}
        onNextMonth={() => setMonthIndex((i) => Math.min(MOCK_MONTHS.length - 1, i + 1))}
        onSelectExercise={setSelectedExercise}
        onWeighIn={NOOP}
      />
    );
  }
  return (
    <SettingsView
      weeklyTarget={weeklyTarget}
      startWeightKg={MOCK_SETTINGS_WEIGHT.startWeightKg}
      targetWeightKg={MOCK_SETTINGS_WEIGHT.targetWeightKg}
      currentWeightKg={MOCK_SETTINGS_WEIGHT.currentWeightKg}
      themeMode={themeMode}
      audioLanguage={audioLanguage}
      defaultMuted={defaultMuted}
      onWeeklyTargetChange={setWeeklyTarget}
      onThemeModeChange={setThemeMode}
      onAudioLanguageChange={setAudioLanguage}
      onMutedChange={setDefaultMuted}
      onExport={NOOP}
      onImport={NOOP}
    />
  );
}
