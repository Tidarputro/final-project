// Panduan sesi tatap muka untuk konsultan, disusun dari ringkasan evaluasi.
import { person } from './content.js';
import { readiness, PENDING } from './tags.js';

const TAG_Q = {
  beda_tinggi: it => `“Dari sudut pandang ${it._sapa}, seperti apa hal ini berjalan selama setahun terakhir? Kalau boleh, kami ingin mendengar contohnya.” Lalu persilakan pemegang saham menyampaikan pengamatan mereka dengan contoh.`,
  kembang: it => `“Kedua pihak melihat hal ini masih bisa ditingkatkan. Menurut ${it._sapa}, dukungan apa yang paling membantu?”`,
  belum_satu_suara: () => `Pemegang saham memberi nilai yang cukup berbeda satu sama lain. Samakan pandangan dulu dalam pertemuan internal sebelum sesi, lalu tunjuk satu juru bicara.`,
};

export function buildGuide(s) {
  const p = person(s.subject);
  const sapa = p.type === 'keluarga' ? 'Ibu' : 'Bapak';
  const items = s.items.map(i => ({ ...i, _sapa: sapa }));
  const needInternal = items.some(i => i.tags.includes('belum_satu_suara'));

  const before = [
    'Kirim ringkasan kepada pemegang saham 2 sampai 3 hari sebelum sesi, dan pastikan mereka sudah membacanya.',
    needInternal
      ? 'Adakan pertemuan internal pemegang saham (sekitar 30 menit) karena ada butir yang pandangannya belum satu suara. Sepakati pesan utama dan siapa juru bicara untuk tiap butir.'
      : 'Sepakati siapa juru bicara pemegang saham untuk tiap butir pembahasan.',
    `Minta waktu ${s.short} sekitar 60 sampai 90 menit di tempat yang tenang dan netral. Sampaikan bahwa sesi ini bersifat dialog, bukan penilaian satu arah.`,
    'Siapkan salinan ringkasan untuk semua peserta dan lembar kesepakatan pengembangan.',
  ];

  const opening = `${sapa} ${p.name.split(' ').slice(1).join(' ')} yang kami hormati, terima kasih telah meluangkan waktu hari ini. ` +
    `Sesi ini adalah bagian dari evaluasi tahunan dewan komisaris yang baru pertama kali dilakukan keluarga. Tujuannya bukan menilai pribadi, ` +
    `melainkan saling memahami harapan dan menyepakati langkah bersama agar peran ${sapa} semakin memberi manfaat bagi perusahaan dan keluarga. ` +
    `${sapa} sudah lebih dulu mengisi penilaian diri, dan para pemegang saham telah menjawab pertanyaan yang sama. Hari ini kita akan melihat ` +
    `kedua sudut pandang itu bersama. Saya akan memandu agar diskusi berjalan tertib dan saling menghormati. Apakah ${sapa} berkenan kita mulai?`;

  const rules = [
    'Satu orang berbicara pada satu waktu. Fasilitator mengatur giliran.',
    'Bicara tentang perilaku dan peran, bukan tentang pribadi.',
    'Gunakan contoh konkret dan sampaikan sebagai harapan.',
    'Isi pembicaraan bersifat rahasia di antara peserta.',
  ];

  const strengths = s.strengths.map(i => ({
    text: i.text,
    line: `“Kami mengapresiasi ${sapa} dalam hal ini: ${i.text.charAt(0).toLowerCase() + i.text.slice(1)}”`,
  }));

  const discuss = s.priorities.map(i => ({
    text: i.text, self: i.self, avg: i.avg,
    prompts: i.tags.filter(t => TAG_Q[t]).map(t => TAG_Q[t]({ ...i, _sapa: sapa })),
  }));

  const ready = readiness(s).complete;
  const order = [
    { dur: '5 menit', title: 'Pembukaan', body: 'Bacakan skrip pembukaan dan sepakati aturan diskusi.' },
    { dur: '10 menit', title: 'Apresiasi', body: strengths.length ? 'Mulai dari kekuatan agar suasana hangat. Juru bicara pemegang saham menyampaikan apresiasi dengan contoh.' : ready ? 'Belum ada butir kekuatan yang jelas dari data. Mulai dengan ucapan terima kasih atas kontribusi umum.' : `${PENDING} Sementara, mulai dengan ucapan terima kasih atas kontribusi umum.` },
    { dur: '10 menit', title: `Refleksi ${s.short}`, body: `Persilakan ${s.short} menceritakan kontribusi yang paling bernilai menurut beliau dan hal yang ingin ditingkatkan (jawaban pertanyaan terbuka).` },
    { dur: '25 menit', title: 'Pembahasan perbedaan persepsi', body: discuss.length ? 'Bahas paling banyak tiga butir prioritas di bawah. Dengarkan sudut pandang komisaris lebih dulu, lalu pemegang saham.' : ready ? 'Pandangan kedua sisi cukup selaras. Gunakan waktu untuk mendalami harapan ke depan.' : `${PENDING} Lengkapi evaluasi sebelum menentukan butir yang dibahas.` },
    { dur: '15 menit', title: 'Kesepakatan pengembangan', body: 'Sepakati 1 sampai 3 langkah konkret: apa yang dilakukan, dukungan apa dari keluarga atau perusahaan, dan kapan ditinjau.' },
    { dur: '5 menit', title: 'Penutup', body: `Rangkum kesepakatan, ucapkan terima kasih kepada ${s.short}, dan sampaikan jadwal tindak lanjut.` },
  ];

  const closing = `Terima kasih ${sapa} atas keterbukaan dan waktu yang diberikan. Kami akan merangkum kesepakatan hari ini secara tertulis ` +
    `dan mengirimkannya kepada ${sapa} untuk dikonfirmasi. Kita tinjau kembali perkembangannya dalam enam bulan.`;

  const avoid = [
    ['Membandingkan dengan komisaris lain', 'Fokus pada peran dan harapan untuk komisaris ini saja.'],
    ['Menyebut nama pemegang saham yang memberi nilai rendah', 'Sampaikan sebagai pandangan pemegang saham secara bersama.'],
    ['Memperdebatkan angka', 'Gunakan angka sebagai pemicu diskusi, lalu minta contoh.'],
    ['Membahas semua butir sekaligus', 'Batasi pada tiga prioritas agar diskusi mendalam.'],
  ];

  return { sapa, before, opening, rules, strengths, discuss, order, closing, avoid };
}
