// Penyimpanan versi artifact Claude: basis data artifact (bersama untuk semua yang membuka
// artifact ini) bila tersedia; jika tidak, localStorage di peramban ini saja.
let backend = null;
export let storageLabel = 'Penyimpanan peramban ini (localStorage)';
export let storageNote = null;
export let securityNotes = [
  'Versi artifact ini memakai login demo yang diperiksa di peramban. Ini cukup untuk peragaan kelas, bukan pengamanan sungguhan.',
  'Sesi masuk hanya berlaku di tab ini dan hilang saat tab ditutup.',
];

const docPath = key => 'evalkom/' + key.replace(/^meta\//, '').replace(/^evals\//, '').replace(/\.json$/, '');

async function init() {
  if (backend) return backend;
  let db = null;
  try {
    db = await Promise.race([
      window.claude?.use ? window.claude.use('db') : Promise.resolve(null),
      new Promise(r => setTimeout(() => r(null), 8000)),
    ]);
  } catch { db = null; }
  if (db) {
    storageLabel = 'Basis data artifact Claude (bersama)';
    storageNote = 'Data tersimpan di basis data milik artifact ini di Claude dan dapat dibaca oleh siapa pun yang diberi akses ke artifact ini. Hanya pemilik dan kontributor artifact yang dapat menyimpan jawaban. Karena itu gunakan hanya data fiktif.';
    backend = {
      async get(key) { const s = await db.doc(docPath(key)).get(); return s.exists ? JSON.parse(JSON.stringify(s.data())) : null; },
      async put(key, v) { await db.doc(docPath(key)).set(JSON.parse(JSON.stringify(v))); },
      async del(key) { try { await db.doc(docPath(key)).delete(); } catch {} },
    };
  } else {
    storageNote = 'Basis data artifact tidak tersedia di tampilan ini, sehingga data hanya tersimpan di peramban yang sedang dipakai. Cocok untuk peragaan di satu perangkat: berganti akun dengan tombol Keluar.';
    const ls = (() => { try { localStorage.setItem('_t', '1'); localStorage.removeItem('_t'); return localStorage; } catch { return null; } })();
    const mem = new Map();
    backend = {
      async get(key) { const v = ls ? ls.getItem('evalkom:' + key) : mem.get(key); return v ? JSON.parse(v) : null; },
      async put(key, v) { const t = JSON.stringify(v); ls ? ls.setItem('evalkom:' + key, t) : mem.set(key, t); },
      async del(key) { ls ? ls.removeItem('evalkom:' + key) : mem.delete(key); },
    };
  }
  return backend;
}

export async function getJSON(key) { return (await init()).get(key); }
export async function putJSON(key, value) { return (await init()).put(key, value); }
export async function delKeys(keys) { const b = await init(); await Promise.all(keys.map(k => b.del(k))); }
export { init as initStore };
