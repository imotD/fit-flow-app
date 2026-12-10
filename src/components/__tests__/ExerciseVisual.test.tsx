import '@testing-library/jest-dom';
import { describe, expect, test } from 'vitest';
import {
  cleanup,
  createEvent,
  fireEvent,
  render,
} from '@lynx-js/react/testing-library';

import { ExerciseVisual } from '../ExerciseVisual.js';
import { exerciseInitials } from '../ExerciseVisualFallback.js';

const IMAGES = { start: 'bench-start.webp', end: 'bench-end.webp' };

/** Event error gambar: binderror dipetakan ke listener `bindEvent:error`. */
function fireImageError(element: Element): void {
  fireEvent(
    element,
    createEvent('bindEvent:error', element, {
      eventType: 'bindEvent',
      eventName: 'error',
    }),
  );
}

describe('ExerciseVisual — tumpukan 2 WebP', () => {
  test('frame start: kedua image ter-mount dengan src tetap & opacity benar', () => {
    const { getByTestId } = render(
      <ExerciseVisual images={IMAGES} name="Bench Press" frame="start" />,
    );

    const start = getByTestId('exercise-visual__img-start');
    const end = getByTestId('exercise-visual__img-end');
    expect(start).toHaveAttribute('src', 'bench-start.webp');
    expect(end).toHaveAttribute('src', 'bench-end.webp');
    expect(start).toHaveClass(
      'exercise-visual__img',
      'exercise-visual__img--visible',
    );
    expect(end).toHaveClass(
      'exercise-visual__img',
      'exercise-visual__img--hidden',
    );
    cleanup();
  });

  test('frame end: opacity berpindah tanpa mengganti src', () => {
    const { getByTestId, rerender } = render(
      <ExerciseVisual images={IMAGES} name="Bench Press" frame="start" />,
    );
    rerender(<ExerciseVisual images={IMAGES} name="Bench Press" frame="end" />);

    const start = getByTestId('exercise-visual__img-start');
    const end = getByTestId('exercise-visual__img-end');
    expect(start).toHaveClass('exercise-visual__img--hidden');
    expect(end).toHaveClass('exercise-visual__img--visible');
    expect(start).toHaveAttribute('src', 'bench-start.webp');
    expect(end).toHaveAttribute('src', 'bench-end.webp');
    cleanup();
  });
});

describe('ExerciseVisual — fallback siluet', () => {
  test('images null: tanpa image, tampil nama + inisial', () => {
    const { queryByTestId, getByTestId, getByText } = render(
      <ExerciseVisual images={null} name="Bench Press" frame="start" />,
    );

    expect(queryByTestId('exercise-visual__img-start')).not.toBeInTheDocument();
    expect(queryByTestId('exercise-visual__img-end')).not.toBeInTheDocument();
    expect(getByTestId('exercise-visual__fallback')).toBeInTheDocument();
    expect(getByText('Bench Press')).toBeInTheDocument();
    expect(getByText('BP')).toBeInTheDocument();
    cleanup();
  });

  test('gambar gagal load: fallback ke siluet tanpa merusak layout', () => {
    const { getByTestId, getByText, queryByTestId } = render(
      <ExerciseVisual images={IMAGES} name="Push Up" frame="start" />,
    );

    fireImageError(getByTestId('exercise-visual__img-start') as HTMLElement);

    expect(queryByTestId('exercise-visual__img-start')).not.toBeInTheDocument();
    expect(queryByTestId('exercise-visual__img-end')).not.toBeInTheDocument();
    expect(getByTestId('exercise-visual__fallback')).toBeInTheDocument();
    expect(getByText('Push Up')).toBeInTheDocument();
    cleanup();
  });
});

describe('exerciseInitials', () => {
  test('inferensi inisial aman', () => {
    expect(exerciseInitials('Bench Press')).toBe('BP');
    expect(exerciseInitials('db-goblet-squat')).toBe('D');
    expect(exerciseInitials('   ')).toBe('?');
    expect(exerciseInitials('')).toBe('?');
  });
});
