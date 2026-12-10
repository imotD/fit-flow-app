// Fit Flow — Progres Beban & Rekor Pribadi (DESIGN v1.0 §4 Progres).
// Pemilih gerakan segmented + grafik batang bulanan + daftar PR.

import type { LoadMonthPoint, PersonalRecordCard } from '../../data/mockProgress.js';

import { BarChart } from '../../components/BarChart.js';
import { SegmentedToggle } from '../../components/SegmentedToggle.js';
import type { SegmentedOption } from '../../components/SegmentedToggle.js';

import './progress.css';

export interface LoadProgressCardProps {
  exercises: string[];
  selectedExercise: number;
  months: LoadMonthPoint[];
  records: PersonalRecordCard[];
  onSelectExercise: (index: number) => void;
}

function toOptions(exercises: string[]): SegmentedOption<string>[] {
  return exercises.map((name) => ({ value: name, label: name }));
}

export function LoadProgressCard(props: LoadProgressCardProps) {
  const { exercises, selectedExercise, months, records, onSelectExercise } = props;
  const selectedName = exercises[selectedExercise] ?? exercises[0] ?? '';
  return (
    <view className="progress__card" data-testid="progress-load">
      <text className="progress__card-title">Progres Beban</text>
      <view className="load__picker">
        <SegmentedToggle
          options={toOptions(exercises)}
          value={selectedName}
          onChange={(name) => onSelectExercise(exercises.indexOf(name))}
          testId="load-exercise-picker"
        />
      </view>
      <BarChart
        values={months.map((month) => month.kg)}
        labels={months.map((month) => month.label)}
        testId="load-bar-chart"
      />
      <text className="progress__card-title pr__heading">
        Rekor Pribadi
      </text>
      {records.map((record) => (
        <view className="pr__row" key={record.exerciseId} data-testid={`pr-${record.exerciseId}`}>
          <view className="pr__badge">
            <text className="pr__badge-text">{record.equipmentLabel}</text>
          </view>
          <text className="pr__name">{record.name}</text>
          <text className="pr__value">{record.valueLabel}</text>
        </view>
      ))}
    </view>
  );
}
