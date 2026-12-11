// Fit Flow — Mock data UI slicing 3 tab utama (PBI-1.3, DESIGN v1.0 §4).
// Typed statis; penggantian data nyata di PBI-2.3 & PBI-3.3. Tanpa logic UI.

export type CardTint = 'blue' | 'amber' | 'brand';

export interface WorkoutCardData {
  id: string;
  name: string;
  categoryLabel: string;
  icon: string;
  tint: CardTint;
  durationLabel: string;
  movementCount: number;
  setCount: number;
}

export interface DraftSummary {
  workoutId?: string;
  workoutName: string;
  setsDone: number;
  setsTotal: number;
}

export const MOCK_GREETING_NAME = 'Tommy';
export const MOCK_TODAY_LABEL = 'Jumat, 11 Des 2026';

export const MOCK_DRAFT: DraftSummary = {
  workoutName: 'Chest Day',
  setsDone: 8,
  setsTotal: 15,
};

export const MOCK_BUILTIN_WORKOUTS: WorkoutCardData[] = [
  {
    id: 'chest-day',
    name: 'Chest Day',
    categoryLabel: 'DADA',
    icon: '🏋',
    tint: 'brand',
    durationLabel: '~30 menit',
    movementCount: 5,
    setCount: 15,
  },
  {
    id: 'leg-day',
    name: 'Leg Day',
    categoryLabel: 'KAKI',
    icon: '🦵',
    tint: 'blue',
    durationLabel: '~30 menit',
    movementCount: 5,
    setCount: 15,
  },
  {
    id: 'back-day',
    name: 'Back Day',
    categoryLabel: 'PUNGGUNG',
    icon: '💪',
    tint: 'amber',
    durationLabel: '~30 menit',
    movementCount: 5,
    setCount: 16,
  },
];

export const MOCK_CUSTOM_WORKOUTS: WorkoutCardData[] = [
  {
    id: 'custom-push-v2',
    name: 'Push Favorit',
    categoryLabel: 'WORKOUT KAMU',
    icon: '⭐',
    tint: 'brand',
    durationLabel: '~25 menit',
    movementCount: 4,
    setCount: 12,
  },
  {
    id: 'custom-core',
    name: 'Core Sore',
    categoryLabel: 'WORKOUT KAMU',
    icon: '🔥',
    tint: 'amber',
    durationLabel: '~20 menit',
    movementCount: 4,
    setCount: 10,
  },
];
