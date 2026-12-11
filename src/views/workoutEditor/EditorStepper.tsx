// Fit Flow — Stepper ± kecil untuk editor (SET / REP / BEBAN), token semantik.

import { AppButton } from '../../components/AppButton.js';
import './workoutEditorCard.css';

export interface EditorStepperProps {
  label: string;
  value: number | null;
  min: number;
  max: number;
  step: number;
  display: 'int' | 'kg';
  onChange: (next: number) => void;
  testId?: string;
}

/** Pembulatan 1 desimal agar bebas drift float (kelipatan 0,5). */
function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function formatValue(value: number | null, display: 'int' | 'kg'): string {
  if (value === null) {
    return '—';
  }
  return display === 'kg' ? value.toFixed(1).replace('.', ',') : String(value);
}

export function EditorStepper(props: EditorStepperProps) {
  const { label, value, min, max, step, display, onChange, testId } = props;

  const handleMinus = () => {
    if (value === null) {
      return;
    }
    const next = round1(value - step);
    if (next >= min) {
      onChange(next);
    }
  };

  const handlePlus = () => {
    const next = round1((value ?? 0) + step);
    if (next <= max) {
      onChange(next);
    }
  };

  return (
    <view className="estepper" data-testid={testId}>
      <text className="estepper__label">{label}</text>
      <view className="estepper__row">
        <AppButton className="estepper__btn" onClick={handleMinus}>
          <text className="estepper__sign">−</text>
        </AppButton>
        <text className="estepper__value">{formatValue(value, display)}</text>
        <AppButton className="estepper__btn" onClick={handlePlus}>
          <text className="estepper__sign">+</text>
        </AppButton>
      </view>
    </view>
  );
}
