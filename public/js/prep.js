// Modul persiapan untuk pemegang saham (draf, perlu ditinjau praktisi tata kelola).

export const PREP_HTML = `
<nav class="toc" aria-label="Daftar isi">
  <a href="#m1" data-jump>1. Mengapa evaluasi</a>
  <a href="#m2" data-jump>2. Peran dewan komisaris</a>
  <a href="#m3" data-jump>3. Independen dan keluarga</a>
  <a href="#m4" data-jump>4. Pantas dan tidak pantas dinilai</a>
  <a href="#m5" data-jump>5. Cara memberi penilaian</a>
  <a href="#m6" data-jump>6. Contoh kalimat sopan</a>
  <a href="#m7" data-jump>7. Latihan singkat</a>
</nav>

<section class="card" id="m1">
  <h2>1. Mengapa evaluasi komisaris penting</h2>
  <p>Dewan komisaris mewakili kepentingan pemegang saham dalam mengawasi dan menasihati direksi. Evaluasi berkala membantu tiga hal:</p>
  <ul>
    <li>Komisaris mengetahui harapan keluarga pemegang saham secara jelas.</li>
    <li>Keluarga memahami kontribusi komisaris yang selama ini mungkin tidak terlihat.</li>
    <li>Kedua pihak menyepakati langkah perbaikan untuk tahun berikutnya.</li>
  </ul>
  <p class="lead"><b>Tujuan evaluasi ini adalah belajar dan memperbaiki bersama, bukan menghakimi.</b> Banyak komisaris adalah tokoh senior yang sudah lama mendampingi keluarga. Evaluasi yang baik justru menunjukkan rasa hormat, karena keluarga menganggap peran beliau penting.</p>
</section>

<section class="card" id="m2">
  <h2>2. Peran dewan komisaris</h2>
  <p>Undang-Undang No. 40 Tahun 2007 tentang Perseroan Terbatas (Pasal 108) menyebut dewan komisaris melakukan <b>pengawasan</b> atas kebijakan pengurusan perseroan dan <b>memberi nasihat</b> kepada direksi. Dalam praktik, artinya:</p>
  <div class="grid">
    <div><h3>Yang dilakukan komisaris</h3>
      <ul>
        <li>Mengawasi strategi, target, dan kinerja direksi.</li>
        <li>Menelaah laporan keuangan dan risiko utama.</li>
        <li>Memberi nasihat dan pandangan dari pengalamannya.</li>
        <li>Menjaga kepentingan semua pemegang saham secara adil.</li>
      </ul></div>
    <div><h3>Yang bukan tugas komisaris</h3>
      <ul>
        <li>Menjalankan operasional sehari-hari (itu tugas direksi).</li>
        <li>Memberi instruksi langsung kepada karyawan atau manajer.</li>
        <li>Mewakili kepentingan satu cabang keluarga saja.</li>
      </ul></div>
  </div>
  <p class="small muted">Rujukan hukum di modul ini ringkas dan umum. Rujukan lengkap (anggaran dasar, family constitution, dan peraturan terkait) direncanakan pada tahap 2.</p>
</section>

<section class="card" id="m3">
  <h2>3. Komisaris independen dan komisaris dari keluarga</h2>
  <div class="grid">
    <div class="card soft">
      <h3>Komisaris independen</h3>
      <p>Berasal dari luar keluarga dan tidak memiliki hubungan usaha atau kekerabatan dengan pemegang saham utama maupun direksi.</p>
      <p><b>Nilai utamanya:</b> pandangan objektif dari luar, pengalaman industri, dan keberanian menyampaikan pendapat yang berbeda.</p>
      <p class="small muted">Untuk perusahaan terbuka, keberadaannya diatur OJK. Untuk perusahaan keluarga tertutup, ini praktik tata kelola yang baik.</p>
    </div>
    <div class="card gold">
      <h3>Komisaris dari keluarga</h3>
      <p>Anggota keluarga yang duduk di dewan komisaris. Membawa nilai dan visi keluarga ke dalam perusahaan.</p>
      <p><b>Nilai utamanya:</b> menjembatani keluarga dan bisnis serta menjaga kesinambungan nilai keluarga.</p>
      <p><b>Tantangannya:</b> memisahkan peran sebagai anggota keluarga, pemegang saham, dan komisaris.</p>
    </div>
  </div>
  <p>Karena perannya berbeda, aplikasi ini memakai pertanyaan umum yang sama untuk keduanya, ditambah dua pertanyaan khusus sesuai jenis komisaris.</p>
</section>

<section class="card" id="m4">
  <h2>4. Hal yang pantas dan tidak pantas dinilai</h2>
  <div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>Pantas dinilai (terkait peran)</th><th>Tidak pantas dinilai</th></tr></thead>
    <tbody>
      <tr><td>Kehadiran dan kesiapan dalam rapat</td><td>Usia, kesehatan, atau kehidupan pribadi</td></tr>
      <tr><td>Kualitas pertanyaan dan nasihat kepada direksi</td><td>Agama, suku, atau gaya hidup</td></tr>
      <tr><td>Pengawasan atas risiko dan laporan keuangan</td><td>Senioritas atau hubungan kekerabatan sebagai dasar nilai</td></tr>
      <tr><td>Integritas dan keterbukaan soal benturan kepentingan</td><td>Hasil kerja operasional yang menjadi tanggung jawab direksi</td></tr>
      <tr><td>Komunikasi dengan pemegang saham</td><td>Kabar burung atau cerita orang lain yang tidak Anda lihat sendiri</td></tr>
      <tr><td>Objektivitas (komisaris independen) dan pemisahan kepentingan (komisaris keluarga)</td><td>Selera pribadi, misalnya “saya kurang suka cara beliau bicara”, tanpa dampak pada peran</td></tr>
    </tbody>
  </table></div>
</section>

<section class="card" id="m5">
  <h2>5. Cara memberi penilaian yang adil</h2>
  <ol>
    <li><b>Nilai perilaku yang Anda lihat langsung</b>, misalnya dalam rapat atau komunikasi resmi.</li>
    <li><b>Beri contoh konkret</b> di kolom penjelasan: kapan, dalam situasi apa, apa dampaknya.</li>
    <li><b>Jujur bila belum tahu.</b> Pilih “Belum tahu” dan jelaskan alasannya. Itu lebih baik daripada menebak.</li>
    <li><b>Fokus ke depan.</b> Sampaikan harapan dan dukungan yang bisa diberikan, bukan hanya kekurangan.</li>
    <li><b>Isi secara mandiri.</b> Jangan menyamakan jawaban dengan saudara. Perbedaan pandangan justru berguna dan akan dibahas bersama konsultan.</li>
  </ol>
  <p>Skala penilaian: <b>1</b> Belum terlihat, <b>2</b> Kadang-kadang, <b>3</b> Cukup, <b>4</b> Baik, <b>5</b> Sangat baik.</p>
</section>

<section class="card" id="m6">
  <h2>6. Contoh kalimat sopan</h2>
  <p>Gunakan sapaan Bapak atau Ibu, ucapkan terima kasih, dan sampaikan pengamatan sebagai harapan.</p>
  <div class="tbl-wrap"><table class="tbl">
    <thead><tr><th>Sebaiknya dihindari</th><th>Lebih baik disampaikan</th></tr></thead>
    <tbody>
      <tr><td>“Bapak jarang memberi masukan.”</td><td>“Kami berharap bisa lebih sering mendengar pandangan Bapak saat membahas strategi, misalnya ketika rencana ekspansi dibahas.”</td></tr>
      <tr><td>“Ibu terlalu ikut campur operasional.”</td><td>“Kami melihat beberapa kali Ibu memberi arahan langsung kepada manajer. Mungkin bisa kita diskusikan bagaimana masukan Ibu disalurkan melalui direksi.”</td></tr>
      <tr><td>“Penjelasan Bapak sulit dimengerti.”</td><td>“Kami yang lebih muda kadang belum bisa mengikuti istilah teknisnya. Apakah Bapak berkenan memberi contoh yang lebih sederhana?”</td></tr>
      <tr><td>“Bapak tidak independen.”</td><td>“Bagaimana Bapak menjaga objektivitas ketika ada usulan keluarga yang berbeda dengan pandangan Bapak?”</td></tr>
      <tr><td>“Kenapa Ibu tidak membaca laporan?”</td><td>“Dukungan apa yang bisa membantu Ibu mempelajari materi rapat lebih awal?”</td></tr>
    </tbody>
  </table></div>
  <h3>Kalimat pembuka yang bisa dipakai</h3>
  <ul>
    <li>“Terima kasih atas waktu dan pengalaman yang Bapak/Ibu berikan kepada perusahaan.”</li>
    <li>“Mohon izin menyampaikan pandangan kami. Kami masih belajar, jadi mohon dimaklumi bila ada yang kurang tepat.”</li>
    <li>“Yang kami sampaikan ini harapan agar kita bisa lebih baik bersama.”</li>
  </ul>
</section>

<section class="card" id="m7">
  <h2>7. Latihan singkat</h2>
  <div class="quiz" id="quiz"></div>
</section>
`;

export const QUIZ = [
  {
    q: 'Komisaris independen sering datang terlambat ke rapat dan belum membaca materi. Apakah ini pantas dinilai?',
    opts: ['Ya, karena terkait kesiapan dalam menjalankan peran', 'Tidak, karena beliau lebih senior'],
    correct: 0,
    fb: ['Tepat. Kehadiran dan kesiapan adalah bagian dari peran komisaris.', 'Senioritas tidak membuat perilaku terkait peran menjadi tidak boleh dinilai. Sampaikan dengan sopan.'],
  },
  {
    q: 'Penjualan kuartal lalu turun. Apakah Anda menurunkan nilai komisaris karena hal itu?',
    opts: ['Ya, komisaris bertanggung jawab atas penjualan', 'Tidak langsung. Nilai apakah komisaris mengawasi dan menanyakan penyebabnya kepada direksi'],
    correct: 1,
    fb: ['Hasil operasional adalah tanggung jawab direksi. Yang dinilai dari komisaris adalah kualitas pengawasannya.', 'Tepat. Fokus pada peran pengawasan, bukan hasil operasional.'],
  },
  {
    q: 'Mana kalimat yang lebih tepat untuk kolom penjelasan?',
    opts: ['“Ibu kurang paham bisnis.”', '“Dalam rapat Maret, kami berharap Ibu menanyakan data pendukung sebelum menyetujui anggaran.”'],
    correct: 1,
    fb: ['Kalimat ini menilai pribadi dan tidak memberi contoh. Coba sampaikan situasi konkret dan harapan.', 'Tepat. Ada contoh konkret dan disampaikan sebagai harapan.'],
  },
];
