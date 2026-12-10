import '@testing-library/jest-dom';
import { describe, expect, test, vi } from 'vitest';
import {
  cleanup,
  createEvent,
  fireEvent,
  getQueriesForElement,
  render,
} from '@lynx-js/react/testing-library';

import { MOCK_MONTHS } from '../../data/mockCalendar.js';
import { MOCK_PROGRESS } from '../../data/mockProgress.js';
import { ProgressView } from '../progress/ProgressView.js';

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

function renderProgress(monthIndex = 1, selectedExercise = 0) {
  return render(
    <ProgressView
      months={MOCK_MONTHS}
      monthIndex={monthIndex}
      data={MOCK_PROGRESS}
      selectedExercise={selectedExercise}
      onPrevMonth={() => {}}
      onNextMonth={() => {}}
      onSelectExercise={() => {}}
      onWeighIn={() => {}}
    />,
  );
}

describe('ProgressView — tampilan', () => {
  test('header, streak, dan kalender bulan aktif tampil', () => {
    renderProgress();
    const { getByText, getByTestId } = getQueriesForElement(elementTree.root!);

    expect(getByText('PERJALANANMU')).toBeInTheDocument();
    expect(getByText('Progres')).toBeInTheDocument();
    expect(getByTestId('progress-streak')).toHaveTextContent('Streak 3 minggu');
    expect(getByTestId('progress-calendar')).toHaveTextContent('Desember 2026');
    cleanup();
  });

  test('kalender menandai status: hijau selesai, oranye sebagian', () => {
    renderProgress();
    const { getByTestId } = getQueriesForElement(elementTree.root!);

    expect(getByTestId('calendar-dot-1')).toHaveClass('cal__dot--completed');
    expect(getByTestId('calendar-dot-3')).toHaveClass('cal__dot--partial');
    expect(getByTestId('calendar-dot-5')).toHaveClass('cal__dot--completed');
    cleanup();
  });

  test('tren berat: rata-rata, selisih, PR tampil', () => {
    renderProgress();
    const { getByText, getByTestId } = getQueriesForElement(elementTree.root!);

    expect(getByTestId('weight-avg')).toHaveTextContent('76,5 kg');
    expect(getByText('−3,5 kg sejak mulai')).toBeInTheDocument();
    expect(getByText('8,5 kg × 8 rep')).toBeInTheDocument();
    expect(getByText('22 rep')).toBeInTheDocument();
    cleanup();
  });
});

describe('ProgressView — interaksi', () => {
  test('navigasi bulan memanggil onPrevMonth / onNextMonth', () => {
    const onPrev = vi.fn();
    const onNext = vi.fn();
    render(
      <ProgressView
        months={MOCK_MONTHS}
        monthIndex={1}
        data={MOCK_PROGRESS}
        selectedExercise={0}
        onPrevMonth={onPrev}
        onNextMonth={onNext}
        onSelectExercise={() => {}}
        onWeighIn={() => {}}
      />,
    );

    tap('‹');
    expect(onPrev).toBeCalledTimes(1);

    tap('›');
    expect(onNext).toBeCalledTimes(1);
    cleanup();
  });

  test('tombol "+ Timbang" memanggil onWeighIn', () => {
    const onWeighIn = vi.fn();
    render(
      <ProgressView
        months={MOCK_MONTHS}
        monthIndex={0}
        data={MOCK_PROGRESS}
        selectedExercise={0}
        onPrevMonth={() => {}}
        onNextMonth={() => {}}
        onSelectExercise={() => {}}
        onWeighIn={onWeighIn}
      />,
    );

    tap('+ Timbang');
    expect(onWeighIn).toBeCalledTimes(1);
    cleanup();
  });

  test('pilih gerakan memanggil onSelectExercise dengan index', () => {
    const onSelectExercise = vi.fn();
    render(
      <ProgressView
        months={MOCK_MONTHS}
        monthIndex={0}
        data={MOCK_PROGRESS}
        selectedExercise={0}
        onPrevMonth={() => {}}
        onNextMonth={() => {}}
        onSelectExercise={onSelectExercise}
        onWeighIn={() => {}}
      />,
    );

    tap('Db Goblet Squat');
    expect(onSelectExercise).toBeCalledTimes(1);
    expect(onSelectExercise).toHaveBeenLastCalledWith(1);
    cleanup();
  });
});
