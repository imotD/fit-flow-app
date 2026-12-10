// Fit Flow — Mock tab Progres & Pengaturan (PBI-1.3). Typed statis;
// penggantian data nyata di PBI-3.3. Tanpa logic UI.

export interface StreakData {
  currentWeeks: number;
  recordWeeks: number;
  /** 4 indikator minggu (DESIGN §4): true = target minggu tercapai. */
  weekIndicators: boolean[];
}

export interface WeightPoint {
  weekLabel: string;
  kg: number;
}

export interface LoadMonthPoint {
  label: string;
  kg: number;
}

export interface PersonalRecordCard {
  exerciseId: string;
  name: string;
  equipmentLabel: 'DUMBBELL' | 'BW';
  valueLabel: string;
}

export interface ProgressMockData {
  streak: StreakData;
  weeklyWeightKg: WeightPoint[];
  weeklyAvgLabel: string;
  diffLabel: string;
  loadExercises: string[];
  loadMonths: LoadMonthPoint[];
  records: PersonalRecordCard[];
}

export const MOCK_PROGRESS: ProgressMockData = {
  streak: {
    currentWeeks: 3,
    recordWeeks: 5,
    weekIndicators: [true, true, true, false],
  },
  weeklyWeightKg: [
    { weekLabel: 'M1', kg: 78.4 },
    { weekLabel: 'M2', kg: 78.1 },
    { weekLabel: 'M3', kg: 77.6 },
    { weekLabel: 'M4', kg: 77.2 },
    { weekLabel: 'M5', kg: 76.8 },
    { weekLabel: 'M6', kg: 76.5 },
  ],
  weeklyAvgLabel: '76,5 kg',
  diffLabel: '−3,5 kg sejak mulai',
  loadExercises: ['Db Bench Press', 'Db Goblet Squat', 'One-Arm Row'],
  loadMonths: [
    { label: 'Jul', kg: 6 },
    { label: 'Agu', kg: 7 },
    { label: 'Sep', kg: 7.5 },
    { label: 'Okt', kg: 8 },
    { label: 'Nov', kg: 8 },
    { label: 'Des', kg: 8.5 },
  ],
  records: [
    {
      exerciseId: 'db-bench-press',
      name: 'Bench Press',
      equipmentLabel: 'DUMBBELL',
      valueLabel: '8,5 kg × 8 rep',
    },
    {
      exerciseId: 'db-goblet-squat',
      name: 'Goblet Squat',
      equipmentLabel: 'DUMBBELL',
      valueLabel: '12,5 kg × 10 rep',
    },
    {
      exerciseId: 'bw-push-up',
      name: 'Push-Up',
      equipmentLabel: 'BW',
      valueLabel: '22 rep',
    },
  ],
};

export const MOCK_SETTINGS_WEIGHT = {
  startWeightKg: 80,
  targetWeightKg: 72,
  currentWeightKg: 76.5,
};
