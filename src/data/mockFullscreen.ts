// Fit Flow — Mock data 4 layar fullscreen (PBI-1.4, DESIGN v1.0 §4.4–4.7).
// Typed statis presentasional; wiring data nyata di Sprint 2/3. Tanpa logic UI.

export type WorkoutBadge = 'WORKOUT BAWAAN' | 'WORKOUT KAMU';
export type EditorTempo = '2-0-2' | '3-1-2' | '2-1-2' | '2-0-4';
export type EditorRestSec = 30 | 60 | 90 | 120;
export type SummaryStatus = 'completed' | 'partial';
export type WeightLabel = 'BW' | 'KG';
export type ActiveWeightLabel = 'DUMBBELL' | 'KG';

export interface DetailExercise {
  index: string;
  name: string;
  setRepLabel: string;
  tempoLabel: string;
}
export interface SummaryExercise { id: string; name: string; weightKg: number | null; label: WeightLabel; }
export interface SummaryPr { exerciseName: string; valueLabel: string; }
export interface ExerciseOption { id: string; name: string; }

export interface MockWorkoutDetail {
  id: string;
  name: string;
  badge: WorkoutBadge;
  isCustom: boolean;
  icon: string;
  durationLabel: string;
  movementCount: number;
  setCount: number;
  exercises: DetailExercise[];
}
export interface EditorExercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weightKg: number | null;
  tempo: EditorTempo;
  restSec: EditorRestSec;
}
export interface MockEditorWorkout {
  name: string;
  exercises: EditorExercise[];
}

export interface MockActive {
  workoutName: string;
  exerciseName: string;
  setIndex: number;
  setTotal: number;
  repsTarget: number;
  currentRep: number;
  tempoLabel: string;
  muted: boolean;
  restSecondsLabel: string;
  next: { name: string; setLabel: string };
  weightKg: number;
  weightLabel: ActiveWeightLabel;
}
export interface MockSummary {
  status: SummaryStatus;
  name: string;
  durationLabel: string;
  setsDone: number;
  setsTotal: number;
  repsDone: number;
  pr: SummaryPr | null;
  exercises: SummaryExercise[];
  allSetsDone: boolean;
}

export const MOCK_WORKOUT_DETAIL: MockWorkoutDetail = {
  id: 'chest-day',
  name: 'Chest Day',
  badge: 'WORKOUT BAWAAN',
  isCustom: false,
  icon: '▣',
  durationLabel: '~30 MENIT',
  movementCount: 5,
  setCount: 15,
  exercises: [
    { index: '01', name: 'Bench Press', setRepLabel: '3 set · 12 rep · 12,5 kg', tempoLabel: '2-0-2' },
    { index: '02', name: 'Incline Dumbbell Press', setRepLabel: '3 set · 10 rep · 10,0 kg', tempoLabel: '2-0-2' },
    { index: '03', name: 'Dumbbell Fly', setRepLabel: '3 set · 12 rep · 7,5 kg', tempoLabel: '3-1-2' },
    { index: '04', name: 'Push-Up', setRepLabel: '3 set · 15 rep · Berat badan', tempoLabel: '2-0-2' },
    { index: '05', name: 'Dips', setRepLabel: '3 set · 10 rep · Berat badan', tempoLabel: '2-0-4' },
  ],
};

export const MOCK_WORKOUT_DETAIL_CUSTOM: MockWorkoutDetail = {
  ...MOCK_WORKOUT_DETAIL, id: 'custom-push-v2', name: 'Push Favorit',
  badge: 'WORKOUT KAMU', isCustom: true, icon: '◈',
};

export const MOCK_EDITOR_WORKOUT: MockEditorWorkout = {
  name: 'Chest Day',
  exercises: [
    { id: 'bench-press', name: 'Bench Press', sets: 3, reps: 12, weightKg: 12.5, tempo: '2-0-2', restSec: 90 },
    { id: 'incline-db-press', name: 'Incline Dumbbell Press', sets: 3, reps: 10, weightKg: 10, tempo: '2-0-2', restSec: 60 },
    { id: 'push-up', name: 'Push-Up', sets: 3, reps: 15, weightKg: null, tempo: '2-0-2', restSec: 60 },
  ],
};

export const MOCK_ACTIVE: MockActive = {
  workoutName: 'Chest Day',
  exerciseName: 'Bench Press',
  setIndex: 1,
  setTotal: 3,
  repsTarget: 12,
  currentRep: 8,
  tempoLabel: '2 · 0 · 2',
  muted: false,
  restSecondsLabel: '00:42',
  next: { name: 'Incline Dumbbell Press', setLabel: 'Set 2 dari 3' },
  weightKg: 12.5,
  weightLabel: 'DUMBBELL',
};

export const MOCK_SUMMARY: MockSummary = {
  status: 'completed',
  name: 'Tommy',
  durationLabel: '28:14',
  setsDone: 15,
  setsTotal: 15,
  repsDone: 138,
  pr: { exerciseName: 'Bench Press', valueLabel: '12,5 kg × 12 rep' },
  exercises: [
    { id: 'bench-press', name: 'Bench Press', weightKg: 12.5, label: 'KG' },
    { id: 'incline-db-press', name: 'Incline Dumbbell Press', weightKg: 10, label: 'KG' },
    { id: 'push-up', name: 'Push-Up', weightKg: null, label: 'BW' },
  ],
  allSetsDone: true,
};

const EXERCISE_NAMES = [
  'Bench Press', 'Incline Dumbbell Press', 'Dumbbell Fly', 'Push-Up', 'Dips',
  'Goblet Squat', 'Bulgarian Split Squat', 'Romanian Deadlift', 'Leg Press', 'Calf Raise',
  'Barbell Row', 'Lat Pulldown', 'Seated Cable Row', 'Face Pull', 'Pull-Up',
  'Shoulder Press', 'Lateral Raise', 'Bicep Curl', 'Tricep Extension', 'Plank',
];

export const MOCK_EXERCISE_OPTIONS: ExerciseOption[] = EXERCISE_NAMES.map(
  (name, i) => ({ id: `ex-${i + 1}`, name }),
);
