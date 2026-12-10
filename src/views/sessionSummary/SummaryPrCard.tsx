// Fit Flow — Kartu PR kuning kondisional (hanya bila ada rekor baru).

import type { SummaryPr } from '../../data/mockFullscreen.js';

export interface SummaryPrCardProps {
  pr: SummaryPr;
}

export function SummaryPrCard(props: SummaryPrCardProps) {
  const { pr } = props;
  return (
    <view className="summary__pr" data-testid="summary-pr">
      <text className="summary__pr-star">★</text>
      <view className="summary__pr-col">
        <text className="summary__pr-title">REKOR PRIBADI BARU</text>
        <text className="summary__pr-value">
          {`${pr.exerciseName} · ${pr.valueLabel}`}
        </text>
      </view>
    </view>
  );
}
