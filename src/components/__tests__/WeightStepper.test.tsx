import '@testing-library/jest-dom';
import { describe, expect, test, vi } from 'vitest';
import {
  cleanup,
  createEvent,
  fireEvent,
  getQueriesForElement,
  render,
} from '@lynx-js/react/testing-library';

import { formatKg, WeightStepper } from '../WeightStepper.js';

// Tap pada teks anak tombol lynx-ui: event harus bubble ke view `bindtap`
// tombol. fireEvent.tap() tidak menerima init bubbles (Object.assign ke
// Event getter-only gagal), jadi dispatch Event via createEvent.
function fireBubbleTap(element: Element): void {
  fireEvent(
    element as HTMLElement,
    createEvent('bindEvent:tap', element, { bubbles: true }),
  );
}

function tapButton(label: '−' | '+'): void {
  const { getByText } = getQueriesForElement(elementTree.root!);
  fireBubbleTap(getByText(label) as HTMLElement);
}

interface StepperProps {
  valueKg: number | null;
  onChange?: (next: number) => void;
  stepKg?: 0.5 | 1;
  label?: 'KG' | 'DUMBBELL';
  disabled?: boolean;
}

function renderStepper(props: StepperProps) {
  return render(
    <WeightStepper
      valueKg={props.valueKg}
      onChange={props.onChange ?? (() => {})}
      stepKg={props.stepKg}
      label={props.label}
      disabled={props.disabled}
    />,
  );
}

describe('WeightStepper — tampilan', () => {
  test('nilai besar format koma + label kecil', () => {
    const { getByTestId, getByText } = renderStepper({
      valueKg: 12.5,
      label: 'DUMBBELL',
    });

    expect(getByTestId('weight-stepper__value')).toHaveTextContent('12,5');
    expect(getByText('DUMBBELL')).toBeInTheDocument();
    cleanup();
  });

  test('formatKg desimal koma', () => {
    expect(formatKg(12.5)).toBe('12,5');
    expect(formatKg(12)).toBe('12,0');
    expect(formatKg(0)).toBe('0,0');
  });
});

describe('WeightStepper — interaksi', () => {
  test('+ menambah step, − mengurangi', () => {
    const onChange = vi.fn();
    renderStepper({ valueKg: 12, onChange });

    tapButton('+');
    expect(onChange).toBeCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(12.5);

    tapButton('−');
    expect(onChange).toBeCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(11.5);
    cleanup();
  });

  test('clamp: − pada 0 tidak melakukan apa-apa', () => {
    const onChange = vi.fn();
    renderStepper({ valueKg: 0, onChange });

    tapButton('−');
    expect(onChange).not.toBeCalled();
    cleanup();
  });

  test('null: tampil —, + mulai dari step, − no-op', () => {
    const onChange = vi.fn();
    const { getByTestId } = renderStepper({ valueKg: null, onChange });

    expect(getByTestId('weight-stepper__value')).toHaveTextContent('—');

    tapButton('−');
    expect(onChange).not.toBeCalled();

    tapButton('+');
    expect(onChange).toBeCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(0.5);
    cleanup();
  });

  test('stepKg 1 dipakai dari null', () => {
    const onChange = vi.fn();
    renderStepper({ valueKg: null, onChange, stepKg: 1 });

    tapButton('+');
    expect(onChange).toHaveBeenLastCalledWith(1);
    cleanup();
  });

  test('disabled: + / − tidak memanggil onChange', () => {
    const onChange = vi.fn();
    renderStepper({ valueKg: 10, onChange, disabled: true });

    tapButton('+');
    tapButton('−');
    expect(onChange).not.toBeCalled();
    cleanup();
  });
});
