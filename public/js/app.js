import { PEOPLE, COMMISSIONERS, SHAREHOLDERS, SCALE, OPEN, questionsFor, fillName, person } from './content.js';
import { PREP_HTML, QUIZ } from './prep.js';
import { buildGuide } from './guide.js';
import { TAGS, readiness, emptyStrengths, emptyPriorities } from './tags.js';

const app = document.getElementById('app');
const userbox = document.getElementById('userbox');
let ME = null; // { user, shared, prepDone, progress, storage }

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STATUS = { terkirim: 'Terkirim', draf: 'Draf', belum: 'Belum mulai' };
const go = h => { if (location.hash === h) route(); else location.hash = h; };
const evalRoute = id => 'evaluasi-' + id.replace('kom_', '');
const pill = (cls, text) => `<span class="pill ${cls}">${esc(text)}</span>`;

async function api(action, { method = 'GET', body, query = '' } = {}) {
  if (window.EVALKOM_LOCAL) {
    const r = await window.EVALKOM_LOCAL(action, { method, body, query });
    if (r.status === 401 && action !== 'login' && action !== 'me') { ME = null; go('#masuk'); }
    if (r.status >= 400) { const e = new Error(r.data.error || 'Terjadi kendala.'); e.data = r.data; e.status = r.status; throw e; }
    return r.data;
  }
  const r = await fetch(`/api/main?a=${action}${query}`, {
    method, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && action !== 'login' && action !== 'me') { ME = null; go('#masuk'); }
  if (!r.ok) { const e = new Error(data.error || 'Terjadi kendala.'); e.data = data; e.status = r.status; throw e; }
  return data;
}

function modal(html) {
  const m = document.getElementById('modal');
  m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`;
  m.hidden = false;
  return new Promise(resolve => {
    m.onclick = e => {
      const b = e.target.closest('[data-answer]');
      if (b) { m.hidden = true; resolve(b.dataset.answer === 'yes'); }
      else if (e.target === m) { m.hidden = true; resolve(false); }
    };
  });
}
const confirmBox = (title, text, yes = 'Ya, lanjutkan') => modal(
  `<h3 style="margin-top:0">${esc(title)}</h3><p>${esc(text)}</p>
   <div class="actions"><button class="btn" data-answer="yes">${esc(yes)}</button><button class="btn secondary" data-answer="no">Batal</button></div>`);

function renderUserbox() {
  if (!ME) { userbox.innerHTML = ''; return; }
  userbox.innerHTML = `<div class="who">${esc(ME.user.name)}<small>${esc(ME.user.roleLabel)}</small></div>
    <button class="btn ghost" id="logout">Keluar</button>`;
  document.getElementById('logout').onclick = async () => { await api('logout'); ME = null; go('#masuk'); };
}

async function loadMe() {
  try { ME = await api('me'); } catch { ME = null; }
  renderUserbox();
  return ME;
}

// ---------- Halaman masuk ----------
const DEMO = [
  ['konsultan', 'Konsultan / Fasilitator'],
  ['hendra', 'Bapak Hendra Wijaya, Komisaris Independen'],
  ['ratna', 'Ibu Ratna Santoso, Komisaris dari Keluarga'],
  ['andi', 'Andi Santoso, Pemegang Saham'],
  ['bunga', 'Bunga Santoso, Pemegang Saham'],
  ['citra', 'Citra Santoso, Pemegang Saham'],
];

function viewLogin() {
  app.innerHTML = `
  <div class="login">
    <h1>Selamat datang</h1>
    <p class="muted">Ruang bersama bagi pemegang saham dan dewan komisaris untuk melakukan evaluasi tahunan secara tertib dan saling menghormati.</p>
    <form class="card" id="f">
      <label class="field">Nama pengguna<input type="text" name="username" autocomplete="username" required></label>
      <label class="field">Kata sandi<input type="password" name="password" autocomplete="current-password" required></label>
      <div id="err"></div>
      <button class="btn" style="width:100%">Masuk</button>
    </form>
    <div class="card soft small">
      <b>Akun demo untuk tugas kelas</b> (kata sandi semua akun: <code>Komisaris2026</code>)
      <ul class="demo-list">${DEMO.map(([u, l]) => `<li><span><code>${u}</code> · ${esc(l)}</span><button type="button" data-u="${u}">Pakai</button></li>`).join('')}</ul>
    </div>
  </div>`;
  const f = document.getElementById('f');
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { f.username.value = b.dataset.u; f.password.value = 'Komisaris2026'; f.password.focus(); });
  f.onsubmit = async e => {
    e.preventDefault();
    try {
      await api('login', { method: 'POST', body: { username: f.username.value, password: f.password.value } });
      await loadMe(); go('#beranda');
    } catch (err) { document.getElementById('err').innerHTML = `<div class="error">${esc(err.message)}</div>`; }
  };
}

// ---------- Beranda ----------
function statusOf(subject) { return ME.progress.find(p => p.subject === subject); }

function viewHome() {
  const u = ME.user;
  if (u.role === 'konsultan') return viewHomeKonsultan();
  if (u.role === 'komisaris') return viewHomeKomisaris();
  return viewHomePS();
}

function viewHomeKomisaris() {
  const u = ME.user;
  const st = statusOf(u.id);
  const sapa = u.type === 'keluarga' ? 'Ibu' : 'Bapak';
  app.innerHTML = `
    <h1>Selamat datang, ${esc(u.name)}</h1>
    <div class="card">
      <p class="lead">${sapa} yang kami hormati, terima kasih telah bersedia mengikuti evaluasi tahunan dewan komisaris.</p>
      <p>Evaluasi ini bertujuan agar keluarga pemegang saham dan dewan komisaris saling memahami harapan dan menyepakati langkah bersama. Prosesnya dua arah:</p>
      <ol>
        <li><b>${sapa} mengisi penilaian diri lebih dulu.</b></li>
        <li>Setelah itu, para pemegang saham menjawab pertanyaan yang sama.</li>
        <li>Konsultan menyusun ringkasan perbandingan dan memandu sesi tatap muka.</li>
      </ol>
      <p class="muted small">Jawaban ${sapa} hanya dapat dilihat oleh konsultan sampai ringkasan dibagikan. Nama pemegang saham tidak ditampilkan dalam ringkasan untuk komisaris.</p>
    </div>
    <ul class="steps card">
      <li class="step ${st.self === 'terkirim' ? 'done' : ''}"><div class="num">1</div><div class="body">
        <h3>Penilaian diri ${pill(st.self, STATUS[st.self])}</h3>
        <p class="muted">${questionsFor(u.id).length} pernyataan dan 2 pertanyaan terbuka. Perkiraan waktu 20 sampai 30 menit. ${sapa} dapat menyimpan draf dan melanjutkan nanti.</p>
        <a class="btn" href="#${evalRoute(u.id)}">${st.self === 'terkirim' ? 'Lihat jawaban' : st.self === 'draf' ? 'Lanjutkan mengisi' : 'Mulai penilaian diri'}</a>
      </div></li>
      <li class="step"><div class="num">2</div><div class="body">
        <h3>Pandangan pemegang saham</h3>
        <p class="muted">${st.shareholders.filter(s => s.status === 'terkirim').length} dari ${st.shareholders.length} pemegang saham sudah mengirim.</p>
      </div></li>
      <li class="step ${ME.shared ? 'done' : ''}"><div class="num">3</div><div class="body">
        <h3>Ringkasan perbandingan</h3>
        ${ME.shared ? `<a class="btn secondary" href="#ringkasan">Lihat ringkasan</a>` : `<p class="muted">Akan tersedia setelah konsultan membagikannya, biasanya menjelang sesi tatap muka.</p>`}
      </div></li>
    </ul>`;
}

function viewHomePS() {
  const u = ME.user;
  const stepEval = (c, n) => {
    const st = statusOf(c.id);
    const mine = st.shareholders.find(s => s.id === u.id).status;
    const open = ME.prepDone && st.self === 'terkirim';
    const why = !ME.prepDone ? 'Selesaikan modul persiapan terlebih dahulu.' : st.self !== 'terkirim' ? `Menunggu ${c.short} mengirim penilaian diri terlebih dahulu.` : '';
    return `<li class="step ${mine === 'terkirim' ? 'done' : ''}"><div class="num">${n}</div><div class="body">
      <h3>Evaluasi ${esc(c.name)} ${pill(mine, STATUS[mine])}</h3>
      <p class="muted">${esc(c.roleLabel)}. ${why}</p>
      ${open ? `<a class="btn" href="#${evalRoute(c.id)}">${mine === 'terkirim' ? 'Lihat jawaban' : mine === 'draf' ? 'Lanjutkan mengisi' : 'Mulai evaluasi'}</a>` : `<button class="btn" disabled>Belum dibuka</button>`}
    </div></li>`;
  };
  app.innerHTML = `
    <h1>Halo, ${esc(u.short)}</h1>
    <p class="lead">Ini pertama kalinya keluarga melakukan evaluasi dewan komisaris. Ikuti langkah di bawah secara berurutan. Konsultan akan mendampingi di setiap tahap.</p>
    <ul class="steps card">
      <li class="step ${ME.prepDone ? 'done' : ''}"><div class="num">1</div><div class="body">
        <h3>Modul persiapan ${ME.prepDone ? pill('terkirim', 'Selesai') : pill('belum', 'Belum')}</h3>
        <p class="muted">Peran komisaris, hal yang pantas dan tidak pantas dinilai, serta contoh kalimat sopan. Sekitar 15 menit.</p>
        <a class="btn ${ME.prepDone ? 'secondary' : ''}" href="#persiapan">${ME.prepDone ? 'Baca ulang' : 'Mulai belajar'}</a>
      </div></li>
      ${COMMISSIONERS.map((c, i) => stepEval(c, i + 2)).join('')}
      <li class="step ${ME.shared ? 'done' : ''}"><div class="num">${COMMISSIONERS.length + 2}</div><div class="body">
        <h3>Ringkasan dan sesi tatap muka</h3>
        ${ME.shared ? `<a class="btn secondary" href="#ringkasan">Lihat ringkasan</a>` : `<p class="muted">Konsultan akan membagikan ringkasan perbandingan sebelum sesi tatap muka dengan komisaris.</p>`}
      </div></li>
    </ul>
    <p class="small muted">Penilaian Anda bersifat pribadi. Komisaris melihat ringkasan tanpa nama pemegang saham.</p>`;
}

function viewHomeKonsultan() {
  const rows = ME.progress.map(p => {
    const c = person(p.subject);
    return `<tr><td><b>${esc(c.name)}</b><br><span class="small muted">${esc(c.roleLabel)}</span></td>
      <td>${pill(p.self, STATUS[p.self])}</td>
      ${p.shareholders.map(s => `<td>${pill(s.status, STATUS[s.status])}</td>`).join('')}</tr>`;
  }).join('');
  const prepRow = SHAREHOLDERS.map(s => {
    const done = ME.progress[0].shareholders.find(x => x.id === s.id).prep;
    return `<td>${done ? pill('terkirim', 'Selesai') : pill('belum', 'Belum')}</td>`;
  }).join('');
  app.innerHTML = `
    <h1>Dasbor konsultan</h1>
    <p class="lead">Pantau kemajuan, bagikan ringkasan, dan siapkan sesi tatap muka.</p>
    <div class="card">
      <h2 style="margin-top:0">Kemajuan pengisian</h2>
      <div class="tbl-wrap"><table class="tbl">
        <thead><tr><th>Komisaris</th><th>Penilaian diri</th>${SHAREHOLDERS.map(s => `<th>${esc(s.short)}</th>`).join('')}</tr></thead>
        <tbody>
          <tr><td class="muted">Modul persiapan</td><td></td>${prepRow}</tr>
          ${rows}
        </tbody>
      </table></div>
    </div>
    <div class="grid">
      <div class="card">
        <h3 style="margin-top:0">Ringkasan perbandingan</h3>
        <p class="muted small">Perbandingan penilaian diri dan pandangan pemegang saham, dengan rekomendasi untuk tiap butir.</p>
        <div class="actions"><a class="btn" href="#ringkasan">Buka ringkasan</a></div>
        <p class="small" style="margin-top:1rem">Status: ${ME.shared ? pill('terkirim', 'Sudah dibagikan ke peserta') : pill('belum', 'Hanya terlihat oleh konsultan')}</p>
        <button class="btn secondary" id="share">${ME.shared ? 'Tarik kembali ringkasan' : 'Bagikan ringkasan ke peserta'}</button>
      </div>
      <div class="card">
        <h3 style="margin-top:0">Panduan sesi tatap muka</h3>
        <p class="muted small">Skrip pembukaan, urutan diskusi, dan pertanyaan pemandu yang disusun dari hasil evaluasi.</p>
        <div class="actions"><a class="btn" href="#panduan">Buka panduan</a><a class="btn secondary" href="#persiapan">Lihat modul persiapan</a></div>
      </div>
      <div class="card">
        <h3 style="margin-top:0">Data demo</h3>
        <p class="muted small">Untuk presentasi kelas: isi semua jawaban dengan data contoh fiktif, atau kosongkan untuk mencoba alur dari awal.</p>
        <div class="actions"><button class="btn secondary" id="seed">Isi data contoh</button><button class="btn danger" id="reset">Kosongkan data</button></div>
        <p class="small muted" style="margin-top:.8rem">Penyimpanan: ${esc(ME.storage)}. <a href="#penyimpanan">Detail</a></p>
      </div>
    </div>`;
  document.getElementById('share').onclick = async () => {
    const next = !ME.shared;
    if (next && !(await confirmBox('Bagikan ringkasan?', 'Pemegang saham akan melihat ringkasan kedua komisaris tanpa nama penilai. Setiap komisaris hanya melihat ringkasan dirinya.', 'Bagikan'))) return;
    await api('share', { method: 'POST', body: { shared: next } }); await loadMe(); route();
  };
  document.getElementById('seed').onclick = async () => {
    if (!(await confirmBox('Isi data contoh?', 'Semua jawaban akan diganti dengan data contoh fiktif yang sudah dikirim.', 'Isi data contoh'))) return;
    await api('seed', { method: 'POST' }); await loadMe(); route();
  };
  document.getElementById('reset').onclick = async () => {
    if (!(await confirmBox('Kosongkan semua data?', 'Semua jawaban, status modul persiapan, dan status berbagi akan dihapus. Tindakan ini tidak dapat dibatalkan.', 'Kosongkan'))) return;
    await api('reset', { method: 'POST' }); await loadMe(); route();
  };
}

// ---------- Modul persiapan ----------
function viewPrep() {
  const isPS = ME.user.role === 'pemegang_saham';
  app.innerHTML = `
    <p><a href="#beranda">← Kembali ke beranda</a></p>
    <h1>Modul persiapan pemegang saham</h1>
    <p class="lead">Bacalah modul ini sebelum memberi penilaian. Tujuannya agar penilaian adil, tepat sasaran, dan disampaikan dengan hormat kepada komisaris.</p>
    ${PREP_HTML}
    <div class="card soft" id="finish">
      ${isPS ? (ME.prepDone
        ? `<p class="ok">Anda sudah menyelesaikan modul ini. Silakan lanjut ke evaluasi.</p><a class="btn" href="#beranda">Ke beranda</a>`
        : `<label style="display:flex;gap:.6rem;align-items:flex-start"><input type="checkbox" id="ack" style="margin-top:.4rem">
             <span>Saya sudah membaca modul ini dan memahami bahwa evaluasi bertujuan untuk perbaikan bersama, dengan menilai perilaku terkait peran secara sopan.</span></label>
           <div class="actions"><button class="btn" id="done" disabled>Tandai selesai dan lanjut ke evaluasi</button></div><div id="prepErr"></div>`)
        : `<p class="muted">Halaman ini dibaca oleh pemegang saham sebelum mengisi evaluasi.</p>`}
    </div>`;
  const quiz = document.getElementById('quiz');
  quiz.innerHTML = QUIZ.map((q, i) => `
    <div class="q"><div class="stmt">${i + 1}. ${esc(q.q)}</div>
      ${q.opts.map((o, j) => `<label class="opt"><input type="radio" name="qz${i}" value="${j}"> ${esc(o)}</label>`).join('')}
      <div class="fb" id="fb${i}"></div></div>`).join('');
  quiz.onchange = e => {
    const m = e.target.name?.match(/^qz(\d+)$/); if (!m) return;
    const i = +m[1], j = +e.target.value, q = QUIZ[i];
    document.getElementById('fb' + i).innerHTML = `<div class="${j === q.correct ? 'ok' : 'error'}">${esc(q.fb[j])}</div>`;
  };
  const ack = document.getElementById('ack');
  if (ack) {
    const done = document.getElementById('done');
    ack.onchange = () => { done.disabled = !ack.checked; };
    done.onclick = async () => {
      const msg = document.getElementById('prepErr');
      done.disabled = true; if (msg) msg.innerHTML = '';
      try { await api('prep', { method: 'POST' }); await loadMe(); go('#beranda'); }
      catch (e) {
        done.disabled = !ack.checked;
        if (msg) msg.innerHTML = `<div class="error">${esc(e.message)}</div>`;;
      }
    };
  }
}

// ---------- Formulir evaluasi ----------
async function viewEval(subject) {
  const u = ME.user;
  const subj = person(subject);
  if (!subj) return viewNotFound();
  app.innerHTML = `<p class="loading">Memuat formulir…</p>`;
  let evaluation;
  try { ({ evaluation } = await api('eval', { query: `&subject=${encodeURIComponent(subject)}` })); }
  catch (e) { app.innerHTML = `<p><a href="#beranda">← Kembali</a></p><div class="error">${esc(e.message)}</div>`; return; }

  const isSelf = u.id === subject;
  const ans = evaluation?.answers || {};
  const locked = !!evaluation?.submitted;
  const qs = questionsFor(subject);
  const scale = isSelf ? SCALE : [...SCALE, { v: 0, label: 'Belum tahu', unknown: true }];
  const sapa = subj.type === 'keluarga' ? 'Ibu' : 'Bapak';

  const qCard = (q, idx) => {
    const a = ans[q.id] || {};
    const stmt = isSelf ? q.self : fillName(q.other, subject);
    return `<div class="q" data-q="${q.id}">
      <div class="dim">${idx + 1}. ${esc(q.dim)}</div>
      <div class="stmt">${esc(stmt)}</div>
      <div class="scale" role="radiogroup" aria-label="Nilai">
        ${scale.map(s => `<label class="${s.unknown ? 'unknown' : ''}"><input type="radio" name="${q.id}" value="${s.v}" ${a.score === s.v ? 'checked' : ''} ${locked ? 'disabled' : ''}>
          <span>${s.unknown ? '' : `<b>${s.v}</b>`}${esc(s.label)}</span></label>`).join('')}
      </div>
      <label class="note-label" for="n_${q.id}">${isSelf ? 'Contoh atau penjelasan singkat' : 'Contoh yang Anda lihat langsung, atau harapan Anda'}</label>
      <textarea id="n_${q.id}" name="n_${q.id}" ${locked ? 'readonly' : ''} placeholder="${isSelf ? 'Misalnya: situasi atau keputusan yang menggambarkan hal ini' : 'Misalnya: Dalam rapat bulan Maret, kami melihat…'}">${esc(a.note || '')}</textarea>
    </div>`;
  };
  const openCard = o => `<div class="q" data-q="${o.id}">
      <div class="dim">Pertanyaan terbuka</div>
      <div class="stmt">${esc(isSelf ? o.self : fillName(o.other, subject))}</div>
      <textarea name="n_${o.id}" ${locked ? 'readonly' : ''}>${esc(ans[o.id]?.note || '')}</textarea>
    </div>`;

  app.innerHTML = `
    <p><a href="#beranda">← Kembali ke beranda</a></p>
    <h1>${isSelf ? 'Penilaian diri' : `Evaluasi ${esc(subj.name)}`}</h1>
    ${isSelf
      ? `<div class="card soft"><p>${sapa} yang kami hormati, mohon menilai diri berdasarkan pengalaman selama setahun terakhir. Tidak ada jawaban benar atau salah. Kejujuran ${sapa} akan sangat membantu diskusi bersama keluarga.</p>
         <p class="small muted" style="margin:0">Pemegang saham akan menjawab pertanyaan yang sama setelah ${sapa} mengirim penilaian ini. Jawaban hanya dilihat konsultan sampai ringkasan dibagikan.</p></div>`
      : `<div class="card gold"><p><b>Pengingat sebelum menilai</b></p>
         <ul style="margin:.2rem 0"><li>Nilai perilaku terkait peran yang Anda lihat langsung, bukan pribadi beliau.</li>
         <li>Tulis contoh konkret dan sampaikan sebagai harapan, dengan bahasa yang sopan.</li>
         <li>Bila belum punya cukup informasi, pilih “Belum tahu” dan jelaskan singkat.</li></ul>
         <p class="small" style="margin:0"><a href="#persiapan">Buka lagi contoh kalimat sopan</a></p></div>`}
    ${locked ? `<div class="ok">Penilaian ini sudah dikirim pada ${new Date(evaluation.submittedAt).toLocaleString('id-ID')}. Terima kasih.</div>` : ''}
    <form id="ef">
      <p class="muted small">Skala: 1 Belum terlihat · 2 Kadang-kadang · 3 Cukup · 4 Baik · 5 Sangat baik</p>
      ${qs.map(qCard).join('')}
      ${OPEN.map(openCard).join('')}
      ${locked ? '' : `<div class="sticky-bar"><span class="grow" id="msg">Semua pertanyaan wajib diisi nilai dan penjelasan singkat sebelum dikirim.</span>
        <button type="button" class="btn secondary" id="save">Simpan draf</button>
        <button type="submit" class="btn">Kirim penilaian</button></div>`}
    </form>`;

  if (locked) return;
  const form = document.getElementById('ef');
  const msg = document.getElementById('msg');
  const collect = () => {
    const out = {};
    for (const q of qs) {
      const r = form.querySelector(`input[name="${q.id}"]:checked`);
      out[q.id] = { score: r ? Number(r.value) : null, note: form[`n_${q.id}`].value };
    }
    for (const o of OPEN) out[o.id] = { note: form[`n_${o.id}`].value };
    return out;
  };
  const save = async submit => {
    form.querySelectorAll('.q.missing').forEach(el => el.classList.remove('missing'));
    try {
      await api('eval', { method: 'POST', body: { subject, answers: collect(), submit } });
      if (submit) { await loadMe(); go('#terkirim'); }
      else msg.innerHTML = `<span style="color:var(--green)">Draf tersimpan pukul ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}.</span>`;
    } catch (e) {
      msg.innerHTML = `<span style="color:var(--red)">${esc(e.message)}</span>`;
      (e.data?.missing || []).forEach(id => form.querySelector(`[data-q="${id}"]`)?.classList.add('missing'));
      form.querySelector('.q.missing')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  document.getElementById('save').onclick = () => save(false);
  form.onsubmit = async e => {
    e.preventDefault();
    if (await confirmBox('Kirim penilaian?', 'Setelah dikirim, jawaban tidak dapat diubah lagi.', 'Kirim')) save(true);
  };
}

function viewSent() {
  app.innerHTML = `<div class="card soft" style="margin-top:2rem"><h1>Terima kasih</h1>
    <p class="lead">Penilaian sudah terkirim dan tersimpan dengan aman.</p>
    <a class="btn" href="#beranda">Kembali ke beranda</a></div>`;
}

// ---------- Ringkasan ----------
let SUMMARY_TAB = 0;
async function viewSummary() {
  app.innerHTML = `<p class="loading">Menyusun ringkasan…</p>`;
  let data;
  try { data = await api('summary'); }
  catch (e) { app.innerHTML = `<p><a href="#beranda">← Kembali</a></p><div class="error">${esc(e.message)}</div>`; return; }
  const list = data.summary;
  if (SUMMARY_TAB >= list.length) SUMMARY_TAB = 0;
  const s = list[SUMMARY_TAB];
  const isKons = ME.user.role === 'konsultan';
  const rd = readiness(s);

  const pos = v => `${((v - 1) / 4) * 100}%`;
  const row = i => `<div class="compare">
      <div><div class="small" style="color:var(--gold);font-weight:700">${esc(i.dim)}</div>
        <div>${esc(i.text)}</div>
        <div style="margin-top:.3rem">${i.tags.map(t => pill(t, TAGS[t].label)).join(' ') || pill('belum', 'Data belum lengkap')}</div>
        ${i.tags.length ? `<div class="small muted" style="margin-top:.3rem">${esc(i.tags.map(t => TAGS[t].advice).join(' '))}</div>` : ''}
        <details><summary>Lihat penjelasan</summary>
          ${i.selfNote ? `<div class="quote"><b>Penilaian diri (${i.self})</b>${esc(i.selfNote)}</div>` : ''}
          ${i.psNotes.map(n => `<div class="quote"><b>${esc(n.who)} (${n.score || 'belum tahu'})</b>${esc(n.note)}</div>`).join('')}
        </details>
      </div>
      <div>
        <div class="bar" aria-label="Diri ${i.self ?? '-'}, pemegang saham ${i.avg ?? '-'}">
          ${[1, 2, 3, 4, 5].map(v => `<span class="tick" style="left:${pos(v)}"></span>`).join('')}
          ${i.avg ? `<span class="mk ps" style="left:${pos(i.avg)}" title="Rata-rata pemegang saham">${i.avg}</span>` : ''}
          ${i.self ? `<span class="mk self" style="left:${pos(i.self)}" title="Penilaian diri">${i.self}</span>` : ''}
        </div>
        <div class="small muted" style="display:flex;justify-content:space-between"><span>1</span><span>3</span><span>5</span></div>
      </div>
    </div>`;

  app.innerHTML = `
    <p><a href="#beranda">← Kembali ke beranda</a></p>
    <h1>Ringkasan perbandingan</h1>
    <p class="muted">Membandingkan penilaian diri komisaris dengan rata-rata pandangan pemegang saham. ${isKons ? '' : 'Nama pemegang saham disamarkan.'}</p>
    ${list.length > 1 ? `<div class="tabs">${list.map((x, k) => `<button data-tab="${k}" class="${k === SUMMARY_TAB ? 'on' : ''}">${esc(x.name)}</button>`).join('')}</div>` : ''}
    <div class="card">
      <h2 style="margin-top:0">${esc(s.name)} <span class="small muted">· ${esc(s.roleLabel)}</span></h2>
      <div class="stats">
        <div class="stat"><div class="v">${s.selfAvg ?? '-'}</div><div class="l">Rata-rata penilaian diri</div></div>
        <div class="stat"><div class="v">${s.psAvg ?? '-'}</div><div class="l">Rata-rata pemegang saham</div></div>
        <div class="stat"><div class="v">${s.psDone}/${s.psTotal}</div><div class="l">Pemegang saham mengirim</div></div>
      </div>
      ${rd.complete ? '' : `<p class="error small" style="margin-top:1rem">${esc(rd.banner)}</p>`}
    </div>
    <div class="grid">
      <div class="card soft"><h3 style="margin-top:0">Kekuatan untuk diapresiasi</h3>
        ${s.strengths.length ? `<ul>${s.strengths.map(i => `<li>${esc(i.text)} <span class="small muted">(diri ${i.self}, PS ${i.avg})</span></li>`).join('')}</ul>` : `<p class="muted">${esc(emptyStrengths(s))}</p>`}
        ${rd.provisional && s.strengths.length ? `<p class="small muted">${esc(rd.provisional)}</p>` : ''}</div>
      <div class="card gold"><h3 style="margin-top:0">Prioritas pembahasan</h3>
        ${s.priorities.length ? `<ul>${s.priorities.map(i => `<li>${esc(i.text)} <span class="small muted">(diri ${i.self}, PS ${i.avg})</span></li>`).join('')}</ul>` : `<p class="muted">${esc(emptyPriorities(s))}</p>`}
        ${rd.provisional && s.priorities.length ? `<p class="small muted">${esc(rd.provisional)}</p>` : ''}</div>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.6rem">
        <h2 style="margin:0">Per pertanyaan</h2>
        <div class="legend"><span><i class="self"></i>Penilaian diri</span><span><i class="ps"></i>Rata-rata pemegang saham</span></div>
      </div>
      ${s.items.map(row).join('')}
    </div>
    <div class="card">
      <h2 style="margin-top:0">Jawaban terbuka</h2>
      ${s.open.map(o => `<h3>${esc(o.question)}</h3>
        <div class="quote"><b>Penilaian diri</b>${esc(o.self || '-')}</div>
        ${o.ps.map(x => `<div class="quote"><b>${esc(x.who)}</b>${esc(x.note || '-')}</div>`).join('')}`).join('')}
    </div>
    <div class="card">
      <h3 style="margin-top:0">Cara rekomendasi disusun</h3>
      <p class="small">Selisih = nilai diri dikurangi rata-rata pemegang saham. Selisih 1 poin atau lebih: <b>persepsi berbeda</b>. Selisih −1 atau kurang: <b>kontribusi belum disadari</b>. Selisih kecil dan keduanya 4 ke atas: <b>kekuatan</b>. Selisih kecil dan keduanya di bawah 3,5: <b>area pengembangan bersama</b>. Sebaran nilai antar pemegang saham 2 poin atau lebih: <b>belum satu suara</b>. Jawaban “Belum tahu” tidak dihitung. Aturan ini sederhana dan perlu dikalibrasi oleh praktisi.</p>
    </div>
    <div class="actions">
      <button class="btn" id="pdf">Unduh laporan PDF</button>
      ${isKons ? `<a class="btn secondary" href="#panduan">Buka panduan sesi</a>` : ''}
    </div>
    <p class="small muted" id="pdfmsg"></p>`;

  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { SUMMARY_TAB = +b.dataset.tab; viewSummary(); });
  document.getElementById('pdf').onclick = () => makePdf(list);
}

async function makePdf(list) {
  const m = document.getElementById('pdfmsg');
  if (m) m.textContent = 'Menyiapkan PDF…';
  try {
    const { downloadPdf } = await import('./pdf.js');
    const res = await downloadPdf(list, { viewer: `${ME.user.name} (${ME.user.roleLabel})` });
    if (m) m.textContent = res === 'declined' ? 'Unduhan dibatalkan.' : 'PDF sudah diunduh.';
  } catch (e) {
    console.error(e);
    if (m) m.textContent = e.userMessage || 'PDF gagal dibuat (pustaka PDF tidak dapat dimuat). Coba lagi beberapa saat lagi.';
  }
}

// ---------- Panduan sesi ----------
let GUIDE_TAB = 0;
async function viewGuide() {
  if (ME.user.role !== 'konsultan') return viewNotFound();
  app.innerHTML = `<p class="loading">Menyusun panduan…</p>`;
  const { summary } = await api('summary');
  const s = summary[GUIDE_TAB] || summary[0];
  const g = buildGuide(s);
  app.innerHTML = `
    <p><a href="#beranda">← Kembali ke beranda</a></p>
    <h1>Panduan sesi tatap muka</h1>
    <p class="lead">Disusun otomatis dari hasil evaluasi. Sesuaikan dengan situasi keluarga dan karakter komisaris.</p>
    <div class="tabs">${summary.map((x, k) => `<button data-tab="${k}" class="${k === GUIDE_TAB ? 'on' : ''}">Sesi dengan ${esc(x.short)}</button>`).join('')}</div>
    ${readiness(s).complete ? '' : `<div class="error">${esc(readiness(s).banner)} ${readiness(s).partial ? 'Butir di panduan ini masih sementara.' : 'Panduan masih umum.'}</div>`}
    <div class="card"><h2 style="margin-top:0">1. Persiapan sebelum sesi</h2><ul>${g.before.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>
    <div class="card"><h2 style="margin-top:0">2. Skrip pembukaan</h2><div class="script">${esc(g.opening)}</div>
      <h3>Aturan diskusi yang disepakati di awal</h3><ul>${g.rules.map(b => `<li>${esc(b)}</li>`).join('')}</ul></div>
    <div class="card"><h2 style="margin-top:0">3. Urutan diskusi (±70 menit)</h2>
      <ol class="timeline">${g.order.map(o => `<li><div class="dur">${esc(o.dur)}</div><b>${esc(o.title)}</b><p class="muted" style="margin:.2rem 0">${esc(o.body)}</p></li>`).join('')}</ol></div>
    <div class="grid">
      <div class="card soft"><h3 style="margin-top:0">Kalimat apresiasi</h3>
        ${g.strengths.length ? g.strengths.map(x => `<p class="script" style="font-size:.95rem">${esc(x.line)}</p>`).join('') : `<p class="muted">${esc(readiness(s).complete ? 'Belum ada butir kekuatan yang menonjol.' : emptyStrengths(s))}</p>`}</div>
      <div class="card gold"><h3 style="margin-top:0">Butir prioritas dan pertanyaan pemandu</h3>
        ${g.discuss.length ? g.discuss.map(d => `<p><b>${esc(d.text)}</b> <span class="small muted">(diri ${d.self}, PS ${d.avg})</span></p><ul>${d.prompts.map(p => `<li class="small">${esc(p)}</li>`).join('')}</ul>`).join('') : `<p class="muted">${esc(readiness(s).complete ? 'Tidak ada perbedaan besar.' : emptyPriorities(s))}</p>`}</div>
    </div>
    <div class="card"><h2 style="margin-top:0">4. Skrip penutup</h2><div class="script">${esc(g.closing)}</div></div>
    <div class="card"><h2 style="margin-top:0">5. Yang sebaiknya dihindari</h2>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Hindari</th><th>Sebagai gantinya</th></tr></thead>
      <tbody>${g.avoid.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h2 style="margin-top:0">6. Lembar kesepakatan pengembangan</h2>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Langkah konkret</th><th>Dukungan yang dibutuhkan</th><th>Penanggung jawab</th><th>Waktu tinjau</th></tr></thead>
      <tbody>${[1, 2, 3].map(() => '<tr><td style="height:2.4rem"></td><td></td><td></td><td></td></tr>').join('')}</tbody></table></div>
      <p class="small muted">Isi bersama di akhir sesi. Rekaman audio dan rujukan family constitution direncanakan pada tahap 2.</p></div>
    <div class="actions"><button class="btn" id="pdf">Unduh laporan PDF (termasuk panduan)</button>${window.EVALKOM_LOCAL ? '' : '<button class="btn secondary" onclick="window.print()">Cetak halaman ini</button>'}</div>
    <p class="small muted" id="pdfmsg"></p>`;
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { GUIDE_TAB = +b.dataset.tab; viewGuide(); });
  document.getElementById('pdf').onclick = () => makePdf(summary);
}

// ---------- Penyimpanan ----------
function viewStorage() {
  app.innerHTML = `
    <p><a href="#beranda">← Kembali ke beranda</a></p>
    <h1>Tentang penyimpanan dan keamanan data</h1>
    <div class="card">
      <h3 style="margin-top:0">Di mana data disimpan</h3>
      <p>Jawaban evaluasi disimpan di <b>${esc(ME.storage)}</b>.</p>
      <p>${esc(ME.storageNote || 'Penyimpanan ini milik Vercel, tempat aplikasi berjalan, dan diatur privat: berkas tidak bisa dibuka lewat tautan publik dan hanya dapat dibaca oleh server aplikasi ini.')}</p>
      <h3>Siapa melihat apa</h3>
      <ul>
        <li><b>Konsultan</b>: semua jawaban lengkap dengan nama penilai.</li>
        <li><b>Pemegang saham</b>: hanya jawaban sendiri, lalu ringkasan kedua komisaris tanpa nama penilai setelah dibagikan konsultan.</li>
        <li><b>Komisaris</b>: hanya penilaian diri sendiri, lalu ringkasan tentang dirinya tanpa nama penilai setelah dibagikan.</li>
      </ul>
      <h3>Pengamanan lain</h3>
      <ul>
        ${(ME.securityNotes || ['Koneksi selalu melalui HTTPS. Sesi masuk memakai cookie bertanda tangan (HttpOnly) yang berlaku 8 jam.', 'Kata sandi tidak disimpan sebagai teks asli (disimpan dalam bentuk hash).']).map(t => `<li>${esc(t)}</li>`).join('')}
        <li>Laporan PDF dibuat langsung di peramban Anda, tidak dikirim ke layanan lain.</li>
        <li>Tidak ada jawaban yang dikirim ke layanan AI.</li>
      </ul>
      <h3>Batasan prototipe</h3>
      <p class="muted">Ini prototipe tugas kelas dengan akun demo bersama dan data fiktif. Sebelum dipakai klien nyata diperlukan akun pribadi per orang, kata sandi yang kuat, persetujuan penggunaan data, kebijakan retensi, dan peninjauan keamanan.</p>
    </div>`;
}

function viewNotFound() {
  app.innerHTML = `<div class="card"><h1>Halaman tidak ditemukan</h1><a class="btn" href="#beranda">Ke beranda</a></div>`;
}

// ---------- Router ----------
async function route() {
  const h = location.hash.slice(1) || 'beranda';
  if (/^m\d$/.test(h)) return; // lompatan dalam modul persiapan
  if (!ME) await loadMe();
  if (!ME) { renderUserbox(); return viewLogin(); }
  if (h === 'masuk') { go('#beranda'); return; }
  window.scrollTo(0, 0);
  const m = h.match(/^evaluasi-(independen|keluarga)$/);
  if (m) return viewEval('kom_' + m[1]);
  switch (h) {
    case 'beranda': return viewHome();
    case 'persiapan': return viewPrep();
    case 'ringkasan': return viewSummary();
    case 'panduan': return viewGuide();
    case 'penyimpanan': return viewStorage();
    case 'terkirim': return viewSent();
    default: return viewNotFound();
  }
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-jump]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth' });
});
window.addEventListener('hashchange', route);
route();
