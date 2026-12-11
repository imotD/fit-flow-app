# Fit Flow — Context Pack (baca ini saja)

## PBI aktif (Sprint 2)
- **PBI-2.3 — Wiring Home, WorkoutDetail & WorkoutEditor ke ViewModel** (belum selesai). PBI-2.1–2.2 selesai `[x]`.
- Goal: `useHomeVM`, `useWorkoutDetailVM`, `useWorkoutEditorVM` memakai `exerciseRepo`/`workoutRepo` (bawaan+custom), salin/ubah/hapus, tambah gerakan custom; ganti mock di `MainTabs`/`FullscreenRouter` bertahap. View tetap presentational (tanpa repo/native).

## File target
- `src/viewmodels/useHomeVM.ts`, `useWorkoutDetailVM.ts`, `useWorkoutEditorVM.ts` (baru/isi)
- `src/views/MainTabs.tsx`, `src/views/FullscreenRouter.tsx` (sambung VM, buang mock state)
- Test: `src/viewmodels/__tests__/*` (VM murni + adapter injected)
- Boleh baca: `src/repositories/*.ts`, `src/models/*`, `src/data/mockViews.ts` (bentuk props view)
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

## Verifikasi (hemat token)
- Executor: `pnpm exec tsc --noEmit` · `pnpm test` · `pnpm run build` **sekali di akhir PBI**; lapor exit code + 1 baris.
- Gerbang Sprint saja: `cd android && JAVA_HOME=$(/usr/libexec/java_home -v 11) ./gradlew assembleDebug`.
- Orchestrator tidak mengulang verifikasi yang sudah hijau. Gagal → kirim `tail` error saja.
- Budget: stop bila > ~1M input/PBI (target < 1,5M).

## Definisi selesai
- 4 layar sesuai DESIGN §3.4–3.7, mock data, Light/Dark, touch ≥48px, tsc/test/build/gradle hijau, lalu update PLAN+CHANGELOG + commit+push oleh orchestrator.
