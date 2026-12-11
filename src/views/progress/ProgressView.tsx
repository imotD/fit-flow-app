// Fit Flow — Tab Progres presentasional (PBI-1.3, DESIGN v1.0 §4).
// Murni props + callback; data & state bulan/gerakan dari parent.

import type { MonthCalendarData } from '../../data/mockCalendar.js';
import type { ProgressMockData } from '../../data/mockProgress.js';

import { ActivityCalendar } from './ActivityCalendar.js';
import { LoadProgressCard } from './LoadProgressCard.js';
import { StreakCard } from './StreakCard.js';
import { WeightTrendCard } from './WeightTrendCard.js';
import './progress.css';

export interface ProgressViewProps {
  months: MonthCalendarData[];
  monthIndex: number;
  data: ProgressMockData;
  selectedExercise: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectExercise: (index: number) => void;
  onWeighIn: () => void;
  loading?: boolean;
  errorMessage?: string | null;
}

export function ProgressView(props: ProgressViewProps) {
  const {
    months,
    monthIndex,
    data,
    selectedExercise,
    onPrevMonth,
    onNextMonth,
    onSelectExercise,
    onWeighIn,
    loading = false,
    errorMessage = null,
  } = props;
  const month = months[monthIndex] ?? months[0];
  if (month === undefined) {
    return null; // Guard: daftar bulan kosong (VM selalu menyediakan 12 bulan).
  }
  return (
    <scroll-view className="progress" scroll-orientation="vertical">
      <view className="progress__content">
        <text className="progress__eyebrow">PERJALANANMU</text>
        <text className="progress__title">Progres</text>
        {loading && <text className="progress__status">Memuat progres…</text>}
        {errorMessage !== null && (
          <text className="progress__status">{`Gagal memuat: ${errorMessage}`}</text>
        )}
        <StreakCard streak={data.streak} />
        <ActivityCalendar
          month={month}
          onPrevMonth={onPrevMonth}
          onNextMonth={onNextMonth}
        />
        <WeightTrendCard
          points={data.weeklyWeightKg}
          weeklyAvgLabel={data.weeklyAvgLabel}
          diffLabel={data.diffLabel}
          onWeighIn={onWeighIn}
        />
        <LoadProgressCard
          exercises={data.loadExercises}
          selectedExercise={selectedExercise}
          months={data.loadMonths}
          records={data.records}
          onSelectExercise={onSelectExercise}
        />
      </view>
    </scroll-view>
  );
}
