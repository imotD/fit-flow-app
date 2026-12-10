// Fit Flow — Kondisi ACTIVE: header minimal, visual besar, pill rep, status bar.

import type { MockActive } from '../../data/mockFullscreen.js';
import type { Exercise } from '../../models/workout.js';
import { ExerciseVisual } from '../../components/ExerciseVisual.js';

export interface ActiveStageProps {
  data: MockActive;
  images: Exercise['images'];
  onFinish: () => void;
}

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function ActiveStage(props: ActiveStageProps) {
  const { data, images, onFinish } = props;
  return (
    <view className="active__stage">
      <view className="active__header">
        <view className="active__header-col">
          <text className="active__set">{`SET ${data.setIndex} DARI ${data.setTotal}`}</text>
          <text className="active__name">{data.exerciseName}</text>
        </view>
        <view className="active__finish" data-testid="active-finish" bindtap={onFinish}>
          <text className="active__finish-text">Akhiri</text>
        </view>
      </view>

      <view className="active__visual">
        <ExerciseVisual images={images} name={data.exerciseName} frame="start" />
      </view>

      <view className="active__rep-pill" data-testid="active-rep-pill">
        <text className="active__rep">{`${pad2(data.currentRep)} dari ${data.repsTarget}`}</text>
      </view>

      <view className="active__status">
        <text className="active__status-text">{`Tempo ${data.tempoLabel}`}</text>
        <text className="active__status-text">{data.muted ? 'Audio: Mute' : 'Audio aktif'}</text>
      </view>
    </view>
  );
}
