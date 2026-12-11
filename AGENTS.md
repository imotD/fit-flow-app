# Fit Flow — Global Engineering Rules (`com.tomlabs.fitflow`)

## 0. Anti Baca-Ulang & Budget Token (WAJIB)
- **Baca `docs/CONTEXT_PACK.md` dulu** — sumber aktif (PBI, file target, seksi relevan). **DILARANG** baca `PLAN/SPEC/DESIGN/PRD` penuh; buka hanya seksi yang dirujuk CONTEXT_PACK. Jangan baca ulang file yang sudah ada di konteks.
- Prompt/delegasi berisi **delta saja** (PBI + file target + guardrail relevan), bukan ringkasan dokumen.
- **Batch tool call**: baca/grep beberapa file terkait dalam 1 pesan paralel; hindari baca satu-per-satu berurutan. Jangan `todowrite` untuk PBI kecil/rutin.
- Load skill `lynx-ui` / `reactlynx-best-practices` **hanya PBI UI**, **sekali** per sesi/agent, lalu jangan reload. PBI non-UI: jangan load skill Lynx.
- **Verifikasi sekali** (jalankan `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm run build`; gradle hanya saat diminta/gerbang sprint): laporkan **exit code + 1 baris**; saat gagal kirim `tail` error saja.
- **Laporan subagent <= 10 baris** (file diubah + exit code + 1 risiko). Jangan tempel log/output panjang.
- **Budget**: target < 1,5M token input/PBI; bila melewati ~1M tanpa selesai, stop, ringkas blocker, minta arah.

## 1. Hierarki Dokumen (Single Source of Truth, on-demand)
Rujuk hanya saat dibutuhkan, sesuai pointer `docs/CONTEXT_PACK.md`:
1. `docs/PLAN.md` — Sprint/PBI & status.
2. `docs/SPEC.md` — Kontrak MVVM, State Machine, Kotlin Native Bridge, Error Handling.
3. `docs/DESIGN.md` — Token Light/Dark, komponen `lynx-ui` + Tailwind CSS, tata letak 7 layar.
4. `docs/PRD.md` — Aturan bisnis & cakupan MVP.

## 2. Larangan Keras Tooling & Platform
- **WAJIB `pnpm`:** Gunakan `pnpm add`, `pnpm install`, `pnpm run build`, dan `pnpm exec tsc --noEmit`. **DILARANG** menjalankan `npm install` (bug `edgesOut` di Sparkling).
- **Android-Only:** Jangan menambahkan kode iOS, web fallback, atau dependensi berat (Redux, Moment.js, Chart.js, React Router).

## 3. Larangan Keras Spesifik ReactLynx & Sparkling
- **Blind-Tap Sibling Rule:** Di ReactLynx, `catchtap` tidak memblokir event bubbling ke `bindtap` parent. `<BlindTapOverlay/>` wajib berupa elemen **sibling** (`z-index: 10`), **dilarang keras** membungkus tombol aksi `Pause` atau `WeightStepper` (kontainer tombol di `z-index: 20`).
- **Stacked WebP Rule:** `<ExerciseVisual/>` wajib merender `<id>-start.webp` dan `<id>-end.webp` bertumpuk (`position: absolute; inset: 0`) dan hanya mengubah `opacity` (`1` ↔ `0`). Dilarang mengganti `src` secara dinamis saat set berjalan.
- **Zero 60fps State Loop:** Dilarang menjalankan timer 60fps yang memicu `setState` di `useActiveWorkoutVM`. Re-render hanya saat fase tempo berubah (UP, HOLD, DOWN, REP_DONE) atau tiap 1 detik di fase REST. Simpan state internal timer (`sessionStartOffset`, `pausedAt`) di `useRef` atau di dalam `workoutMachine.ts`.

## 4. Standar UI & Styling (Anti-Slop + Dual-Theme)
- **Komponen `lynx-ui`:** Wajib utamakan komponen siap pakai dari `lynx-ui` (Button, Switch, Segmented Toggle, Stepper, Modal/Dialog, Bottom Sheet) sebelum membuat komponen custom.
- **Tailwind CSS + Semantic Tokens:** Dilarang hardcode warna hex di komponen TSX/CSS. Gunakan token semantik dari `src/styles/tokens.css` agar Light Mode (`#F8F9FC`) dan Dark Mode (`.dark`, `#0D0E14`) dengan aksen ungu gelap ikonik berjalan konsisten.
- **Wajib Rujuk Skill Lynx:** Sebelum menulis komponen UI, layout CSS, atau mengimpor komponen `lynx-ui`, agent wajib load skill `lynx-ui` dan `reactlynx-best-practices` via tool `skill` agar sesuai aturan layout, styling, dan event handling ReactLynx.

## 5. Clean Code, Modularitas & Error Guardrails
- **Batas Ukuran Modul:** Maksimal 150 baris per file komponen/modul dan < 40 baris per fungsi murni. Pecah layar/form kompleks menjadi sub-komponen kecil.
- **Zero `any` & Strict Layering:** Dilarang menggunakan tipe `any`. Views tidak boleh memanggil `repositories/` atau `nativeBridge.ts` secara langsung (wajib lewat ViewModel).
- **Typed Result Only:** Semua fungsi di `nativeBridge.ts` dan `repositories/` wajib mengembalikan `Result<T, AppError>`. Dilarang menghapus data `SharedPreferences` otomatis saat JSON korup.
- **Lifecycle Cleanup:** Wajib bersihkan semua timer, listener, dan `wakeLock` saat komponen unmount.
