// Penyimpanan data: Vercel Blob dengan akses PRIVAT (tidak bisa dibuka lewat URL publik).
// Tanpa BLOB_READ_WRITE_TOKEN data disimpan di folder .data/ (uji lokal).
// Di Vercel folder proyek hanya-baca, jadi tanpa token data jatuh ke /tmp: aplikasi tetap
// jalan, tetapi data hanya sementara (hilang saat server tidur/berganti instans).
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Token Blob: BLOB_READ_WRITE_TOKEN, atau variabel lain berisi token Blob
// (misalnya bila store dihubungkan dengan prefix nama variabel yang berbeda).
const tokenVar = process.env.BLOB_READ_WRITE_TOKEN ? 'BLOB_READ_WRITE_TOKEN'
  : Object.keys(process.env).find(k => String(process.env[k] || '').startsWith('vercel_blob_rw_'));
const token = tokenVar ? process.env[tokenVar] : undefined;
// Proyek Vercel baru memakai OIDC: hanya BLOB_STORE_ID yang ditambahkan, dan @vercel/blob
// otomatis memakai token OIDC dari Vercel. Token lama (read-write) tetap didukung.
const storeId = process.env.BLOB_STORE_ID;
const useBlob = !!token || !!storeId;
const onVercel = !!process.env.VERCEL;
const LOCAL_DIR = onVercel ? path.join(os.tmpdir(), 'evalkom-data') : path.join(process.cwd(), '.data');
const PREFIX = 'evaluasi-komisaris/';

export async function getJSON(key) {
  if (!useBlob) {
    try { return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, key), 'utf8')); }
    catch { return null; }
  }
  const { get } = await import('@vercel/blob');
  try {
    const r = await get(PREFIX + key, { access: 'private', useCache: false, token });
    if (!r || r.statusCode !== 200) return null;
    const text = await new Response(r.stream).text();
    return JSON.parse(text);
  } catch (e) {
    if (String(e?.name || '').includes('NotFound') || /not.?found/i.test(String(e?.message))) return null;
    throw e;
  }
}

export async function putJSON(key, value) {
  const body = JSON.stringify(value);
  if (!useBlob) {
    const file = path.join(LOCAL_DIR, key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, body);
    return;
  }
  const { put } = await import('@vercel/blob');
  await put(PREFIX + key, body, {
    access: 'private', allowOverwrite: true, addRandomSuffix: false,
    contentType: 'application/json', cacheControlMaxAge: 60, token,
  });
}

export async function delKeys(keys) {
  if (!useBlob) {
    await Promise.all(keys.map(k => fs.rm(path.join(LOCAL_DIR, k), { force: true })));
    return;
  }
  const { del } = await import('@vercel/blob');
  await Promise.all(keys.map(k => del(PREFIX + k, { token }).catch(() => {})));
}

export const storageLabel = useBlob
  ? `Vercel Blob (privat, ${token ? (tokenVar === 'BLOB_READ_WRITE_TOKEN' ? 'token' : `token dari ${tokenVar}`) : 'OIDC'})`
  : onVercel
    ? 'Penyimpanan sementara server (Vercel Blob belum terhubung)'
    : 'Folder lokal .data (mode uji lokal)';

// Catatan tambahan untuk halaman penyimpanan (versi server memakai teks bawaan).
export const storageNote = !useBlob && onVercel
  ? 'PERHATIAN: Vercel Blob belum dihubungkan ke proyek ini, jadi jawaban disimpan sementara di memori server dan bisa hilang kapan saja. Hubungkan Blob store (akses Private) di tab Storage proyek Vercel lalu deploy ulang.'
  : null;
export const securityNotes = null;
