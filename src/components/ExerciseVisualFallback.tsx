// Fit Flow — Fallback siluet netral ExerciseVisual (SPEC v1.0 §9: aset WebP
// hilang harus menampilkan placeholder tanpa merusak tata letak).

export interface ExerciseFallbackProps {
  name: string;
}

/** Inisial aman: 2 huruf pertama nama; tanpa crash untuk nama kosong. */
export function exerciseInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return '?';
  }
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

export function ExerciseFallback(props: ExerciseFallbackProps) {
  const { name } = props;
  return (
    <view className="exercise-visual__fallback" data-testid="exercise-visual__fallback">
      <view className="exercise-visual__figure">
        <view className="exercise-visual__head">
          <text className="exercise-visual__initial">{exerciseInitials(name)}</text>
        </view>
        <view className="exercise-visual__torso" />
      </view>
      <text className="exercise-visual__name">{name}</text>
    </view>
  );
}
