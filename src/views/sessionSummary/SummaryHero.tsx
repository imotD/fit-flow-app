// Fit Flow — Hero ungu gelap summary: centang, status, judul, ringkasan 3 kolom.

import type { MockSummary } from '../../data/mockFullscreen.js';

export interface SummaryHeroProps {
  data: MockSummary;
}

function HeroCol(props: { value: string; label: string }) {
  return (
    <view className="summary__hero-col">
      <text className="summary__hero-col-value">{props.value}</text>
      <text className="summary__hero-col-label">{props.label}</text>
    </view>
  );
}

export function SummaryHero(props: SummaryHeroProps) {
  const { data } = props;
  return (
    <view className="summary__hero">
      <view className="summary__check">
        <text className="summary__check-mark">✓</text>
      </view>
      <text className="summary__status">
        {data.status === 'completed' ? 'SESI SELESAI' : 'SESI SEBAGIAN'}
      </text>
      <text className="summary__title">{`Kerja bagus, ${data.name}!`}</text>
      <view className="summary__hero-row">
        <HeroCol value={data.durationLabel} label="DURASI" />
        <HeroCol value={`${data.setsDone}/${data.setsTotal}`} label="SET" />
        <HeroCol value={String(data.repsDone)} label="REP" />
      </view>
    </view>
  );
}
