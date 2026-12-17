export { TAGS } from '../public/js/tags.js';
import { COMMISSIONERS, SHAREHOLDERS, questionsFor, OPEN, person } from '../public/js/content.js';

const round1 = n => Math.round(n * 10) / 10;

// Aturan rekomendasi (transparan, bisa dijelaskan ke keluarga):
// - selisih = nilai diri - rata-rata pemegang saham
// - |selisih| < 1 dan keduanya >= 4  -> Kekuatan
// - |selisih| < 1 dan keduanya < 3.5 -> Area pengembangan bersama
// - selisih >= 1                    -> Persepsi berbeda (diri lebih tinggi)
// - selisih <= -1                   -> Komisaris rendah hati (pemegang saham lebih tinggi)
// - sebaran nilai pemegang saham >= 2 -> Pemegang saham belum satu suara
export function classify(self, avg, spread) {
  const tags = [];
  const gap = self - avg;
  if (gap >= 1) tags.push('beda_tinggi');
  else if (gap <= -1) tags.push('beda_rendah');
  else if (self >= 4 && avg >= 4) tags.push('kekuatan');
  else if (self < 3.5 && avg < 3.5) tags.push('kembang');
  else tags.push('selaras');
  if (spread >= 2) tags.push('belum_satu_suara');
  return tags;
}


export function buildSummary(evals, { anonymize }) {
  const out = [];
  for (const c of COMMISSIONERS) {
    const selfEval = evals[`${c.id}__${c.id}`];
    const selfDone = selfEval?.submitted;
    const psEvals = SHAREHOLDERS
      .map((s, i) => ({ s, i, e: evals[`${s.id}__${c.id}`] }))
      .filter(x => x.e?.submitted);
    const label = x => anonymize ? `Pemegang saham ${String.fromCharCode(65 + x.i)}` : x.s.name;

    const items = questionsFor(c.id).map(q => {
      const self = selfDone ? Number(selfEval.answers?.[q.id]?.score) || null : null;
      const scores = psEvals.map(x => Number(x.e.answers?.[q.id]?.score)).filter(v => v >= 1);
      const avg = scores.length ? round1(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
      const spread = scores.length ? Math.max(...scores) - Math.min(...scores) : 0;
      const tags = self && avg ? classify(self, avg, spread) : [];
      return {
        id: q.id, dim: q.dim, text: q.other.replace('{nama} ', '').replace(/^./, ch => ch.toUpperCase()),
        self, selfNote: selfDone ? (selfEval.answers?.[q.id]?.note || '') : '',
        avg, spread, gap: self && avg ? round1(self - avg) : null, tags,
        psNotes: psEvals.map(x => ({ who: label(x), score: Number(x.e.answers?.[q.id]?.score) || 0, note: x.e.answers?.[q.id]?.note || '' })),
      };
    });

    const open = OPEN.map(o => ({
      id: o.id, question: o.other.replace('{nama}', c.short),
      self: selfDone ? (selfEval.answers?.[o.id]?.note || '') : '',
      ps: psEvals.map(x => ({ who: label(x), note: x.e.answers?.[o.id]?.note || '' })),
    }));

    const complete = items.filter(i => i.self && i.avg);
    const strengths = complete.filter(i => i.tags.includes('kekuatan') || i.tags.includes('beda_rendah'))
      .sort((a, b) => (b.avg + b.self) - (a.avg + a.self)).slice(0, 3);
    const priorities = complete.filter(i => i.tags.some(t => ['beda_tinggi', 'kembang', 'belum_satu_suara'].includes(t)))
      .sort((a, b) => Math.abs(b.gap) + b.spread * 0.5 + (5 - b.avg) * 0.3 - (Math.abs(a.gap) + a.spread * 0.5 + (5 - a.avg) * 0.3)).slice(0, 3);
    const selfAvg = complete.length ? round1(complete.reduce((a, i) => a + i.self, 0) / complete.length) : null;
    const psAvg = complete.length ? round1(complete.reduce((a, i) => a + i.avg, 0) / complete.length) : null;

    out.push({
      subject: c.id, name: c.name, short: c.short, roleLabel: c.roleLabel,
      selfDone: !!selfDone, psDone: psEvals.length, psTotal: SHAREHOLDERS.length,
      selfAvg, psAvg, items, open, strengths, priorities,
    });
  }
  return out;
}

export function evalKeys() {
  const keys = [];
  for (const c of COMMISSIONERS) {
    keys.push(`${c.id}__${c.id}`);
    for (const s of SHAREHOLDERS) keys.push(`${s.id}__${c.id}`);
  }
  return keys;
}
