import crypto from 'node:crypto';
import { PEOPLE } from '../public/js/content.js';

// Sandi akun demo disimpan sebagai hash (scrypt), bukan teks asli.
// Semua akun demo memakai sandi yang sama: lihat README.
const SALT = 'evalkom-demo-salt-v1';
const hash = pw => crypto.scryptSync(pw, SALT, 32).toString('hex');
const DEMO_HASH = '597e695a4aa857839fb6e2d3f8c2c3ec533f182692c7e2c0af46f48e60ad74db';

const USERNAMES = {
  konsultan: 'konsultan',
  hendra: 'kom_independen',
  ratna: 'kom_keluarga',
  andi: 'ps_andi',
  bunga: 'ps_bunga',
  citra: 'ps_citra',
};

// Kunci penanda tangan sesi: SESSION_SECRET bila ada; jika tidak, diturunkan dari token Blob
// (rahasia sisi server yang sudah ada). Mode lokal memakai kunci pengembangan.
const SECRET = process.env.SESSION_SECRET
  || (process.env.BLOB_READ_WRITE_TOKEN && crypto.createHash('sha256').update('sesi:' + process.env.BLOB_READ_WRITE_TOKEN).digest('hex'))
  || 'dev-only-secret';
const COOKIE = 'evalkom_sesi';
const MAX_AGE = 60 * 60 * 8; // 8 jam

export function checkLogin(username, password) {
  const id = USERNAMES[String(username || '').trim().toLowerCase()];
  if (!id) return null;
  const a = Buffer.from(hash(String(password || '')), 'hex');
  const b = Buffer.from(DEMO_HASH, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return PEOPLE.find(p => p.id === id);
}

function sign(data) {
  return crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
}

export function makeCookie(userId) {
  const payload = Buffer.from(JSON.stringify({ u: userId, exp: Date.now() + MAX_AGE * 1000 })).toString('base64url');
  const token = payload + '.' + sign(payload);
  const secure = process.env.VERCEL ? '; Secure' : '';
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`;
}

export function clearCookie() {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function currentUser(req) {
  const raw = req.headers.cookie || '';
  const m = raw.split(/;\s*/).find(c => c.startsWith(COOKIE + '='));
  if (!m) return null;
  const [payload, sig] = m.slice(COOKIE.length + 1).split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const { u, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (Date.now() > exp) return null;
    return PEOPLE.find(p => p.id === u) || null;
  } catch { return null; }
}

export const _hashForSetup = hash;
