# MyCare, konsep prototipe

Prototipe interaktif untuk IBCC 2026: aplikasi pasien MyCare yang diperluas dengan perjalanan perawatan kanker dari awal sampai selesai.

> Konsep prototipe IBCC 2026. Bukan aplikasi resmi Mayapada. Semua orang dan data di dalamnya fiktif.

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
npm install
npm run dev      # http://localhost:5173
```

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server lokal dengan pembaruan langsung |
| `npm run build` | Cek tipe, lalu buat file statis di `dist/` |
| `npm run preview` | Buka hasil build di http://localhost:4173 |
| `npm test` | Tes jam perawatan, isi teks, dan peta |
| `npm run media` | Buat ulang video dan gambar panduan dari layar asli, saat `npm run dev` jalan |
| `npm run e2e` | Tes alur di browser, memakai Chrome yang terpasang (`PW_CHANNEL=msedge` untuk Edge) |

## Logo

Logo di `public/brand/` dipotong apa adanya dari tangkapan layar MyCare di App Store, jadi resolusinya kecil (188 x 56 piksel). Untuk layar besar, ganti dengan file asli bernama sama, lalu jalankan ulang `npm run dev`. File `.svg` dipakai lebih dulu daripada `.png`.

- `mayapada-logo` (hanya di atas putih)
- `mycare-app` (ikon aplikasi, dipakai di header biru)

## Deploy

Hasil build adalah situs statis. Di Vercel atau Netlify: hubungkan repositori, perintah build `npm run build`, folder hasil `dist`. `vercel.json` dan `public/_redirects` sudah mengatur tautan langsung seperti `/demo/5`. Halaman ditandai `noindex`.

## Mempresentasikan

1. Buka halaman awal, klik **Mulai demo**. Tur berisi sepuluh adegan, sekitar tiga menit jika diputar otomatis.
2. Panah kiri dan kanan untuk berpindah, Escape untuk keluar dan memakai aplikasi dari keadaan yang sama.
3. Setiap adegan punya tautan sendiri, misalnya `/demo/5` untuk peta. Aman dimuat ulang.
4. Di luar tur, panel **Kendali demo** bisa mengganti peran, memajukan waktu, melompat ke bagian tertentu, dan membuka keadaan saat ada kendala.
5. **Reset demo** ada di panel dan di Profil.

| Adegan | Pertanyaan |
|---|---|
| 1 | Apakah saya perlu periksa? |
| 2 | Harus mulai dari mana? |
| 3 | Apakah berkas saya benar? |
| 4 | Apa pilihan saya? |
| 5 | Haruskah saya ke Jakarta? |
| 6 | Bagaimana biayanya? |
| 7 | Bisakah anak saya membantu? (dua HP berdampingan mulai lebar 1180 px) |
| 8 | Saya tidak bisa datang. |
| 9 | Siapa yang memperhatikan semua ini? |
| 10 | Setelah selesai, lalu apa? |

Alurnya mengikuti satu keluarga: Maya mencoba Kenal Dulu, bercerita kepada bibinya Rina, lalu kita ikut Rina sampai perawatannya selesai. Halaman awal juga membuka setiap bagian secara langsung.

Di bawahnya ada panduan untuk pasien dan keluarga: video 48 detik tanpa suara (Indonesia dan Inggris), gambaran umum, cara pakai, dan daftar fitur. Teks video berasal dari `src/data/copy/guide.ts`. Jika teks atau tampilan layar berubah, jalankan `npm run media`.

## Fitur MyCare yang dipertahankan

Medical Check Up dengan pilihan rumah sakit, Cari Dokter, Buat Janji, Layanan Lain, Artikel dan Tips, Pantau Kesehatan, Hitung BMI, Poin Rewards, Panggilan Darurat, Riwayat, dan Profil. Tata letak, ikon dua warna, kartu, dan huruf mengikuti tangkapan layar aplikasi yang sekarang.

## Yang disimulasikan

Tidak ada server, analitik, login, panggilan, pesan, pembayaran, unggahan, atau AI sungguhan. Balasan Ayu, draf AI, rapat dokter, dan persetujuan penjamin biaya adalah skrip. Jawaban hanya tersimpan di `localStorage` browser. Teks kesehatan adalah contoh dan harus disetujui dokter. Biaya selalu tertulis "Diisi Mayapada".

## Struktur

```
src/core/       jam perawatan, daftar kejadian, langkah berikutnya, penyimpanan
src/data/       teks dua bahasa, tempat, orang
src/features/   layar, dikelompokkan per bagian perjalanan
src/ui/         komponen bersama
src/app/        rute, bingkai HP, panel demo
```

Semua layar membaca satu daftar kejadian (`src/core/clock.ts`). Hari, pemegang kasus, stempel, pemberitahuan, tampilan keluarga, dan meja navigator dihitung dari sana, tidak disimpan terpisah.

## Keputusan yang diambil

- **Kejadian tambahan.** Selain yang ada di brief, ada `papersSent`, `testDay`, `resultDiscussed`, `slotBooked`, `delayed`, `resolved`, `hospitalChanged` dan `secondOpinion`. Dengan begitu kendala dan pemesanan juga tercatat di jam yang sama.
- **Pembicaraan dengan dokter** adalah kejadian tersendiri di hari diagnosis dipastikan. Hasil baru terbuka setelahnya.
- **Memilih jadwal lain** menggeser hari perawatan pertama ke tanggal yang dipilih.
- **Bayar sendiri** melewati langkah persetujuan. Cara bayar dikunci setelah rencana biaya dilihat.
- **Poin** hanya untuk layanan umum. Begitu Passport terbuka, poin pindah dari beranda ke Profil.
- **Hitung BMI** hanya menampilkan angka, tanpa penilaian, dan tidak menyimpannya.
- **Harga paket** tetap "Diisi Mayapada", karena harga di tangkapan layar berlaku sampai Desember 2024.
- **Riwayat** menandai hasil sebagai tersimpan dan punya jalan untuk melaporkan hasil yang tidak muncul. Ini menjawab ulasan pengguna di App Store.
- **Hari 0** adalah Senin, 4 Januari 2027. Kunjungan contoh tidak jatuh di hari Minggu.
- **Siti** selesai di hari 180, karena brief tidak menentukan harinya. Maya memakai alur yang sama di Jakarta Selatan jika ia membuka Passport.
- **Warna tombol** memakai `#00843F`. Teks putih di atas `#00A651` hanya 3,2:1, di bawah batas WCAG AA.
- **Lompat waktu** di dalam layar pasien memakai garis putus-putus dan label "Waktu simulasi", supaya tidak dikira bagian dari aplikasi.
- **TypeScript 6**, bukan 7, karena versi 7 gagal di folder Windows dengan jalur sangat panjang.
- Penerapan offline berarti aplikasi tetap jalan setelah dimuat. Memuat ulang tanpa internet tidak didukung.
