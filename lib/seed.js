// Data contoh fiktif untuk demo kelas.
import { COMMISSIONERS, SHAREHOLDERS, questionsFor } from '../public/js/content.js';

const SELF = {
  kom_independen: { q1: 5, q2: 5, q3: 4, q4: 5, q5: 5, q6: 5, q7: 4, q8: 3, qi1: 5, qi2: 5 },
  kom_keluarga:   { q1: 4, q2: 3, q3: 3, q4: 3, q5: 4, q6: 4, q7: 5, q8: 4, qk1: 4, qk2: 4 },
};
const PS = {
  kom_independen: {
    ps_andi:  { q1: 5, q2: 4, q3: 4, q4: 4, q5: 5, q6: 5, q7: 3, q8: 2, qi1: 4, qi2: 5 },
    ps_bunga: { q1: 5, q2: 4, q3: 4, q4: 5, q5: 5, q6: 5, q7: 3, q8: 2, qi1: 5, qi2: 5 },
    ps_citra: { q1: 4, q2: 3, q3: 4, q4: 4, q5: 4, q6: 5, q7: 2, q8: 3, qi1: 3, qi2: 5 },
  },
  kom_keluarga: {
    ps_andi:  { q1: 4, q2: 3, q3: 3, q4: 2, q5: 5, q6: 4, q7: 4, q8: 5, qk1: 3, qk2: 4 },
    ps_bunga: { q1: 4, q2: 3, q3: 2, q4: 2, q5: 4, q6: 4, q7: 5, q8: 5, qk1: 4, qk2: 4 },
    ps_citra: { q1: 3, q2: 2, q3: 3, q4: 3, q5: 4, q6: 4, q7: 3, q8: 4, qk1: 2, qk2: 2 },
  },
};
const SELF_NOTES = {
  kom_independen: {
    default: 'Dalam setahun terakhir saya berusaha konsisten membaca materi rapat dan memberi pandangan berbasis data.',
    q8: 'Saya akui belum banyak meluangkan waktu khusus untuk berdiskusi dengan generasi penerus.',
    o1: 'Mendorong direksi menyusun rencana mitigasi risiko bahan baku sebelum harga naik.',
    o2: 'Ingin lebih rutin berbagi wawasan dengan generasi penerus. Mohon dijadwalkan sesi bulanan.',
  },
  kom_keluarga: {
    default: 'Saya mengikuti perkembangan perusahaan dan menjaga komunikasi dengan keluarga.',
    q3: 'Terkadang saya ikut memberi arahan langsung ke manajer karena sudah lama mengenal mereka.',
    o1: 'Menjaga suasana keluarga tetap rukun saat ada perbedaan pendapat soal dividen.',
    o2: 'Ingin belajar membaca laporan keuangan lebih dalam. Butuh pelatihan singkat untuk komisaris.',
  },
};
const PS_NOTES = {
  kom_independen: {
    default: 'Masukan beliau dalam rapat biasanya tajam dan disertai data.',
    q7: 'Penjelasan beliau kadang terlalu teknis sehingga kami yang muda sulit mengikuti.',
    q8: 'Kami berharap ada lebih banyak waktu untuk bertanya langsung kepada beliau.',
    qi1: 'Pernah menyampaikan keberatan terhadap rencana ekspansi dengan sopan dan alasan yang jelas.',
    o1: 'Mendorong perusahaan lebih siap menghadapi risiko harga bahan baku.',
    o2: 'Mohon penjelasan yang lebih sederhana dan sesi tanya jawab rutin dengan generasi muda.',
  },
  kom_keluarga: {
    default: 'Ibu sangat peduli pada keluarga dan perusahaan.',
    q3: 'Kadang Ibu memberi instruksi langsung ke manajer, sehingga direksi terlihat sungkan.',
    q4: 'Kami jarang melihat Ibu meminta data pendukung dalam rapat.',
    qk1: 'Perlu lebih jelas pemisahan antara kepentingan cabang keluarga dan perusahaan.',
    o1: 'Menjaga hubungan keluarga tetap harmonis dan mengenalkan kami pada bisnis.',
    o2: 'Mungkin bisa lebih fokus pada pengawasan dan membiarkan direksi menjalankan operasional.',
  },
};

const VARIANT = {
  kom_independen: {
    ps_bunga: { o1: 'Keberanian beliau mengingatkan direksi soal risiko utang saat rencana ekspansi.', q2: 'Masukan soal ekspansi cukup membantu, meski kami belum melihat tindak lanjutnya.' },
    ps_citra: { o2: 'Kami ingin beliau lebih sering hadir di pertemuan keluarga agar kami bisa belajar.', qi1: 'Saya belum banyak melihat beliau berbeda pendapat secara terbuka di rapat gabungan.' },
  },
  kom_keluarga: {
    ps_bunga: { o1: 'Ibu selalu mengingatkan nilai kejujuran yang diwariskan pendiri.', q7: 'Ibu mudah dihubungi dan selalu menjelaskan dengan sabar.' },
    ps_citra: { o2: 'Pemisahan kepentingan cabang keluarga perlu lebih jelas, misalnya soal penunjukan pemasok.', qk2: 'Saya merasa aspirasi cabang keluarga kami belum banyak didengar.' },
  },
};

export function seedEvals() {
  const now = new Date().toISOString();
  const out = {};
  for (const c of COMMISSIONERS) {
    const qs = questionsFor(c.id);
    const mk = (scores, notes) => {
      const answers = {};
      for (const q of qs) answers[q.id] = { score: scores[q.id], note: notes[q.id] || notes.default };
      answers.o1 = { note: notes.o1 }; answers.o2 = { note: notes.o2 };
      return { answers, submitted: true, submittedAt: now, updatedAt: now, sample: true };
    };
    out[`${c.id}__${c.id}`] = mk(SELF[c.id], SELF_NOTES[c.id]);
    for (const s of SHAREHOLDERS) out[`${s.id}__${c.id}`] = mk(PS[c.id][s.id], { ...PS_NOTES[c.id], ...(VARIANT[c.id][s.id] || {}) });
  }
  return out;
}
