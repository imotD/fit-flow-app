// Fit Flow — Kartu streak mingguan gelap (DESIGN v1.0 §4 Progres).

import type { StreakData } from '../../data/mockProgress.js';

import './streak.css';

export interface StreakCardProps {
  streak: StreakData;
}

export function StreakCard(props: StreakCardProps) {
  const { streak } = props;
  return (
    <view className="progress__card streak" data-testid="progress-streak">
      <view className="streak__row">
        <text className="streak__flame">🔥</text>
        <view className="streak__col">
          <text className="streak__value">
            {`Streak ${streak.currentWeeks} minggu`}
          </text>
          <text className="streak__record">
            {`Rekor terbaik: ${streak.recordWeeks} minggu`}
          </text>
        </view>
      </view>
      <view className="streak__dots">
        {streak.weekIndicators.map((hit, i) => (
          <view
            key={i}
            className={hit ? 'streak__dot streak__dot--hit' : 'streak__dot'}
          >
            <text
              className={
                hit ? 'streak__dot-label streak__dot-label--hit' : 'streak__dot-label'
              }
            >
              {i + 1}
            </text>
          </view>
        ))}
      </view>
    </view>
  );
}
