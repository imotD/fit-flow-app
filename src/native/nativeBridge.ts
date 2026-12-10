// Fit Flow — Barrel native bridge (SPEC §2: src/native/nativeBridge.ts)
// ViewModel/repository wajib konsumsi API bertipe dari file ini.
export { setKeepScreenOn } from './wakeLockBridge.js'
export { preloadAudio, playAudio, setAudioPhase } from './audioBridge.js'
export {
  exportJsonFile,
  getAllStorageKeys,
  getStorage,
  importJsonFile,
  removeStorage,
  setStorage,
} from './storageBridge.js'
