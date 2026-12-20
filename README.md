# Kira World

Game rumah boneka Android berbahasa Indonesia. Versi awal ini berisi satu rumah dengan ruang keluarga, dapur, dan kamar tidur. Empat teman bisa bermain bersama. Permainan berjalan offline di Android 8 atau lebih baru dengan Android System WebView yang mutakhir.

## Cara bermain

- Ketuk peta atau panah di tepi layar untuk pindah ruangan. Tombol teman memanggil karakter ke ruangan saat ini.
- Seret karakter ke sofa atau tempat tidur. Ketuk karakter untuk mengganti ekspresi, rambut, warna kulit, atau pakaian.
- Ketuk lemari, pilih baju, lalu seret ke karakter. Ada delapan pilihan pakaian termasuk kebaya, batik, lurik, dan tenun.
- Ketuk rak di ruang keluarga untuk mengambil mainan. Seret mainan ke teman atau tas. Ketuk benda untuk menyimpannya atau merapikannya.
- Ambil bahan dari kulkas dan seret ke wajan satu per satu. Ketuk wajan untuk membaca resep. Seret hidangan matang ke teman.
- Progres tersimpan di perangkat. Menu bantuan menyediakan pilihan atur ulang dengan konfirmasi.

| Hidangan | Bahan permainan |
| --- | --- |
| Nasi goreng | Nasi + telur |
| Mi goreng | Mi + telur |
| Sayur bening | Sawi + telur |
| Kolak pisang | Pisang + gula aren |

## Uji dan build

Buka `app/src/main/assets/index.html` di Chromium untuk pratinjau. Konten yang sama dimuat oleh WebView dari aset APK. Aplikasi tidak meminta izin internet.

Jalankan dari direktori proyek dengan Node.js 20, JDK 17, Android SDK 35, dan Gradle 8.9.

```sh
npm install --no-save playwright@1.56.1
npx playwright install chromium
node tests/play.cjs
gradle --no-daemon :app:assembleDebug :app:lintDebug
```

Workflow **Kira World APK** menjalankan pengujian dan mengunggah artefak **Kira-World-debug** saat push ke main atau master. Unduh artefak dari tab Actions lalu ekstrak APK. Build debug dari komputer berbeda bisa memakai kunci berbeda. Jika Android menolak pembaruan karena tanda tangan berbeda, menghapus aplikasi lama akan menghapus progres lokalnya.

Untuk rilis, buat `release.jks` di [Keystore Generator Mini Server](http://192.168.1.26/keystore). Simpan cadangan keystore di tempat aman. Siapkan empat GitHub Actions Secrets pada repositori.

- `SIGNING_KEYSTORE_BASE64`
- `SIGNING_STORE_PASSWORD`
- `SIGNING_KEY_ALIAS`
- `SIGNING_KEY_PASSWORD`

Tag versi berawalan `v` memicu build APK bertanda tangan dan mengunggah artefak **Kira-World-release**. Jangan masukkan keystore, kredensial, atau berkas konfigurasi pribadi ke Git.
