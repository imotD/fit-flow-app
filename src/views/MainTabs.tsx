// Fit Flow — Konten 3 tab utama + wiring mock sementara (PBI-1.3).
// Data mock & state lokal dibuang saat PBI-2.3 / PBI-3.3 wiring ViewModel.

import { useState } from '@lynx-js/react';

import type { FullscreenRoute, TabRoute } from '../viewmodels/navigationReducer.js';
import { MOCK_MONTHS } from '../data/mockCalendar.js';
import { MOCK_PROGRESS, MOCK_SETTINGS_WEIGHT } from '../data/mockProgress.js';
import {
  MOCK_BUILTIN_WORKOUTS,
  MOCK_CUSTOM_WORKOUTS,
  MOCK_DRAFT,
  MOCK_GREETING_NAME,
  MOCK_TODAY_LABEL,
} from '../data/mockViews.js';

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
  const [draft, setDraft] = useState<typeof MOCK_DRAFT | null>(MOCK_DRAFT);
  const [monthIndex, setMonthIndex] = useState(MOCK_MONTHS.length - 1);
  const [selectedExercise, setSelectedExercise] = useState(0);
  const [weeklyTarget, setWeeklyTarget] = useState(3);
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [audioLanguage, setAudioLanguage] = useState<AudioLanguage>('en');
  const [defaultMuted, setDefaultMuted] = useState(false);

  if (activeTab === 'home') {
    return (
      <HomeView
        todayLabel={MOCK_TODAY_LABEL}
        greetingName={MOCK_GREETING_NAME}
        weeklyDone={2}
        weeklyTarget={weeklyTarget}
        draft={draft}
        builtInWorkouts={MOCK_BUILTIN_WORKOUTS}
        customWorkouts={MOCK_CUSTOM_WORKOUTS}
        onOpenWorkout={(id) => {
          void id;
          onPushScreen('workoutDetail');
        }}
        onCreateWorkout={() => onPushScreen('workoutEditor')}
        onResumeDraft={() => onPushScreen('activeWorkout')}
        onDiscardDraft={() => setDraft(null)}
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
