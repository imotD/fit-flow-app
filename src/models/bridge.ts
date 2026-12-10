// Fit Flow — Kontrak Native Bridge (SPEC v1.0 §6)
// Request/response tipe murni untuk SparklingBridgeManager.registerIDLMethod.
// Implementasi wrapper ada di src/native/nativeBridge.ts (PBI-0.3).

/** Fase audio untuk pengelolaan AudioFocus (mute total -> 'idle'). */
export type AudioPhase = 'active' | 'transition' | 'idle';

// ── workout.wakeLock ──────────────────────────────────────────────

export interface WakeLockRequest {
  enabled: boolean;
}

// ── workout.audio ─────────────────────────────────────────────────

export interface AudioPreloadRequest {
  assets: string[];
}

export interface AudioPlayRequest {
  soundId: string;
  volume?: number;
}

export interface AudioPhaseRequest {
  phase: AudioPhase;
}

// ── workout.storage ───────────────────────────────────────────────

export interface StorageGetRequest {
  key: string;
}

export interface StorageGetResponse {
  value?: string;
}

export interface StorageSetRequest {
  key: string;
  value?: string;
}

export interface StorageRemoveRequest {
  key: string;
}

/** Menyimpan backup JSON via Android Storage Access Framework (SAF). */
export interface StorageExportRequest {
  filename: string;
  contentJson: string;
}

/** Membuka picker dokumen SAF. */
export type StorageImportRequest = Record<string, never>;

export interface StorageImportResponse {
  contentJson: string;
}

/** Daftar seluruh key aktif untuk fitur Export/Import JSON. */
export type StorageGetAllKeysRequest = Record<string, never>;

export interface StorageGetAllKeysResponse {
  keys: string[];
}
