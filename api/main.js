import { checkLogin, makeCookie, clearCookie, currentUser } from '../lib/auth.js';
import { getJSON, putJSON, delKeys, storageLabel, storageNote, securityNotes } from '../lib/store.js';
import { buildSummary, evalKeys } from '../lib/summary.js';
import { seedEvals } from '../lib/seed.js';
import { PEOPLE, COMMISSIONERS, SHAREHOLDERS, questionsFor, OPEN, person } from '../public/js/content.js';

const STATE_KEY = 'meta/state.json';
const evalKey = (evaluator, subject) => `evals/${evaluator}__${subject}.json`;
const MAX_NOTE = 2000;

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  const chunks = [];
  for await (const ch of req) chunks.push(ch);
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { return {}; }
}

function send(res, status, data, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(data));
}

async function getState() {
  return (await getJSON(STATE_KEY)) || { shared: false, prep: {} };
}

async function allEvals() {
  const keys = evalKeys();
  const vals = await Promise.all(keys.map(k => getJSON(`evals/${k}.json`)));
  const out = {};
  keys.forEach((k, i) => { if (vals[i]) out[k] = vals[i]; });
  return out;
}

function progress(evals, state) {
  return COMMISSIONERS.map(c => ({
    subject: c.id,
    self: evals[`${c.id}__${c.id}`]?.submitted ? 'terkirim' : (evals[`${c.id}__${c.id}`] ? 'draf' : 'belum'),
    shareholders: SHAREHOLDERS.map(s => ({
      id: s.id,
      prep: !!state.prep?.[s.id],
      status: evals[`${s.id}__${c.id}`]?.submitted ? 'terkirim' : (evals[`${s.id}__${c.id}`] ? 'draf' : 'belum'),
    })),
  }));
}

function canEvaluate(user, subject, evals, state) {
  const subj = person(subject);
  if (!subj || subj.role !== 'komisaris') return 'Komisaris tidak ditemukan.';
  if (user.role === 'komisaris') return user.id === subject ? null : 'Komisaris hanya mengisi penilaian diri sendiri.';
  if (user.role === 'pemegang_saham') {
    if (!state.prep?.[user.id]) return 'Silakan selesaikan modul persiapan terlebih dahulu.';
    if (!evals[`${subject}__${subject}`]?.submitted) return `${subj.short} belum mengirim penilaian diri. Penilaian pemegang saham dibuka setelah itu.`;
    return null;
  }
  return 'Peran ini tidak mengisi evaluasi.';
}

function sanitize(answers, subject, allowUnknown) {
  const clean = {};
  for (const q of questionsFor(subject)) {
    const a = answers?.[q.id] || {};
    const score = a.score === null || a.score === undefined || a.score === '' ? NaN : Number(a.score);
    clean[q.id] = { score: (score >= 1 && score <= 5) || (allowUnknown && score === 0) ? Math.round(score) : null, note: String(a.note || '').slice(0, MAX_NOTE) };
  }
  for (const o of OPEN) clean[o.id] = { note: String(answers?.[o.id]?.note || '').slice(0, MAX_NOTE) };
  return clean;
}

function incomplete(clean, subject) {
  const missing = [];
  for (const q of questionsFor(subject)) {
    if (clean[q.id].score === null || clean[q.id].note.trim().length < 5) missing.push(q.id);
  }
  for (const o of OPEN) if (clean[o.id].note.trim().length < 5) missing.push(o.id);
  return missing;
}

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const a = url.searchParams.get('a');
  try {
    if (a === 'login' && req.method === 'POST') {
      const { username, password } = await readBody(req);
      const user = checkLogin(username, password);
      if (!user) return send(res, 401, { error: 'Nama pengguna atau kata sandi belum tepat.' });
      return send(res, 200, { user }, { 'Set-Cookie': makeCookie(user.id) });
    }
    if (a === 'logout') return send(res, 200, { ok: true }, { 'Set-Cookie': clearCookie() });

    const user = currentUser(req);
    if (!user) return send(res, 401, { error: 'Sesi berakhir. Silakan masuk kembali.' });

    if (a === 'me') {
      const [state, evals] = await Promise.all([getState(), allEvals()]);
      return send(res, 200, {
        user, people: PEOPLE, shared: !!state.shared, prepDone: !!state.prep?.[user.id],
        progress: progress(evals, state), storage: storageLabel, storageNote, securityNotes,
      });
    }

    if (a === 'prep' && req.method === 'POST') {
      if (user.role !== 'pemegang_saham') return send(res, 403, { error: 'Hanya untuk pemegang saham.' });
      const state = await getState();
      state.prep = { ...(state.prep || {}), [user.id]: new Date().toISOString() };
      await putJSON(STATE_KEY, state);
      return send(res, 200, { ok: true });
    }

    if (a === 'eval' && req.method === 'GET') {
      const subject = url.searchParams.get('subject');
      const [state, evals] = await Promise.all([getState(), allEvals()]);
      const blocked = canEvaluate(user, subject, evals, state);
      if (blocked) return send(res, 403, { error: blocked });
      return send(res, 200, { evaluation: evals[`${user.id}__${subject}`] || null });
    }

    if (a === 'eval' && req.method === 'POST') {
      const { subject, answers, submit } = await readBody(req);
      const [state, evals] = await Promise.all([getState(), allEvals()]);
      const blocked = canEvaluate(user, subject, evals, state);
      if (blocked) return send(res, 403, { error: blocked });
      const existing = evals[`${user.id}__${subject}`];
      if (existing?.submitted) return send(res, 409, { error: 'Penilaian ini sudah dikirim dan tidak dapat diubah lagi.' });
      const clean = sanitize(answers, subject, user.role === 'pemegang_saham');
      if (submit) {
        const missing = incomplete(clean, subject);
        if (missing.length) return send(res, 400, { error: 'Masih ada pertanyaan yang belum lengkap (nilai dan penjelasan singkat).', missing });
      }
      const now = new Date().toISOString();
      const doc = { answers: clean, submitted: !!submit, updatedAt: now, ...(submit ? { submittedAt: now } : {}) };
      await putJSON(evalKey(user.id, subject), doc);
      return send(res, 200, { ok: true, evaluation: doc });
    }

    if (a === 'summary') {
      const [state, evals] = await Promise.all([getState(), allEvals()]);
      const isKons = user.role === 'konsultan';
      if (!isKons && !state.shared) return send(res, 403, { error: 'Ringkasan belum dibagikan oleh konsultan.' });
      let summary = buildSummary(evals, { anonymize: !isKons });
      if (user.role === 'komisaris') summary = summary.filter(s => s.subject === user.id);
      return send(res, 200, { summary, shared: !!state.shared, generatedAt: new Date().toISOString() });
    }

    if (user.role !== 'konsultan') return send(res, 403, { error: 'Tindakan ini hanya untuk konsultan.' });

    if (a === 'share' && req.method === 'POST') {
      const { shared } = await readBody(req);
      const state = await getState();
      state.shared = !!shared;
      await putJSON(STATE_KEY, state);
      return send(res, 200, { ok: true, shared: state.shared });
    }

    if (a === 'seed' && req.method === 'POST') {
      const data = seedEvals();
      await Promise.all(Object.entries(data).map(([k, v]) => putJSON(`evals/${k}.json`, v)));
      const state = await getState();
      state.prep = Object.fromEntries(SHAREHOLDERS.map(s => [s.id, new Date().toISOString()]));
      await putJSON(STATE_KEY, state);
      return send(res, 200, { ok: true });
    }

    if (a === 'reset' && req.method === 'POST') {
      await delKeys(evalKeys().map(k => `evals/${k}.json`));
      await putJSON(STATE_KEY, { shared: false, prep: {} });
      return send(res, 200, { ok: true });
    }

    return send(res, 404, { error: 'Tidak dikenal.' });
  } catch (e) {
    console.error(e);
    return send(res, 500, { error: 'Terjadi kendala di server. Silakan coba lagi.' });
  }
}
