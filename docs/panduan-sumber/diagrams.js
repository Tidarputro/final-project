import { flow } from './flow.js';
const $ = id => document.getElementById(id);

// 1. Alur umum (swimlane)
{
  const col = [145, 255, 365, 480, 604];
  const W = 96, LH = 104;
  const ly = i => 6 + i * LH;
  const nodes = [
    { id: 'k1', x: col[0], y: ly(0) + 28, w: W, h: 48, text: 'Mengisi\npenilaian diri', type: 'start', size: 10.5 },
    { id: 'p1', x: col[0], y: ly(1) + 28, w: W, h: 48, text: 'Menyelesaikan\nmodul persiapan', type: 'start', size: 10 },
    { id: 'c1', x: col[0], y: ly(2) + 28, w: W, h: 48, text: 'Memantau\nkemajuan', type: 'start', size: 10.5 },
    { id: 'p2', x: col[1], y: ly(1) + 28, w: W, h: 48, text: 'Menilai tiap\nkomisaris', size: 10.5 },
    { id: 'c2', x: col[2], y: ly(2) + 28, w: W, h: 48, text: 'Meninjau\nringkasan', size: 10.5 },
    { id: 'c3', x: col[3], y: ly(2) + 28, w: W, h: 48, text: 'Membagikan\nringkasan', size: 10.5 },
    { id: 'k4', x: col[3], y: ly(0) + 28, w: W, h: 48, text: 'Melihat\nringkasan diri', size: 10.5 },
    { id: 'p4', x: col[3], y: ly(1) + 28, w: W, h: 48, text: 'Melihat ringkasan\n(tanpa nama)', size: 10 },
    { id: 'c5', x: col[4], y: ly(2) + 28, w: W, h: 48, text: 'Panduan sesi\n+ unduh PDF', size: 10.5 },
    { id: 's', x: col[4], y: ly(0) + 22, w: W, h: 164, text: 'Sesi tatap\nmuka\nbersama\nkonsultan', type: 'end', size: 11.5 },
  ];
  const edges = [
    ['k1', 'p2', 'membuka', { f: 'r', t: 't', lx: 222, ly: 51, la: 'middle' }],
    ['p1', 'p2', '', { f: 'r', t: 'l' }],
    ['p2', 'c2', '', { f: 'r', t: 't' }],
    ['c1', 'c2', '', { f: 'r', t: 'l' }],
    ['c2', 'c3', '', { f: 'r', t: 'l' }],
    ['c3', 'p4', '', { f: 't', t: 'b' }],
    ['c3', 'k4', '', { f: 't', t: 'l', pts: [[480, ly(2) + 14], [422, ly(2) + 14], [422, ly(0) + 52]] }],
    ['k4', 's', '', { f: 'r', t: 'l' }],
    ['p4', 's', '', { f: 'r', t: 'l' }],
    ['c3', 'c5', '', { f: 'r', t: 'l' }],
    ['c5', 's', '', { f: 't', t: 'b' }],
  ];
  flow($('d1'), {
    w: 680, h: 3 * LH + 12, nodes, edges,
    lanes: [{ y: ly(0), h: LH, label: 'Komisaris' }, { y: ly(1), h: LH, label: 'Pemegang\nsaham' }, { y: ly(2), h: LH, label: 'Konsultan' }],
  });
}

// 2. Masuk
flow($('d2'), {
  w: 680, h: 470,
  nodes: [
    { id: 'a', x: 260, y: 8, w: 280, h: 40, text: 'Buka final-project2026.vercel.app', type: 'start' },
    { id: 'b', x: 260, y: 76, w: 280, h: 48, text: 'Isi nama pengguna dan kata sandi\n(atau klik "Pakai" pada akun demo)' },
    { id: 'c', x: 260, y: 152, w: 280, h: 38, text: 'Klik tombol Masuk' },
    { id: 'd', x: 260, y: 214, w: 180, h: 76, text: 'Data benar?', type: 'decision' },
    { id: 'e', x: 530, y: 228, w: 230, h: 48, text: 'Pesan: "Nama pengguna atau\nkata sandi belum tepat."', type: 'warn' },
    { id: 'f', x: 260, y: 318, w: 180, h: 70, text: 'Peran akun?', type: 'decision' },
    { id: 'g1', x: 100, y: 418, w: 170, h: 42, text: 'Dasbor konsultan', type: 'end' },
    { id: 'g2', x: 290, y: 418, w: 170, h: 42, text: 'Beranda komisaris', type: 'end' },
    { id: 'g3', x: 490, y: 418, w: 200, h: 42, text: 'Beranda pemegang saham', type: 'end' },
  ],
  edges: [
    ['a', 'b'], ['b', 'c'], ['c', 'd'],
    ['d', 'e', 'Tidak', { f: 'r', t: 'l' }],
    ['e', 'b', 'coba lagi', { f: 't', t: 'r', lx: 538, ly: 140, la: 'start' }],
    ['d', 'f', 'Ya', { f: 'b', t: 't' }],
    ['f', 'g1', 'konsultan', { f: 'l', t: 't', lx: 112, ly: 346, la: 'middle' }],
    ['f', 'g2', 'hendra / ratna', { f: 'b', t: 't', pts: [[260, 400], [290, 400]], lx: 300, ly: 400, la: 'start' }],
    ['f', 'g3', 'andi / bunga / citra', { f: 'r', t: 't', lx: 490, ly: 346, la: 'middle' }],
  ],
});

// 3. Komisaris
flow($('d3'), {
  w: 680, h: 690,
  nodes: [
    { id: 'a', x: 300, y: 8, w: 280, h: 40, text: 'Masuk sebagai hendra atau ratna', type: 'start' },
    { id: 'b', x: 300, y: 74, w: 280, h: 40, text: 'Beranda: klik "Mulai penilaian diri"' },
    { id: 'c', x: 300, y: 140, w: 300, h: 56, text: 'Isi nilai 1-5 dan penjelasan singkat\nuntuk 10 pernyataan, lalu jawab\n2 pertanyaan terbuka' },
    { id: 'd', x: 300, y: 222, w: 200, h: 74, text: 'Sudah selesai\nsemua?', type: 'decision' },
    { id: 'e', x: 570, y: 236, w: 190, h: 48, text: 'Klik "Simpan draf",\nlanjutkan nanti', type: 'wait' },
    { id: 'f', x: 300, y: 322, w: 300, h: 40, text: 'Klik "Kirim penilaian", lalu "Kirim"' },
    { id: 'g', x: 300, y: 388, w: 200, h: 74, text: 'Semua butir\nlengkap?', type: 'decision' },
    { id: 'h', x: 80, y: 402, w: 150, h: 48, text: 'Butir kurang\nditandai merah', type: 'warn' },
    { id: 'i', x: 300, y: 490, w: 320, h: 48, text: 'Penilaian terkunci dan tidak bisa diubah.\nPemegang saham kini bisa menilai.' },
    { id: 'j', x: 300, y: 564, w: 320, h: 40, text: 'Menunggu konsultan membagikan ringkasan', type: 'wait' },
    { id: 'k', x: 300, y: 632, w: 320, h: 44, text: 'Buka "Lihat ringkasan" tentang diri sendiri', type: 'end' },
  ],
  edges: [
    ['a', 'b'], ['b', 'c'], ['c', 'd'],
    ['d', 'e', 'Belum', { f: 'r', t: 'l' }],
    ['e', 'c', '', { f: 't', t: 'r', dash: true }],
    ['d', 'f', 'Ya'], ['f', 'g'],
    ['g', 'h', 'Tidak', { f: 'l', t: 'r' }],
    ['h', 'c', 'lengkapi', { f: 't', t: 'l', lx: 88, ly: 200, la: 'start' }],
    ['g', 'i', 'Ya'], ['i', 'j'], ['j', 'k'],
  ],
});

// 4. Pemegang saham
flow($('d4'), {
  w: 680, h: 790,
  nodes: [
    { id: 'a', x: 300, y: 8, w: 300, h: 40, text: 'Masuk sebagai andi, bunga, atau citra', type: 'start' },
    { id: 'b', x: 300, y: 74, w: 300, h: 48, text: 'Klik "Mulai belajar": baca modul\npersiapan (7 bagian + latihan singkat)' },
    { id: 'c', x: 300, y: 148, w: 300, h: 48, text: 'Centang pernyataan, lalu klik\n"Tandai selesai dan lanjut ke evaluasi"' },
    { id: 'd', x: 300, y: 222, w: 230, h: 86, text: 'Komisaris sudah\nmengirim penilaian\ndiri?', type: 'decision' },
    { id: 'e', x: 575, y: 241, w: 180, h: 48, text: 'Tombol "Belum dibuka".\nTunggu komisaris.', type: 'wait' },
    { id: 'f', x: 300, y: 334, w: 300, h: 40, text: 'Klik "Mulai evaluasi" untuk komisaris itu' },
    { id: 'g', x: 300, y: 400, w: 300, h: 56, text: 'Isi nilai 1-5 atau "Belum tahu" serta\ncontoh/harapan untuk tiap pernyataan\ndan 2 pertanyaan terbuka' },
    { id: 'h', x: 300, y: 482, w: 300, h: 48, text: 'Klik "Kirim penilaian" (bisa "Simpan\ndraf" dulu). Setelah terkirim, terkunci.' },
    { id: 'i', x: 300, y: 556, w: 230, h: 86, text: 'Masih ada komisaris\nyang belum\ndinilai?', type: 'decision' },
    { id: 'j', x: 300, y: 668, w: 300, h: 40, text: 'Menunggu konsultan membagikan ringkasan', type: 'wait' },
    { id: 'k', x: 300, y: 734, w: 340, h: 46, text: 'Lihat ringkasan kedua komisaris\n(nama penilai disamarkan) dan unduh PDF', type: 'end' },
  ],
  edges: [
    ['a', 'b'], ['b', 'c'], ['c', 'd'],
    ['d', 'e', 'Belum', { f: 'r', t: 'l' }],
    ['e', 'd', 'periksa lagi', { f: 't', t: 't', pts: [[575, 210], [300, 210]], dash: true, lx: 583, ly: 226, la: 'start' }],
    ['d', 'f', 'Ya'], ['f', 'g'], ['g', 'h'], ['h', 'i'],
    ['i', 'd', 'Ya', { f: 'l', t: 'l', pts: [[100, 599], [100, 265]], lx: 172, ly: 592, la: 'middle' }],
    ['i', 'j', 'Tidak'], ['j', 'k'],
  ],
});

// 5. Konsultan
flow($('d5'), {
  w: 680, h: 860,
  nodes: [
    { id: 'a', x: 280, y: 8, w: 260, h: 40, text: 'Masuk sebagai konsultan', type: 'start' },
    { id: 'b', x: 280, y: 72, w: 300, h: 40, text: 'Dasbor: pantau tabel kemajuan pengisian' },
    { id: 'c', x: 280, y: 136, w: 200, h: 70, text: 'Perlu data\ncontoh?', type: 'decision' },
    { id: 'c2', x: 560, y: 150, w: 180, h: 42, text: 'Klik "Isi data contoh"\nlalu konfirmasi', size: 11 },
    { id: 'd', x: 280, y: 232, w: 300, h: 40, text: 'Klik "Buka ringkasan"' },
    { id: 'e', x: 280, y: 296, w: 300, h: 48, text: 'Tinjau rata-rata, kekuatan, prioritas,\nrekomendasi, dan jawaban terbuka' },
    { id: 'f', x: 280, y: 368, w: 200, h: 74, text: 'Data lengkap\ndan siap?', type: 'decision' },
    { id: 'f2', x: 560, y: 384, w: 180, h: 42, text: 'Ingatkan peserta,\nlalu pantau lagi', type: 'wait', size: 11 },
    { id: 'g', x: 280, y: 468, w: 300, h: 48, text: 'Klik "Bagikan ringkasan ke peserta"\n(bisa ditarik kembali)' },
    { id: 'h', x: 280, y: 540, w: 300, h: 48, text: 'Buka "Panduan sesi tatap muka"\nper komisaris' },
    { id: 'i', x: 280, y: 612, w: 300, h: 40, text: 'Unduh laporan PDF (termasuk panduan)' },
    { id: 'j', x: 280, y: 676, w: 300, h: 40, text: 'Pimpin sesi tatap muka (±70 menit)' },
    { id: 'k', x: 280, y: 740, w: 200, h: 70, text: 'Ulangi demo\ndari awal?', type: 'decision' },
    { id: 'k2', x: 560, y: 754, w: 180, h: 42, text: 'Klik "Kosongkan data"\nlalu konfirmasi', type: 'warn', size: 11 },
    { id: 'z', x: 70, y: 754, w: 110, h: 42, text: 'Selesai', type: 'end' },
  ],
  edges: [
    ['a', 'b'], ['b', 'c'],
    ['c', 'c2', 'Ya', { f: 'r', t: 'l' }],
    ['c2', 'd', '', { f: 'b', t: 'r', pts: [[560, 252]] }],
    ['c', 'd', 'Tidak'], ['d', 'e'], ['e', 'f'],
    ['f', 'f2', 'Belum', { f: 'r', t: 'l' }],
    ['f2', 'b', '', { f: 't', t: 'r', pts: [[640, 384], [640, 92]], dash: true }],
    ['f', 'g', 'Ya'], ['g', 'h'], ['h', 'i'], ['i', 'j'], ['j', 'k'],
    ['k', 'k2', 'Ya', { f: 'r', t: 'l' }],
    ['k2', 'b', '', { f: 'b', t: 'r', pts: [[560, 835], [665, 835], [665, 92]], dash: true }],
    ['k', 'z', 'Tidak', { f: 'l', t: 'r', lx: 152, ly: 769, la: 'middle' }],
  ],
});

// 6. Aturan rekomendasi
flow($('d6'), {
  w: 680, h: 520,
  nodes: [
    { id: 'a', x: 200, y: 6, w: 320, h: 46, text: 'Butir yang punya nilai diri dan rata-rata\npemegang saham (Belum tahu tidak dihitung)', type: 'start', size: 11 },
    { id: 'd1', x: 200, y: 76, w: 210, h: 66, text: 'Selisih ≥ 1?', type: 'decision' },
    { id: 'd2', x: 200, y: 168, w: 210, h: 66, text: 'Selisih ≤ −1?', type: 'decision' },
    { id: 'd3', x: 200, y: 260, w: 210, h: 66, text: 'Keduanya ≥ 4?', type: 'decision' },
    { id: 'd4', x: 200, y: 352, w: 210, h: 66, text: 'Keduanya < 3,5?', type: 'decision' },
    { id: 't1', x: 500, y: 88, w: 220, h: 42, text: 'Persepsi berbeda', type: 'tag2' },
    { id: 't2', x: 500, y: 180, w: 220, h: 42, text: 'Kontribusi belum disadari', type: 'tag' },
    { id: 't3', x: 500, y: 272, w: 220, h: 42, text: 'Kekuatan', type: 'tag' },
    { id: 't4', x: 500, y: 364, w: 220, h: 42, text: 'Area pengembangan bersama', type: 'tag2' },
    { id: 't5', x: 200, y: 446, w: 210, h: 42, text: 'Selaras', type: 'tag' },
  ],
  edges: [
    ['a', 'd1'],
    ['d1', 't1', 'Ya', { f: 'r', t: 'l' }], ['d1', 'd2', 'Tidak'],
    ['d2', 't2', 'Ya', { f: 'r', t: 'l' }], ['d2', 'd3', 'Tidak'],
    ['d3', 't3', 'Ya', { f: 'r', t: 'l' }], ['d3', 'd4', 'Tidak'],
    ['d4', 't4', 'Ya', { f: 'r', t: 'l' }], ['d4', 't5', 'Tidak'],
  ],
});

// 7. Ekspor PDF
flow($('d7'), {
  w: 680, h: 560,
  nodes: [
    { id: 'a', x: 280, y: 8, w: 340, h: 46, text: 'Klik "Unduh laporan PDF" di halaman\nRingkasan atau Panduan sesi', type: 'start' },
    { id: 'b', x: 280, y: 80, w: 340, h: 48, text: 'Peramban memuat pustaka jsPDF\ndari cdn.jsdelivr.net' },
    { id: 'c', x: 280, y: 154, w: 200, h: 70, text: 'Berhasil\ndimuat?', type: 'decision' },
    { id: 'c2', x: 560, y: 165, w: 200, h: 48, text: 'Pesan "PDF gagal dibuat".\nCoba lagi nanti.', type: 'warn' },
    { id: 'd', x: 280, y: 250, w: 340, h: 48, text: 'Laporan disusun langsung di peramban\n(tidak dikirim ke server lain)' },
    { id: 'e', x: 280, y: 324, w: 200, h: 70, text: 'Akun\nkonsultan?', type: 'decision' },
    { id: 'e2', x: 560, y: 335, w: 200, h: 48, text: 'Tambah halaman panduan\nsesi tiap komisaris' },
    { id: 'f', x: 280, y: 420, w: 340, h: 48, text: 'Berkas laporan-evaluasi-komisaris-\nTTTT-BB-HH.pdf diunduh' },
    { id: 'g', x: 280, y: 494, w: 300, h: 42, text: 'Muncul tulisan "PDF sudah diunduh."', type: 'end' },
  ],
  edges: [
    ['a', 'b'], ['b', 'c'],
    ['c', 'c2', 'Tidak', { f: 'r', t: 'l' }],
    ['c', 'd', 'Ya'], ['d', 'e'],
    ['e', 'e2', 'Ya', { f: 'r', t: 'l' }],
    ['e2', 'f', '', { f: 'b', t: 'r', pts: [[560, 444]] }],
    ['e', 'f', 'Tidak'], ['f', 'g'],
  ],
});

document.body.dataset.ready = '1';
