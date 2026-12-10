// Fit Flow — Wrapper workout.wakeLock (PBI-0.3 Bagian C)
import type { Result } from '../models/result.js'
import { callNative } from './bridgeCore.js'

const METHOD = 'workout.wakeLock.setKeepScreenOn'

export function setKeepScreenOn(enabled: boolean): Promise<Result<void>> {
  return callNative<void>(METHOD, { enabled })
}
