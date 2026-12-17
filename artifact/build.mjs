import { build } from '/tmp/pt/node_modules/esbuild/lib/main.js';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const alias = {
  name: 'alias-browser',
  setup(b) {
    b.onResolve({ filter: /lib\/store\.js$/ }, () => ({ path: path.join(root, 'artifact/store-browser.js') }));
    b.onResolve({ filter: /lib\/auth\.js$/ }, () => ({ path: path.join(root, 'artifact/auth-browser.js') }));
  },
};
const r = await build({ entryPoints: [path.join(root, 'artifact/entry.js')], bundle: true, format: 'iife', write: false, plugins: [alias], target: 'es2020', minify: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = fs.readFileSync(path.join(root, 'public/css/style.css'), 'utf8');
let html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
html = html.replace('<title>Ruang Evaluasi Komisaris</title>', '<title>Ruang Evaluasi Komisaris</title>\n  <meta name="claude:search" content="Aplikasi evaluasi dewan komisaris untuk perusahaan keluarga. Pemegang saham, komisaris, dan konsultan masuk dengan akun demo, mengisi penilaian dua arah, lalu melihat ringkasan perbandingan, panduan sesi tatap muka, dan laporan PDF. Tampilan hijau tua dan krem dalam Bahasa Indonesia.">\n  <style>:root{color-scheme:light}</style>');
html = html.replace('<link rel="stylesheet" href="/css/style.css">', `<style>\n${css}\n</style>`);
html = html.replace('<script type="module" src="/js/app.js"></script>', `<script>\n${js}\n</script>`);
fs.mkdirSync(path.join(root, 'artifact/dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'artifact/dist/index.html'), html);
console.log('bytes', html.length);
