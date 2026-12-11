// Fit Flow — ViewModel ringkasan sesi (PBI-3.3): koreksi beban + batch write.
// Memuat active_session_draft, menampilkan status via progressCalc, lalu simpan
// satu kali via appendCompletedSession (history + last_weights + PR) & clear draft.

import { useCallback, useEffect, useMemo, useRef, useState } from '@lynx-js/react';

import type { MockSummary } from '../data/mockFullscreen.js';
import type { ActiveSessionDraft, PersonalRecord, WorkoutSession } from '../models/progress.js';
import { isOk, type Result } from '../models/result.js';
import type { Exercise } from '../models/workout.js';
import { listExercises } from '../repositories/exerciseRepo.js';
import {
  appendCompletedSession,
  clearActiveDraft,
  loadActiveDraft,
  loadPersonalRecords,
} from '../repositories/historyRepo.js';
import { getWorkout } from '../repositories/workoutRepo.js';

import {
  applyCorrections,
  clampWeight,
  toSummaryData,
  type SummaryCorrections,
  type SummarySource,
} from './sessionSummaryMappers.js';

export interface SessionSummaryVM {
  data: MockSummary | null;
  loading: boolean;
  saving: boolean;
  errorMessage: string | null;
  onWeightChange: (exerciseId: string, kg: number) => void;
  /** Simpan batch; resolve true bila sukses (view boleh navigasi keluar). */
  onSave: () => Promise<boolean>;
}

export interface SessionSummaryAdapter {
  loadDraft: () => Promise<Result<ActiveSessionDraft | null>>;
  getWorkout: (id: string) => ReturnType<typeof getWorkout>;
  listExercises: () => ReturnType<typeof listExercises>;
  loadPersonalRecords: () => Promise<Result<Record<string, PersonalRecord>>>;
  appendSession: (
    session: WorkoutSession,
    exercises: ReadonlyArray<Exercise>,
  ) => Promise<Result<WorkoutSession>>;
  clearDraft: () => Promise<Result<void>>;
}

const defaultAdapter: SessionSummaryAdapter = {
  loadDraft: () => loadActiveDraft(),
  getWorkout: (id) => getWorkout(id),
  listExercises: () => listExercises(),
  loadPersonalRecords: () => loadPersonalRecords(),
  appendSession: (session, exercises) => appendCompletedSession(session, exercises),
  clearDraft: () => clearActiveDraft(),
};

export function useSessionSummaryVM(
  adapter: SessionSummaryAdapter = defaultAdapter,
): SessionSummaryVM {
  const [source, setSource] = useState<SummarySource | null>(null);
  const [corrections, setCorrections] = useState<SummaryCorrections>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Setelah append sukses, retry hanya mengulang clearDraft (cegah append dobel).
  const savedRef = useRef(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const draftRes = await adapter.loadDraft();
      if (!active) return;
      if (!isOk(draftRes)) {
        setErrorMessage(draftRes.error.message);
        setLoading(false);
        return;
      }
      if (draftRes.data === null) {
        setErrorMessage('Tidak ada sesi untuk diringkas.');
        setLoading(false);
        return;
      }
      const draft = draftRes.data;
      const [exerciseRes, recordRes, workoutRes] = await Promise.all([
        adapter.listExercises(),
        adapter.loadPersonalRecords(),
        adapter.getWorkout(draft.session.workoutId),
      ]);
      if (!active) return;
      if (!isOk(exerciseRes)) {
        setErrorMessage(exerciseRes.error.message);
        setLoading(false);
        return;
      }
      setSource({
        session: draft.session,
        workout: isOk(workoutRes) ? workoutRes.data : null,
        exercises: exerciseRes.data,
        records: isOk(recordRes) ? recordRes.data : {},
      });
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [adapter]);

  const data = useMemo(
    () => (source === null ? null : toSummaryData(source, corrections)),
    [source, corrections],
  );

  const onWeightChange = useCallback((exerciseId: string, kg: number) => {
    setCorrections((prev) => ({ ...prev, [exerciseId]: clampWeight(kg) }));
  }, []);

  const onSave = useCallback(async (): Promise<boolean> => {
    if (source === null) return false;
    setSaving(true);
    if (!savedRef.current) {
      const corrected = applyCorrections(source.session, source.exercises, corrections);
      const result = await adapter.appendSession(corrected, source.exercises);
      if (!isOk(result)) {
        setErrorMessage(result.error.message);
        setSaving(false);
        return false;
      }
      savedRef.current = true;
    }
    const cleared = await adapter.clearDraft();
    setSaving(false);
    if (!isOk(cleared)) {
      setErrorMessage(cleared.error.message);
      return false;
    }
    setErrorMessage(null);
    return true;
  }, [source, corrections, adapter]);

  return { data, loading, saving, errorMessage, onWeightChange, onSave };
}
