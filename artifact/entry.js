// Titik masuk versi artifact: menjalankan logika server yang sama di peramban.
import handler from '../api/main.js';
import { initStore } from '../lib/store.js';

const SKEY = 'evalkom_sesi_tab';
let session = (() => { try { return sessionStorage.getItem(SKEY) || ''; } catch { return ''; } })();
const setSession = v => { session = v; try { v ? sessionStorage.setItem(SKEY, v) : sessionStorage.removeItem(SKEY); } catch {} };

window.EVALKOM_LOCAL = (action, { method, body, query }) => new Promise(resolve => {
  const req = { method, url: `/api/main?a=${action}${query || ''}`, headers: { cookie: session ? `evalkom_sesi=${session}` : '' }, body: body || {} };
  const headers = {};
  const res = {
    statusCode: 200,
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    end(txt) {
      const c = headers['set-cookie'];
      if (c) setSession(c.split('=')[1] || '');
      resolve({ status: this.statusCode, data: JSON.parse(txt || '{}') });
    },
  };
  handler(req, res);
});

window.EVALKOM_SAVE = async (filename, blob) => {
  const dl = window.claude?.use ? await window.claude.use('downloads') : null;
  if (!dl) { const e = new Error('unavailable'); e.userMessage = 'Unduhan tidak tersedia di tampilan ini. Buka artifact di claude.ai sebagai pemilik atau kontributor.'; throw e; }
  try { await dl.save({ filename, data: blob }); return 'saved'; }
  catch (err) { if (err?.code === 'declined') return 'declined'; const e = new Error(err?.message || 'gagal'); e.userMessage = 'PDF tidak dapat disimpan di tampilan ini.'; throw e; }
};

initStore();
import('../public/js/app.js');
