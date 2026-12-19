# Ruang Evaluasi Komisaris (prototipe tugas kelas)

Aplikasi web untuk konsultan family business, pemegang saham keluarga, dan dewan komisaris.

**Coba aplikasinya:** https://final-project2026.vercel.app (cadangan: https://claude.ai/artifact/VVqKqaSzNyaRYcc7wmvuvE)

**Panduan penggunaan (PDF):** [docs/Panduan-Penggunaan.pdf](docs/Panduan-Penggunaan.pdf)

## Dokumen tugas
- [Panduan Penggunaan (PDF, 29 halaman, dengan diagram alur dan tangkapan layar)](docs/Panduan-Penggunaan.pdf)
- [Langkah 1: Tulis Masalahmu](docs/langkah-1-tulis-masalah.md)
- [5 alternatif solusi, tabel perbandingan, dan alasan memilih 2+4](docs/alternatif-solusi.md)

## Struktur kode
- `public/`: tampilan web (HTML, CSS, JS, pembuat PDF)
- `api/main.js` dan `lib/`: fungsi server untuk Vercel (login, penyimpanan, ringkasan)
- `docs/panduan-sumber/`: sumber HTML, diagram, dan tangkapan layar panduan PDF
- `artifact/`: versi yang berjalan sebagai artifact Claude (build: `node artifact/build.mjs`, hasil di `artifact/dist/index.html`)

## Akun demo (kata sandi semua akun: Komisaris2026)
| Nama pengguna | Peran |
|---|---|
| konsultan | Konsultan / Fasilitator |
| hendra | Bapak Hendra Wijaya, Komisaris Independen |
| ratna | Ibu Ratna Santoso, Komisaris dari Keluarga |
| andi, bunga, citra | Pemegang Saham |

## Alur
1. Komisaris mengisi penilaian diri lebih dulu.
2. Pemegang saham menyelesaikan modul persiapan, lalu menilai tiap komisaris dengan pertanyaan yang sama (nilai 1-5 + penjelasan ketik).
3. Konsultan melihat ringkasan perbandingan dan rekomendasi, membagikannya, membuka panduan sesi tatap muka, dan mengunduh laporan PDF.
4. Konsultan bisa mengisi data contoh atau mengosongkan data untuk demo.

## Penyimpanan
Vercel Blob dengan akses privat (OIDC lewat BLOB_STORE_ID, atau token lama BLOB_READ_WRITE_TOKEN). Tanpa token, data disimpan di folder .data (uji lokal).
Di Vercel tanpa token, data disimpan sementara di /tmp server (bisa hilang). Untuk penyimpanan tetap: buka proyek di Vercel > Storage > Create Database > Blob, pilih akses **Private**, hubungkan ke proyek, lalu deploy ulang.
Sesi: cookie HttpOnly bertanda tangan HMAC, 8 jam. PDF dibuat di peramban (jsPDF dari CDN jsdelivr).

## Jalankan lokal
npm install && node devserver.js  -> http://localhost:3000

Catatan: isi pertanyaan, aturan rekomendasi, dan panduan perlu ditinjau praktisi tata kelola sebelum dipakai klien nyata.
