# Changelog – Fit Flow (com.tomlabs.fitflow)

Format: Keep a Changelog · Semantic-ish per Sprint.

## [Unreleased]

### Happy Flow E1 – Interaksi, Navigasi & FSM ✅
- **AppButton/AppSwitch** berbasis `bindtap` menggantikan lynx-ui `Button`/`Switch` di 9 file (kontrol library tak merespons tap di device; view buatan sendiri terbukti jalan).
- Editor: input nama terkontrol (`bindinput`), simpan memakai draft lokal (nama + gerakan) — sebelumnya `vm.data` snapshot awal; tombol Simpan header dihapus (cukup tombol bawah); error validasi kini tampil.
- Detail workout: aksi **Salin** (bawaan) / **Ubah** (custom) pindah ke ikon pojok kanan atas; footer hanya "Mulai Latihan".
- Akhiri: `saveDraft` di-`await` sebelum pindah ke Summary (race draft null); layar Summary merender loading/error — tidak pernah blank.
- FSM: event **`SKIP_REST`** waktu nyata — memperbaiki repetisi & pergantian gambar setelah lewati istirahat (sebelumnya timer set baru start di masa depan → elapsed negatif).
- Home hero: CTA "Pilih workout untuk mulai" + subteks `x dari y sesi minggu ini · atur di Pengaturan`.
- Verifikasi: `tsc` 0 · `test` 207 passed · `build` 0 · `gradle assembleDebug` 0 · APK ter-install.

### Hotfix – Keselarasan Kontrak Bridge Sparkling 2.0.1 ✅
- `callAsync` Sparkling 2.0.1 me-resolve `data` hanya bila `code === 0` dan reject `Pipe call failed: <msg>`; `BaseBridgeMethod` diselaraskan (sukses `0`, gagal `-1`).
- `SafProxyActivity` diperbaiki (sebelumnya terbalik: sukses `1`/gagal `0`) → Export/Import backup kini resolve/reject benar.
- `bridgeCore.ts`: prefix `Pipe call failed: ` dibersihkan; `cancelled` dipetakan ke `AppError.code='cancelled'`, sisanya `native_bridge_error`.
- `StorageGetMethod` tidak lagi mengirim `null` di map (Sparkling gagal marshalling) → key absen = data kosong, TS resolve `null`.
- Hapus dead code `bridgeResponse.ts` + test lama; tambah test regresi `bridgeCore.test.ts` (resolve/cancelled/error).
- Verifikasi: `tsc` 0 · `test` 186 passed · `build` 0 · `gradlew assembleDebug` BUILD SUCCESSFUL.
- Catatan uji device: layar device sempat `Asleep`/keyguard & `adb input` diblok MIUI (aktifkan "USB debugging (Security settings)"), sehingga smoke test manual belum dijalankan.

### Happy Flow – Scroll & Aset Dataset ✅
- Scroll: seluruh tab (Home/Progres/Pengaturan) dan 3 layar fullscreen (Detail/Editor/Summary) kini memakai `<scroll-view scroll-orientation="vertical">` dengan konten inner flex; picker "Pilih Gerakan" juga scrollable (`height:72%`).
- Aset placeholder 180×180 diganti dari **hasaneyldrm/exercises-dataset**: 40 WebP (`<id>-start`/`<id>-end`) diekstrak dari frame GIF (start = frame 0, end = frame paling berbeda). Mapping + generator ada di `scripts/dataset-map.json` & `scripts/fetch-dataset-frames.py`.
- Tombol aksi tidak lagi tertutup konten yang overflow; Home sudah terverifikasi menampilkan 3 kartu. Uji tap/scroll device menunggu unlock + "USB debugging (Security settings)" (MIUI memblok `adb input`).
- Verifikasi: `tsc` 0 · test 204 passed · build 0 · gradle 0.

### Hotfix Kritis – Konten Kosong di Device ✅
- Akar masalah: `BaseBridgeMethod` tidak override `getCompatibility()` → default `InCompatible`; Sparkling memakai typed processor `transformPlatformDataToMap` yang butuh anotasi IDL, menghasilkan `-2000` untuk method sederhana. Semua storage/audio/wakeLock gagal.
- Perbaikan: override `compatibility = Compatible` (jalur `realHandle` langsung).
- JS `storageBridge` dibuat defensif: payload native bisa `null`/tanpa `data` → `data?.value ?? null`, `data?.keys`, `data?.contentJson` (sebelumnya `.value` melempar TypeError dan membuat Home stuck loading).
- Home kini menampilkan `Memuat…`/`Gagal memuat: …` (kegagalan tidak lagi silent).
- Test regresi `storageBridge.test.ts` (8 kasus payload null/kosong).
- Verifikasi device: Home menampilkan **Chest Day / Leg Day / Back Day · ~30 menit · 5 gerakan · 15/15/16 set** (screenshot 11:56). `tsc` 0 · test 204 passed · build 0 · gradle 0.

### Konten & Workout Default (Pra-Sprint 4) ✅
- Estimasi durasi kini dihitung nyata: `Σ set × (reps × tempo + rest)` (`src/engine/workoutDuration.ts`) → kartu Home & Detail menampilkan **~30 menit** (sebelumnya salah ~8 menit).
- Dataset default diselaraskan dengan PLAN/PRD: Chest 15 set/30,3 mnt, Leg 15 set/30,4 mnt, Back 16 set/30,2 mnt; seluruh `restSeconds` hanya 30/60/90/120 dan tempo item ada di opsi editor.
- Tempo `2-1-2` (dipakai data) ditambahkan ke union/label/opsi editor agar detail & salin-edit tidak berubah diam-diam.
- Guard dataset diperkuat: 20 gerakan wajib punya instruksi, otot target, dan images; durasi workout bawaan 28–32 menit.
- Hero Home: `weeklyDone` kini menghitung sesi `completed` minggu berjalan dari riwayat (sebelumnya salah memakai jumlah workout bawaan → "3 dari 3 sesi" tanpa sesi).
- Verifikasi: `tsc` 0 · `test` 195 passed · `build` 0.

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

#### PBI-0.3 – Native Bridge Wrapper & Android SAF ✅
- **Host Android dipulihkan** (sebelumnya manifest menunjuk class yang tidak ada): `SparklingApplication`, `SplashActivity`, `SparklingHostRouterDepend`, `BuiltinTemplateProvider` (adaptasi template Sparkling 2.0.1, paket `com.tomlabs.fitflow`).
- **Modul native Kotlin** (`android/.../fitflow/bridge/`): `WakeLockMethod` (`FLAG_KEEP_SCREEN_ON`), `AudioEngine` + preload/play/setAudioPhase (SoundPool + AudioFocus MAY_DUCK), `StorageMethods` (SharedPreferences privat `fit_flow_prefs`), `StorageSafMethods` + `SafProxyActivity` (SAF CreateDocument/OpenDocument via `ActivityResultContracts`, cancel → `cancelled`, pending callback dibersihkan).
- **TS wrapper** (`src/native/` dipecah < 150 baris): semua API `Promise<Result<T, AppError>>`, mapper respons murni `bridgeResponse.ts`, `playAudio` bertipe `SoundId`, guard `isOk`. Dependency `sparkling-method@2.0.1` (pnpm).
- Graceful fallback: kegagalan wakeLock/audio/asset hilang/tanpa activity tidak menghentikan latihan; tidak ada auto-wipe storage.
- Test: `src/native/__tests__/bridgeResponse.test.ts` (mapper & type guard).
- Verifikasi: `tsc --noEmit` exit 0 · `build` exit 0 (91.9 kB) · `test` 12 passed · `./gradlew assembleDebug` exit 0 (APK 70 MB debug; target < 20 MB diuji di Sprint 4/release).
- Tertunda: smoke test perangkat Xiaomi Redmi Note 11 (device belum terhubung saat QA); checklist 15 poin sudah disiapkan.

#### PBI-0.4 – Pure Engine: Drift Timer, Audio Cue Planner & State Machine ✅
- `src/engine/driftTimer.ts`: timer murni inject `nowMs`, akurat lintas 1 jam, pause/resume dengan kompensasi `pausedAt` eksak (immutable).
- `src/engine/audioCuePlanner.ts`: `planSetCues` (tick_up/tick_down/REP_DONE + `count_en_*`), clamp reps 1–20 via konstanta, Mute Total → phase tetap & `soundId null`; helper `phaseAtElapsed`/`frameAtElapsed`.
- `src/engine/workoutMachine.ts` (+ `machineTypes`/`machineTransitions`/`machineTicks`): FSM `IDLE→COUNTDOWN→ACTIVE_SET→PAUSED/REST→SUMMARY→COMPLETED`, TICK idempoten via kursor jendela (tanpa loop 60fps), `FINISH_SET` mid-rep mencatat rep penuh, `SKIP_EXERCISE`, status sesi completed/partial, efek deklaratif (`play_sound`, `set_audio_phase`) tanpa eksekusi.
- Test: total **39 test / 7 file** (driftTimer, audioCuePlanner, workoutMachine, workoutMachinePause).
- Verifikasi: `tsc --noEmit` exit 0 · `build` exit 0 (91.9 kB) · `test` 39 passed.

#### PBI-0.5 – Global Error Boundary & Root Navigation ✅
- `src/components/ErrorBoundary.tsx`: class boundary (`getDerivedStateFromError` + `componentDidCatch`), fallback "Muat Ulang Layar" (reset state + key bump remount) dan "Kembali ke Home" (clear state lalu switch tab). Tanpa blank screen.
- `src/viewmodels/navigationReducer.ts` + `useNavigationVM.ts`: navigasi state-based 3 tab + stack 4 fullscreen (`push`/`back`/`switchTab`, back kosong no-op, switchTab reset stack).
- `src/viewmodels/useThemeModeVM.ts`: `system|light|dark` → `resolved`; `system` sementara light (ponytail, sistem+persist di PBI-3.3).
- `src/views/RootNavigator.tsx`: placeholder 7 layar (slicing nyata di Sprint 1), tab bar sementara, fullscreen menyembunyikan tab bar.
- `src/pages/main/App.tsx`: `ErrorBoundary > RootNavigator`, class `app-root dark` pada root, `onMounted` dipertahankan.
- Test: `navigationReducer` (5), `ErrorBoundary` (3, termasuk pemulihan setelah crash transient). Total suite **48 test / 9 file**.
- Verifikasi: `tsc --noEmit` exit 0 · `build` exit 0 (108.9 kB) · `test` 48 passed · `assembleDebug` exit 0.

### Sprint 0 — SELESAI ✅
- Seluruh PBI-0.1 s.d. PBI-0.5 selesai; `tsc`/build/test hijau; APK debug terbangun.
- Gap terverifikasi saat penutupan: smoke test perangkat Redmi Note 11 (ADB belum terhubung); ukuran APK target < 20 MB baru relevan di build release (APK debug 70 MB universal ABI — wajar).

### Sprint 1 – Design System & UI Slicing

#### PBI-1.1 – Konfigurasi lynx-ui & Tailwind CSS (Verifikasi Token) ✅
- Dependency pnpm: `@lynx-js/lynx-ui` 3.144.0, `tailwindcss` 3.4.19, `@lynx-js/tailwind-preset` 0.6.0.
- `tailwind.config.js`: preset Lynx + `presets: []`, `content: src/**/*.{js,ts,jsx,tsx}`, `darkMode: 'class'`; semua warna/font/radius/touch dipetakan ke `var(--token)` (Light/Dark otomatis).
- `src/styles/tailwind.css`: hanya `@tailwind utilities` (preflight universal selector tak didukung Lynx).
- `postcss.config.js` terdeteksi Rspeedy; `src/components/ui.ts` barrel tipe `ButtonProps`.
- `tokens.css` diverifikasi 100% identik DESIGN §2 (28 token Light + 17 Dark), tidak diubah.
- Bukti utility ter-compile: `bg-surface`, `text-sm`, `min-h-touch` → var token di bundel; tanpa preflight.
- Verifikasi: `tsc` 0 · `test` 48 passed · `build` 110.0 kB · `assembleDebug` 0.

#### PBI-1.2 – Slicing Komponen Inti ✅
- `ExerciseVisual` (+ `ExerciseVisualFallback`): 2 `<image>` start/end ter-mount bersamaan, posisi absolute inset 0, `src` statis, hanya opacity 1↔0 per `frame`; fallback siluet + inisial saat `images: null` atau `binderror`.
- `BlindTapOverlay`: sibling `position: fixed; inset: 0; z-index: 10`, `bindtap` (bukan catchtap), tanpa children; aturan kontainer tombol `z-index: 20` didokumentasikan.
- `WeightStepper`: lynx-ui `Button` 64×64, format koma, clamp ≥ 0, null → `—`, step 0,5/1 aman dari float drift (`round1`).
- `BottomTabBar`: Beranda/Progres/Pengaturan, pill aktif `--brand-surface`/`--brand-primary`, touch ≥ 48px.
- `RootNavigator` memakai `BottomTabBar` (tab bar sementara dihapus); placeholder layar tetap.
- `vitest.config.ts`: `server.deps.inline: [/react-use/]` (resolusi ESM transitive lynx-ui).
- Test: 4 file komponen; total suite **65 test / 13 file**.
- Verifikasi: `tsc` 0 · `test` 65 passed · `build` 112.6 kB · `assembleDebug` 0.
- Risiko dicatat: APK release baseline 71,6 MB (> budget 20 MB) — tuas arm64-only/exclude debug libs dipindah eksplisit ke PBI-4.3.

#### PBI-1.3 – UI Slicing 3 Tab Utama ✅
- **HomeView** (dipecah `home/`): header tanggal + sapaan + avatar, hero target mingguan + `ProgressRing` CSS, banner draft kondisional (Buang/Lanjutkan), 3 kartu workout bawaan + play, grid custom + CTA dashed.
- **ProgressView** (dipecah `progress/`): kartu streak dark + 4 indikator, kalender bulanan dengan navigasi dan titik status, tren berat + `LineChart` (segmen CSS rotasi, SVG tidak didukung Lynx) + tombol lynx-ui "+ Timbang", progres beban `BarChart` + pemilih gerakan + daftar PR.
- **SettingsView** (dipecah `settings/`): stepper target, goal berat + progress bar, `SegmentedToggle` tema/bahasa (lynx-ui Button; tab-group tak terkontrol), Switch Mute lynx-ui, row Export/Import.
- `MainTabs.tsx` mengelola state mock + callback; `RootNavigator` merender 3 tab nyata (fullscreen tetap placeholder PBI-1.4); `App` meneruskan `push`.
- `tokens.css` +5 token pendukung DESIGN §4 (streak inverse, flame, ring track) Light+Dark.
- Test: 4 file baru; total **88 test / 17 file**.
- Verifikasi: `tsc` 0 · `test` 88 passed · `build` 218.1 kB · `assembleDebug` 0.
- Catatan: APK debug/release masih ~68–70 MB (bobot native Lynx, bukan aset aplikasi); lever tetap di PBI-4.3.

#### PBI-1.4 – UI Slicing 4 Layar Fullscreen ✅
- **WorkoutDetailView** (dipecah `workoutDetail/`): header kembali/menu ⋯ (Hapus khusus custom), hero ikon + badge + ringkasan 3 kolom, daftar gerakan bernomor 01–05 + badge tempo, banner "Dipandu audio", footer `Salin & Ubah`/`Ubah` + `Mulai Latihan` sesuai `isCustom`.
- **WorkoutEditorView** (dipecah `workoutEditor/`): nama workout, kartu gerakan dengan urutkan ↑/↓, hapus, stepper SET/REP (1–20) & BEBAN (0,5 kg, format koma), pemilih TEMPO dan ISTIRAHAT 30–120 dtk, bottom sheet 20 gerakan + `+ Buat Gerakan Custom` (no-op, `ponytail:` Sprint 2), tombol Simpan Workout.
- **ActiveWorkoutView** (dipecah `activeWorkout/`): 3 kondisi `active|paused|rest` — ExerciseVisual stacked WebP/fallback, pill rep, status tempo & audio, `BlindTapOverlay` sibling z-10, bottom sheet pause z-20 dengan 4 tombol 2×2 64px, REST countdown + kartu BERIKUTNYA + `WeightStepper` + Lewati Istirahat.
- **SessionSummaryView** (dipecah `sessionSummary/`): hero ungu status SESI SELESAI/SEBAGIAN + DURASI/SET/REP, kartu PR kondisional (`--tint-amber-bg`), koreksi beban per gerakan (BW vs KG), banner kelengkapan, Simpan Sesi.
- `RootNavigator` + `FullscreenRouter` merender 4 layar nyata dari `src/data/mockFullscreen.ts`; alur mock detail→active→paused/rest→summary→back tanpa placeholder.
- Test `FullscreenSlicing.test.tsx` (4 interaksi wajib); checklist manual Redmi Note 11 di `docs/QA_CHECKLIST.md` (40 baris).
- Verifikasi: `tsc` 0 · `test` 92 passed / 18 file · `build` 314,2 kB · `assembleDebug` 0 (APK debug 86 MB; budget release tetap PBI-4.3).
- Revisi reviewer: SET max 10→20, opsi `+ Buat Gerakan Custom` pada sheet pemilih.

#### PBI-2.1 – Skrip Ekstraksi, Kurasi Dataset JSON & Placeholder WebP ✅
- `scripts/extract-frames.mjs` (134 baris, ESM tanpa dependensi): PPM P6 in-memory → `cwebp -q 80`, precheck cwebp, idempoten + `--force`, cleanup temp, output hanya `src/assets/exercises/`. Pose start/end berbeda, latar per muscleGroup; `ponytail:` ceiling → aset final PBI-4.2.
- 40 placeholder WebP 180×180 (`<id>-start.webp`/`<id>-end.webp`, total 160 KB, header RIFF/WEBP valid).
- `src/data/exercises.json`: 20 gerakan (7 chest / 7 legs / 6 back), lengkap equipment, targetMuscles, isUnilateral, instructions ID.
- `src/data/workouts.json`: chest-day 15 set, leg-day 15, back-day 16; reps 1–20, tempo 2-0-2/3-1-2, rest 60–90 s, defaultWeightKg null untuk bodyweight.
- Test `src/data/__tests__/dataset.test.ts` (komposisi, referensi, magic-byte WebP, total set) + shim `node-fs.d.ts`.
- Verifikasi: `tsc` 0 · `test` 97 passed / 19 file · `build` 314,2 kB (identik; aset belum diimpor) · `assembleDebug` 0 · ekstraksi `--force` md5 identik.
- Catatan: WebP baru masuk bundle saat wiring PBI-2.2; budget APK release tetap PBI-4.3.

#### PBI-2.2 – Repository Gerakan & Workout ✅
- `src/repositories/exerciseRepo.ts`: gabungan 20 gerakan bawaan + `exercises_custom` (custom override id bentrok), `listExercises`/`getExercise`.
- `src/repositories/workoutRepo.ts`: 3 bawaan + `workouts_custom`; `copyBuiltIn`/`duplicateWorkout` (id baru, `copiedFromId`, deep-clone); `saveCustom`/`deleteCustom` hanya custom.
- Helper terpisah: `storageJson.ts` (adapter DI storage + parse/serialize `Result`, JSON korup → `json_parse_error` tanpa wipe), `validateWorkout.ts` (nama, items 1–10, sets 1–10, reps 1–20, rest 30–120, beban null/0–500@0,5), `workoutHelpers.ts`, `exerciseImages.ts` (40 static import).
- `tsconfig.json`: `resolveJsonModule` untuk impor dataset JSON.
- Aset WebP di-resolve via static import (Rspack inline base64; bundle +~130 KB saat tertaut).
- Test: `exerciseRepo.test.ts`, `workoutRepo.test.ts`, `fakeAdapter.ts` (total suite 114 test / 21 file).
- Verifikasi: `tsc` 0 · `test` 0 · `build` 0.

#### PBI-2.3 – Wiring Home, WorkoutDetail & WorkoutEditor ke ViewModel ✅
- VM baru: `useHomeVM` (list workout via `workoutRepo`), `useWorkoutDetailVM` (detail + salin/hapus), `useWorkoutEditorVM` (create/edit/copy, simpan, tambah gerakan custom via `exerciseRepo.saveCustomExercise`); adapter injectable + `Result<T,AppError>`.
- Helper: `homeMappers.ts`, `workoutMappers.ts` (satukan `formatKgMultiplier`), `editorLoaders.ts`, `selectionStore.ts` (in-memory), `data/editorConfig.ts` (pisah konstanta editor agar file <150 baris).
- `MainTabs.tsx` & `FullscreenRouter.tsx` disambung ke VM; mock Home/detail/editor lokal dibuang (Active/Summary/Progress/Settings tetap mock, sesuai rencana bertahap).
- Test adapter injected (fake storage/repo): `editorLoaders`, `useHomeVM`, `useWorkoutDetailVM`, `useWorkoutEditorVM`, mapper — suite 140 test / 27 file.
- Verifikasi: `tsc` 0 · `test` 0 · `build` 0 (471,3 kB).
- Catatan: `selectionStore` in-memory global; deep-link/remount sebelum `selectDetail` → detail kosong sampai PBI persistensi state.

#### PBI-2.4 – Wiring ActiveWorkoutView (`useActiveWorkoutVM`) ✅
- VM: `useActiveWorkoutVM` mengintegrasikan `workoutMachine` (FSM tempo/rest/selesaikan set) + `nativeBridge` (wakeLock acquire/release, SoundPool cue, phase-based ducking, Mute Total); timer internal di `useRef`, zero 60fps setState (re-render hanya saat fase berubah / REST 1 detik).
- Autosave `active_session_draft` via `sessionDraftRepo` setiap 1 set tuntas (`Result<T,AppError>`). Cleanup timer/listener + release wakeLock saat unmount.
- View presentational dipecah `activeWorkout/` (ActiveStage, PausedControls, RestPhase); blind-tap overlay tetap sibling z-10. `FullscreenRouter` navigasi summary via `useEffect` (StrictMode-safe).
- Test: `useActiveWorkoutVM`, mapper FSM→UI, update slicing.
- Verifikasi: `tsc` 0 · `test` 145 passed/28 file · `build` 0 (492,7 kB).
- Catatan: edit beban di VM lokal (belum persist ke repo); Summary masih mock — dijadwalkan Sprint 3.

### Sprint 3 – Pencatatan Otomatis, Progres, Goal & Backup SAF

#### PBI-3.1 – Engine Kalkulasi Progres & Rekor Pribadi ✅
- `src/engine/progressCalc.ts` (136 baris): `countCompletedSets`, `resolveSessionStatus` (completed vs partial), `computePersonalRecords` (dumbbell beban→reps tie-break; bodyweight reps 1 set), `computeWeeklyStreak` (deterministik via `reference: Date`, minggu Senin–Minggu), `computeWeeklyAverageWeights`.
- Test `progressCalc.test.ts` — 11 kasus (status, PR, streak, rata-rata mingguan).
- Verifikasi: `tsc` 0 · `test` 156 passed · `build` 0 (492,7 kB).

#### PBI-3.2 – Repository Riwayat, Goals & Backup Atomik ✅
- `historyRepo.ts` (+`historyHelpers.ts`): lazy-load `history_YYYY_MM` via `historyKey()`, append sesi selesai (dedupe id) + update `last_weights`/`personal_records` (merge `progressCalc`), CRUD `user_goals`, load/clear `active_session_draft`.
- `backupRepo.ts` (+`backupPayload.ts`): export payload `{schemaVersion:1}` via SAF; import parse+validasi sub-bentuk → snapshot sebelum tulis → rollback (restore + hapus key baru) bila gagal tulis/hapus stale; JSON korup/schema/depth salah → `err` tanpa sentuh data lama.
- Audit reviewer: 2 bug diperbaiki (rollback asimetris jalur gagal-hapus stale; validasi `data` dangkal → guard sub-bentuk + `isObject`).
- Semua `Promise<Result<T,AppError>>`, zero `any`. Verifikasi: `tsc` 0 · `test` 174 passed/32 file · `build` 0 (492,7 kB).

#### PBI-3.3 – Wiring SessionSummary, Progress & Settings ke Data Nyata ✅
- `useProgressVM` (+`progressCalendarMappers`/`progressLoadMappers`/`progressWeightMapper`): kalender aktivitas, streak, grafik rata-rata berat badan mingguan, grafik beban, daftar PR dari history bulanan (lazy-load bulan aktif + navigasi bulan).
- `useSettingsVM` (+`settingsHelpers`/`settingsOptions`): user_goals (goal, themeMode, audioLanguage, Mute Total), apply `.dark` global (di-hoist di App), Export/Import JSON SAF + status feedback.
- `useSessionSummaryVM` (+`sessionSummaryMappers`): ringkasan sesi selesai/parsial, koreksi cepat beban (clamp, dumbbell), batch write via `appendCompletedSession` (history+last_weights+PR) → `clearActiveDraft`; guard clear-gagal (retry tanpa append dobel).
- Home: banner pemulihan `active_session_draft` (`DraftBanner`) — lanjut sesi / buang draft. Draft tidak di-clear prematur saat fase SUMMARY/COMPLETED.
- Test: 3 VM + mapper + regresi draft cleanup. Verifikasi: `tsc` 0 · `test` 190 passed/35 file · `build` 0 (~529 kB) · `gradlew assembleDebug` BUILD SUCCESSFUL.
