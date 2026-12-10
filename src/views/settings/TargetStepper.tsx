// Fit Flow — Stepper target sesi/minggu (DESIGN v1.0 §4 SettingsView).
// View - N +; clamp 1–7 di sini agar parent menerima nilai valid.

import './settings.css';

export interface TargetStepperProps {
  value: number;
  onChange: (next: number) => void;
}

export const TARGET_MIN = 1;
export const TARGET_MAX = 7;

function clampTarget(value: number): number {
  return Math.min(TARGET_MAX, Math.max(TARGET_MIN, value));
}

export function TargetStepper(props: TargetStepperProps) {
  const { value, onChange } = props;
  return (
    <view className="target__row" data-testid="target-stepper">
      <text className="target__label">Target sesi per minggu</text>
      <view className="target__stepper">
        <view
          className="target__btn"
          data-testid="target-minus"
          bindtap={() => onChange(clampTarget(value - 1))}
        >
          <text className="target__sign">−</text>
        </view>
        <text className="target__value">{value}</text>
        <view
          className="target__btn"
          data-testid="target-plus"
          bindtap={() => onChange(clampTarget(value + 1))}
        >
          <text className="target__sign">+</text>
        </view>
      </view>
    </view>
  );
}
