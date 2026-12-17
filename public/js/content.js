// Isi aplikasi: pengguna demo (tanpa sandi), pertanyaan evaluasi, dan skala.
// CATATAN: Isi pertanyaan adalah draf prototipe dan perlu ditinjau oleh praktisi
// tata kelola perusahaan sebelum dipakai untuk klien nyata.

export const PEOPLE = [
  { id: 'konsultan', name: 'Konsultan Pendamping', short: 'Konsultan', role: 'konsultan', roleLabel: 'Konsultan / Fasilitator' },
  { id: 'kom_independen', name: 'Bapak Hendra Wijaya', short: 'Pak Hendra', role: 'komisaris', type: 'independen', roleLabel: 'Komisaris Independen' },
  { id: 'kom_keluarga', name: 'Ibu Ratna Santoso', short: 'Bu Ratna', role: 'komisaris', type: 'keluarga', roleLabel: 'Komisaris dari Keluarga' },
  { id: 'ps_andi', name: 'Andi Santoso', short: 'Andi', role: 'pemegang_saham', roleLabel: 'Pemegang Saham' },
  { id: 'ps_bunga', name: 'Bunga Santoso', short: 'Bunga', role: 'pemegang_saham', roleLabel: 'Pemegang Saham' },
  { id: 'ps_citra', name: 'Citra Santoso', short: 'Citra', role: 'pemegang_saham', roleLabel: 'Pemegang Saham' },
];

export const COMMISSIONERS = PEOPLE.filter(p => p.role === 'komisaris');
export const SHAREHOLDERS = PEOPLE.filter(p => p.role === 'pemegang_saham');
export const person = id => PEOPLE.find(p => p.id === id);

export const SCALE = [
  { v: 1, label: 'Belum terlihat' },
  { v: 2, label: 'Kadang-kadang' },
  { v: 3, label: 'Cukup' },
  { v: 4, label: 'Baik' },
  { v: 5, label: 'Sangat baik' },
];

// self: kalimat untuk komisaris menilai diri; other: kalimat untuk pemegang saham.
// {nama} diganti dengan sapaan komisaris (mis. "Pak Hendra").
const COMMON = [
  { id: 'q1', dim: 'Pemahaman bisnis dan arah strategis',
    self: 'Saya memahami model bisnis, risiko utama, dan arah jangka panjang perusahaan.',
    other: '{nama} memahami model bisnis, risiko utama, dan arah jangka panjang perusahaan.' },
  { id: 'q2', dim: 'Pemahaman bisnis dan arah strategis',
    self: 'Saya memberi masukan yang membantu direksi dalam keputusan strategis penting.',
    other: '{nama} memberi masukan yang membantu direksi dalam keputusan strategis penting.' },
  { id: 'q3', dim: 'Pengawasan dan nasihat kepada direksi',
    self: 'Saya mengawasi kinerja direksi secara teratur (target, laporan keuangan, risiko) tanpa ikut menjalankan operasional sehari-hari.',
    other: '{nama} mengawasi kinerja direksi secara teratur (target, laporan keuangan, risiko) tanpa ikut menjalankan operasional sehari-hari.' },
  { id: 'q4', dim: 'Pengawasan dan nasihat kepada direksi',
    self: 'Saya mengajukan pertanyaan kritis dan meminta data ketika ada hal yang perlu diperjelas.',
    other: '{nama} mengajukan pertanyaan kritis dan meminta data ketika ada hal yang perlu diperjelas.' },
  { id: 'q5', dim: 'Keterlibatan dan kesiapan',
    self: 'Saya hadir dan siap (sudah membaca materi) dalam rapat dewan komisaris dan rapat gabungan dengan direksi.',
    other: '{nama} hadir dan siap (sudah membaca materi) dalam rapat dewan komisaris dan rapat gabungan dengan direksi.' },
  { id: 'q6', dim: 'Integritas dan tata kelola',
    self: 'Saya menjaga kerahasiaan perusahaan dan terbuka menyampaikan bila ada potensi benturan kepentingan.',
    other: '{nama} menjaga kerahasiaan perusahaan dan terbuka menyampaikan bila ada potensi benturan kepentingan.' },
  { id: 'q7', dim: 'Hubungan dengan pemegang saham',
    self: 'Saya berkomunikasi dengan pemegang saham secara terbuka dan mudah dipahami.',
    other: '{nama} berkomunikasi dengan pemegang saham secara terbuka dan mudah dipahami.' },
  { id: 'q8', dim: 'Hubungan dengan pemegang saham',
    self: 'Saya membantu generasi penerus keluarga memahami bisnis dan tata kelola perusahaan.',
    other: '{nama} membantu generasi penerus keluarga memahami bisnis dan tata kelola perusahaan.' },
];

const INDEPENDEN = [
  { id: 'qi1', dim: 'Khusus komisaris independen',
    self: 'Saya menyampaikan pandangan objektif, termasuk ketika pandangan saya berbeda dengan keinginan keluarga atau direksi.',
    other: '{nama} menyampaikan pandangan objektif, termasuk ketika berbeda dengan keinginan keluarga atau direksi.' },
  { id: 'qi2', dim: 'Khusus komisaris independen',
    self: 'Saya menjaga independensi: tidak memiliki hubungan usaha atau keluarga yang dapat memengaruhi penilaian saya.',
    other: '{nama} menjaga independensi dan tidak terlihat memiliki hubungan yang dapat memengaruhi penilaiannya.' },
];

const KELUARGA = [
  { id: 'qk1', dim: 'Khusus komisaris dari keluarga',
    self: 'Saya memisahkan kepentingan pribadi atau cabang keluarga saya dari kepentingan perusahaan.',
    other: '{nama} memisahkan kepentingan pribadi atau cabang keluarganya dari kepentingan perusahaan.' },
  { id: 'qk2', dim: 'Khusus komisaris dari keluarga',
    self: 'Saya menjembatani aspirasi keluarga dengan kebutuhan perusahaan secara adil bagi semua pemegang saham.',
    other: '{nama} menjembatani aspirasi keluarga dengan kebutuhan perusahaan secara adil bagi semua pemegang saham.' },
];

export const OPEN = [
  { id: 'o1',
    self: 'Kontribusi apa dari saya selama setahun terakhir yang menurut saya paling bernilai bagi perusahaan?',
    other: 'Kontribusi apa dari {nama} selama setahun terakhir yang paling Anda hargai?' },
  { id: 'o2',
    self: 'Satu hal apa yang ingin saya tingkatkan tahun depan, dan dukungan apa yang saya butuhkan dari pemegang saham atau perusahaan?',
    other: 'Satu hal apa yang Anda harapkan dapat ditingkatkan {nama} tahun depan, dan dukungan apa yang bisa diberikan keluarga?' },
];

export function questionsFor(subjectId) {
  const p = person(subjectId);
  if (!p || p.role !== 'komisaris') return [];
  return [...COMMON, ...(p.type === 'independen' ? INDEPENDEN : KELUARGA)];
}

export function fillName(text, subjectId) {
  return text.replace('{nama}', person(subjectId)?.short || '');
}
