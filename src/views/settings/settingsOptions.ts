// Fit Flow — Opsi segmented Pengaturan (PBI-1.3, DESIGN v1.0 §4).

import type { SegmentedOption } from '../../components/SegmentedToggle.js';

export type ThemeMode = 'system' | 'light' | 'dark';
export type AudioLanguage = 'en' | 'id';

export const THEME_OPTIONS: SegmentedOption<ThemeMode>[] = [
  { value: 'system', label: 'Sistem' },
  { value: 'light', label: 'Terang' },
  { value: 'dark', label: 'Gelap' },
];

export const LANG_OPTIONS: SegmentedOption<AudioLanguage>[] = [
  { value: 'en', label: 'EN' },
  { value: 'id', label: 'ID' },
];
