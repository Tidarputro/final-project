// Penyimpanan data: Vercel Blob dengan akses PRIVAT (tidak bisa dibuka lewat URL publik).
// Untuk uji lokal (tanpa BLOB_READ_WRITE_TOKEN) data disimpan di folder .data/.
import { promises as fs } from 'node:fs';
import path from 'node:path';

const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
const LOCAL_DIR = path.join(process.cwd(), '.data');
const PREFIX = 'evaluasi-komisaris/';

export async function getJSON(key) {
  if (!useBlob) {
    try { return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, key), 'utf8')); }
    catch { return null; }
  }
  const { get } = await import('@vercel/blob');
  try {
    const r = await get(PREFIX + key, { access: 'private', useCache: false });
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
    contentType: 'application/json', cacheControlMaxAge: 60,
  });
}

export async function delKeys(keys) {
  if (!useBlob) {
    await Promise.all(keys.map(k => fs.rm(path.join(LOCAL_DIR, k), { force: true })));
    return;
  }
  const { del } = await import('@vercel/blob');
  await Promise.all(keys.map(k => del(PREFIX + k).catch(() => {})));
}

export const storageLabel = useBlob
  ? 'Vercel Blob (privat, region Singapura)'
  : 'Folder lokal .data (mode uji lokal)';

// Catatan tambahan untuk halaman penyimpanan (versi server memakai teks bawaan).
export const storageNote = null;
export const securityNotes = null;
