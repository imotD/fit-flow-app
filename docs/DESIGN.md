# DESIGN v1.0 – Fit Flow (Aplikasi Workout di Rumah)

Tanggal: 10 Desember 2026 · Pembuat: @Tommy
Referensi: PRD v0.6 & SPEC v1.0 – Fit Flow (com.tomlabs.fitflow)
Status: Locked untuk eksekusi UI Slicing (Sprint 1) & Integrasi (Sprint 2–3).

## 1. Filosofi Visual & Stack UI (Anti-Slop)

- **Clean, Modern & High-Signal:** Latar netral bersih dengan garis tepi halus, ikon kotak tinted pastel lembut, dan warna ungu gelap ikonik (#5B3CC4) sebagai jangkar fokus utama (kartu target, tombol aksi utama, grafik aktif, dan indikator tab). Hindari gradasi warna-warni berlebihan atau dekorasi tidak fungsional (anti-slop).
- **Dual-Theme Support (Light & Dark Mode):** Mendukung tiga pilihan tema (system | light | dark) melalui variabel CSS semantik (tokens.css) yang dipetakan ke utility Tailwind CSS dan komponen lynx-ui.
- **lynx-ui (Wajib untuk Kontrol Standar):** Gunakan komponen siap pakai dari lynx-ui untuk Button, Switch, Segmented Toggle (EN/ID, Sistem/Terang/Gelap), Stepper (-/+), Dialog/Modal, dan Bottom Sheet.
- **Tailwind CSS:** Digunakan untuk layout (Flex/Grid), spacing, tipografi, border radius, dan pemetaan token warna semantik (bg-app, bg-surface, text-primary, brand-primary).

## 2. Design Tokens (`src/styles/tokens.css` & Tailwind Mapping)

Seluruh warna dan ukuran wajib merujuk ke variabel semantik berikut (dilarang menuliskan kode warna hex mentah di dalam komponen):

```css
:root {
  /* Light Mode (Default Clean Off-White) */
  --bg-app: #F8F9FC;
  --bg-surface: #FFFFFF;
  --bg-elevated: #F2EFFD;
  --border-subtle: #ECEEF4;
  --text-primary: #11131A;
  --text-secondary: #64748B;
  --text-muted: #94A3B8;
  /* Iconic Deep Purple */
  --brand-primary: #5B3CC4;
  --brand-primary-hover: #4A2FB8;
  --brand-surface: #EDE9FE;
  --brand-on-primary: #FFFFFF;
  /* Semantic Status & Pastel Tints */
  --status-done: #16A34A;
  --status-done-bg: #E6F6EE;
  --status-partial: #EA580C;
  --status-partial-bg: #FBF0E4;
  --tint-blue-bg: #E8F3FA;
  --tint-amber-bg: #FEF3C7;
  /* Typography & Touch Targets */
  --font-hero: 56px;
  --font-xl: 26px;
  --font-lg: 20px;
  --font-md: 16px;
  --font-sm: 14px;
  --font-xs: 12px;
  --touch-min: 48px;
  --touch-workout: 64px;
  --radius-sm: 10px;
  --radius-md: 16px;
  --radius-lg: 22px;
}

.dark {
  /* Dark Mode (Midnight Obsidian + High-Contrast Deep Purple) */
  --bg-app: #0D0E14;
  --bg-surface: #161822;
  --bg-elevated: #212332;
  --border-subtle: #282B3D;
  --text-primary: #F4F5FA;
  --text-secondary: #9499B3;
  --text-muted: #646982;
  --brand-primary: #7C5DFA;
  --brand-primary-hover: #6A4CE6;
  --brand-surface: #2A224A;
  --brand-on-primary: #FFFFFF;
  --status-done: #22C55E;
  --status-done-bg: #132A1E;
  --status-partial: #FB923C;
  --status-partial-bg: #2C1D13;
  --tint-blue-bg: #152536;
  --tint-amber-bg: #2B2312;
}
```

## 3. Spesifikasi Komponen Inti (`src/components/`)

| Komponen | Spesifikasi Visual & Aturan Interaksi |
| --- | --- |
| ExerciseVisual | Kontainer 1:1 (240px × 240px) dengan latar `--bg-elevated` dan sudut `--radius-lg`. Merender `<id>-start.webp` dan `<id>-end.webp` secara bertumpuk (position: absolute; inset: 0) dan hanya mengubah opacity (1 ↔ 0). Jika gambar tidak tersedia, tampilkan siluet netral dengan nama/inisial gerakan. |
| BlindTapOverlay | Elemen sibling layar penuh (position: fixed; inset: 0; z-index: 10) yang menangkap bindtap untuk Pause/Resume. Seluruh tombol interaktif (Akhiri, WeightStepper, Lewati Istirahat, dan bottom sheet 4 tombol Pause) diletakkan pada kontainer sibling terpisah dengan z-index: 20 untuk menghindari event bubbling catchtap ReactLynx. |
| WeightStepper | Kartu `--bg-elevated` dengan tombol lynx-ui - (64px × 64px) di kiri, angka beban besar di tengah (mis. 12,0 + label kecil KG / DUMBBELL), dan tombol + (64px × 64px) di kanan. |
| BottomTabBar | Navigasi 3 tab bawah (Beranda, Progres, Pengaturan) dengan ikon aktif di dalam pill `--brand-surface` dan warna `--brand-primary`. |

## 4. Spesifikasi Tata Letak 7 Layar (Screens)

### 1. HomeView (Tab Beranda)
- **Header:** Tanggal hari ini + judul sapaan ("Halo, Tommy") + avatar bulat inisial TA.
- **Hero Card (Ungu Gelap `--brand-primary`):** "Target minggu ini", angka sesi (2 dari 3 sesi), sub-teks motivasi singkat, dan circular progress ring persentase di sisi kanan.
- **Banner Lanjutkan Latihan (Kondisional):** Muncul hanya jika `active_session_draft` ditemukan di penyimpanan; menampilkan nama workout, jumlah set tuntas, serta tombol buang/lanjutkan.
- **Workout untukmu (3 Workout Bawaan):** Kartu daftar vertikal untuk Chest Day, Leg Day, dan Back Day dengan kotak ikon tinted pastel, label kategori, estimasi durasi + jumlah gerakan, dan tombol play bulat di kanan.
- **Workout kamu (Custom):** Grid 2 kolom kartu workout buatan pengguna, diikuti tombol penuh bergaris putus-putus + Buat Workout di bagian bawah.

### 2. ProgressView (Tab Progres)
- **Header:** Label kecil PERJALANANMU + judul Progres.
- **Kartu Streak Mingguan:** Kartu gelap kontras tinggi dengan ikon api kuning, jumlah minggu streak aktif & rekor terbaik, serta 4 indikator bulat minggu (1 2 3 4).
- **Kalender Aktivitas Bulanan:** Navigasi bulan < >, tanggal aktif dilingkari penuh `--brand-primary`, serta titik kecil di bawah tanggal (hijau untuk Selesai, oranye untuk Sebagian).
- **Tren Berat Badan:** Angka rata-rata mingguan terkini (kg), selisih sejak berat awal, tombol lynx-ui + Timbang (membuka modal input cepat), dan grafik garis ungu tipis (SVG/CSS murni).
- **Progres Beban & Rekor Pribadi:** Pemilih gerakan ("Pilih gerakan"), grafik batang bulanan dengan batang terbaru disorot `--brand-primary`, dan daftar kartu Rekor Pribadi (PR) (menampilkan beban kg per 1 dumbbell untuk alat dumbbell, atau rep tertinggi untuk bodyweight).

### 3. SettingsView (Tab Pengaturan)
- **Target Latihan:** Stepper - 3 + untuk mengatur target sesi mingguan.
- **Goal Berat Badan:** Input Berat awal (kg) dan Berat target (kg, label "Tanpa batas waktu") dilengkapi progress bar horizontal ungu.
- **Tampilan & Audio:**
  - Tema Tampilan: Segmented toggle lynx-ui (Sistem | Terang | Gelap).
  - Bahasa Hitungan: Segmented toggle lynx-ui (EN | ID).
  - Mode Senyap Default (Mute Total): Switch lynx-ui untuk membisukan seluruh suara latihan sejak sesi dimulai.
- **Data & Cadangan:** Dua baris aksi untuk Export data dan Import data (JSON via Android SAF).

### 4. WorkoutDetailView (Fullscreen)
- **Header & Hero:** Tombol kembali < di kiri atas, menu aksi ... di kanan atas (khusus workout custom: opsi Hapus Workout), ikon bulat hero di tengah, badge WORKOUT BAWAAN / WORKOUT KAMU, judul workout, dan ringkasan 3 kolom (~30 MENIT · 5 GERAKAN · 15 TOTAL SET).
- **Urutan Gerakan:** Kartu daftar bernomor 01–05 berisi nama gerakan, detail set · rep · beban/berat badan, dan badge tempo (2-0-2) di kanan.
- **Banner Info & Footer Aksi:** Banner ungu lembut "Dipandu audio" dan bar bawah tetap berisi 2 tombol:
  - Workout Bawaan: Salin & Ubah (sekunder) + Mulai Latihan (ungu primer).
  - Workout Custom: Ubah (sekunder) + Mulai Latihan (ungu primer).

### 5. WorkoutEditorView (Fullscreen)
- **Header & Nama Workout:** Tombol <, aksi Simpan di kanan atas, dan kartu input Nama Workout dengan ikon pensil.
- **Daftar Kartu Gerakan:** Setiap item memiliki tombol geser/urutkan (↑/↓), ikon gerakan, tombol hapus, 3 stepper - / + (SET, REP dibatasi 1–20, dan BEBAN kelipatan 0,5 kg), serta pemilih TEMPO (2-0-2, 3-1-2, dll.) dan ISTIRAHAT (30–120 detik).
- **Tambah Gerakan & Footer:** Kartu tombol bergaris tegas + Tambah Gerakan (membuka sheet pemilih 20 gerakan dasar + opsi + Buat Gerakan Custom) dan tombol penuh Simpan Workout di bawah.

### 6. ActiveWorkoutView (Fullscreen — 3 Kondisi Mesin)
- **Kondisi A — COUNTDOWN & ACTIVE_SET:** Header minimalis (SET 1 DARI 3 + nama gerakan + tombol Akhiri), ExerciseVisual besar di tengah (tumpukan 2 WebP), pill ungu gelap besar di bawah gambar menampilkan angka repetisi saat ini (08 dari 12), serta status bar bawah (Tempo 2 · 0 · 2 dan Audio aktif / Mute). Area layar dilapisi BlindTapOverlay sibling untuk jeda.
- **Kondisi B — PAUSED:** Pill gelap || DIJEDA di atas gambar dan bottom sheet (z-index: 20) berisi judul "Latihan dijeda" serta 4 tombol besar 2×2 (tinggi 64px):
  - Lanjut (ungu primer `--brand-primary`)
  - Selesaikan Set (sub-teks dinamis jumlah rep yang sudah tuntas)
  - Lewati Gerakan
  - Suara: Aktif / Mute (Mute Total)
- **Kondisi C — REST:** Hitung mundur besar 00:42, kartu preview BERIKUTNYA (nama gerakan & set berikutnya), kartu WeightStepper besar (- 12,0 KG / DUMBBELL +), serta tombol Lewati Istirahat > di bagian bawah.

### 7. SessionSummaryView (Fullscreen)
- **Hero Header Ungu Gelap:** Ikon centang putih, status SESI SELESAI atau SESI SEBAGIAN, judul "Kerja bagus, Tommy!", dan ringkasan 3 kolom (DURASI · SET · REP).
- **Kartu Rekor Pribadi Baru (Kondisional):** Kartu sorotan kuning keemasan (`--tint-amber-bg`) jika ada gerakan yang memecahkan PR pada sesi ini.
- **Ringkasan & Koreksi Beban:** Daftar gerakan yang dijalankan dengan stepper - / + cepat per gerakan (menampilkan label BW untuk gerakan tanpa alat), banner status kelengkapan set di bagian bawah, dan tombol penuh Simpan Sesi.
