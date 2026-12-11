// Fit Flow — Wrapper workout.storage + SAF export/import (PBI-0.3 Bagian C)
import { err, isOk, ok, type Result } from '../models/result.js'
import { callNative } from './bridgeCore.js'

export async function getStorage(key: string): Promise<Result<string | null>> {
  const res = await callNative<{ value?: string | null } | null>('workout.storage.get', { key })
  if (!isOk(res)) return res
  return ok(res.data?.value ?? null)
}

export function setStorage(key: string, value: string): Promise<Result<void>> {
  return callNative<void>('workout.storage.set', { key, value })
}

export function removeStorage(key: string): Promise<Result<void>> {
  return callNative<void>('workout.storage.remove', { key })
}

export async function getAllStorageKeys(): Promise<Result<string[]>> {
  const res = await callNative<{ keys?: unknown } | null>('workout.storage.getAllKeys', {})
  if (!isOk(res)) return res
  const data = res.data
  const keys = Array.isArray(data?.keys)
    ? data.keys.filter((key): key is string => typeof key === 'string')
    : []
  return ok(keys)
}

export function exportJsonFile(filename: string, contentJson: string): Promise<Result<void>> {
  return callNative<void>('workout.storage.exportJsonFile', { filename, contentJson })
}

export async function importJsonFile(): Promise<Result<string>> {
  const res = await callNative<{ contentJson?: string } | null>(
    'workout.storage.importJsonFile',
    {},
  )
  if (!isOk(res)) return res
  if (typeof res.data?.contentJson !== 'string') {
    return err({ code: 'native_bridge_error', message: 'Missing contentJson in response' })
  }
  return ok(res.data.contentJson)
}
