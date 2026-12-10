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
