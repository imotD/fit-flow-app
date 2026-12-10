# Changelog – Fit Flow (com.tomlabs.fitflow)

Format: Keep a Changelog · Semantic-ish per Sprint.

## [Unreleased]

### Sprint 0 – Fondasi Arsitektur

#### PBI-0.1 – Setup Struktur Folder MVVM, Konstanta & Identitas Aplikasi ✅
- Struktur folder MVVM lengkap: `src/{models,data,engine,native,repositories,viewmodels,views,components,styles}` (+ `.gitkeep`).
- Konstanta terpusat `src/config/constants.ts`: batas repetisi 1–20 (`REP_MIN`/`REP_MAX`), `DEFAULT_TEMPO=[2,0,2]`, `STORAGE_KEYS` (`active_session_draft`, `last_weights`, `personal_records`, `user_goals`), `HISTORY_KEY_PREFIX` + `historyKey()` → format `history_YYYY_MM`.
- Token warna `src/styles/tokens.css`: Light `#F8F9FC`, Dark `.dark` `#0D0E14`, aksen ungu `#5B3CC4`/`#7C5DFA`.
- Identitas Android: `app_name="Fit Flow"`, `namespace`/`applicationId="com.tomlabs.fitflow"`, `rootProject.name="Fit Flow"`.
- Scaffold Rspeedy/ReactLynx via pnpm (`@lynx-js/react` 0.116.5, `@lynx-js/rspeedy` 0.13.6). Build script tanpa `--copy` (Android-only).
- Perbaikan: import `tokens.css` di `App.tsx`, hapus `src/App.css` template (165 baris/26 hex), hapus aset template tak terpakai, hapus `run:ios`, hapus `@ts-nocheck` di `app.config.ts`.
- Verifikasi: `tsc --noEmit` exit 0 · `build` exit 0 (91.9 kB) · `test` 1 passed.

#### PBI-0.2 – Kontrak Model Data & Typed Result ✅
- `src/models/workout.ts`: `Equipment`, `MuscleGroup`, `Tempo` mutable tuple, `Exercise`, `WorkoutItem`, `Workout`, `SOUND_IDS` (29 id sesuai SPEC §5) + `SoundId`.
- `src/models/progress.ts`: `SetLog`, `WorkoutSession`, `PersonalRecord`, `UserGoals` (`defaultMuted`/`audioLanguage`/`themeMode`), `ActiveSessionDraft`, `StorageData`, `BackupPayload { schemaVersion: 1 }`.
- `src/models/bridge.ts`: kontrak wakeLock, audio (`preload`/`play`/`setAudioPhase`), storage (`get`/`set`/`remove`/`exportJsonFile`/`importJsonFile`/`getAllKeys`) + `AudioPhase`.
- `src/models/result.ts`: `AppError` (+6 `AppErrorCode`), `Result<T, AppError>` diskriminan, helper `ok`/`err`/`isOk`.
- Zero `any`, zero import lintas layer; `progress.ts → workout.ts` satu arah.
- Test: `src/models/__tests__/result.test.ts` (5 test).
- Verifikasi: `tsc --noEmit` exit 0 · `build` exit 0 (91.9 kB) · `test` 5 passed.
