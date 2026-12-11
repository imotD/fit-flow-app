// Fit Flow — WorkoutDetailView fullscreen presentasional (PBI-1.4, DESIGN §4.4).
// Header, hero, daftar gerakan bernomor, banner audio, footer 1 tombol utama.

import { AppButton } from '../../components/AppButton.js';

import type { MockWorkoutDetail } from '../../data/mockFullscreen.js';

import { ExerciseList } from './ExerciseList.js';
import { WorkoutDetailHeader } from './WorkoutDetailHeader.js';
import { WorkoutDetailHero } from './WorkoutDetailHero.js';
import './workoutDetail.css';
import './workoutDetailList.css';

export interface WorkoutDetailViewProps {
  data: MockWorkoutDetail;
  onBack: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete?: () => void;
  onStart: () => void;
}

export function WorkoutDetailView(props: WorkoutDetailViewProps) {
  const { data, onBack, onEdit, onDuplicate, onDelete, onStart } = props;
  return (
    <view className="wdetail">
      <WorkoutDetailHeader
        isCustom={data.isCustom}
        onBack={onBack}
        onEdit={onEdit}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
      />
      <scroll-view className="wdetail__content" scroll-orientation="vertical">
        <view className="wdetail__content-inner">
          <WorkoutDetailHero data={data} />
          <ExerciseList exercises={data.exercises} />
          <view className="wdetail__banner">
            <text className="wdetail__banner-icon">♪</text>
            <view className="wdetail__banner-col">
              <text className="wdetail__banner-title">Dipandu audio</text>
              <text className="wdetail__banner-sub">Hitungan tempo & aba-aba istirahat otomatis</text>
            </view>
          </view>
        </view>
      </scroll-view>
      <view className="wdetail__footer">
        <AppButton className="wdetail__btn wdetail__btn--primary" onClick={onStart}>
          <text className="wdetail__btn-text wdetail__btn-text--primary">Mulai Latihan</text>
        </AppButton>
      </view>
    </view>
  );
}
