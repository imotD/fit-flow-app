# PLAN v1.0 – Fit Flow (Agile Scrum Product Backlog & Sprint Plan)

Tanggal: 10 Desember 2026 · Pembuat: @Tommy
Referensi: PRD v0.6, SPEC v1.0 & DESIGN v1.0 – Fit Flow (com.tomlabs.fitflow)
Metodologi: Agile Scrum (5 Sprint berurutan; tiap Sprint menghasilkan increment teruji di Xiaomi Redmi Note 11).

## Scrum Execution Protocol (Aturan Kerja Agent)

- **Urutan Sprint & Backlog Item (PBI):** Kerjakan berurutan mulai Sprint 0 hingga Sprint 4. Jangan melompati fondasi arsitektur langsung ke integrasi penuh.
- **Modularitas & Clean Code:** Satu PBI dikerjakan dalam modul-modul kecil (< 150 baris/file, fungsi murni < 40 baris, zero any, no cross-view imports) sesuai Bagian 9 SPEC v1.0.
- **Definition of Done (DoD) Umum Setiap Sprint:**
  1. Seluruh Product Backlog Item (PBI) pada Sprint selesai sesuai kriteria penerimaan (Acceptance Criteria).
  2. `tsc --noEmit` dan `pnpm run build` (Rspeedy) lulus tanpa error maupun warning kritikal.
  3. Uji build APK (`./gradlew assembleDebug`) dan verifikasi langsung di Xiaomi Redmi Note 11 via Wireless ADB.

## Sprint 0: Fondasi Arsitektur MVVM, Native Bridge & Engine Latihan

**Sprint Goal:** Membangun kerangka MVVM modular, pengaman error (`Result<T, AppError>`), bridge native Kotlin (termasuk Android SAF), dan mesin latihan murni (workoutMachine + Mute Total) yang teruji unit test.

### [x] PBI-0.1 – Setup Struktur Folder MVVM, Konstanta & Identitas Aplikasi
- Buat direktori `src/{models,data,engine,native,repositories,viewmodels,views,components,styles}`.
- Definisikan konstanta terpusat (batas repetisi 1–20, tempo default [2, 0, 2], key SharedPreferences).
- Konfigurasi identitas aplikasi Android: `app_name = "Fit Flow"` dan `applicationId = "com.tomlabs.fitflow"`.

### [x] PBI-0.2 – Kontrak Model Data & Typed Result (`src/models/`)
- Implementasikan `workout.ts`, `progress.ts` (termasuk themeMode, audioLanguage, defaultMuted), `bridge.ts`, tipe diskriminan `Result<T, AppError>`, dan konstanta soundId.

### [x] PBI-0.3 – Native Bridge Wrapper & Android SAF (`src/native/` & Kotlin)
- Bungkus `workout.wakeLock`, `workout.audio`, dan `workout.storage` ke fungsi bertipe ketat yang mengembalikan `Result<T, AppError>` dengan graceful fallback.
- Tambahkan method `exportJsonFile` dan `importJsonFile` berbasis Android Storage Access Framework (SAF) di Kotlin.

### [x] PBI-0.4 – Pure Engine: Drift Timer, Audio Cue Planner & State Machine (`src/engine/`)
- Implementasikan `driftTimer.ts` (1 jam acuan + kompensasi pausedAt).
- Implementasikan `audioCuePlanner.ts` (dukungan Mute Total), dan `workoutMachine.ts` (FSM lengkap termasuk Selesaikan Set Ini).
- Tulis unit test untuk skenario pause/resume, selesai set parsial, dan mode Mute Total.

### [x] PBI-0.5 – Global Error Boundary & Root Navigation (`src/pages/main/App.tsx`)
- Buat `src/components/ErrorBoundary.tsx` (layar pemulihan dengan tombol "Muat Ulang Layar") serta state-based navigation stack ringan (3 Tab Utama + 4 Layar Fullscreen) beserta manajemen tema `.dark` / light / system di `src/pages/main/App.tsx`.

## Sprint 1: Design System (lynx-ui + Tailwind CSS) & UI Slicing 7 Layar

**Sprint Goal:** Mengimplementasikan sistem desain Light & Dark Mode beraksen ungu gelap (DESIGN v1.0) menggunakan komponen lynx-ui + Tailwind CSS, serta melakukan UI slicing seluruh 7 layar dengan data mock hingga nyaman dilihat di Redmi Note 11.

### [x] PBI-1.1 – Konfigurasi lynx-ui & Tailwind CSS (Verifikasi Token)
- Pasang `lynx-ui` dan konfigurasi Tailwind CSS di Rspeedy.
- Verifikasi & lengkapi token semantik yang sudah dibuat di PBI-0.1 (`src/styles/tokens.css`): Light Mode (#F8F9FC), Dark Mode (#0D0E14, `.dark`), aksen ungu gelap (#5B3CC4 / #7C5DFA). Dilarang membuat ulang/menimpa token dari nol.
- Petakan token ke utility Tailwind CSS (warna, spacing, touch target).

### [x] PBI-1.2 – Slicing Komponen Inti (`src/components/`)
- Bangun `ExerciseVisual.tsx` (tumpukan 2 WebP position: absolute + opacity toggle & fallback siluet), `BlindTapOverlay.tsx` (elemen sibling z-index: 10), `WeightStepper.tsx` (tombol lynx-ui - / + 64px), dan `BottomTabBar.tsx`.

### [x] PBI-1.3 – UI Slicing 3 Tab Utama (HomeView, ProgressView, SettingsView)
- Slice tata letak dan styling seluruh kartu, kalender aktivitas, grafik SVG/CSS tipis, dan kontrol lynx-ui sesuai DESIGN v1.0 memakai data mock pada kedua tema (Light & Dark).

### [x] PBI-1.4 – UI Slicing 4 Layar Fullscreen (WorkoutDetail, WorkoutEditor, ActiveWorkout, SessionSummary)
- Slice WorkoutDetailView, WorkoutEditorView (dipecah menjadi sub-komponen kecil < 150 baris), ActiveWorkoutView (3 kondisi: Active, Paused 4 tombol besar 2×2, Rest), dan SessionSummaryView.
- Verifikasi visual & responsivitas sentuhan di Xiaomi Redmi Note 11 sebelum masuk tahap wiring data.

## Sprint 2: Dataset 20 Gerakan, Pembuat Workout & Mesin Latihan Penuh

**Sprint Goal:** Menghubungkan UI ke dataset nyata (20 gerakan dasar & 3 workout bawaan), repository workout custom, dan mesin latihan audio-first beserta auto-save draft per set.

### [x] PBI-2.1 – Skrip Ekstraksi, Kurasi Dataset JSON & Placeholder WebP
- Buat `scripts/extract-frames.mjs` (belum ada; prasyarat ekstraksi) lalu jalankan untuk menghasilkan 40 file placeholder (`<id>-start.webp` & `<id>-end.webp`).
- Lengkapi `src/data/exercises.json` (20 gerakan: 7 Chest, 7 Leg, 6 Back) dan `src/data/workouts.json` (Chest Day 15 set, Leg Day 15 set, Back Day 16 set).

### [x] PBI-2.2 – Repository Gerakan & Workout (`exerciseRepo.ts` & `workoutRepo.ts`)
- Implementasikan pembacaan gabungan data bawaan + custom storage (dengan fallback aman jika JSON korup), fungsi Salin & Ubah workout bawaan, validasi repetisi 1–20, dan CRUD workout custom.

### [x] PBI-2.3 – Wiring Home, WorkoutDetail & WorkoutEditor ke ViewModel
- Hubungkan `useHomeVM`, `useWorkoutDetailVM`, dan `useWorkoutEditorVM` ke repository nyata (termasuk tambah gerakan custom baru).

### [x] PBI-2.4 – Wiring ActiveWorkoutView (`useActiveWorkoutVM`)
- Integrasikan `workoutMachine.ts` dengan `nativeBridge.ts` (wakeLock, SoundPool, phase-based audio ducking, dan Mute Total).
- Terapkan penyimpanan otomatis `active_session_draft` setiap kali 1 set tuntas.

## Sprint 3 (v0.3): Pencatatan Otomatis, Progres, Goal & Backup SAF Atomik

**Sprint Goal:** Melengkapi siklus latihan dengan penyimpanan riwayat otomatis (termasuk sesi parsial & pemulihan force-close), kalkulasi PR, grafik progres nyata, dan Export/Import JSON aman.

### [x] PBI-3.1 – Engine Kalkulasi Progres & Rekor Pribadi (`src/engine/progressCalc.ts`)
- Implementasikan fungsi murni (< 40 baris) untuk status sesi (completed vs partial), perhitungan PR per alat (dumbbell beban tertinggi dengan tie-break repetisi; bodyweight repetisi tertinggi 1 set), streak mingguan, dan rata-rata mingguan berat badan.

### [ ] PBI-3.2 – Repository Riwayat, Goals & Backup Atomik (`historyRepo.ts` & `backupRepo.ts`)
- Implementasikan lazy-load `history_YYYY_MM`, pembaruan `last_weights`, `personal_records`, `user_goals`, pemulihan `active_session_draft`, serta Export/Import JSON via SAF dengan atomic snapshot rollback.

### [ ] PBI-3.3 – Wiring SessionSummary, Progress & Settings ke Data Nyata
- Hubungkan `useSessionSummaryVM` (koreksi cepat beban - / + & batch write), banner pemulihan sesi tertunda di HomeView, `useProgressVM` (kalender, grafik rata-rata berat badan, grafik beban, daftar PR), dan `useSettingsVM` (goal, tema, bahasa audio, Mute Total, Export/Import JSON).

## Sprint 4: Uji Ketahanan 30 Menit & Penggantian Aset Final (Pra-Rilis)

**Sprint Goal:** Memastikan stabilitas aplikasi dalam sesi latihan penuh 30 menit bersama musik eksternal serta mengganti seluruh aset visual placeholder dengan ilustrasi 512×512 px buatan sendiri.

### [ ] PBI-4.1 – Uji Ketahanan Sesi Penuh 30 Menit & Performance Profiling
- Uji sesi penuh (~30 menit) di Xiaomi Redmi Note 11 bersama Spotify/YouTube Music: verifikasi layar tetap menyala, irama tempo akurat hingga menit ke-30, cold start < 1,5 detik, dan ukuran APK < 20 MB.

### [ ] PBI-4.2 – Drop-In Replacement Aset Visual 512×512 px & Audio Final
- Ganti seluruh 40 file placeholder 180×180 px dengan ilustrasi 512×512 px buatan sendiri dan verifikasi kompresi audio AI final.

### [ ] PBI-4.3 – Verifikasi Release Build & Backup End-to-End
- Uji build release Gradle dan pastikan seluruh alur Export/Import JSON, Light/Dark Mode, serta Mute Total berjalan tanpa kendala.
- Kejar budget APK < 20 MB: arm64-only untuk Redmi Note 11 (drop `armeabi-v7a`), keluarkan `liblynx_debug.so`/`liblynxdevtool.so` dari release, evaluasi ABI split/AAB. Baseline release tanpa aset final: 71,6 MB (QA PBI-1.2).
