// Fit Flow — Hero WorkoutDetail: ikon bulat, badge, judul, ringkasan 3 kolom.

import type { MockWorkoutDetail } from '../../data/mockFullscreen.js';

export interface WorkoutDetailHeroProps {
  data: MockWorkoutDetail;
}

function SummaryCol(props: { value: string; label: string }) {
  return (
    <view className="wdetail__summary-col">
      <text className="wdetail__summary-value">{props.value}</text>
      <text className="wdetail__summary-label">{props.label}</text>
    </view>
  );
}

export function WorkoutDetailHero(props: WorkoutDetailHeroProps) {
  const { data } = props;
  return (
    <view className="wdetail__hero">
      <view className="wdetail__hero-icon">
        <text className="wdetail__hero-icon-text">{data.icon}</text>
      </view>
      <text className="wdetail__badge">{data.badge}</text>
      <text className="wdetail__title">{data.name}</text>
      <view className="wdetail__summary">
        <SummaryCol value={data.durationLabel} label="DURASI" />
        <SummaryCol value={String(data.movementCount)} label="GERAKAN" />
        <SummaryCol value={String(data.setCount)} label="TOTAL SET" />
      </view>
    </view>
  );
}
