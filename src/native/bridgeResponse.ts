// Fit Flow — Validasi respons mentah bridge (PBI-0.3 Bagian C)
// Fungsi murni tanpa import LynxPipe: mudah diuji unit.
import { err, ok, type Result } from '../models/result.js'

const BRIDGE_SUCCESS = 1

interface RawBridgeResponse {
  code: number
  msg?: string
  data?: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function isBridgeResponse(value: unknown): value is RawBridgeResponse {
  if (!isRecord(value) || typeof value['code'] !== 'number') return false
  return value['msg'] === undefined || typeof value['msg'] === 'string'
}

/**
 * Petakan respons bridge {code,msg,data} -> Result<T, AppError>.
 * code === 1 -> ok(data); msg "cancelled" -> err cancelled; sisanya native_bridge_error.
 */
export function mapBridgeResult<T>(raw: unknown): Result<T> {
  if (!isBridgeResponse(raw)) {
    return err({
      code: 'native_bridge_error',
      message: 'Malformed native bridge response',
      cause: raw,
    })
  }
  if (raw.code === BRIDGE_SUCCESS) {
    return ok(raw.data as T)
  }
  const message = raw.msg ?? 'unknown native error'
  return err({
    code: message === 'cancelled' ? 'cancelled' : 'native_bridge_error',
    message,
    cause: raw,
  })
}
