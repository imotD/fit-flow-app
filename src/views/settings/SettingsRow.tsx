// Fit Flow — Baris pengaturan seragam (ikon + label + trailing/chevron).
// Trailing berupa kontrol (Switch/Segmented) atau chevron untuk baris aksi.

import type { ReactNode } from '@lynx-js/react';

import './rows.css';

export interface SettingsRowProps {
  icon: string;
  label: string;
  sublabel?: string;
  /** Kontrol kanan (Switch/Segmented); tanpa trailing -> chevron aksi. */
  trailing?: ReactNode;
  onTap?: () => void;
  testId?: string;
}

export function SettingsRow(props: SettingsRowProps) {
  const { icon, label, sublabel, trailing, onTap, testId } = props;
  return (
    <view className="row" data-testid={testId} bindtap={onTap}>
      <text className="row__icon">{icon}</text>
      <view className="row__col">
        <text className="row__label">{label}</text>
        {sublabel !== undefined && (
          <text className="row__sub">{sublabel}</text>
        )}
      </view>
      {trailing !== undefined ? (
        <view className="row__control">{trailing}</view>
      ) : (
        <text className="row__chevron">›</text>
      )}
    </view>
  );
}
