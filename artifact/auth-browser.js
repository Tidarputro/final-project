// Login demo versi artifact: diperiksa di peramban (bukan pengamanan sungguhan).
import { PEOPLE } from '../public/js/content.js';
const DEMO_PASSWORD = 'Komisaris2026';
const USERNAMES = { konsultan: 'konsultan', hendra: 'kom_independen', ratna: 'kom_keluarga', andi: 'ps_andi', bunga: 'ps_bunga', citra: 'ps_citra' };
const COOKIE = 'evalkom_sesi';
export function checkLogin(username, password) {
  const id = USERNAMES[String(username || '').trim().toLowerCase()];
  if (!id || String(password || '') !== DEMO_PASSWORD) return null;
  return PEOPLE.find(p => p.id === id);
}
export const makeCookie = userId => `${COOKIE}=${userId}`;
export const clearCookie = () => `${COOKIE}=`;
export function currentUser(req) {
  const m = (req.headers.cookie || '').match(/evalkom_sesi=([\w]+)/);
  return m ? PEOPLE.find(p => p.id === m[1]) || null : null;
}
