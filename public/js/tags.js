// Label dan saran untuk tiap kategori rekomendasi.
export const TAGS = {
  kekuatan: { label: 'Kekuatan', advice: 'Sampaikan apresiasi dengan contoh konkret di awal sesi.' },
  kembang: { label: 'Area pengembangan bersama', advice: 'Kedua sisi sepakat masih bisa ditingkatkan. Sepakati satu langkah konkret dan dukungan yang dibutuhkan.' },
  beda_tinggi: { label: 'Persepsi berbeda', advice: 'Penilaian diri lebih tinggi dari pandangan pemegang saham. Bahas dengan pertanyaan terbuka dan minta contoh dari kedua sisi, tanpa menyalahkan.' },
  beda_rendah: { label: 'Kontribusi belum disadari', advice: 'Pemegang saham menilai lebih tinggi dari penilaian diri. Sampaikan pengakuan dan ceritakan contoh yang dirasakan keluarga.' },
  selaras: { label: 'Selaras', advice: 'Pandangan kedua sisi cukup dekat. Cukup dikonfirmasi singkat.' },
  belum_satu_suara: { label: 'Pemegang saham belum satu suara', advice: 'Samakan pandangan dulu dalam pertemuan internal pemegang saham sebelum sesi dengan komisaris.' },
};

// Status kelengkapan data satu komisaris, dipakai ringkasan, panduan sesi, dan PDF
// agar kesimpulan "selaras" atau "tidak ada yang menonjol" hanya muncul bila data lengkap.
export const PENDING = 'Belum dapat ditentukan: menunggu data lengkap.';

export function readiness(s) {
  const missing = [];
  if (!s.selfDone) missing.push('penilaian diri belum dikirim');
  const left = s.psTotal - s.psDone;
  if (s.psDone === 0) missing.push('belum ada pemegang saham yang mengirim');
  else if (left > 0) missing.push(`${left} dari ${s.psTotal} pemegang saham belum mengirim`);
  const complete = missing.length === 0;
  // Sebagian: ada nilai diri dan minimal satu pemegang saham, tetapi belum semua.
  const partial = !complete && s.selfDone && s.psDone > 0;
  const text = missing.join('; ');
  return {
    complete, partial, missing,
    banner: complete ? '' : `Data belum lengkap: ${text}.`,
    provisional: partial ? `Hasil sementara, berdasarkan ${s.psDone} dari ${s.psTotal} pemegang saham.` : '',
  };
}

// Teks pengganti bila daftar kekuatan atau prioritas kosong.
export function emptyStrengths(s) {
  return readiness(s).complete ? 'Belum ada butir yang menonjol.' : PENDING;
}
export function emptyPriorities(s) {
  return readiness(s).complete ? 'Pandangan kedua sisi cukup selaras.' : PENDING;
}
