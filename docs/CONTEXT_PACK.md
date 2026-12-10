# Fit Flow — Context Pack (baca ini saja)

## PBI aktif (Sprint 2)
- **PBI-2.1 — Skrip Ekstraksi, Kurasi Dataset JSON & Placeholder WebP** (belum selesai). Sprint 0–1 selesai `[x]`.
- Goal: `scripts/extract-frames.mjs` → 40 placeholder (`<id>-start.webp`/`<id>-end.webp`); `src/data/exercises.json` (20: 7 Chest, 7 Leg, 6 Back) + `src/data/workouts.json` (Chest 15 set, Leg 15, Back 16).

## File target
- `scripts/extract-frames.mjs` (baru), aset WebP latihan, `src/data/exercises.json`, `src/data/workouts.json`
- Test: `src/data/__tests__/*` bila skema divalidasi kode
- **JANGAN sentuh:** `docs/PLAN.md`, `CHANGELOG.md` (orchestrator), `android/`, `package.json` kecuali diminta

## Aturan keras (ringkas)
- pnpm only (`pnpm exec tsc --noEmit`, `pnpm test`, `pnpm run build`). Android-only, zero `any`, file <150 baris/fungsi <40.
- Layer: views/components presentational; dilarang impor `repositories/`/`nativeBridge`. Token semantik saja (tanpa hex baru). Tailwind `var(--token)`, tanpa preflight.
- Blind-Tap: overlay `bindtap` **sibling** `z-index:10`; tombol aksi Pause/WeightStepper di kontainer `z-index:20` (jangan dibungkus overlay). ExerciseVisual 2 WebP stacked, toggle opacity saja.
- Zero 60fps `setState`; re-render hanya saat fase berubah / REST 1 detik. Lifecycle cleanup timer/listener/wakeLock.
- `Result<T,AppError>` untuk native/repo (bukan PBI ini).

## Baca dokumen (ANTI BACA-ULANG)
- **Default: cukup file ini.** Jangan baca `PLAN/SPEC/DESIGN/PRD` penuh.
- Butuh detail UI? buka hanya seksi: `docs/DESIGN.md` §3.4–3.7 (4 fullscreen) + §2 token bila perlu. Butuh kontrak? `docs/SPEC.md` §4/§7/§9 pointer saja.
- Jangan baca ulang file yang sudah ada di konteks.

## Skill (hemat token)
- Load `lynx-ui` dan/atau `reactlynx-best-practices` **hanya untuk PBI UI**, **sekali** per sesi/agent, lalu jangan reload.
- PBI non-UI: jangan load skill Lynx.

## Verifikasi (jalankan sekali; lapor exit code + 1 baris)
- `pnpm exec tsc --noEmit` · `pnpm test` · `pnpm run build` · `cd android && JAVA_HOME=$(/usr/libexec/java_home -v 11) ./gradlew assembleDebug`
- Saat gagal: kirim `tail` error saja, bukan log penuh.

## Definisi selesai
- 4 layar sesuai DESIGN §3.4–3.7, mock data, Light/Dark, touch ≥48px, tsc/test/build/gradle hijau, lalu update PLAN+CHANGELOG + commit+push oleh orchestrator.
