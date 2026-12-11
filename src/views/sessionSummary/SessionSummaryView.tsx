// Fit Flow — SessionSummaryView fullscreen presentasional (PBI-1.4, DESIGN §4.7).

import { AppButton } from '../../components/AppButton.js';

import type { MockSummary } from '../../data/mockFullscreen.js';

import { SummaryExerciseList } from './SummaryExerciseList.js';
import { SummaryHero } from './SummaryHero.js';
import { SummaryPrCard } from './SummaryPrCard.js';
import './sessionSummary.css';
import './sessionSummaryList.css';

export interface SessionSummaryViewProps {
  data: MockSummary;
  onWeightChange: (id: string, kg: number) => void;
  onSave: () => void;
  errorMessage?: string | null;
}

export function SessionSummaryView(props: SessionSummaryViewProps) {
  const { data, onWeightChange, onSave, errorMessage = null } = props;
  return (
    <view className="summary">
      <scroll-view className="summary__content" scroll-orientation="vertical">
        <view className="summary__content-inner">
          <SummaryHero data={data} />
          {data.pr !== null && <SummaryPrCard pr={data.pr} />}
          <text className="summary__section">RINGKASAN GERAKAN</text>
          <SummaryExerciseList exercises={data.exercises} onWeightChange={onWeightChange} />
          <view className={data.allSetsDone ? 'summary__banner summary__banner--done' : 'summary__banner summary__banner--partial'}>
            <text className={data.allSetsDone ? 'summary__banner-text' : 'summary__banner-text summary__banner-text--partial'}>
              {data.allSetsDone ? 'Semua set tuntas' : 'Sebagian set tuntas'}
            </text>
          </view>
          {errorMessage !== null && <text className="summary__error">{errorMessage}</text>}
        </view>
      </scroll-view>
      <view className="summary__footer">
        <AppButton className="summary__save" onClick={onSave}>
          <text className="summary__save-text">Simpan Sesi</text>
        </AppButton>
      </view>
    </view>
  );
}
