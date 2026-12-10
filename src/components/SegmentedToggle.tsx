// Fit Flow — Segmented toggle generik (DESIGN v1.0 §1 kontrol standar).
// lynx-ui tab-group butuh main-thread motion (tak jalan di env uji);
// varian presentasional ini memakai lynx-ui Button + token semantik.

import { Button } from '@lynx-js/lynx-ui';

import './SegmentedToggle.css';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedToggleProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  testId?: string;
}

export function SegmentedToggle<T extends string>(props: SegmentedToggleProps<T>) {
  const { options, value, onChange, testId } = props;
  return (
    <view className="seg-toggle" data-testid={testId}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Button
            key={option.value}
            className={active ? 'seg-toggle__opt seg-toggle__opt--active' : 'seg-toggle__opt'}
            onClick={() => onChange(option.value)}
          >
            <text
              className={active ? 'seg-toggle__label seg-toggle__label--active' : 'seg-toggle__label'}
            >
              {option.label}
            </text>
          </Button>
        );
      })}
    </view>
  );
}
