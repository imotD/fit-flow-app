import '@testing-library/jest-dom';
import { describe, expect, test, vi } from 'vitest';
import {
  cleanup,
  createEvent,
  fireEvent,
  getQueriesForElement,
  render,
} from '@lynx-js/react/testing-library';

import {
  MOCK_ACTIVE,
  MOCK_EDITOR_WORKOUT,
  MOCK_EXERCISE_OPTIONS,
  MOCK_SUMMARY,
  MOCK_WORKOUT_DETAIL,
} from '../../data/mockFullscreen.js';
import { ActiveWorkoutView } from '../activeWorkout/ActiveWorkoutView.js';
import { SessionSummaryView } from '../sessionSummary/SessionSummaryView.js';
import { WorkoutDetailView } from '../workoutDetail/WorkoutDetailView.js';
import { WorkoutEditorView } from '../workoutEditor/WorkoutEditorView.js';

function fireBubbleTap(element: Element): void {
  fireEvent(
    element as HTMLElement,
    createEvent('bindEvent:tap', element, { bubbles: true }),
  );
}

function tap(label: string): void {
  const { getByText } = getQueriesForElement(elementTree.root!);
  fireBubbleTap(getByText(label) as HTMLElement);
}

const NOOP = (): void => undefined;

describe('Fullscreen slicing — interaksi wajib', () => {
  test('detail: Mulai Latihan memanggil onStart', () => {
    const onStart = vi.fn();
    render(
      <WorkoutDetailView
        data={MOCK_WORKOUT_DETAIL}
        onBack={NOOP}
        onEdit={NOOP}
        onDuplicate={NOOP}
        onStart={onStart}
      />,
    );
    tap('Mulai Latihan');
    expect(onStart).toBeCalledTimes(1);
    cleanup();
  });

  test('editor: Simpan Workout memanggil onSave dengan draft', () => {
    const onSave = vi.fn();
    render(
      <WorkoutEditorView
        data={MOCK_EDITOR_WORKOUT}
        exerciseOptions={MOCK_EXERCISE_OPTIONS}
        onBack={NOOP}
        onSave={onSave}
      />,
    );
    tap('Simpan Workout');
    expect(onSave).toBeCalledTimes(1);
    const draft = onSave.mock.calls[0][0] as { name: string; exercises: unknown[] };
    expect(draft.name).toBe(MOCK_EDITOR_WORKOUT.name);
    expect(draft.exercises).toEqual(MOCK_EDITOR_WORKOUT.exercises);
    cleanup();
  });

  test('active paused: Lanjut memanggil onResume', () => {
    const onResume = vi.fn();
    const ui = {
      workoutName: MOCK_ACTIVE.workoutName,
      exerciseName: MOCK_ACTIVE.exerciseName,
      setIndex: MOCK_ACTIVE.setIndex,
      setTotal: MOCK_ACTIVE.setTotal,
      repsTarget: MOCK_ACTIVE.repsTarget,
      currentRep: MOCK_ACTIVE.currentRep,
      tempoLabel: MOCK_ACTIVE.tempoLabel,
      muted: MOCK_ACTIVE.muted,
      restSecondsLabel: MOCK_ACTIVE.restSecondsLabel,
      next: MOCK_ACTIVE.next,
      weightKg: MOCK_ACTIVE.weightKg,
      weightLabel: MOCK_ACTIVE.weightLabel,
      frame: 'start' as const,
      showSummary: false,
    };
    render(
      <ActiveWorkoutView
        phase="paused"
        ui={ui}
        images={null}
        onPause={NOOP}
        onResume={onResume}
        onFinishSet={NOOP}
        onSkipExercise={NOOP}
        onToggleMute={NOOP}
        onFinish={NOOP}
        onSkipRest={NOOP}
        onWeightChange={NOOP}
      />,
    );
    tap('Lanjut');
    expect(onResume).toBeCalledTimes(1);
    cleanup();
  });

  test('summary: Simpan Sesi memanggil onSave', () => {
    const onSave = vi.fn();
    render(
      <SessionSummaryView data={MOCK_SUMMARY} onWeightChange={NOOP} onSave={onSave} />,
    );
    tap('Simpan Sesi');
    expect(onSave).toBeCalledTimes(1);
    cleanup();
  });
});
