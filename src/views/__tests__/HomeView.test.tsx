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
  MOCK_BUILTIN_WORKOUTS,
  MOCK_CUSTOM_WORKOUTS,
  MOCK_DRAFT,
  MOCK_GREETING_NAME,
  MOCK_TODAY_LABEL,
} from '../../data/mockViews.js';
import { HomeView } from '../home/HomeView.js';

// Tap pada teks anak harus bubble ke view bindtap parent (ReactLynx).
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

interface HomeCallbacks {
  onOpenWorkout?: (id: string) => void;
  onCreateWorkout?: () => void;
  onResumeDraft?: () => void;
  onDiscardDraft?: () => void;
}

function renderHome(
  draft: typeof MOCK_DRAFT | null,
  cb: HomeCallbacks = {},
  status: { loading?: boolean; errorMessage?: string | null } = {},
) {
  render(
    <HomeView
      todayLabel={MOCK_TODAY_LABEL}
      greetingName={MOCK_GREETING_NAME}
      weeklyDone={2}
      weeklyTarget={3}
      draft={draft}
      builtInWorkouts={MOCK_BUILTIN_WORKOUTS}
      customWorkouts={MOCK_CUSTOM_WORKOUTS}
      onOpenWorkout={cb.onOpenWorkout ?? (() => {})}
      onCreateWorkout={cb.onCreateWorkout ?? (() => {})}
      onResumeDraft={cb.onResumeDraft ?? (() => {})}
      onDiscardDraft={cb.onDiscardDraft ?? (() => {})}
      loading={status.loading ?? false}
      errorMessage={status.errorMessage ?? null}
    />,
  );
}

describe('HomeView — tampilan', () => {
  test('render sapaan, tanggal, avatar, dan brand di hero', () => {
    renderHome(MOCK_DRAFT);
    const { getByText, getByTestId } = getQueriesForElement(elementTree.root!);

    expect(getByText('Halo, Tommy')).toBeInTheDocument();
    expect(getByText(MOCK_TODAY_LABEL)).toBeInTheDocument();
    expect(getByText('TA')).toBeInTheDocument();
    expect(getByText('Fit Flow')).toBeInTheDocument();
    expect(getByTestId('home-hero-count')).toHaveTextContent('2 dari 3 sesi');
    cleanup();
  });

  test('render 3 kartu workout bawaan', () => {
    renderHome(MOCK_DRAFT);
    const { getByText } = getQueriesForElement(elementTree.root!);

    expect(getByText('Chest Day')).toBeInTheDocument();
    expect(getByText('Leg Day')).toBeInTheDocument();
    expect(getByText('Back Day')).toBeInTheDocument();
    cleanup();
  });

  test('banner draft hanya muncul bila draft non-null', () => {
    renderHome(MOCK_DRAFT);
    let queries = getQueriesForElement(elementTree.root!);
    expect(queries.getByTestId('home-draft-banner')).toBeInTheDocument();
    expect(queries.getByText('8 dari 15 set tuntas')).toBeInTheDocument();
    cleanup();

    renderHome(null);
    queries = getQueriesForElement(elementTree.root!);
    expect(queries.queryByTestId('home-draft-banner')).toBeNull();
    cleanup();
  });

  test('teks status: Memuat… saat loading, pesan gagal saat error', () => {
    renderHome(null, {}, { loading: true });
    let queries = getQueriesForElement(elementTree.root!);
    expect(queries.getByText('Memuat…')).toBeInTheDocument();
    cleanup();

    renderHome(null, {}, { errorMessage: 'boom' });
    queries = getQueriesForElement(elementTree.root!);
    expect(queries.getByText('Gagal memuat: boom')).toBeInTheDocument();
    cleanup();
  });
});

describe('HomeView — interaksi', () => {
  test('tap "+ Buat Workout" memanggil onCreateWorkout', () => {
    const onCreateWorkout = vi.fn();
    renderHome(null, { onCreateWorkout });

    tap('+ Buat Workout');
    expect(onCreateWorkout).toBeCalledTimes(1);
    cleanup();
  });

  test('tap kartu workout memanggil onOpenWorkout(id)', () => {
    const onOpenWorkout = vi.fn();
    renderHome(null, { onOpenWorkout });

    tap('Leg Day');
    expect(onOpenWorkout).toBeCalledTimes(1);
    expect(onOpenWorkout).toHaveBeenLastCalledWith('leg-day');
    cleanup();
  });

  test('banner: Buang draft memanggil onDiscardDraft, Lanjutkan onResumeDraft', () => {
    const onDiscardDraft = vi.fn();
    const onResumeDraft = vi.fn();
    renderHome(MOCK_DRAFT, { onDiscardDraft, onResumeDraft });

    tap('Buang draft');
    expect(onDiscardDraft).toBeCalledTimes(1);

    tap('Lanjutkan');
    expect(onResumeDraft).toBeCalledTimes(1);
    cleanup();
  });
});
