// Fit Flow — WeightStepper beban per 1 dumbbell (DESIGN v1.0 §3, SPEC §8 REST).
// Kartu --bg-elevated; tombol lynx-ui - / + 64x64; angka besar format koma
// (mis. 12,5). null (bodyweight / belum diisi) -> tampil "—", + mulai dari
// step, - no-op; nilai tidak pernah turun di bawah 0.

import { AppButton } from './AppButton.js';
import './WeightStepper.css';

export type StepKg = 0.5 | 1;
export type WeightLabel = 'KG' | 'DUMBBELL';

export interface WeightStepperProps {
  valueKg: number | null;
  stepKg?: StepKg;
  label?: WeightLabel;
  onChange: (next: number) => void;
  disabled?: boolean;
}

const MIN_KG = 0;
const DEFAULT_STEP_KG: StepKg = 0.5;

/** Pembulatan 1 desimal agar bebas drift float (0,5 langkah). */
function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** 12.5 -> "12,5"; 12 -> "12,0" (konvensi desimal koma DESIGN v1.0). */
export function formatKg(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

export function WeightStepper(props: WeightStepperProps) {
  const {
    valueKg,
    stepKg = DEFAULT_STEP_KG,
    label = 'KG',
    onChange,
    disabled = false,
  } = props;

  const handleMinus = () => {
    if (disabled || valueKg === null) {
      return;
    }
    const next = round1(valueKg - stepKg);
    if (next < MIN_KG) {
      return; // no-op: hasil di bawah minimum 0.
    }
    onChange(next);
  };

  const handlePlus = () => {
    if (disabled) {
      return;
    }
    const base = valueKg === null ? 0 : valueKg;
    onChange(Math.max(MIN_KG, round1(base + stepKg)));
  };

  return (
    <view className="weight-stepper" data-testid="weight-stepper">
      <AppButton
        className="weight-stepper__btn"
        disabled={disabled}
        onClick={handleMinus}
      >
        <text className="weight-stepper__sign">−</text>
      </AppButton>
      <view className="weight-stepper__value-box">
        <text className="weight-stepper__value" data-testid="weight-stepper__value">
          {valueKg === null ? '—' : formatKg(valueKg)}
        </text>
        <text className="weight-stepper__label">{label}</text>
      </view>
      <AppButton
        className="weight-stepper__btn"
        disabled={disabled}
        onClick={handlePlus}
      >
        <text className="weight-stepper__sign">+</text>
      </AppButton>
    </view>
  );
}
