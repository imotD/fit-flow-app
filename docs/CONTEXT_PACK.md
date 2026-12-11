# Fit Flow — Context Pack (baca ini saja)

## PBI aktif (Sprint 4)
- Sprint 3 SELESAI (gerbang gradle hijau: PBI-3.1/3.2/3.3) + hotfix bridge Sparkling (`code 0`, SAF konsisten, **`compatibility = Compatible`** agar `realHandle` dipanggil langsung, payload storage defensif `data?.value ?? null`).
- Verifikasi device terakhir: Home menampilkan 3 kartu bawaan (~30 menit, 15/15/16 set); editor picker memakai `listExercises` yang sama. **Sprint 4 tetap belum boleh mulai** sampai user menyetujui cek manual.
- Uji manual device terblokir: layar `Asleep`/keyguard, `adb input` diblok MIUI. Aktifkan "USB debugging (Security settings)" + unlock sebelum PBI-4.1.
- Konten & 3 workout default sudah diselaraskan PLAN/PRD (durasi nyata ~30 mnt, tempo/rest valid editor). Aset placeholder 180×180 kini dari `hasaneyldrm/exercises-dataset` (mapping di `scripts/dataset-map.json`).
- Scroll: semua tab/fullscreen/picker memakai `<scroll-view scroll-orientation="vertical">` + inner flex. Tombol belum diverifikasi via ADB (MIUI blok `input`); minta user unlock + "USB debugging (Security settings)".
- **Sprint 4 belum boleh mulai** sampai user menyetujui hasil cek manual.
- **PBI-4.1 — Uji Ketahanan Sesi Penuh 30 Menit & Performance Profiling** (Butuh device Xiaomi Redmi Note 11 via Wireless ADB; orchestrator/protokol manual).
- Goal: sesi ~30 menit + Spotify/YouTube Music: layar tetap nyala, tempo akurat hingga menit ke-30, cold start < 1,5 detik, ukuran APK < 20 MB.

## File target
- PBI-4.1: Uji manual/device + catat hasil di `docs/` (laporan uji). Tidak ada file kode target kecuali perbaikan bug temuan.
- PBI-4.2: penggantian 40 aset WebP 512×512 di `src/data/`/aset + audio final.
- PBI-4.3: `android/app/build.gradle` (arm64-only, drop armeabi-v7a, keluarkan liblynx_debug/devtool dari release, ABI split/AAB) + verifikasi release.
- **JANGAN sentuh:** `docs/PLAN.md`, `CHANGELOG.md` (orchestrator)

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
