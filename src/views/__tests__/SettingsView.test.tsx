import '@testing-library/jest-dom';
import { describe, expect, test, vi } from 'vitest';
import {
  cleanup,
  createEvent,
  fireEvent,
  getQueriesForElement,
  render,
} from '@lynx-js/react/testing-library';

import { MOCK_SETTINGS_WEIGHT } from '../../data/mockProgress.js';
import { SettingsView } from '../settings/SettingsView.js';

function fireBubbleTap(element: Element): void {
  fireEvent(
    element as HTMLElement,
    createEvent('bindEvent:tap', element, { bubbles: true }),
  );
}

function tap(label: string): void {
  const { getByText } = getQueriesForElement(elementTree.root!);
  fireBubbleTap(getByText(label) as HTMLElement);
}

interface SettingsCallbacks {
  onWeeklyTargetChange?: (next: number) => void;
  onThemeModeChange?: (next: string) => void;
  onAudioLanguageChange?: (next: string) => void;
  onMutedChange?: (next: boolean) => void;
  onExport?: () => void;
  onImport?: () => void;
}

function renderSettings(callbacks: SettingsCallbacks = {}) {
  return render(
    <SettingsView
      weeklyTarget={3}
      startWeightKg={MOCK_SETTINGS_WEIGHT.startWeightKg}
      targetWeightKg={MOCK_SETTINGS_WEIGHT.targetWeightKg}
      currentWeightKg={MOCK_SETTINGS_WEIGHT.currentWeightKg}
      themeMode="system"
      audioLanguage="en"
      defaultMuted={false}
      onWeeklyTargetChange={callbacks.onWeeklyTargetChange ?? (() => {})}
      onThemeModeChange={callbacks.onThemeModeChange ?? (() => {})}
      onAudioLanguageChange={callbacks.onAudioLanguageChange ?? (() => {})}
      onMutedChange={callbacks.onMutedChange ?? (() => {})}
      onExport={callbacks.onExport ?? (() => {})}
      onImport={callbacks.onImport ?? (() => {})}
    />,
  );
}

describe('SettingsView — tampilan', () => {
  test('kartu goal berat menampilkan awal/target/baru + bar', () => {
    renderSettings();
    const { getByText, getByTestId } = getQueriesForElement(elementTree.root!);

    expect(getByText('Berat awal')).toBeInTheDocument();
    expect(getByText('80,0 kg')).toBeInTheDocument();
    expect(getByText('72,0 kg')).toBeInTheDocument();
    // (80 - 76,5) / (80 - 72) = 43,75% -> dibulatkan 44.
    expect(getByTestId('goal-bar-fill')).toHaveStyle({ width: '44%' });
    cleanup();
  });
});

describe('SettingsView — interaksi', () => {
  test('segmented tema memanggil onThemeModeChange', () => {
    const onThemeModeChange = vi.fn();
    renderSettings({ onThemeModeChange });

    tap('Gelap');
    expect(onThemeModeChange).toBeCalledTimes(1);
    expect(onThemeModeChange).toHaveBeenLastCalledWith('dark');

    tap('Terang');
    expect(onThemeModeChange).toHaveBeenLastCalledWith('light');
    cleanup();
  });

  test('segmented bahasa memanggil onAudioLanguageChange', () => {
    const onAudioLanguageChange = vi.fn();
    renderSettings({ onAudioLanguageChange });

    tap('ID');
    expect(onAudioLanguageChange).toHaveBeenLastCalledWith('id');
    cleanup();
  });

  test('switch Mute Total memanggil onMutedChange(true)', () => {
    const onMutedChange = vi.fn();
    renderSettings({ onMutedChange });

    const root = elementTree.root!;
    const track = root.querySelector('.settings-switch-track');
    expect(track).not.toBeNull();
    fireBubbleTap(track!);
    expect(onMutedChange).toBeCalledTimes(1);
    expect(onMutedChange).toHaveBeenLastCalledWith(true);
    cleanup();
  });

  test('stepper target: − turun, + naik (clamp di view)', () => {
    const onWeeklyTargetChange = vi.fn();
    renderSettings({ onWeeklyTargetChange });

    tap('−');
    expect(onWeeklyTargetChange).toHaveBeenLastCalledWith(2);

    tap('+');
    expect(onWeeklyTargetChange).toHaveBeenLastCalledWith(4);
    cleanup();
  });

  test('Export/Import data memanggil callback', () => {
    const onExport = vi.fn();
    const onImport = vi.fn();
    renderSettings({ onExport, onImport });

    tap('Export data');
    expect(onExport).toBeCalledTimes(1);

    tap('Import data');
    expect(onImport).toBeCalledTimes(1);
    cleanup();
  });
});
