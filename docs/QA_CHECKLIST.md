# Fit Flow — Checklist Uji Manual Perangkat (Xiaomi Redmi Note 11)

Pasang APK via Wireless ADB:
```bash
adb connect <IP_REDMI>:<PORT>
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell monkey -p com.tomlabs.fitflow -c android.intent.category.LAUNCHER 1
```

## 4 Layar Fullscreen (PBI-1.4)

### Workout Detail
- [ ] Dari Home, ketuk kartu workout → buka Detail fullscreen (judul, daftar gerakan, estimasi).
- [ ] Ketuk `Mulai Latihan` → masuk layar Active.

### Active (ACTIVE / PAUSED / REST)
- [ ] Ketuk gambar gerakan → sesi `paused`; timer/rep berhenti.
- [ ] Ketuk `Lanjut` → resume; tidak ada lompatan waktu (kompensasi pausedAt).
- [ ] Ketuk `Selesaikan Set Ini` di tengah repetisi → jumlah rep tercatat = rep penuh sebelum jeda (mis. jeda di rep 9 → tercatat 8).
- [ ] Ketuk `Lewati Gerakan` → gerakan dilewati, lanjut ke gerakan berikut.
- [ ] Toggle `Suara` (Mute Total ON) → timer & pencatatan tetap jalan, audio diam.
- [ ] Fase `REST`: countdown berjalan tiap 1 detik, stepper beban tampil, `Lewati Istirahat` bekerja.
- [ ] `Akhiri` → masuk layar Summary.

### Session Summary
- [ ] Koreksi beban: BW (bodyweight) vs KG (dumbbell) dapat diubah.
- [ ] PR tampil (dumbbell: beban tertinggi tie-break reps; bodyweight: reps tertinggi 1 set).
- [ ] `Simpan Sesi` → kembali ke Home/riwayat tanpa error.

## Lintas Layar
- [ ] Light Mode: latar terang, teks kontras, aksen ungu konsisten.
- [ ] Dark Mode: latar gelap `#0D0E14`, teks kontras, aksen ungu konsisten.
- [ ] Ganti tema Light/Dark saat sesi aktif → tidak crash, state sesi tetap.
- [ ] Target sentuh tombol ≥ 44dp & mudah ditekan satu tangan.
- [ ] Blind-tap: ketuk area overlay pause saat sedang sesi → tidak memicu aksi tombol tersembunyi.
- [ ] Layar tetap menyala selama sesi (wake lock).
- [ ] Audio berbaur dengan musik eksternal (Spotify/YouTube Music) tanpa pumping (MAY_DUCK).

## Dataset & Aset (PBI-2.1, verifikasi setelah wiring PBI-2.2)
- [ ] Home menampilkan 3 workout built-in; Detail memuat 20 gerakan unik (7 chest/7 legs/6 back).
- [ ] `<id>-start.webp`/`<id>-end.webp` tampil bertumpuk tanpa kedip ganti `src` saat set berjalan.
- [ ] WebP ikut terkemas ke `dist` setelah diimpor; ukuran `dist/main.lynx.bundle` tetap ramping.

## Budget
- [ ] APK debug universal ~86 MB (wajar, .so debug). Budget < 20 MB diuji di build release (arm64-only, strip debug .so) di Sprint 4.
