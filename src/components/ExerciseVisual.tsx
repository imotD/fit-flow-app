// Fit Flow — Visual gerakan: tumpukan 2 WebP + opacity toggle.
// AGENTS Stacked WebP Rule: kedua gambar (start & end) ter-mount sejak awal
// (preload just-in-time), src DILARANG diganti dinamis; hanya opacity 1 ↔ 0
// yang berubah mengikuti frame tempo (SPEC v1.0 §4/§9, DESIGN v1.0 §3).

import { useState } from '@lynx-js/react';

import type { Exercise } from '../models/workout.js';

import { ExerciseFallback } from './ExerciseVisualFallback.js';

import './ExerciseVisual.css';

export type ExerciseFrame = 'start' | 'end';

export interface ExerciseVisualProps {
  images: Exercise['images'];
  name: string;
  frame: ExerciseFrame;
}

interface ExerciseFramesProps {
  images: { start: string; end: string };
  frame: ExerciseFrame;
  /** Salah satu gambar gagal load -> seluruh tampilan fallback ke siluet. */
  onError: () => void;
}

function frameClass(frame: ExerciseFrame, target: ExerciseFrame): string {
  const visible = frame === target
    ? 'exercise-visual__img--visible'
    : 'exercise-visual__img--hidden';
  return `exercise-visual__img ${visible}`;
}

// Kedua image selalu ter-mount (preload); frame hanya membalik opacity.
function ExerciseFrames(props: ExerciseFramesProps) {
  const { images, frame, onError } = props;
  return (
    <>
      <image
        data-testid="exercise-visual__img-start"
        className={frameClass(frame, 'start')}
        src={images.start}
        binderror={onError}
      />
      <image
        data-testid="exercise-visual__img-end"
        className={frameClass(frame, 'end')}
        src={images.end}
        binderror={onError}
      />
    </>
  );
}

export function ExerciseVisual(props: ExerciseVisualProps) {
  const { images, name, frame } = props;
  const [loadFailed, setLoadFailed] = useState(false);
  const showImages = images !== null && !loadFailed;

  return (
    <view className="exercise-visual" data-testid="exercise-visual">
      {showImages && images !== null
        ? (
            <ExerciseFrames
              images={images}
              frame={frame}
              onError={() => setLoadFailed(true)}
            />
          )
        : <ExerciseFallback name={name} />}
    </view>
  );
}
