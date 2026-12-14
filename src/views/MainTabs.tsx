// Fit Flow — Konten 3 tab utama + wiring Home/Progress/Settings (PBI-3.3).
// Tab presentational; seluruh data via ViewModel (repo/native hanya di VM).

import type { FullscreenRoute, TabRoute } from '../viewmodels/navigationReducer.js';
import { selectDetail, selectEditor, selectResumeDraft } from '../viewmodels/selectionStore.js';
import { useHomeVM } from '../viewmodels/useHomeVM.js';
import { useProgressVM } from '../viewmodels/useProgressVM.js';
import type { SettingsVM } from '../viewmodels/useSettingsVM.js';

import { HomeView } from './home/HomeView.js';
import { ProgressView } from './progress/ProgressView.js';
import { SettingsView } from './settings/SettingsView.js';

export interface MainTabsProps {
  activeTab: TabRoute;
  onPushScreen: (screen: FullscreenRoute) => void;
  settings: SettingsVM;
}

const NOOP = (): void => undefined;

export function MainTabs(props: MainTabsProps) {
  const { activeTab, onPushScreen, settings } = props;
  const home = useHomeVM();
  const progress = useProgressVM();

  if (activeTab === 'home') {
    return (
      <HomeView
        todayLabel={home.todayLabel}
        greetingName={home.greetingName}
        weeklyDone={home.weeklyDone}
        weeklyTarget={settings.goals.weeklySessionTarget}
        draft={home.draft}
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
        onResumeDraft={() => {
          const workoutId = home.draft?.workoutId;
          if (workoutId !== undefined) selectResumeDraft(workoutId);
          onPushScreen('activeWorkout');
        }}
        onDiscardDraft={home.discardDraft}
        loading={home.loading}
        errorMessage={home.errorMessage}
      />
    );
  }
  if (activeTab === 'progress') {
    return (
      <ProgressView
        months={progress.months}
        monthIndex={progress.monthIndex}
        data={progress.data}
        selectedExercise={progress.selectedExercise}
        onPrevMonth={progress.onPrevMonth}
        onNextMonth={progress.onNextMonth}
        onSelectExercise={progress.onSelectExercise}
        onWeighIn={NOOP}
        loading={progress.loading}
        errorMessage={progress.errorMessage}
      />
    );
  }
  return (
    <SettingsView
      weeklyTarget={settings.goals.weeklySessionTarget}
      startWeightKg={settings.goals.startWeightKg}
      targetWeightKg={settings.goals.targetWeightKg}
      currentWeightKg={settings.currentWeightKg}
      themeMode={settings.goals.themeMode}
      audioLanguage={settings.goals.audioLanguage}
      defaultMuted={settings.goals.defaultMuted}
      onWeeklyTargetChange={settings.setWeeklyTarget}
      onThemeModeChange={settings.setThemeMode}
      onAudioLanguageChange={settings.setAudioLanguage}
      onMutedChange={settings.setDefaultMuted}
      onExport={settings.exportData}
      onImport={settings.importData}
      statusMessage={settings.status?.message ?? null}
      statusTone={settings.status?.tone}
    />
  );
}
