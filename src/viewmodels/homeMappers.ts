// Fit Flow — Mapper murni tab Home (PBI-2.3). Workout -> WorkoutCardData.
// Tanpa import view/native; trim & fallback aman.

import type { CardTint, DraftSummary, WorkoutCardData } from '../data/mockViews.js';
import { countCompletedSets } from '../engine/progressCalc.js';
import type { ActiveSessionDraft } from '../models/progress.js';
import type { Workout } from '../models/workout.js';

const CATEGORY_LABEL: Record<string, string> = {
  'chest-day': 'DADA',
  'leg-day': 'KAKI',
  'back-day': 'PUNGGUNG',
};

const ICON: Record<string, string> = {
  'chest-day': '🏋',
  'leg-day': '🦵',
  'back-day': '💪',
};

const TINT: Record<string, CardTint> = {
  'chest-day': 'brand',
  'leg-day': 'blue',
  'back-day': 'amber',
};

const CUSTOM_ICON = '⭐';
const CUSTOM_TINT: CardTint = 'brand';

/** Perkiraan durasi ringkas dari jumlah set (30 detik/set). */
function durationLabel(setCount: number): string {
  const minutes = Math.max(5, Math.round((setCount * 30) / 60));
  return `~${minutes} menit`;
}

/** Peta Workout -> WorkoutCardData untuk daftar kartu Home. */
export function toWorkoutCard(workout: Workout): WorkoutCardData {
  const setCount = workout.items.reduce((sum, item) => sum + item.sets, 0);
  const movementCount = workout.items.length;
  const isBuiltIn = workout.isBuiltIn;
  return {
    id: workout.id,
    name: workout.name,
    categoryLabel: isBuiltIn ? CATEGORY_LABEL[workout.id] ?? 'WORKOUT' : 'WORKOUT KAMU',
    icon: isBuiltIn ? ICON[workout.id] ?? '▣' : CUSTOM_ICON,
    tint: isBuiltIn ? TINT[workout.id] ?? 'brand' : CUSTOM_TINT,
    durationLabel: durationLabel(setCount),
    movementCount,
    setCount,
  };
}

/** Pisah daftar workout menjadi kartu bawaan & custom. */
export function splitWorkoutCards(workouts: Workout[]): {
  builtIn: WorkoutCardData[];
  custom: WorkoutCardData[];
} {
  const builtIn: WorkoutCardData[] = [];
  const custom: WorkoutCardData[] = [];
  for (const workout of workouts) {
    (workout.isBuiltIn ? builtIn : custom).push(toWorkoutCard(workout));
  }
  return { builtIn, custom };
}

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

/** Label tanggal Indonesia ringkas, mis. "Jumat, 11 Des 2026". */
export function formatTodayLabel(now: Date): string {
  const day = DAY_NAMES[now.getDay()] ?? '';
  const month = MONTH_NAMES[now.getMonth()] ?? '';
  return `${day}, ${now.getDate()} ${month} ${now.getFullYear()}`;
}

/** Ringkasan banner pemulihan draft; total set dari workout terkait bila ada. */
export function toDraftSummary(
  draft: ActiveSessionDraft | null,
  workouts: ReadonlyArray<Workout>,
): DraftSummary | null {
  if (draft === null) return null;
  const setsDone = countCompletedSets(draft.session.sets);
  const workout = workouts.find((item) => item.id === draft.session.workoutId);
  const setsTotal =
    workout?.items.reduce((total, item) => total + item.sets, 0) ??
    Math.max(setsDone, draft.session.sets.length);
  return {
    workoutId: draft.session.workoutId,
    workoutName: draft.session.workoutName,
    setsDone,
    setsTotal,
  };
}
