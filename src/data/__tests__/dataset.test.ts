import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { estimateWorkoutMinutes } from '../../engine/workoutDuration.js';
import type { Exercise, Workout } from '../../models/workout.js';
import { EDITOR_TEMPO_OPTIONS } from '../editorConfig.js';

// Lynx test env tidak mendefinisikan `self`, jadi import.meta.url tidak dipakai;
// Vitest berjalan dengan cwd = root repo.
const DATA = `${process.cwd()}/src/data/`;
const ASSETS = `${process.cwd()}/src/assets/`;

function loadJson<T>(name: string): T {
  return JSON.parse(readFileSync(DATA + name, 'utf8')) as T;
}

const exercises = loadJson<Exercise[]>('exercises.json');
const workouts = loadJson<Workout[]>('workouts.json');
const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));

function readWebp(relativePath: string): Uint8Array | null {
  const path = ASSETS + relativePath;
  return existsSync(path) ? readFileSync(path) : null;
}

function isValidWebp(bytes: Uint8Array): boolean {
  return (
    bytes.length > 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50 // P
  );
}

describe('dataset exercises', () => {
  it('20 exercise unik, isBuiltIn true', () => {
    expect(exercises).toHaveLength(20);
    expect(new Set(exercises.map((exercise) => exercise.id)).size).toBe(20);
    expect(exercises.every((exercise) => exercise.isBuiltIn)).toBe(true);
  });

  it('komposisi 7 chest / 7 legs / 6 back', () => {
    const count = (group: string) =>
      exercises.filter((exercise) => exercise.muscleGroup === group).length;
    expect(count('chest')).toBe(7);
    expect(count('legs')).toBe(7);
    expect(count('back')).toBe(6);
  });

  it('setiap exercise lengkap: instruksi, otot target, images', () => {
    for (const exercise of exercises) {
      expect(exercise.instructions.length, exercise.id).toBeGreaterThan(0);
      expect(exercise.targetMuscles.length, exercise.id).toBeGreaterThan(0);
      expect(exercise.images, exercise.id).not.toBeNull();
    }
  });

  it('setiap images menunjuk file WebP valid', () => {
    for (const exercise of exercises) {
      expect(exercise.images, exercise.id).not.toBeNull();
      const images = exercise.images;
      if (images === null) continue;
      for (const path of [images.start, images.end]) {
        const bytes = readWebp(path);
        expect(bytes, `${exercise.id}: ${path}`).not.toBeNull();
        if (bytes !== null) expect(isValidWebp(bytes), path).toBe(true);
      }
    }
  });
});

describe('dataset workouts', () => {
  it('3 workout built-in, total set 15/15/16', () => {
    expect(workouts).toHaveLength(3);
    expect(workouts.every((workout) => workout.isBuiltIn)).toBe(true);
    const total = (id: string) =>
      (workouts.find((workout) => workout.id === id)?.items ?? []).reduce(
        (sum, item) => sum + item.sets,
        0,
      );
    expect(total('chest-day')).toBe(15);
    expect(total('leg-day')).toBe(15);
    expect(total('back-day')).toBe(16);
  });

  it('semua item valid: exerciseId ada, reps 1–20', () => {
    for (const workout of workouts) {
      for (const item of workout.items) {
        expect(byId.has(item.exerciseId), `${workout.id}/${item.exerciseId}`).toBe(true);
        expect(item.reps).toBeGreaterThanOrEqual(1);
        expect(item.reps).toBeLessThanOrEqual(20);
        expect(item.tempo).toHaveLength(3);
      }
    }
  });

  it('estimasi durasi tiap workout 28–32 menit', () => {
    for (const workout of workouts) {
      const minutes = estimateWorkoutMinutes(workout);
      expect(minutes, workout.id).toBeGreaterThanOrEqual(28);
      expect(minutes, workout.id).toBeLessThanOrEqual(32);
    }
  });

  it('restSeconds hanya 30/60/90/120 & tempo termasuk opsi editor', () => {
    const REST = new Set([30, 60, 90, 120]);
    for (const workout of workouts) {
      for (const item of workout.items) {
        expect(REST.has(item.restSeconds), `${workout.id}/${item.exerciseId} rest`).toBe(true);
        const label = `${item.tempo[0]}-${item.tempo[1]}-${item.tempo[2]}`;
        expect(EDITOR_TEMPO_OPTIONS, `${workout.id}/${item.exerciseId} tempo`).toContain(label);
      }
    }
  });
});
