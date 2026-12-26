# Kira World — Panduan proyek

Kira World adalah game rumah boneka Android bertema Indonesia. Pemain bebas memindahkan 20 karakter dan barang antarlokasi, merawat Oyen, memasak, berdagang, dan menata Studio Kira. Seluruh permainan berjalan offline. Koin hanya berlaku di dalam game.

Dokumen ini mengacu pada pengembangan lokal v0.13.0 di `/FD/kira-world`. Lihat [README](README.md) untuk kontrol dan resep, serta [ART](ART.md) untuk detail ilustrasi tiap lokasi.

| Konfigurasi | Nilai |
| --- | --- |
| ID aplikasi | `id.gabink.kiraworld` |
| Versi APK | `0.13.0` dengan `versionCode 17` |
| Android | Minimum 8.0 (API 26), target dan compile SDK 35 |
| Tampilan | WebView layar penuh, orientasi `sensorLandscape` |
| Karakter | Kiki, Rara, Kira, Bima, Ayu, Danu, Nia, Raka dan 12 teman di `nusantara.js` |

## Alur aplikasi

[MainActivity.java](app/src/main/java/id/gabink/kiraworld/MainActivity.java) membuka `https://kira.invalid/index.html`. WebView mencegat permintaan ke alamat internal ini dan membaca berkas langsung dari APK. [Manifest](app/src/main/AndroidManifest.xml) meminta izin internet untuk memeriksa dan mengunduh APK serta REQUEST_INSTALL_PACKAGES untuk membuka pemasang Android. Tombol Kembali memanggil `window.goBack()`. Jika game tidak menangani aksi tersebut, Android menutup layar permainan.

**Saat menambah aset**, simpan langsung di [app/src/main/assets](app/src/main/assets/) dengan nama dasar berupa huruf kecil a–z dan ekstensi `html`, `css`, `js`, `png`, atau `svg`. Misalnya, `taman.png` bisa dimuat, sedangkan `taman-2.png` menghasilkan 404 di WebView. Pratinjau Chromium dari berkas lokal tidak menjalankan filter ini.

### Peta kode

[index.html](app/src/main/assets/index.html) memuat skrip sesuai urutan berikut. Skrip berbagi fungsi dan variabel global.

| Berkas | Bagian yang diubah |
| --- | --- |
| [art.js](app/src/main/assets/art.js) | Palet warna dan fungsi gambar SVG |
| [items.js](app/src/main/assets/items.js) | Ilustrasi barang dan makanan |
| `nusantara.js` | Data dan kostum 12 karakter tambahan |
| `homes.js` | Urutan kartu peta dan rute geser per lokasi |
| [camera.js](app/src/main/assets/camera.js) | Pergeseran dan pembesaran latar, konversi koordinat |
| [motion.js](app/src/main/assets/motion.js) | Gerak karakter dan barang |
| `audio.js` | Musik Web Audio, efek dan siaran TV |
| `playground.js` | Tantangan, aktivitas ruangan dan antar barang |
| `welcome.js` | Splash, ikon tujuan, kartu ruangan dan versi |
| `playthings.js` | Perlengkapan mandi, mainan dan efeknya |
| [interiors.js](app/src/main/assets/interiors.js) | Bingkai dan lantai bersama, lokasi 14 pintu atau laci, animasi dan letak rak |
| [chat.js](app/src/main/assets/chat.js) | Balon percakapan, giliran bicara, petunjuk per lokasi dan reaksi |
| `seating.js` | Permukaan duduk, posisi kosong dan pemulihan pose |
| `explore.js`, `explore.css` | Permainan per ruangan, resep bergambar, ide main dan stiker |
| `models.js` | Kunci, nama dan ilustrasi mainan rakitan |
| `realms.js`, `realms.css` | Delapan dunia, bengkel, interaksi lingkungan dan renang |
| `atlas.js`, `atlas.css` | Peta interaktif, ikon SVG, pencarian karakter dan pilihan ruangan |
| `vehicles.js`, `vehicles.css` | Kendaraan SVG, garasi, balapan dan tugas proyek |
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
| 8 | Teras kunang-kunang | `siang.png` / `teras.png` | Kunang-kunang, lentera |
| 9 | Kebun atas | `kebun.png` | Pisang dan kelapa |
| 10 | Kamar mandi | `mandi.png` | Bak, pancuran, wastafel dan delapan benda di lemari |
| 11 | Kedai Roti | `kedai.png` | Seret pisang dan telur ke oven, ambil roti dan layani teman |
| 12 | Warung Teh | `warung.png` | Teh dan klepon |
| 13 | Rumah Anggrek | `bunga.png` | Penyiram dan pot |
| 14 | Balai Gamelan | `gamelan.png` | Gong dan kendang |
| 15 | Studio Foto | `foto.png` | Kamera dan mahkota |
| 16 | Ruang Lukis | `lukis.png` | Palet dan lukisan |
| 17 | Dermaga | `dermaga.png` | Ikan dan pancing |
| 18 | Kios Es | `eskrim.png` | Es dan kelapa |
| 19 | Kota Masa Depan | `jelajah.png` kiri atas | Taksi terbang |
| 20 | Kolam Renang | `jelajah.png` kanan atas | Air, seluncuran, kursi |
| 21 | Stasiun Bulan | `jelajah.png` kiri bawah | Roket |
| 22 | Hutan Peri | `jelajah.png` kanan bawah | Kupu-kupu |
| 23 | Akuarium | `pesona.png` kiri atas | Pakan ikan |
| 24 | Istana Mawar | `pesona.png` kanan atas | Takhta |
| 25 | Desa Salju | `pesona.png` kiri bawah | Salju |
| 26 | Lembah Dino | `pesona.png` kanan bawah | Telur |

### Dunia kendaraan 0.13.0

`installVehicles()` menambah rute tunggal 27 dan 28 setelah `installWorlds()`. Kedua rute memakai atlas `mesin.png`. Tombol mobil membuka `vehicleMap()` dari kedua peta, termasuk saat menyeret teman atau barang. Lima mode umum memakai delapan gambar per ruangan dan 100 level per mode, total 14.500 level di 29 ruangan.

`tickRace()` menghitung posisi pemain, dua lawan, bintang dan kerucut berdasarkan waktu animasi. Ketuk jalur untuk berpindah. Waktu berhenti saat jeda atau halaman tersembunyi. Menutup panel membatalkan animasi. `siteTasks` berisi urutan posisi, aksi dan jumlah ketukan tiap alat berat. `drawWork()` menggambar perubahan muatan serta hasil kerja. Data opsional `car`, `bestStars` dan `built` disimpan dalam skema 4. Balapan atau tugas yang ditutup di tengah jalan bisa dimulai lagi dari awal.

Uji dengan `node tests/vehicles.cjs` untuk area sentuh di tiga ukuran layar, pemilihan mobil, perpindahan jalur, jeda, finis, tombol Kembali, delapan tugas dan pemuatan ulang. Di Android, coba pula pindah aplikasi saat balapan dan buka kembali dari latar belakang. Versi pengembangan menjadi rilis setelah [APK terbit di GitHub](https://github.com/gabink19/kira-world/releases).

### Navigasi peta 0.12.0

Peta menggunakan `kampung.png` dan `pulau.png`. Posisi pusat enam area utama di `homes.js` dan delapan area tambahan di `worldList()` menggunakan persentase viewport yang sama dengan gambar. Pergeseran horizontal minimal 12% lebar layar membuka atau menutup peta kedua. Saat menyeret benda, `mapTarget()` menangani perpindahan antarpeta. `followFriend()` membuka lokasi karakter tanpa mengubah posisinya. Waktu mengikuti `state.night` yang tersimpan. Skema simpanan tetap 4.

### Dunia baru 0.11.0

`installWorlds()` menambah delapan rute mandiri setelah 19 ruangan lama. Setiap dunia memakai satu kuadran atlas. Puzzle dan latar ruangan memakai kuadran yang sama. `visitedRealms` di skema 4 menandai ruangan yang sudah menerima mainan awal agar barang tidak digandakan saat masuk kembali.

Kunci `kitT_I_M_F` menyimpan indeks tema, model, gerakan dan efek. Katalog lama berisi 58 entri toys serta delapan pakaian. Bengkel menambah 8 × 16 × 8 × 7 kombinasi yang dibentuk saat ditampilkan. Delapan model kedua tiap tema memakai motif delapan model pertama pada suvenir. Pertahankan urutan indeks demi inventaris lama.

Pose `swim` menyimpan tujuan akhir, termasuk koreksi tinggi untuk Kiki. Animasi memakai koordinat relatif terhadap world. Seret teman ke kolam, ketuk air, lalu uji ulang setelah zoom dan muat ulang.

### Batas lokasi

Sejak 0.8.0, enam entri `landmarks` di homes.js menentukan urutan kartu dan rute. Setiap ID muncul sekali. `adjacent()` mengembalikan null di ujung. Kamera membatasi posisi saat digeser, diperbesar, diubah ukurannya atau saat pemain membawa benda. Peta tetap bisa memindahkan teman dan barang lintas lokasi. Uji dua arah dan batas luar lewat tests/scroll.cjs, lalu uji membawa benda lewat tests/village.cjs. Versi 0.7.0 sudah terbit sebelum pemisahan lokasi.

### Peta dan perpindahan ruang 0.8.1

Rilis 0.8.0 memisahkan enam lokasi. Pada versi lokal 0.8.1, `camera.warm()` memuat paling banyak dua latar tetangga, tanpa melintasi batas lokasi. Posisi gambar mengikuti piksel fisik. Lapisan `.previewScene` menerima filter yang sama dengan `#scene` dan tidak mengubah warna aktor. Latar ID 8 mengikuti pilihan waktu pemain.

Jalankan `KIRA_CAPTURE=1 node tests/interiors.cjs` untuk memeriksa 13 sambungan, ketinggian lantai dan pencahayaan. Gunakan `node tests/welcome.cjs` untuk menguji pemuatan aset dan tombol peta pada empat ukuran layar. Pada perangkat, uji geser perlahan, zoom, ganti waktu dan lepaskan benda tepat di sambungan.

### Kedai dan progres

[Pengendali kedai](app/src/main/assets/bakery.js) memakai sumber seret `supply` untuk bahan bebas dan `baked` untuk isi oven. Tiga properti opsional pada skema 3 menyimpan isi oven (`oven`), ID pemesan (`customer`) dan jumlah pesanan selesai (`served`). Pesanan dibayar sekali saat pemesan memakan roti di kedai. ID lama tetap sama. Versi lokal menjadi rilis setelah [APK terbit](https://github.com/gabink19/kira-world/releases).

Kamera memakai ukuran layar dari `resize()` saat menghitung batas geser. Transfer lewat peta menghitung barang di atas perabot agar tujuan tetap memuat maksimal 18 benda.

**Saat menambah lokasi**, pertahankan ID lama karena progres menyimpan nomor lokasi. Tambahkan entri sejajar di `rooms`, `backgrounds`, dan `spots` dalam `game.js`. Perbarui rute di `homes.js`, musik di audio.js, dialog di chat.js dan aktivitas di playground.js. Latar ruangan memakai rasio 2:1. Ilustrasi peta memakai rasio sekitar 16:9. Uji batas kiri dan kanan setiap lokasi.

## Ruang, penyimpanan dan percakapan

- `sceneContent` menggambar bingkai dan lantai pada ruang aktif serta tetangganya. Ketika membawa barang, kamera berhenti 430 ms di batas ruang agar pelepasan lebih mudah.
- Daftar `storage` memuat 14 bagian yang dapat dibuka, termasuk tiga laci dapur. Untuk menambah laci, gunakan ID unik dan koordinat persen pada gambar asli. Pintu dan laci bergerak sebelum isi dapat disentuh. Pada perangkat yang meminta pengurangan gerak, isi langsung tampil.
- `upgrade()` menambah rak yang belum ada di simpanan lama. Slot kosong tetap kosong sampai pengguna memilih isi ulang. ID ruangan lama dan kunci progres dipertahankan.
- Dialog tidak menyerap sentuhan. Sentuhan berikutnya menghentikan percakapan. Karakter yang tidur tidak ikut berbicara. Uji dengan mengetuk karakter, mempertemukan dua teman, dan mengganti saluran TV.

## Aktivitas dan tempat duduk 0.10.0

`outings` memakai indeks ruangan. `trails` memberi enam pilihan rute tanpa mengunci langkah. `pastime` hanya hidup selama panel dibuka. `swipePlay` memakai pointer milik stage agar seret bahan, usapan dan bidikan tetap bekerja saat panel digambar ulang. `dishes` memakai bahan simulasi terpisah dari `state.pan` dan stok bebas.

Skema tetap 4. `stickers` mencatat penyelesaian per ruangan. `crafts` menyimpan desain terakhir per kegiatan. Benda hasil kreasi memakai `pattern` selama berada di ruangan. Tas, tangan dan rak hanya menyimpan jenis benda sehingga versi yang dikeluarkan dari sana memakai gambar standar. Jika ruangan penuh, stiker tetap diberikan.

`anchor` menyimpan jenis dudukan. `chair` menyimpan ID perabot lepas. Posisi pinggul mengikuti permukaan ditambah koreksi tinggi karakter. `restoreSeats` menerima simpanan lama tanpa anchor. Coba dudukkan Kiki dan Rara pada sofa yang sama, geser sofa, muat ulang dan rapikan sofa. Cek juga bangku rias, tikar, kursi pantai, bak dan kasur.

## Kompatibilitas progres

Game menyimpan JSON di `localStorage` dengan kunci `kira-world-1`. Versi skema data saat ini adalah **4**. Angka ini terpisah dari `versionCode` Android.

1. `initial()` menyiapkan empat karakter awal. Jika tersedia, data simpanan menggantikan kondisi awal.
2. `upgrade()` memindahkan isi `hold` ke tangan kanan, menambahkan Nia dan Raka, serta menyiapkan stok, barang, dan enam koin. Data versi 2 melewati langkah ini.
3. Migrasi 2 ke 3 menambah 12 teman dan empat benda tanpa mengganti inventaris lama. Urutan ID karakter harus tetap sama.
4. Migrasi 3 ke 4 menambahkan Kiki (ID 18) dan Rara (ID 19) di kamar tidur. Tab Sahabat menampilkan keduanya lebih dulu tanpa mengubah urutan data. Skala Kiki 77% berlaku saat tampil, diseret, disapa, dan diberi makanan.
5. `save()` menulis progres. Jika penulisan gagal, game memberi tahu pemain bahwa perubahan hanya tersimpan sementara.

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
node tests/interiors.cjs
node tests/bakery.cjs
node tests/explore.cjs
node tests/realms.cjs
node tests/atlas.cjs
node tests/vehicles.cjs
gradle --no-daemon :app:assembleDebug :app:lintDebug
```

- [atlas.cjs](tests/atlas.cjs) memeriksa area sentuh di tiga ukuran layar, perpindahan peta dengan geser, siang dan malam, pencarian teman dan seret lintas peta.
- [realms.cjs](tests/realms.cjs) memeriksa peta, perakitan, pertukaran, inventaris, perpindahan, berenang dan pemulihan. `levels.cjs` memvalidasi nama, gambar dan kunci kombinasi.
- [explore.cjs](tests/explore.cjs) memeriksa 19 aktivitas, enam menu, urutan salah, keluar bebas, stok, ukuran panel, posisi duduk dan pemulihan stiker.
- [bakery.cjs](tests/bakery.cjs) memeriksa seret langsung, ketuk, bahan ganda, muat ulang dan pembayaran. Uji juga dengan zoom dan pengurangan gerak di perangkat.
- [interiors.cjs](tests/interiors.cjs) memeriksa kartu tujuan, sapaan, reaksi TV, urutan membuka 14 tempat, penyimpanan laci dan tinggi lantai.
- [play.cjs](tests/play.cjs) menguji interaksi sentuh, transaksi, resep, penataan studio, dan pemulihan progres.
- [screen.cjs](tests/screen.cjs) memeriksa proporsi latar, batas layar, gerak karakter, dan operan bola.
- `village.cjs` menguji migrasi versi 2 dan 3, ukuran dan langkah Kiki, dialog kakak-adik, pembatalan, drag melalui peta, perpindahan rumah, dan pilihan teman.
- `art.cjs` memeriksa pembuka, logo, rasio lima latar baru dan kontrol yang sesuai dengan ilustrasi.
- `welcome.cjs` menguji progres unduhan, kegagalan jaringan, penundaan tawaran selama bermain dan persetujuan pemasangan melalui simulasi Android.
- Untuk verifikasi di perangkat, buka APK tanpa jaringan, pindah lokasi sambil membawa barang, tutup dan buka kembali game, lalu periksa posisi barang dan fungsi tombol Kembali.

## Pembaruan aplikasi

Sejak rilis 0.6.1, [Updates.java](app/src/main/java/id/gabink/kiraworld/Updates.java) memeriksa endpoint HTTPS `api.github.com/repos/gabink19/kira-world/releases/latest` tanpa token saat peta awal dibuka. Rilis dan aset harus dapat diakses publik. Aplikasi tidak memerlukan layanan LAN. Skrip lama di tools hanya untuk versi sebelumnya.

- Gunakan tag stabil `vX.Y.Z` dan aset `Kira-World-X.Y.Z-release.apk`. Aplikasi membatasi ukuran 128 MiB, memeriksa ukuran dan digest SHA-256 GitHub, ID paket, versionName, versionCode dan sertifikat penandatangan.
- Unduhan berjalan di thread terpisah selama aktivitas aktif. Progres muncul pada tombol peta. File lengkap dipindah ke cache privat secara atomik. Koneksi gagal dapat memakai APK valid yang sudah tersimpan. Android bisa membersihkan cache.
- Pilihan Pasang sekarang membuka pengaturan izin jika diperlukan. AndroidX FileProvider memberikan akses baca sementara ke APK untuk pemasang Android. Jika pengguna menolak, permainan tetap tersedia. Perbarui versi di welcome.js bersama app/build.gradle.
- Untuk tes perangkat, pasang rilis dengan updater, terbitkan versi lebih tinggi memakai kunci yang sama, lalu uji Nanti, mode pesawat setelah unduhan, izin ditolak, izin disetujui dan progres tersimpan. Pengujian Chromium memakai simulasi antarmuka Android dan tidak memasang APK.

## Rilis Android

Setiap permintaan perubahan dari Bang Gabink mencakup commit dan push ke `main` setelah pengujian dan pembaruan dokumentasi, kecuali ada instruksi khusus. Pantau Actions dan verifikasi APK rilis sesuai [aturan proyek](AGENTS.md).

Workflow **Kira World APK** menjalankan tes, lint, build debug, dan penandatanganan APK pada setiap push serta Run workflow. Push ke `main`, `master`, atau tag versi `vX.Y.Z` menghasilkan rilis stabil. Cabang lain dan tag nonversi menghasilkan prarilis. Run manual mengikuti ref yang dipilih.

Versi di `app/build.gradle` adalah batas bawah. Runner menaikkan patch jika versi tersebut sudah terbit, menaikkan versionCode, dan menyelaraskan versi di `welcome.js`. Perubahan ini hanya terjadi di runner. Tidak ada commit versi otomatis. Gunakan Run workflow untuk rilis baru dari commit yang sama. Re-run pada run yang sama melanjutkan draft atau mempertahankan rilis yang sudah terbit.

APK bernama `Kira-World-X.Y.Z-release.apk` tersedia di [GitHub Releases](https://github.com/gabink19/kira-world/releases) setelah pemeriksaan selesai. Artefak Actions tetap tersedia. Game hanya menawarkan rilis stabil dari repositori publik.

Untuk pembaruan, gunakan keystore rilis sebelumnya agar APK bisa dipasang di atas versi lama. Jika belum pernah membuat kunci rilis, buat `release.jks` melalui [Keystore Generator Mini Server](http://192.168.1.26/keystore), simpan cadangan aman, lalu siapkan empat GitHub Actions Secrets berikut.

- `SIGNING_KEYSTORE_BASE64`
- `SIGNING_STORE_PASSWORD`
- `SIGNING_KEY_ALIAS`
- `SIGNING_KEY_PASSWORD`

Jangan masukkan kunci atau nilai rahasia ke Git. Uji pembaruan tanpa mencopot aplikasi karena pencopotan menghapus progres lokal.
