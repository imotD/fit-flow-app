// Fit Flow — Inti wrapper native bridge (PBI-0.3 Bagian C)
// Satu pintu LynxPipe.callAsync; TIDAK PERNAH melempar exception (selalu Result).
//
// ponytail: d.ts `sparkling-method@2.0.1` berbentuk ESM (`export default`) tanpa
// "type": "module" — interop node16 menghasilkan namespace {default:{default:...}}
// rekursif, sehingga default-import tidak tertipe. Cast terbatas di sini;
// upgrade path: ganti ke named import begitu paket menyediakan exports map.
import * as sparklingMethod from 'sparkling-method'
import { err, type Result } from '../models/result.js'
import { mapBridgeResult } from './bridgeResponse.js'

interface LynxPipeApi {
  callAsync<TParams, TResponse>(
    methodMap: string | { module: string; method: string },
    params: TParams,
    options?: Record<string, unknown>,
    timeout?: number,
  ): Promise<TResponse>
}

const lynxPipe = sparklingMethod.default as unknown as LynxPipeApi

export async function callNative<T>(
  method: string,
  params: Record<string, unknown>,
): Promise<Result<T>> {
  try {
    const raw: unknown = await lynxPipe.callAsync<Record<string, unknown>, unknown>(
      method,
      params,
    )
    return mapBridgeResult<T>(raw)
  } catch (cause) {
    return err({
      code: 'native_bridge_error',
      message: `Native bridge call failed: ${method}`,
      cause,
    })
  }
}
