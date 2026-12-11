// Fit Flow — Tab Pengaturan presentasional (PBI-1.3, DESIGN v1.0 §4).
// Stepper target, goal berat, tema/bahasa/mute, Export/Import data.

import { Switch, SwitchThumb, SwitchTrack } from '@lynx-js/lynx-ui';

import { SegmentedToggle } from '../../components/SegmentedToggle.js';

import { SettingsRow } from './SettingsRow.js';
import { LANG_OPTIONS, THEME_OPTIONS } from './settingsOptions.js';
import type { AudioLanguage, ThemeMode } from './settingsOptions.js';
import { TargetStepper } from './TargetStepper.js';
import { WeightGoalCard } from './WeightGoalCard.js';
import './settings.css';

export interface SettingsViewProps {
  weeklyTarget: number;
  startWeightKg: number | null;
  targetWeightKg: number | null;
  currentWeightKg: number | null;
  themeMode: ThemeMode;
  audioLanguage: AudioLanguage;
  defaultMuted: boolean;
  onWeeklyTargetChange: (next: number) => void;
  onThemeModeChange: (next: ThemeMode) => void;
  onAudioLanguageChange: (next: AudioLanguage) => void;
  onMutedChange: (next: boolean) => void;
  onExport: () => void;
  onImport: () => void;
  statusMessage?: string | null;
  statusTone?: 'info' | 'success' | 'error';
}

export function SettingsView(props: SettingsViewProps) {
  const {
    weeklyTarget,
    startWeightKg,
    targetWeightKg,
    currentWeightKg,
    themeMode,
    audioLanguage,
    defaultMuted,
    onWeeklyTargetChange,
    onThemeModeChange,
    onAudioLanguageChange,
    onMutedChange,
    onExport,
    onImport,
    statusMessage = null,
    statusTone = 'info',
  } = props;
  return (
    <scroll-view className="settings" scroll-orientation="vertical">
      <view className="settings__content">
        <text className="settings__title">Pengaturan</text>

        {statusMessage !== null && (
          <text className={`settings__status settings__status--${statusTone}`}>
            {statusMessage}
          </text>
        )}

        <text className="settings__section">TARGET LATIHAN</text>
        <view className="settings__card">
          <TargetStepper value={weeklyTarget} onChange={onWeeklyTargetChange} />
        </view>

        <text className="settings__section">GOAL BERAT BADAN</text>
        <view className="settings__card">
          <WeightGoalCard
            startWeightKg={startWeightKg}
            targetWeightKg={targetWeightKg}
            currentWeightKg={currentWeightKg}
          />
        </view>

        <text className="settings__section">TAMPILAN & AUDIO</text>
        <view className="settings__card">
          <SettingsRow
            icon="◐"
            label="Tema Tampilan"
            testId="row-theme"
            trailing={
              <view className="row__toggle row__toggle--wide">
                <SegmentedToggle
                  options={THEME_OPTIONS}
                  value={themeMode}
                  onChange={onThemeModeChange}
                  testId="theme-toggle"
                />
              </view>
            }
          />
          <SettingsRow
            icon="🔊"
            label="Bahasa Hitungan"
            testId="row-language"
            trailing={
              <view className="row__toggle">
                <SegmentedToggle
                  options={LANG_OPTIONS}
                  value={audioLanguage}
                  onChange={onAudioLanguageChange}
                  testId="language-toggle"
                />
              </view>
            }
          />
          <SettingsRow
            icon="🔇"
            label="Mute Total"
            sublabel="Bisukan seluruh suara latihan"
            testId="row-muted"
            trailing={
              <Switch checked={defaultMuted} onChange={onMutedChange}>
                <SwitchTrack className="settings-switch-track" />
                <SwitchThumb />
              </Switch>
            }
          />
        </view>

        <text className="settings__section">DATA & CADANGAN</text>
        <view className="settings__card">
          <SettingsRow
            icon="📤"
            label="Export data"
            sublabel="Simpan cadangan JSON via SAF"
            onTap={onExport}
            testId="row-export"
          />
          <SettingsRow
            icon="📥"
            label="Import data"
            sublabel="Pulihkan dari file JSON"
            onTap={onImport}
            testId="row-import"
          />
        </view>
      </view>
    </scroll-view>
  );
}
