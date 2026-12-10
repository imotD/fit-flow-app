# SPEC v1.0 – Fit Flow (Aplikasi Workout di Rumah)

Tanggal: 10 Desember 2026 · Pembuat: @Tommy
Referensi: PRD v0.6 – Fit Flow (Aplikasi Workout di Rumah)
Status: Locked untuk implementasi MVP (v0.1 – v0.3). Siap dijadikan rujukan penyusunan PLAN dan AGENT.

## 1. Framework, Tooling & Target Platform

- **Framework Utama:** Sparkling (create-sparkling-app v2.0.1) di atas Lynx / ReactLynx dengan TypeScript.
- **Build & Package Manager:** Rspeedy + pnpm (wajib pnpm; hindari npm install karena bug edgesOut) + kompilasi Android lewat Gradle CLI (`./gradlew assembleDebug`).
- **Target Platform:** Android-only (minimum Android 5.0 / API 21; perangkat uji utama Xiaomi Redmi Note 11 via Wireless ADB).
- **Native Layer:** Kotlin melalui `SparklingBridgeManager.registerIDLMethod` untuk 3 modul native (workout.wakeLock, workout.audio, workout.storage).
- **Identitas Aplikasi:** Nama tampilan Fit Flow, Android applicationId / package name com.tomlabs.fitflow.

## 2. Pola Arsitektur (MVVM + Repository + State Machine)

Aplikasi menerapkan pola MVVM (Model–View–ViewModel) yang dipadukan dengan Repository Pattern dan Finite State Machine agar tampilan terpisah bersih dari logika timer, audio, dan penyimpanan:

- **Model (`src/models/` & `src/data/`):** Kontrak data murni (TypeScript interfaces) dan data statis bawaan (exercises.json, workouts.json).
- **Engine (`src/engine/`):** Logika murni TypeScript tanpa ketergantungan UI (workoutMachine.ts, driftTimer.ts, audioCuePlanner.ts, progressCalc.ts).
- **Repository & Native Wrapper (`src/repositories/` & `src/native/`):** Satu pintu akses ke workout.storage, workout.audio, dan workout.wakeLock. ViewModel tidak memanggil native bridge secara langsung.
- **ViewModel (`src/viewmodels/`):** Diimplementasikan sebagai Custom Hooks ReactLynx per layar (useHomeVM, useActiveWorkoutVM, dll.) yang mengelola state layar dan memanggil Repository/Engine.
- **View (`src/views/` & `src/components/`):** Komponen UI presentational yang hanya menerima state dan callback dari ViewModel.

### Struktur Direktori Proyek

```text
project-root/
├── src/
│   ├── models/
│   │   ├── workout.ts          # Exercise, Workout, WorkoutItem, Tempo, SOUND_IDS
│   │   ├── progress.ts         # WorkoutSession, SetLog, PR, UserGoals, BackupPayload
│   │   ├── bridge.ts           # Kontrak input/output 3 modul native
│   │   └── result.ts           # Result<T, AppError> diskriminan
│   ├── config/
│   │   └── constants.ts        # REP_MIN/REP_MAX, DEFAULT_TEMPO, STORAGE_KEYS, historyKey
│   ├── data/
│   │   ├── exercises.json      # 20 gerakan dasar bawaan (statis)
│   │   └── workouts.json       # 3 workout bawaan: Chest, Leg, Back (statis)
│   ├── engine/
│   │   ├── workoutMachine.ts   # Finite State Machine sesi latihan
│   │   ├── driftTimer.ts       # Penjadwalan berbasis 1 jam acuan (reference clock)
│   │   ├── audioCuePlanner.ts  # Pemetaan tempo [up, hold, down] -> event tick & suara
│   │   └── progressCalc.ts     # Hitung streak mingguan, PR per alat, rata-rata berat
│   ├── native/
│   │   └── nativeBridge.ts     # Wrapper tipis & typed untuk SparklingBridgeManager
│   ├── repositories/
│   │   ├── exerciseRepo.ts     # Gabungan 20 gerakan bawaan + exercises_custom
│   │   ├── workoutRepo.ts      # Gabungan 3 workout bawaan + workouts_custom
│   │   ├── historyRepo.ts      # Baca/tulis history_YYYY_MM, last_weights, PR
│   │   └── backupRepo.ts       # Export / Import JSON + validasi schemaVersion
│   ├── viewmodels/
│   │   ├── useHomeVM.ts
│   │   ├── useWorkoutDetailVM.ts
│   │   ├── useWorkoutEditorVM.ts
│   │   ├── useActiveWorkoutVM.ts
│   │   ├── useSessionSummaryVM.ts
│   │   ├── useProgressVM.ts
│   │   └── useSettingsVM.ts
│   ├── views/
│   │   ├── HomeView.tsx
│   │   ├── WorkoutDetailView.tsx
│   │   ├── WorkoutEditorView.tsx
│   │   ├── ActiveWorkoutView.tsx
│   │   ├── SessionSummaryView.tsx
│   │   ├── ProgressView.tsx
│   │   └── SettingsView.tsx
│   ├── components/
│   │   ├── ExerciseVisual.tsx  # Preload + stacked position:absolute opacity toggle
│   │   ├── BlindTapOverlay.tsx # Elemen sibling khusus Pause/Resume
│   │   ├── WeightStepper.tsx   # Tombol - / + besar (0,5 kg / 1 kg)
│   │   ├── BottomTabBar.tsx    # Navigasi 3 tab utama
│   │   └── ErrorBoundary.tsx   # Layar pemulihan + "Muat Ulang Layar"
│   ├── pages/
│   │   └── main/
│   │       └── App.tsx         # Root: ErrorBoundary, navigasi state-based, tema
│   └── styles/
│       └── tokens.css          # Design tokens (warna, tipografi, spacing)
├── scripts/
│   └── extract-frames.mjs      # Skrip sementara ekstraksi 2 frame WebP dari dataset GIF
└── android/.../modules/        # Implementasi Kotlin: WakeLock, Audio, Storage
```

## 3. Styling & UI (lynx-ui + Tailwind CSS + Dual-Theme)

- **Referensi Desain Utama:** Seluruh tata letak, warna, tipografi, dan komponen UI mengacu pada dokumen DESIGN v1.0 – Fit Flow.
- **Komponen Siap Pakai lynx-ui:** Wajib memanfaatkan komponen bawaan lynx-ui untuk Button, Switch, Segmented Toggle, Stepper, Modal/Dialog, dan Bottom Sheet.
- **Tailwind CSS + tokens.css:** Gunakan utility Tailwind CSS yang dipetakan ke variabel semantik di `src/styles/tokens.css` untuk mendukung Light Mode (#F8F9FC) dan Dark Mode (#0D0E14, class `.dark`) dengan warna ikonik ungu gelap (#5B3CC4 / #7C5DFA).
- **Aturan Blind-Tap ReactLynx:** Karena catchtap tidak memblokir event bubbling ke bindtap parent, `<BlindTapOverlay/>` wajib diposisikan sebagai elemen sibling (z-index: 10) di bawah kontainer tombol interaktif (z-index: 20), bukan sebagai parent wrapper.
- **Aturan Visual WebP:** `<ExerciseVisual/>` merender `<id>-start.webp` dan `<id>-end.webp` secara bertumpuk (position: absolute) dan hanya mengubah opacity (1 ↔ 0) mengikuti tempo.

## 4. Aturan Performa & Ringan (Performance Budget)

- **Minimalkan Re-render:** Di useActiveWorkoutVM, jangan jalankan state loop 60fps. Picu re-render hanya saat fase tempo berubah (UP, HOLD, DOWN, REP_DONE) atau 1 detik sekali saat hitung mundur REST. Simpan state internal timer (sessionStartOffset, pausedAt) di useRef atau di dalam workoutMachine.ts.
- **Just-in-Time Preload WebP:** Jangan memuat 40 gambar sekaligus saat startup. Cukup preload 2 gambar gerakan aktif (dan gerakan berikutnya saat fase REST).
- **Audio Ringan untuk SoundPool:** Kompres seluruh file audio ke format OGG atau MP3 Mono (22–44,1 kHz, bitrate rendah) dan potong silence di awal/akhir klip agar hemat RAM.
- **Zero Bloat Dependensi:** Tanpa Redux, Moment.js, router berat, atau library grafik besar. Grafik tren v0.3 dibuat dengan komponen CSS/SVG tipis buatan sendiri.
- **Lazy-Load & Batch Write:** HomeView hanya membaca workouts_custom dan user_goals. history_YYYY_MM hanya dimuat saat membuka ProgressView. Penulisan hasil latihan dilakukan satu kali batch saat menekan Simpan di SessionSummaryView.

### Target Performance Budget (Estimasi Uji di Redmi Note 11)

| Metrik | Target |
| --- | --- |
| Cold Start ke HomeView | < 1 – 1,5 detik |
| Ukuran APK (dengan aset 20 gerakan + audio) | < 15 – 20 MB |
| Frekuensi re-render saat ACTIVE_SET | Maksimal 1× per pergantian fase tempo |
| Transisi gambar WebP (start ↔ end) | Instan tanpa kedip (opacity toggle) |

## 5. State Machine Mesin Workout & Konvensi Audio

### Finite State Machine (workoutMachine.ts)

```text
IDLE ──(start)──► COUNTDOWN ("3, 2, 1, mulai")
                      │
                      ▼
                 ACTIVE_SET ◄──────────┐
                /     │     \          │ (set berikutnya /
       (pause) /      │      \ (finish │  gerakan berikutnya)
              ▼   (set done)  \  set)  │
           PAUSED     │        ▼       │
          /   │   \   └─────► REST ────┘
  (resume)    │    (skip)       │
     │   (finish set)  │        │ (semua gerakan selesai)
     ▼        ▼        ▼        ▼
 ACTIVE_SET  REST  NEXT_EX   SUMMARY ──(save)──► COMPLETED
```

- **Sub-fase ACTIVE_SET (contoh tempo [2, 0, 2]):** Detik 0 (UP -> tick_up + frame start), Detik 2 (DOWN -> tick_down + frame end), Detik 4 (REP_DONE -> suara hitungan angka + inkremen completedReps).
- **Kompensasi Pause:** Saat masuk PAUSED, catat `pausedAt = Date.now()`. Saat resume, tambahkan `Date.now() - pausedAt` ke sessionStartOffset agar drift-compensating timer melanjutkan persis dari titik sebelum jeda.
- **Aksi Selesaikan Set Ini:** Mencatat completedReps sesuai angka terakhir yang tuntas disebut (mis. jeda di tengah rep ke-9 mencatat 8), lalu langsung masuk REST (atau SUMMARY jika set terakhir).

### Konvensi Penamaan Audio (soundId) & Batas Repetisi

- **Batas Repetisi Maksimal:** Input repetisi per set dibatasi 1 sampai 20 (baik di WorkoutEditorView maupun rekaman suara AI).
- **Konvensi soundId:**
  - Hitungan angka: `count_en_1` s.d. `count_en_20` (dan `count_id_1` s.d. `count_id_20` saat Bahasa Indonesia dirilis)
  - Aba-aba siap: `countdown_3`, `countdown_2`, `countdown_1`, `countdown_go`
  - Micro-cue tempo: `tick_up`, `tick_down`
  - Penanda transisi: `sfx_rest`, `sfx_next_exercise`, `sfx_workout_done`
- **Mode Mute Total (isMuted: boolean):** Ketika aktif, workoutMachine.ts dan driftTimer.ts tetap berjalan penuh (pergantian frame WebP dan pencatatan repetisi otomatis tetap aktif), tetapi seluruh pemanggilan `workout.audio.play()` dilewati dan `setAudioPhase('idle')` dipertahankan agar musik dari aplikasi lain tidak tersentuh.

## 6. Kontrak Native Bridge (`src/models/bridge.ts`)

| Modul | Method | Parameter & Perilaku |
| --- | --- | --- |
| workout.wakeLock | setKeepScreenOn | `{ enabled: boolean }` — mengatur FLAG_KEEP_SCREEN_ON pada Activity aktif. |
| workout.audio | preload | `{ assets: string[] }` — memuat file audio ke SoundPool. |
| workout.audio | play | `{ soundId: string, volume?: number }` — memutar bunyi dari SoundPool tanpa memutus musik lain. |
| workout.audio | setAudioPhase | `{ phase: 'active' \| 'transition' \| 'idle' }` — 'transition' meminta AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK singkat lalu melepas fokus; 'active' menjaga mix stabil tanpa pumping. |
| workout.storage | get / set / remove | `{ key: string, value?: string }` — baca/tulis SharedPreferences privat aplikasi. |
| workout.storage | exportJsonFile | `{ filename: string, contentJson: string }` — membuka Android Storage Access Framework (SAF) untuk menyimpan file backup JSON ke penyimpanan eksternal. |
| workout.storage | importJsonFile | `{}` — membuka picker dokumen SAF dan mengembalikan isi string JSON file yang dipilih. |
| workout.storage | getAllKeys | `{}` — mengembalikan daftar seluruh key aktif untuk fitur Export/Import JSON. |

## 7. Kontrak Data & Penyimpanan Lokal

### Model Inti (`src/models/workout.ts` & `progress.ts`)

```typescript
export type Equipment = 'bodyweight' | 'dumbbell';
export type MuscleGroup = 'chest' | 'legs' | 'back' | 'shoulders' | 'arms' | 'core';
export type Tempo = [number, number, number]; // [naik, tahan, turun] detik, default [2, 0, 2]

export interface Exercise {
  id: string;                 // slug unik, mis. "db-goblet-squat"
  name: string;
  equipment: Equipment;
  muscleGroup: MuscleGroup;
  targetMuscles: string[];
  isUnilateral: boolean;      // true jika 1 sisi = 1 set
  instructions: string[];
  images: { start: string; end: string } | null;
  isBuiltIn: boolean;
}

export interface WorkoutItem {
  exerciseId: string;
  sets: number;
  reps: number;               // min 1, max 20
  tempo: Tempo;
  restSeconds: number;
  defaultWeightKg: number | null; // standar berat per 1 dumbbell (kg)
}

export interface Workout {
  id: string;
  name: string;
  isBuiltIn: boolean;
  copiedFromId?: string;
  items: WorkoutItem[];
  updatedAt: string;
}

export interface SetLog {
  exerciseId: string;
  setIndex: number;
  targetReps: number;
  completedReps: number;
  weightKg: number | null;
}

export interface WorkoutSession {
  id: string;
  workoutId: string;
  workoutName: string;
  startedAt: string;
  finishedAt: string;
  status: 'completed' | 'partial';
  sets: SetLog[];
}

export interface PersonalRecord {
  exerciseId: string;
  equipment: Equipment;
  maxWeightKg: number | null; // dumbbell: beban tertinggi (tie-break: reps)
  repsAtMax: number;          // bodyweight: repetisi tertinggi dalam 1 set
  achievedAt: string;
}

export interface UserGoals {
  weeklySessionTarget: number; // default 3
  startWeightKg: number | null;
  targetWeightKg: number | null;
  weightLogs: Array<{ date: string; weightKg: number }>;
  defaultMuted: boolean; // default false (Mute Total)
  audioLanguage: 'en' | 'id'; // default 'en'
  themeMode: 'system' | 'light' | 'dark'; // default 'system'
}
```

### Pemetaan Key SharedPreferences & Validasi Backup

- `exercises_custom` -> `Exercise[]`
- `workouts_custom` -> `Workout[]`
- `last_weights` -> `Record<string, number>`
- `history_YYYY_MM` -> `WorkoutSession[]` (dipecah per bulan)
- `personal_records` -> `Record<string, PersonalRecord>`
- `user_goals` -> `UserGoals`
- `active_session_draft` -> `{ session: WorkoutSession, currentExerciseIndex: number, currentSetIndex: number }` (pemulihan otomatis sesi jika aplikasi mati mendadak)

**Validasi Export/Import JSON & Atomic Rollback:** Payload dibungkus dalam `{ schemaVersion: 1, exportedAt: string, data: { ... } }`. Menggunakan Android SAF (exportJsonFile & importJsonFile). Saat Import, backupRepo.ts wajib mengambil snapshot seluruh data aktif terlebih dahulu; jika validasi `schemaVersion === 1` gagal atau proses penulisan parsial gagal di tengah jalan, seluruh perubahan langsung dibatalkan (atomic rollback) ke snapshot semula tanpa merusak data pengguna.

## 8. Peta Navigasi, Layar (Views) & ViewModel

Navigasi menggunakan state-based stack ringan di App.tsx:

- **3 Tab Utama:** HomeView, ProgressView, SettingsView.
- **Layar Fullscreen (Stack):** WorkoutDetailView, WorkoutEditorView, ActiveWorkoutView, SessionSummaryView.
- **Aturan Lifecycle:** Masuk ActiveWorkoutView mengaktifkan `wakeLock(true)` dan `audio.preload()`; keluar wajib mematikan `wakeLock(false)` dan `setAudioPhase('idle')`. Tombol Back Android saat latihan mengalihkan ke PAUSED.

| Tahap | View | ViewModel | Tanggung Jawab Utama |
| --- | --- | --- | --- |
| v0.2 | HomeView | useHomeVM | Ringkasan sesi minggu ini, 3 workout bawaan, daftar workout custom, tombol + Buat Workout, serta banner pemulihan sesi jika terdapat active_session_draft. |
| v0.2 | WorkoutDetailView | useWorkoutDetailVM | Detail gerakan, set, rep, tempo, estimasi durasi, tombol Mulai Latihan, Salin & Ubah (bawaan), atau Ubah/Hapus (custom). |
| v0.2 | WorkoutEditorView | useWorkoutEditorVM | Pilih gerakan (20 bawaan + custom), tambah gerakan custom, atur set, rep (1–20), tempo, istirahat, beban per 1 dumbbell. |
| v0.1 | ActiveWorkoutView | useActiveWorkoutVM | Menjalankan workoutMachine, ExerciseVisual (2 WebP bertumpuk), BlindTapOverlay (sibling), WeightStepper saat REST, dan 4 tombol besar saat PAUSED (Lanjut, Selesaikan Set Ini, Lewati Gerakan, dan toggle Suara: Aktif / Mute). |
| v0.3 | SessionSummaryView | useSessionSummaryVM | Status sesi (Selesai/Sebagian), koreksi cepat beban (- / +), penanda PR baru, simpan batch ke storage. |
| v0.3 | ProgressView | useProgressVM | Lazy-load history_YYYY_MM, kalender aktivitas, streak mingguan, grafik tren berat badan (rata-rata mingguan) + input timbang, tren beban, daftar PR. |
| v0.3 | SettingsView | useSettingsVM | Goal sesi/minggu, goal berat badan (tanpa tanggal), bahasa audio, pengaturan default Mode Senyap (Mute Total), tema tampilan (Sistem / Terang / Gelap), tombol Export / Import JSON. |

## 9. Error Handling, Defensive Guardrails & Clean Code Standards

- **Typed Result Pattern (`Result<T, AppError>`):** Seluruh fungsi di nativeBridge.ts dan layer repositori wajib mengembalikan tipe diskriminan `{ ok: true; data: T } | { ok: false; error: AppError }`. Dilarang membiarkan uncaught exception dari native bridge atau parsing JSON menembus ke UI ReactLynx.
- **Safe Fallbacks & Degradasi Anggun:**
  - **Audio & WakeLock:** Kegagalan inisialisasi SoundPool atau penolakan izin AudioFocus dan WakeLock tidak boleh menghentikan latihan; FSM timer, transisi visual, dan pencatatan repetisi tetap berjalan mulus.
  - **Penyimpanan Korup:** Bila data JSON di SharedPreferences rusak atau tidak dapat di-parse, kembalikan nilai default fallback yang aman dan tampilkan banner peringatan kepada pengguna. Dilarang keras menghapus (wipe) storage secara otomatis tanpa konfirmasi.
  - **Aset Gambar WebP Hilang:** Jika file gambar tidak ditemukan, `<ExerciseVisual/>` menampilkan placeholder siluet/box netral tanpa merusak tata letak layar aktif.
  - **Global UI Error Boundary:** Layar root dibungkus dalam komponen Error Boundary. Jika terjadi runtime error tak terduga pada render UI, aplikasi menampilkan layar pemulihan sederhana bertombol "Muat Ulang Layar" dan opsi kembali ke HomeView, bukan layar putih kosong (blank screen).
- **Standar Clean Code:**
  - **Strict TypeScript:** Dilarang menggunakan tipe any; wajib mendeklarasikan tipe eksplisit atau inferensi kuat.
  - **Single Responsibility Layer:** Pemisahan ketat antara View (presentasi), ViewModel (manajemen state), Repository (abstraksi data), Engine (komputasi murni), dan Native (bridge platform).
  - **Modularitas Ketat & Dekomposisi Komponen:** Pecah kode menjadi modul-modul kecil yang berdiri sendiri dengan batas kontrak yang jelas (explicit exports melalui index.ts atau file khusus per tanggung jawab). Hindari file monolitik ("God file" / "God component" > 150 baris); pecah layar atau form kompleks menjadi sub-komponen kecil di folder fitur/komponen masing-masing.
  - **High Cohesion, Low Coupling:** Setiap modul (engine/, repositories/, viewmodels/, views/) hanya bergantung pada abstraksi/kontrak di lapisan bawahnya melalui dependency injection atau parameter murni, tanpa saling mengimpor lintas layar (no cross-view imports) dan tanpa ketergantungan sirkular (zero circular dependencies).
  - **Pure & Composable Functions:** Logika bisnis dan kalkulasi dipecah menjadi fungsi murni berukuran kecil (< 40 baris) yang mudah dirangkai ulang (composable) dan diuji secara unit tanpa memerlukan lingkungan Android/UI.
  - **Penamaan Deskriptif & Zero Magic Values:** Konstanta waktu, interval, dan key penyimpanan wajib didefinisikan secara terpusat.
  - **Lifecycle Cleanup Wajib:** Bersihkan seluruh timer, subscription, dan listener pada fase unmount komponen ReactLynx.
