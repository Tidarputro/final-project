// Laporan PDF dibuat di peramban (tidak dikirim ke server mana pun).
import { buildGuide } from './guide.js';
import { TAGS, readiness, emptyStrengths, emptyPriorities } from './tags.js';

const CDN = [
  'https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js',
  'https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.9/dist/jspdf.plugin.autotable.min.js',
];

function loadScript(src) {
  return new Promise((ok, fail) => {
    if ([...document.scripts].some(s => s.src === src)) return ok();
    const el = document.createElement('script');
    el.src = src; el.onload = ok; el.onerror = () => fail(new Error('Gagal memuat ' + src));
    document.head.appendChild(el);
  });
}

// Font standar PDF hanya mendukung Latin-1: ganti tanda kutip melengkung dll.
const t = s => String(s ?? '').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...');

export async function downloadPdf(summary, { viewer }) {
  for (const src of CDN) await loadScript(src);
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const M = 16;
  let y = 20;
  const green = [31, 77, 63];

  const ensure = h => { if (y + h > 280) { doc.addPage(); y = 20; } };
  const heading = (txt, size = 14) => {
    ensure(14); doc.setFont('helvetica', 'bold'); doc.setFontSize(size); doc.setTextColor(...green);
    doc.text(t(txt), M, y); y += size * 0.5 + 2; doc.setTextColor(30, 30, 30);
  };
  const para = (txt, size = 10, style = 'normal') => {
    doc.setFont('helvetica', style); doc.setFontSize(size);
    const lines = doc.splitTextToSize(t(txt), W - 2 * M);
    for (const ln of lines) { ensure(6); doc.text(ln, M, y); y += size * 0.45; }
    y += 2;
  };
  const bullets = (arr, size = 10) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(size);
    for (const b of arr) {
      const lines = doc.splitTextToSize(t(b), W - 2 * M - 5);
      lines.forEach((ln, i) => { ensure(6); if (i === 0) doc.text('-', M, y); doc.text(ln, M + 5, y); y += size * 0.45; });
      y += 1;
    }
    y += 1;
  };
  const table = (head, body, opts = {}) => {
    doc.autoTable({
      startY: y, head: [head.map(t)], body: body.map(r => r.map(t)), margin: { left: M, right: M },
      styles: { fontSize: 8.5, cellPadding: 1.8, valign: 'top' },
      headStyles: { fillColor: green, textColor: 255 }, alternateRowStyles: { fillColor: [248, 245, 238] },
      ...opts,
    });
    y = doc.lastAutoTable.finalY + 6;
  };

  // Sampul
  doc.setFillColor(...green); doc.rect(0, 0, W, 38, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18);
  doc.text('Laporan Evaluasi Dewan Komisaris', M, 18);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  doc.text(t(`Dibuat ${new Date().toLocaleString('id-ID')} oleh ${viewer}`), M, 28);
  y = 50; doc.setTextColor(30, 30, 30);
  para('Catatan: Prototipe tugas kelas dengan data fiktif. Isi pertanyaan, aturan rekomendasi, dan panduan sesi perlu ditinjau oleh praktisi tata kelola perusahaan sebelum dipakai untuk klien nyata. Dokumen ini bersifat rahasia.', 9, 'italic');
  para('Cara membaca: "Diri" adalah nilai penilaian diri komisaris; "PS" adalah rata-rata nilai pemegang saham (skala 1-5, jawaban "Belum tahu" tidak dihitung); "Selisih" = Diri - PS. Rekomendasi disusun dari aturan sederhana: selisih 1 poin atau lebih dianggap persepsi berbeda; sebaran nilai pemegang saham 2 poin atau lebih dianggap belum satu suara.', 9);

  for (const s of summary) {
    doc.addPage(); y = 20;
    heading(`${s.name} - ${s.roleLabel}`, 15);
    para(`Status: penilaian diri ${s.selfDone ? 'sudah' : 'belum'} dikirim; ${s.psDone} dari ${s.psTotal} pemegang saham sudah mengirim. Rata-rata diri: ${s.selfAvg ?? '-'}; rata-rata pemegang saham: ${s.psAvg ?? '-'}.`);

    heading('Perbandingan per pertanyaan', 12);
    table(['Dimensi', 'Pernyataan', 'Diri', 'PS', 'Selisih', 'Rekomendasi'],
      s.items.map(i => [i.dim, i.text, i.self ?? '-', i.avg ?? '-', i.gap ?? '-', i.tags.map(k => TAGS[k].label).join('; ') || 'Data belum lengkap']),
      { columnStyles: { 0: { cellWidth: 28 }, 1: { cellWidth: 70 }, 2: { cellWidth: 11, halign: 'center' }, 3: { cellWidth: 11, halign: 'center' }, 4: { cellWidth: 14, halign: 'center' } } });

    heading('Kekuatan yang perlu diapresiasi', 12);
    const rd = readiness(s);
    if (rd.provisional) para(rd.provisional, 9, 'italic');
    bullets(s.strengths.length ? s.strengths.map(i => `${i.text} (Diri ${i.self}, PS ${i.avg})`) : [emptyStrengths(s)]);
    heading('Prioritas pembahasan', 12);
    bullets(s.priorities.length ? s.priorities.map(i => `${i.text} (Diri ${i.self}, PS ${i.avg}). ${i.tags.map(k => TAGS[k].advice).join(' ')}`) : [emptyPriorities(s)]);

    heading('Jawaban terbuka', 12);
    for (const o of s.open) {
      para(o.question, 10, 'bold');
      bullets([`Penilaian diri: ${o.self || '-'}`, ...o.ps.map(x => `${x.who}: ${x.note || '-'}`)], 9);
    }

    heading('Catatan penjelasan per pertanyaan', 12);
    table(['Pernyataan', 'Penjelasan komisaris', 'Penjelasan pemegang saham'],
      s.items.map(i => [i.text, i.selfNote || '-', i.psNotes.map(x => `${x.who} (${x.score || 'belum tahu'}): ${x.note}`).join('\n') || '-']),
      { columnStyles: { 0: { cellWidth: 45 } } });

    if (viewer.includes('Konsultan')) {
      const g = buildGuide(s);
      doc.addPage(); y = 20;
      heading(`Panduan sesi tatap muka - ${s.short}`, 14);
      heading('Persiapan', 11); bullets(g.before, 9.5);
      heading('Skrip pembukaan', 11); para(g.opening, 9.5, 'italic');
      heading('Aturan diskusi', 11); bullets(g.rules, 9.5);
      heading('Urutan diskusi', 11);
      table(['Waktu', 'Tahap', 'Keterangan'], g.order.map(o => [o.dur, o.title, o.body]), { columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 42 } } });
      if (g.discuss.length) {
        heading('Pertanyaan pemandu untuk butir prioritas', 11);
        for (const d of g.discuss) { para(d.text, 9.5, 'bold'); bullets(d.prompts, 9); }
      }
      heading('Skrip penutup', 11); para(g.closing, 9.5, 'italic');
    }
  }

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFontSize(8); doc.setTextColor(120);
    doc.text(`Rahasia - Ruang Evaluasi Komisaris - halaman ${i} dari ${pages}`, M, 290);
  }
  const d = new Date();
  const filename = `laporan-evaluasi-komisaris-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.pdf`;
  if (window.EVALKOM_SAVE) return window.EVALKOM_SAVE(filename, doc.output('blob'));
  doc.save(filename);
  return 'saved';
}
