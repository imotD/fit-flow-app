// Fit Flow — Wrapper workout.audio (PBI-0.3 Bagian C)
import type { AudioPhase } from '../models/bridge.js'
import type { Result } from '../models/result.js'
import type { SoundId } from '../models/workout.js'
import { callNative } from './bridgeCore.js'

export function preloadAudio(assets: string[]): Promise<Result<void>> {
  return callNative<void>('workout.audio.preload', { assets })
}

export function playAudio(soundId: SoundId, volume?: number): Promise<Result<void>> {
  const params: Record<string, unknown> = { soundId }
  if (volume !== undefined) params['volume'] = volume
  return callNative<void>('workout.audio.play', params)
}

export function setAudioPhase(phase: AudioPhase): Promise<Result<void>> {
  return callNative<void>('workout.audio.setAudioPhase', { phase })
}
