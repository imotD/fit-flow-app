// Fit Flow — Store seleksi lintas-view (PBI-2.3). Modul kecil in-memory.
// Home/Dashboard menulis id workout yang dibuka; FullscreenRouter membacanya
// untuk memuat data lewat ViewModel. Bukan state persist; reset saat navigasi.

/** Mode editor: buat baru, edit custom, atau salin dari bawaan/custom. */
export type EditorMode = 'create' | 'edit' | 'copy';

export interface EditorTarget {
  mode: EditorMode;
  /** id sumber; null untuk mode 'create'. */
  workoutId: string | null;
}

interface SelectionState {
  detailWorkoutId: string | null;
  editorTarget: EditorTarget;
}

let state: SelectionState = {
  detailWorkoutId: null,
  editorTarget: { mode: 'create', workoutId: null },
};

/** Buka detail workout tertentu. */
export function selectDetail(workoutId: string): void {
  state = { ...state, detailWorkoutId: workoutId };
}

/** Set target editor (buat baru / edit / salin). */
export function selectEditor(target: EditorTarget): void {
  state = { ...state, editorTarget: target };
}

/** Baca snapshot seleksi saat ini (imutabel). */
export function readSelection(): SelectionState {
  return state;
}
