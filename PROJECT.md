# Kira World — Panduan proyek

Kira World adalah game rumah boneka Android bertema Indonesia. Pemain bebas memindahkan 18 karakter dan barang antarlokasi, merawat Oyen, memasak, berdagang, dan menata Studio Kira. Seluruh permainan berjalan offline. Koin hanya berlaku di dalam game.

Dokumen ini mengacu pada pengembangan lokal v0.6.0 di `/FD/kira-world`. Lihat [README](README.md) untuk kontrol dan resep, serta [ART](ART.md) untuk detail ilustrasi tiap lokasi.

| Konfigurasi | Nilai |
| --- | --- |
| ID aplikasi | `id.gabink.kiraworld` |
| Versi APK | `0.6.0` dengan `versionCode 8` |
| Android | Minimum 8.0 (API 26), target dan compile SDK 35 |
| Tampilan | WebView layar penuh, orientasi `sensorLandscape` |
| Karakter | Kira, Bima, Ayu, Danu, Nia, Raka dan 12 teman di `nusantara.js` |

## Alur aplikasi

[MainActivity.java](app/src/main/java/id/gabink/kiraworld/MainActivity.java) membuka `https://kira.invalid/index.html`. WebView mencegat permintaan ke alamat internal ini dan membaca berkas langsung dari APK. [Manifest](app/src/main/AndroidManifest.xml) meminta izin internet hanya untuk pemeriksaan versi. Tombol Kembali memanggil `window.goBack()`. Jika game tidak menangani aksi tersebut, Android menutup layar permainan.

**Saat menambah aset**, simpan langsung di [app/src/main/assets](app/src/main/assets/) dengan nama dasar berupa huruf kecil a–z dan ekstensi `html`, `css`, `js`, `png`, atau `svg`. Misalnya, `taman.png` bisa dimuat, sedangkan `taman-2.png` menghasilkan 404 di WebView. Pratinjau Chromium dari berkas lokal tidak menjalankan filter ini.

### Peta kode

[index.html](app/src/main/assets/index.html) memuat skrip sesuai urutan berikut. Skrip berbagi fungsi dan variabel global.

| Berkas | Bagian yang diubah |
| --- | --- |
| [art.js](app/src/main/assets/art.js) | Palet warna dan fungsi gambar SVG |
| [items.js](app/src/main/assets/items.js) | Ilustrasi barang dan makanan |
| `nusantara.js` | Data dan kostum 12 karakter tambahan |
| `homes.js` | Rute geser per rumah |
| `playthings.js` | Perlengkapan mandi, mainan dan efeknya |
| [camera.js](app/src/main/assets/camera.js) | Pergeseran dan pembesaran latar, konversi koordinat |
| [motion.js](app/src/main/assets/motion.js) | Gerak karakter dan barang |
| `welcome.js` | Splash, peta kampung, pemilihan rumah dan versi |
| `playground.js` | Tantangan, aktivitas ruangan dan antar barang |
| `audio.js` | Musik Web Audio, efek dan siaran TV |
| [game.js](app/src/main/assets/game.js) | Progres, lokasi, interaksi, aksi saat barang dilepas, dan tampilan permainan |

[game.css](app/src/main/assets/game.css) mengatur tata letak dan gaya antarmuka. Dunia permainan memakai koordinat persentase pada latar 2:1. Tombol antarmuka mengikuti koordinat layar. Saat mengubah posisi objek, uji juga setelah kamera digeser dan diperbesar.

## Lokasi dan aktivitas

| ID | Lokasi | Aset | Contoh interaksi |
| --- | --- | --- | --- |
| 0 | Ruang keluarga | `ruang.png` | Nyalakan TV, mainkan gitar, ajak Oyen mendekat |
| 1 | Dapur | `dapur.png` | Ambil bahan dari kulkas dan masak di wajan |
| 2 | Kamar tidur | `kamar.png` | Ganti pakaian dan tidurkan karakter |
| 3 | Pasar pagi | `pasar.png` | Beli bahan atau jual hasil masakan |
| 4 | Pantai | `pantai.png` | Pancing ikan atau gabungkan dua kerang menjadi gelang |
| 5 | Studio Kira | `studio.png` | Tata perabot, ganti warna, dan letakkan barang di rak |
| 6 | Pendopo | `pendopo.png` | Kendang, lentera |
| 7 | Panggung wayang | `panggung.png` | Ketuk gunungan untuk pentas |
| 8 | Teras kunang-kunang | `teras.png` | Kunang-kunang, lentera |
| 9 | Kebun atas | `kebun.png` | Pisang dan kelapa |
| 10 | Kamar mandi | `mandi.png` | Bak, pancuran, wastafel dan delapan benda di lemari |

**Saat menambah lokasi**, pertahankan ID lama karena progres menyimpan nomor lokasi. Tambahkan entri sejajar di `rooms`, `backgrounds`, dan `spots` dalam `game.js`. Perbarui rute di `homes.js` serta titik tujuan di `welcome.js`. Semua lokasi memakai latar PNG berasio 2:1. Uji perpindahan dari lokasi terakhir kembali ke lokasi pertama.

## Kompatibilitas progres

Game menyimpan JSON di `localStorage` dengan kunci `kira-world-1`. Versi skema data saat ini adalah **3**. Angka ini terpisah dari `versionCode` Android.

1. `initial()` menyiapkan empat karakter awal. Jika tersedia, data simpanan menggantikan kondisi awal.
2. `upgrade()` memindahkan isi `hold` ke tangan kanan, menambahkan Nia dan Raka, serta menyiapkan stok, barang, dan enam koin. Data versi 2 melewati langkah ini.
3. Migrasi 2 ke 3 menambah 12 teman dan empat benda tanpa mengganti inventaris lama. Urutan ID karakter harus tetap sama.
4. `save()` menulis progres. Jika penulisan gagal, game memberi tahu pemain bahwa perubahan hanya tersimpan sementara.

Pertahankan migrasi bertahap saat memperbarui skema. Mengubah angka pada pemeriksaan awal saja bisa membuat karakter dan barang ditambahkan dua kali. Uji data lama, permainan baru, dan dua kali muat ulang. Pertahankan origin WebView dan kunci penyimpanan agar data lama tetap terbaca.

## Pengujian dan build

Jalankan dari root repo dengan Node.js 20, JDK 17, Android SDK 35, Build Tools 34.0.0, dan Gradle 8.9.

```sh
npm install --no-save playwright@1.56.1
npx playwright install chromium
node tests/play.cjs
node tests/screen.cjs
node tests/village.cjs
node tests/welcome.cjs
node tests/levels.cjs
node tests/scroll.cjs
node tests/art.cjs
node tests/bath.cjs
gradle --no-daemon :app:assembleDebug :app:lintDebug
```

- [play.cjs](tests/play.cjs) menguji interaksi sentuh, transaksi, resep, penataan studio, dan pemulihan progres.
- [screen.cjs](tests/screen.cjs) memeriksa proporsi latar, batas layar, gerak karakter, dan operan bola.
- `village.cjs` menguji migrasi versi 2, pembatalan, drag melalui peta, perpindahan rumah, dan pilihan teman.
- `art.cjs` memeriksa pembuka, logo, rasio lima latar baru dan kontrol yang sesuai dengan ilustrasi.
- Untuk verifikasi di perangkat, buka APK tanpa jaringan, pindah lokasi sambil membawa barang, tutup dan buka kembali game, lalu periksa posisi barang dan fungsi tombol Kembali.

## Pembaruan aplikasi

Layanan `kira-updates.service` menggunakan `tools/updates.py` dan pembaca GitHub lokal `/FD/kira-tools/access.py`. Endpoint LAN `http://192.168.1.26:8105/kira/version` hanya mengirim angka versi. Cache sukses 5 menit, gagal 30 detik. Hanya rilis stabil bertag vX.Y.Z dengan aset Kira-World-X.Y.Z-release.apk yang masuk daftar. Artefak Actions tidak dianggap rilis.

Android membandingkan angka tiap komponen dengan versi terpasang. URL unduhan dibentuk dari alamat GitHub tetap dan tag tervalidasi. Browser menangani login. Aplikasi tidak memasang APK otomatis. Versi uji memiliki ID paket terpisah. Perbarui versi di welcome.js bersama app/build.gradle.

## Rilis Android

Workflow **Kira World APK** menjalankan tes, lint, build debug, dan penandatanganan APK pada setiap push serta Run workflow. Push ke `main`, `master`, atau tag versi `vX.Y.Z` menghasilkan rilis stabil. Cabang lain dan tag nonversi menghasilkan prarilis. Run manual mengikuti ref yang dipilih.

Versi di `app/build.gradle` adalah batas bawah. Runner menaikkan patch jika versi tersebut sudah terbit, menaikkan versionCode, dan menyelaraskan versi di `welcome.js`. Perubahan ini hanya terjadi di runner. Tidak ada commit versi otomatis. Gunakan Run workflow untuk rilis baru dari commit yang sama. Re-run pada run yang sama melanjutkan draft atau mempertahankan rilis yang sudah terbit.

APK bernama `Kira-World-X.Y.Z-release.apk` tersedia di [GitHub Releases](https://github.com/gabink19/kira-world/releases) setelah pemeriksaan selesai. Artefak Actions tetap tersedia. Layanan update mini server mengabaikan draft dan prarilis.

Untuk pembaruan, gunakan keystore rilis sebelumnya agar APK bisa dipasang di atas versi lama. Jika belum pernah membuat kunci rilis, buat `release.jks` melalui [Keystore Generator Mini Server](http://192.168.1.26/keystore), simpan cadangan aman, lalu siapkan empat GitHub Actions Secrets berikut.

- `SIGNING_KEYSTORE_BASE64`
- `SIGNING_STORE_PASSWORD`
- `SIGNING_KEY_ALIAS`
- `SIGNING_KEY_PASSWORD`

Jangan masukkan kunci atau nilai rahasia ke Git. Uji pembaruan tanpa mencopot aplikasi karena pencopotan menghapus progres lokal.
