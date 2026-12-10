# PRD v0.6 – Fit Flow (Aplikasi Workout di Rumah)

Tanggal: 10 Desember 2026 · Pembuat: @Tommy
Status: Draf keenam – Locked untuk MVP (nama resmi aplikasi Fit Flow dengan package name com.tomlabs.fitflow telah dikunci; prototipe teknis v0.1 lolos uji timebox di Xiaomi Redmi Note 11 via Wireless ADB; daftar 20 gerakan dasar, 3 workout bawaan, dan kebijakan aset placeholder sementara telah dikunci). Seluruh pertanyaan terbuka MVP telah ditutup; siap masuk ke tahap penyusunan SPEC, PLAN, dan AGENT.

## 1. Ringkasan

Fit Flow adalah aplikasi mobile pendamping latihan di rumah untuk orang yang serius ingin membentuk badan dan menurunkan berat badan. Pembeda utamanya: latihan dipandu suara hitungan (audio-first) sehingga pengguna fokus pada otot, bukan layar atau hitungan di kepala, dan progres tercatat otomatis sebisa mungkin.

Dibangun dengan Lynx untuk Android sebagai aplikasi mobile perdana pembuatnya. Pengguna pertama adalah pembuatnya sendiri.

## 2. Latar Belakang dan Masalah

- Aplikasi sejenis memandu dengan timer, tetapi kurang cocok untuk pengguna yang ingin latihan lebih serius dengan susunan sendiri.
- Pengguna malas menghitung repetisi saat latihan dan tidak mau terus menatap layar HP.
- Pengguna punya "formula" latihan sendiri dan ingin menyusunnya di app.
- Progres sering tidak terlihat sehingga motivasi turun.

## 3. Pengguna

- Pengguna awal: pembuat app sendiri.
- Berlatih di rumah, sesi minimal 30 menit, target 3 sesi per minggu (bisa diatur).
- Alat sederhana: dumbbell (1 atau 2 buah) dan tanpa alat.
- Mendengarkan musik saat berlatih (speaker HP, speaker eksternal, atau earphone).
- Tujuan pribadi: menurunkan berat badan menuju target tertentu, sambil membentuk badan.
- Perangkat uji: HP Android (Xiaomi Redmi Note 11).
- Pengguna lebih luas (setelah MVP): orang yang berlatih di rumah dan ingin dipandu atau menyusun latihan sendiri. Aplikasi direncanakan gratis.

## 4. Tujuan dan Non-Tujuan

### Tujuan MVP
- Pengguna dapat menjalankan workout dengan panduan suara hitungan tanpa melihat layar selama set berlangsung.
- Pengguna dapat membuat workout sendiri dari daftar gerakan.
- Progres (konsistensi, beban, berat badan) terlihat dengan usaha pencatatan sekecil mungkin.

### Di luar MVP
- Plan (program berminggu-minggu)
- Pengingat jadwal latihan, badge, dan pencapaian
- Ukuran tubuh, resistance band, dan daftar alat yang dimiliki
- Pelacakan makanan atau kalori
- Hitung repetisi otomatis lewat kamera atau sensor
- Akun, login, sinkronisasi cloud
- Video pemandu per gerakan
- Fitur sosial

## 5. Prinsip Produk

- **Audio-first:** layar tidak perlu dilihat selama set berlangsung; pengguna cukup melirik sekilas saat jeda istirahat untuk melihat gerakan berikutnya.
- **Minim pencatatan:** semua yang bisa otomatis dibuat otomatis; input manual dibuat secepat mungkin (tanpa mengetik) atau hanya sesekali.
- **Jujur soal klaim:** app membantu rutin berlatih dan memantau perkembangan; tidak menjanjikan penurunan berat badan dari latihan saja.
- **Sederhana dulu:** satu struktur data untuk workout bawaan dan buatan pengguna.

## 6. Konsep dan Istilah

| Istilah | Arti |
| --- | --- |
| Gerakan | Satu gerakan di daftar (nama, alat, otot yang dilatih, cara melakukan, dua gambar awal dan akhir). Ada gerakan bawaan dan gerakan tambahan buatan pengguna. |
| Workout | Satu sesi latihan: susunan gerakan lengkap dengan set, repetisi, tempo, dan istirahat. Ada workout bawaan (hanya bisa dilihat, dijalankan, dan disalin) dan workout buatan pengguna. |
| Plan | Program berminggu-minggu yang disediakan app. Ditunda sampai setelah MVP. |

Alur struktur: Gerakan -> Workout (1 sesi) -> Plan (setelah MVP)

## 7. Cakupan Fitur per Tahap

### v0.1 – Mesin pemutar workout (prototipe)
- Memutar satu workout contoh (ditulis langsung di kode).
- Aba-aba siap (countdown "3, 2, 1, mulai") sebelum repetisi pertama tiap set.
- Suara menghitung repetisi + ketukan halus (micro-cue) mengikuti tempo.
- Efek suara berbeda untuk ganti gerakan dan untuk istirahat.
- Layar tetap menyala selama sesi.
- Audio berbaur dengan musik dari app lain (tanpa efek pumping).
- Layar workout besar dan sederhana: gerakan sekarang, set ke berapa.
- Interaksi blind-tap: ketuk hampir seluruh area layar untuk Pause / Resume (dipisahkan sebagai elemen sibling agar tidak terkena event bubbling ReactLynx). Saat pause, tampilkan 4 tombol besar:
  - Lanjut
  - Selesaikan Set Ini (mencatat repetisi yang sudah tuntas saja, lalu langsung masuk jeda istirahat)
  - Lewati Gerakan
  - Suara: Aktif / Mute (Mute Total — membisukan seluruh suara hitungan, countdown, tick, dan SFX agar pengguna bisa latihan hening sambil mendengarkan musik sendiri; timer, pergantian gambar WebP, dan pencatatan repetisi tetap berjalan normal)

**Kriteria selesai v0.1**
- Sesi 30 menit berjalan tanpa layar mati.
- Irama tetap presisi sepanjang sesi di perangkat uji.
- Musik dari app lain tetap terdengar dan bunyi app tetap jelas tanpa volume naik-turun mengganggu.
- Interaksi blind-tap pause dan tombol aksi cepat berfungsi mulus.

### v0.2 – Gerakan dan workout buatan sendiri
- Daftar gerakan: 20 gerakan dasar bawaan yang telah dikunci (7 gerakan Chest Day, 7 gerakan Leg Day, 6 gerakan Back Day — mencakup tanpa alat dan dumbbell 1 atau 2 buah) disimpan dalam satu file JSON statis di dalam app, ditambah gerakan buatan pengguna di penyimpanan lokal.
- Visual gerakan: dua gambar per gerakan (posisi awal dan akhir) berformat WebP bernama `<id>-start` dan `<id>-end`, di-preload dan dirender bertumpuk (position: absolute) dengan toggle opacity mengikuti tempo. Untuk tahap prototipe pribadi (v0.2–v0.3), diizinkan menggunakan placeholder 2-frame WebP hasil ekstraksi dari repositori hasaneyldrm/exercises-dataset (180×180 px), dan wajib diganti (drop-in replacement) dengan aset buatan sendiri berukuran seragam 512 px sebelum rilis publik.
- Pembuat workout: pilih gerakan dari daftar, atur set, repetisi, tempo, dan istirahat. Untuk gerakan satu sisi (unilateral, mis. pengguna dengan 1 dumbbell), cukup perlakukan 1 sisi sebagai 1 set agar mesin audio tetap sederhana.
- Workout bawaan: 3 buah berdurasi ~30 menit (tempo default 2-0-2), yaitu Chest Day (5 gerakan, 15 set), Leg Day (5 gerakan, 15 set), dan Back Day (5 gerakan, 16 set). Masing-masing mendukung latihan tanpa alat maupun dumbbell (1 atau 2 buah). Hanya bisa dilihat, dijalankan, dan disalin.
- Salin dan ubah: salin workout bawaan menjadi milik pengguna, lalu bebas diubah.
- Menjalankan workout memakai mesin v0.1.

### v0.3 – Progres dan goal
- Riwayat sesi otomatis: tercatat otomatis saat sesi selesai, termasuk sesi parsial (minimal 1 set tuntas) dengan penanda status Selesai vs Sebagian.
- Koreksi cepat beban:
  - Di layar istirahat: tombol - / + besar (kelipatan 0,5 kg atau 1 kg) untuk menyesuaikan beban set berikutnya.
  - Di layar ringkasan akhir sesi: daftar gerakan dan beban yang bisa dikoreksi sekilas sebelum menekan Simpan.
- Kalender aktivitas, streak mingguan, rekor pribadi (PR), perubahan beban, dan tren berat badan (lihat Bagian 9).
- Goal berat badan dan goal jumlah sesi per minggu.
- Pengaman data lokal: tombol Export / Import JSON di menu pengaturan untuk pencadangan offline (dengan pemisahan key penyimpanan lokal per kategori agar tetap ringan).

## 8. Spesifikasi Audio

- **Aba-aba siap (countdown):** suara "3, 2, 1, mulai" sebelum repetisi pertama tiap set agar pengguna punya waktu mengambil posisi.
- **Hitungan repetisi & micro-cue tempo:** menggunakan suara AI berlisensi (Inggris dirilis lebih dulu, Indonesia menyusul; rekaman diperiksa sendiri oleh pembuat app) dipadukan dengan ketukan halus (tick) berbeda nada di pergantian fase.
- **Contoh pola untuk tempo 2-0-2:** detik 0 = tick nada tinggi (mulai naik); detik 2 = tick nada rendah (mulai turun); detik 4 = suara "Satu" (repetisi 1 tuntas, sekaligus menandai mulai naik repetisi 2).
- **Penanda transisi:** efek suara non-vokal yang berbeda untuk ganti gerakan dan untuk istirahat. Nama gerakan berikutnya tidak disebut lewat suara (pengguna melirik layar sekilas saat istirahat).
- **Tempo:** terdiri dari detik naik, tahan, dan turun. Default 2-0-2, bisa diatur pengguna per gerakan.
- **Berbaur dengan musik (berbasis fase):** hindari ducking berulang tiap repetisi agar tidak menimbulkan efek pumping.
  - Saat set aktif: turunkan volume musik secara konstan (atau mix tanpa ducking dengan frekuensi suara hitungan yang jelas).
  - Saat transisi (mulai istirahat / ganti gerakan): terapkan ducking singkat lalu segera kembalikan volume musik ke normal.
  - Rencana cadangan: bila ducking tidak memungkinkan secara teknis, app memutar suaranya sendiri tanpa mematikan musik.
- **Ketepatan irama:** semua bunyi dijadwalkan dari satu jam acuan sejak sesi mulai (drift-compensating timer), bukan timer berulang, supaya tidak melenceng.
- **Output audio:** ditangani sistem operasi (speaker HP, speaker eksternal, earphone).
- **Lisensi suara:** risiko penggunaan suara AI ditangani pembuat app; aplikasi direncanakan gratis.
- **Mode Mute Total:** Pengguna dapat membisukan seluruh audio aplikasi (baik lewat tombol besar saat pause maupun pengaturan default). Saat aktif, SoundPool tidak memutar bunyi apa pun dan aplikasi tidak meminta fokus audio sehingga musik dari aplikasi lain tidak terganggu.

## 9. Progres dan Goal

| Progres | Sumber Data & Standar | Usaha Pengguna |
| --- | --- | --- |
| Konsistensi (sesi per minggu, streak mingguan, kalender aktivitas) | Otomatis dari sesi yang diselesaikan maupun sesi parsial (minimal 1 set tuntas). Streak dihitung mingguan berdasarkan ketercapaian target sesi/minggu. | Tidak ada |
| Beban (berat dumbbell, repetisi, rekor pribadi) | Repetisi otomatis dari tempo (jika tekan Selesaikan Set Ini di tengah repetisi ke-9, dicatat 8 repetisi tuntas). Berat terisi dari sesi lalu dengan standar berat per 1 dumbbell (kg). | Sangat kecil (tombol - / + saat istirahat atau ringkasan akhir) |
| Berat badan | Input manual, sesekali (mis. seminggu sekali). | Kecil |

### Aturan pencatatan 1 dumbbell & gerakan unilateral
- Standar label di UI adalah berat per 1 dumbbell (kg).
- Untuk gerakan 1 dumbbell dipegang 2 tangan (mis. goblet squat) maupun gerakan 1 sisi bergantian (unilateral, mis. one-arm row), pengguna tetap mencatat berat 1 dumbbell dan repetisi per sisi. Jika kelak pengguna menambah dumbbell kedua, grafik tren beban tetap konsisten dan tidak melompat.

### Aturan Rekor Pribadi (PR)
- Gerakan dumbbell: beban tertinggi per 1 dumbbell yang pernah dicapai, ditampilkan bersama repetisinya (mis. 7,5 kg × 8 rep). Jika bebannya sama, repetisi lebih tinggi yang memecahkan PR.
- Gerakan tanpa alat (bodyweight): repetisi tertinggi dalam 1 set.

### Tampilan progres & Goal
- Berat badan menuju target: grafik tren (rata-rata mingguan), bukan hanya angka harian; berupa berat awal dan berat target tanpa tanggal target.
- Kalender aktivitas: hari latihan diberi tanda (dibedakan antara status Selesai dan Sebagian).
- Perubahan beban: grafik tren per gerakan dari waktu ke waktu.
- Goal konsistensi: jumlah sesi per minggu (default 3, bisa diatur), ditampilkan bersama goal berat badan.
- Catatan desain: angka timbangan bisa menipu saat otot bertambah, sehingga berat badan selalu ditemani tren beban dan konsistensi. App tidak menjanjikan penurunan berat badan dari latihan saja karena pola makan sangat berpengaruh.

## 10. Risiko dan Pertanyaan Teknis (Lynx)

### Kondisi Ekosistem & Build (Terkonfirmasi)
- Kandidat kerangka Sparkling (create-sparkling-app v2.0.1) LOLOS uji: Build bundle Rspeedy + kompilasi APK Android (`./gradlew assembleDebug`) berhasil sepenuhnya lewat CLI tanpa Android Studio. Rencana cadangan proyek host Gradle manual ditutup / tidak diperlukan.
- Catatan Tooling: Instalasi dependensi wajib menggunakan pnpm (npm install gagal karena bug edgesOut).
- Deploy Nirkabel: Build dan instalasi ke Redmi Note 11 berjalan stabil melalui Wireless ADB (adb pair / mDNS).

### Arsitektur Modul Native (Terverifikasi di Kotlin via SparklingBridgeManager.registerIDLMethod)
- **WakeLock (workout.wakeLock):** Memakai FLAG_KEEP_SCREEN_ON pada Activity aktif yang dilacak lewat ActivityLifecycleCallbacks.
- **Audio (workout.audio):** Memakai SoundPool + AudioFocusRequest (AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK) untuk ducking berbasis fase.
- **Penyimpanan Lokal (workout.storage):** Memakai SharedPreferences privat aplikasi (disarankan memecah key penyimpanan per kategori seperti workouts, exercises, dan history_<tahun_bulan> saat skala data bertambah).

### Temuan Penting Lynx UI (Blind-Tap)
- Di ReactLynx, catchtap tidak memblokir event bubbling ke bindtap parent. Area blind-tap wajib dipisah sebagai elemen sibling (tidak membungkus tombol aksi Lanjut / Selesaikan Set Ini / Lewati Gerakan).
- Visual WebP: Preload + render bertumpuk (position: absolute) dengan toggle opacity berjalan mulus tanpa kedip.

### Status Checklist Uji Prototipe v0.1
- [x] Sparkling dapat dibangun dan dijalankan di HP uji tanpa Android Studio.
- [x] Layar bisa dijaga tetap menyala (FLAG_KEEP_SCREEN_ON).
- [x] Audio berbaur dengan musik dari app lain (dan ducking bekerja tanpa pumping).
- [~] Irama presisi sepanjang sesi: timer drift-compensating JS berjalan baik pada uji singkat; uji ketahanan penuh 30 menit tetap disarankan saat simulasi latihan nyata.
- [x] Penyimpanan data lokal dasar berjalan (Export/Import JSON akan diimplementasikan di tahap v0.3).
- [x] Gambar WebP tampil benar dan berganti mulus di HP target.
- [x] Interaksi blind-tap pause/resume dan tombol aksi cepat responsif (dengan struktur layout sibling).

## 11. Konten dan Lisensi

Konten gerakan dan visual dibuat sendiri oleh pembuat app dan dikerjakan terpisah dari PRD ini. Darebee dan MuscleWiki hanya dijadikan referensi: syarat penggunaan Darebee melarang materinya dimasukkan ke aplikasi, dan API MuscleWiki berbayar dengan larangan menyimpan ulang video dan gambar. Nama gerakan umum tetap bebas dipakai. Bila kelak butuh sumber terbuka, kandidatnya Free Exercise DB, RepDB (dengan kredit), dan wger (lisensi per entri); lisensinya perlu dibaca langsung sebelum dipakai. Untuk mempercepat pengembangan prototipe pribadi (konsumsi internal di HP uji), metadata gerakan dapat merujuk pada struktur MIT dari repositori hasaneyldrm/exercises-dataset (diterjemahkan dan disaring menjadi 20 gerakan dasar), dan 2 frame WebP hasil ekstraksi GIF dapat dipakai sementara sebagai placeholder. Karena aset visual di repositori tersebut berhak cipta pihak ketiga (© Gym visual), seluruh file placeholder wajib diganti dengan ilustrasi 512 px buatan sendiri sebelum aplikasi dipublikasikan ke publik.

## 12. Ukuran Sukses (Tahap Awal)

- Dipakai latihan sungguhan 3 kali seminggu (target default).
- Sesi selesai tanpa harus menatap atau menyentuh layar di tengah set (kecuali jeda darurat atau melirik sekilas saat istirahat).
- Progres terlihat tanpa pencatatan yang terasa merepotkan.

## 13. Ringkasan Keputusan

| Area | Keputusan |
| --- | --- |
| Identitas App | Fit Flow (package name: com.tomlabs.fitflow; judul Play Store direncanakan: Fit Flow: Audio Home Workout) |
| Pengguna awal | Pembuat app; latihan di rumah, minimal 30 menit, target 3 sesi per minggu (bisa diatur) |
| Platform | Android dulu (perangkat uji: Xiaomi Redmi Note 11) |
| Alat | Tanpa alat dan dumbbell (1 atau 2 buah; gerakan unilateral dicatat 1 sisi = 1 set) |
| Audio | Countdown 3-2-1; micro-cue ketukan per fase + hitungan suara AI (Inggris dulu, Indonesia menyusul); efek suara berbeda untuk ganti gerakan & istirahat tanpa menyebut nama gerakan; ducking berbasis fase (hindari pumping; termasuk opsi Mute Total) |
| Interaksi layar | Blind-tap hampir seluruh layar untuk Pause/Resume (elemen sibling); tombol besar saat pause (Lanjut, Selesaikan Set Ini, Lewati Gerakan) |
| Tempo | Default 2-0-2, bisa diatur per gerakan |
| Struktur | Gerakan, lalu Workout; Plan setelah MVP |
| Workout bawaan | Chest day (5 gerakan, 15 set), leg day (5 gerakan, 15 set), back day (5 gerakan, 16 set) dari total 20 gerakan dasar; hanya bisa disalin |
| Visual gerakan | Dua gambar WebP (awal dan akhir) per gerakan, di-preload & dirender bertumpuk (position: absolute); placeholder 2-frame untuk prototipe pribadi, wajib diganti aset 512 px buatan sendiri sebelum rilis publik |
| Progres & data | Kalender aktivitas, streak mingguan, PR per tipe alat, standar berat per 1 dumbbell, koreksi cepat - / +, sesi parsial tersimpan, tren berat badan tanpa tanggal, Export/Import JSON offline |
| Build & teknis | Terkonfirmasi memakai Sparkling (pnpm + Rspeedy + Android Gradle CLI) dengan 3 modul native Kotlin (SparklingBridgeManager); SoundPool + AudioFocusRequest; cadangan Gradle manual ditutup |
| Ditunda | Plan, pengingat, badge, ukuran tubuh, resistance band, akun/cloud |

## 14. Pertanyaan Terbuka

- [Ditutup] Apakah Sparkling (eksperimental) cukup stabil untuk app ini, dan apakah modul bawaannya memenuhi kebutuhan? -> Terkonfirmasi stabil untuk build CLI, native bridge, dan UI dasar di Redmi Note 11.
- [Ditutup dengan catatan] Apakah audio (SoundPool + AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK) dapat berbaur dengan musik secara konsisten di Redmi Note 11? -> Berhasil pada uji awal; tetap dipantau saat uji sesi penuh 30 menit.
- [Ditutup] Jumlah dan isi gerakan untuk tiga workout bawaan, termasuk kecukupan gerakan punggung untuk back day. -> Dikunci menjadi 20 gerakan dasar (7 Chest, 7 Leg, 6 Back termasuk One-Arm Dumbbell Row, Bent-Over Row, Prone Y-Raise, dan Superman) yang disusun ke dalam 3 workout bawaan berdurasi ~30 menit.
