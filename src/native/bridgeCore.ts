// Fit Flow — Inti wrapper native bridge
// Satu pintu LynxPipe.callAsync; TIDAK PERNAH melempar exception (selalu Result).
// sparkling-method@2.0.1: resolve dengan data jika code==0, reject jika code!=0 (msg).
import * as sparklingMethod from 'sparkling-method'
import { err, ok, type Result } from '../models/result.js'

interface LynxPipeApi {
  callAsync<TParams, TResponse>(
    methodMap: string | { module: string; method: string },
    params: TParams,
    options?: Record<string, unknown>,
    timeout?: number,
  ): Promise<TResponse>
}

const lynxPipe = sparklingMethod.default as unknown as LynxPipeApi

const PIPE_CALL_FAILED_PREFIX = 'Pipe call failed: '

/** Buang prefix framework dari pesan reject Sparkling agar msg kanonik tersisa. */
function stripPipePrefix(message: string): string {
  return message.startsWith(PIPE_CALL_FAILED_PREFIX)
    ? message.slice(PIPE_CALL_FAILED_PREFIX.length)
    : message
}

function messageFromCause(cause: unknown): string {
  if (cause instanceof Error && typeof cause.message === 'string') return cause.message
  if (typeof cause === 'string') return cause
  if (typeof cause === 'object' && cause !== null && 'message' in cause) {
    const m = (cause as { message?: unknown }).message
    if (typeof m === 'string') return m
  }
  return 'unknown native error'
}

export async function callNative<T>(
  method: string,
  params: Record<string, unknown>,
): Promise<Result<T>> {
  try {
    const raw = await lynxPipe.callAsync<Record<string, unknown>, T>(method, params)
    return ok(raw as T)
  } catch (cause) {
    const message = stripPipePrefix(messageFromCause(cause))
    return err({
      code: message === 'cancelled' ? 'cancelled' : 'native_bridge_error',
      message,
      cause,
    })
  }
}
