# Kira World

Game rumah boneka offline bertema Indonesia untuk Android 8.0 ke atas dengan Android System WebView yang mutakhir. Versi 0.3.0 menghadirkan enam teman, kucing Oyen, tiga ruangan rumah, pasar pagi, pantai, dan Studio Kira. Tidak ada pembayaran uang sungguhan.

## Layar dan kamera

Permainan mengisi layar mendatar. Kamera mempertahankan proporsi ruangan. Sebagian sisi ruangan bisa berada di luar layar. Geser latar untuk melihatnya. Gunakan kaca pembesar untuk memperbesar atau mengembalikan tampilan. Tombol panah selalu bisa dipakai untuk pindah lokasi.

## Cara bermain

- Ketuk lantai untuk menggerakkan karakter aktif. Seret karakter ke temannya untuk menyapa. Ketuk bola yang sedang dipegang untuk melemparkannya ke teman yang tangannya kosong.
- Di Studio Kira, buka ikon rumah di bawah dan gunakan panah di daftar perabot untuk melihat pilihan berikutnya. Tarik sofa, karpet, rak, tempat tidur, atau lukisan ke ruangan. Ketuk untuk mengubah warna. Seret teman ke sofa atau kasur. Barang yang ditempatkan di rak ikut berpindah bersama rak.

- Geser latar atau gunakan peta. Untuk membawa teman atau barang, tahan di tepi kiri atau kanan di bagian tengah layar sampai lokasi berganti, lalu lepaskan di tujuan.
- Ketuk tombol teman dan seret wajahnya ke lokasi. Ketuk karakter untuk memilih ekspresi, menari, atau mengubah penampilan. Seret ke sofa, bangku, atau tempat tidur. Ketuk lagi untuk berdiri.
- Seret barang ke salah satu tangan. Ambil kembali dari tangan untuk mengoper ke teman. Arahkan makanan matang ke mulut. Beri ikan kepada Oyen atau ketuk Oyen agar ia mendekat.
- Buka lemari lalu seret pakaian ke badan. Pakaian lama kembali ke slot asal. Arahkan caping atau peci ke kepala. Seret barang ke tas untuk menyimpannya dan tarik keluar dari tas untuk memakainya.
- Ketuk ikon rumah di bawah untuk menambah meja, bangku, lampu, bantal, dan bunga. Letakkan makanan di meja, pindahkan mejanya, atau ketuk lampu. Ketuk gitar untuk memainkan nada.
- Di pantai, arahkan pancing ke laut. Ketuk pelampung saat bergerak untuk menarik ikan. Gabungkan dua kerang untuk membuat gelang. Seret gelang ke teman atau kasir.
- Di pasar, buka lapak dan seret belanjaan ke luar. Setiap barang berharga satu koin. Seret ikan, gelang, atau masakan ke mesin kasir untuk mendapat 3, 4, atau 5 koin.
- Di dapur, buka kulkas dan seret dua bahan ke wajan. Gunakan tanda panah melingkar untuk mengisi slot kosong. Ketuk buku untuk melihat resep. Ketuk bahan pertama di wajan untuk mengambilnya kembali.
- Progres tersimpan di perangkat. Pasang pembaruan di atas APK rilis sebelumnya tanpa menghapus aplikasi. Atur ulang melalui menu bantuan akan menghapus progres.

| Hidangan | Bahan permainan |
| --- | --- |
| Nasi goreng | Nasi + telur |
| Mi goreng | Mi + telur |
| Sayur bening | Sawi + telur |
| Kolak pisang | Pisang + gula aren |
| Nasi ikan | Nasi + ikan |
| Rujak | Semangka + gula aren |

## Uji dan build

Buka `app/src/main/assets/index.html` di Chromium untuk pratinjau. Konten yang sama dimuat oleh WebView dari aset APK. Aplikasi tidak meminta izin internet.

Jalankan dari direktori proyek dengan Node.js 20, JDK 17, Android SDK 35, dan Gradle 8.9.

```sh
npm install --no-save playwright@1.56.1
npx playwright install chromium
node tests/play.cjs
node tests/screen.cjs
gradle --no-daemon :app:assembleDebug :app:lintDebug
```

Workflow **Kira World APK** menjalankan pengujian dan mengunggah artefak **Kira-World-debug** saat push ke main atau master. Unduh artefak dari tab Actions lalu ekstrak APK. Build debug dari komputer berbeda bisa memakai kunci berbeda. Jika Android menolak pembaruan karena tanda tangan berbeda, menghapus aplikasi lama akan menghapus progres lokalnya.

Untuk rilis, buat `release.jks` di [Keystore Generator Mini Server](http://192.168.1.26/keystore). Simpan cadangan keystore di tempat aman. Siapkan empat GitHub Actions Secrets pada repositori.

- `SIGNING_KEYSTORE_BASE64`
- `SIGNING_STORE_PASSWORD`
- `SIGNING_KEY_ALIAS`
- `SIGNING_KEY_PASSWORD`

Tag versi berawalan `v` memicu build APK bertanda tangan dan mengunggah artefak **Kira-World-release**. Jangan masukkan keystore, kredensial, atau berkas konfigurasi pribadi ke Git.
