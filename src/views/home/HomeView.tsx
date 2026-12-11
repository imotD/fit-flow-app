// Fit Flow — Tab Beranda presentasional (PBI-1.3, DESIGN v1.0 §4).
// Murni props + callback; tanpa repository/viewmodel/native (SPEC §2).

import type { DraftSummary, WorkoutCardData } from '../../data/mockViews.js';

import { BuiltInWorkoutList } from './BuiltInWorkoutList.js';
import { CustomWorkoutGrid } from './CustomWorkoutGrid.js';
import { DraftBanner } from './DraftBanner.js';
import { HeroCard } from './HeroCard.js';
import { HomeHeader } from './HomeHeader.js';
import './home.css';

export interface HomeViewProps {
  todayLabel: string;
  greetingName: string;
  weeklyDone: number;
  weeklyTarget: number;
  draft: DraftSummary | null;
  builtInWorkouts: WorkoutCardData[];
  customWorkouts: WorkoutCardData[];
  onOpenWorkout: (id: string) => void;
  onCreateWorkout: () => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  loading?: boolean;
  errorMessage?: string | null;
}

export function HomeView(props: HomeViewProps) {
  const {
    todayLabel,
    greetingName,
    weeklyDone,
    weeklyTarget,
    draft,
    builtInWorkouts,
    customWorkouts,
    onOpenWorkout,
    onCreateWorkout,
    onResumeDraft,
    onDiscardDraft,
    loading = false,
    errorMessage = null,
  } = props;
  return (
    <scroll-view className="home" scroll-orientation="vertical">
      <view className="home__content">
        <HomeHeader todayLabel={todayLabel} greetingName={greetingName} initials="TA" />
        {loading && <text className="home__status">Memuat…</text>}
        {errorMessage !== null && (
          <text className="home__status">{`Gagal memuat: ${errorMessage}`}</text>
        )}
        <HeroCard weeklyDone={weeklyDone} weeklyTarget={weeklyTarget} />
        {draft !== null && (
          <DraftBanner
            draft={draft}
            onResumeDraft={onResumeDraft}
            onDiscardDraft={onDiscardDraft}
          />
        )}
        <text className="home__section-title">Workout untukmu</text>
        <BuiltInWorkoutList workouts={builtInWorkouts} onOpenWorkout={onOpenWorkout} />
        <text className="home__section-title">Workout kamu</text>
        <CustomWorkoutGrid
          workouts={customWorkouts}
          onOpenWorkout={onOpenWorkout}
          onCreateWorkout={onCreateWorkout}
        />
      </view>
    </scroll-view>
  );
}
