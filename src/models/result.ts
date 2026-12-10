// Fit Flow — Typed Result Pattern (SPEC v1.0 §9)
// Seluruh fungsi nativeBridge.ts & repositories/ wajib balik Result<T, AppError>.

/** Kode error kanonik lintas layer native & repository. */
export type AppErrorCode =
  | 'native_bridge_error' // kegagalan/marshalling SparklingBridgeManager
  | 'json_parse_error' // JSON korup atau tidak valid
  | 'validation_error' // payload tidak lolos kontrak (mis. schemaVersion !== 1)
  | 'not_found'
  | 'cancelled' // dibatalkan pengguna (mis. SAF picker)
  | 'unknown_error';

export interface AppError {
  code: AppErrorCode;
  message: string;
  cause?: unknown;
}

export type Result<T, E = AppError> = { ok: true; data: T } | { ok: false; error: E };

export function ok<T>(data: T): Result<T, AppError> {
  return { ok: true, data };
}

export function err<T>(error: AppError): Result<T, AppError> {
  return { ok: false, error };
}

export function isOk<T>(result: Result<T, AppError>): result is { ok: true; data: T } {
  return result.ok;
}
