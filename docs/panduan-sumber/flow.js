// Penggambar diagram alur sederhana (SVG) untuk panduan.
const NS = 'http://www.w3.org/2000/svg';
const C = { green: '#1f4d3f', gold: '#a87a1e', goldBg: '#f7ecd6', cream: '#faf6ee', red: '#a33a2f', redBg: '#fbe9e6', line: '#4a5a54', muted: '#6b6b6b' };

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

function textBlock(g, x, y, text, { size = 11.5, color = '#1d1d1d', weight = 'normal', anchor = 'middle' } = {}) {
  const lines = text.split('\n');
  const lh = size * 1.25;
  const y0 = y - ((lines.length - 1) * lh) / 2 + size * 0.35;
  lines.forEach((ln, i) => {
    const t = el('text', { x, y: y0 + i * lh, 'font-size': size, fill: color, 'font-weight': weight, 'text-anchor': anchor }, g);
    t.textContent = ln;
  });
}

// node: {id, x (tengah), y (atas), w, h, text, type}
function anchor(n, side) {
  const cx = n.x, cy = n.y + n.h / 2;
  if (side === 't') return [cx, n.y];
  if (side === 'b') return [cx, n.y + n.h];
  if (side === 'l') return [cx - n.w / 2, cy];
  if (side === 'r') return [cx + n.w / 2, cy];
}

export function flow(container, { w, h, nodes, edges, lanes }) {
  const svg = el('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', 'font-family': 'Liberation Sans, DejaVu Sans, Arial, sans-serif' });
  const defs = el('defs', {}, svg);
  const mk = el('marker', { id: 'ah' + container.id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0,0 L10,5 L0,10 z', fill: C.line }, mk);

  if (lanes) {
    lanes.forEach((ln, i) => {
      el('rect', { x: 0, y: ln.y, width: w, height: ln.h, fill: i % 2 ? '#ffffff' : C.cream, stroke: '#e3dccb' }, svg);
      el('rect', { x: 0, y: ln.y, width: 84, height: ln.h, fill: C.green, opacity: 0.92 }, svg);
      textBlock(svg, 42, ln.y + ln.h / 2, ln.label, { size: 11.5, color: '#fff', weight: 'bold' });
    });
  }

  const N = Object.fromEntries(nodes.map(n => [n.id, { w: 200, h: 42, type: 'step', ...n }]));
  const eg = el('g', {}, svg);
  const ng = el('g', {}, svg);

  for (const n of Object.values(N)) {
    const x0 = n.x - n.w / 2;
    let fill = '#fff', stroke = C.green, tc = '#1d1d1d', weight = 'normal', dash = '';
    if (n.type === 'start' || n.type === 'end') {
      fill = C.green; tc = '#fff'; weight = 'bold';
      el('rect', { x: x0, y: n.y, width: n.w, height: n.h, rx: Math.min(n.h / 2, 22), fill, stroke }, ng);
    } else if (n.type === 'decision') {
      const cx = n.x, cy = n.y + n.h / 2;
      el('polygon', { points: `${cx},${n.y} ${cx + n.w / 2},${cy} ${cx},${n.y + n.h} ${cx - n.w / 2},${cy}`, fill: C.goldBg, stroke: C.gold, 'stroke-width': 1.4 }, ng);
    } else {
      if (n.type === 'wait') { fill = C.cream; stroke = C.gold; dash = '5 4'; }
      if (n.type === 'warn') { fill = C.redBg; stroke = C.red; }
      if (n.type === 'tag') { fill = '#e6efe9'; stroke = C.green; weight = 'bold'; }
      if (n.type === 'tag2') { fill = C.goldBg; stroke = C.gold; weight = 'bold'; }
      el('rect', { x: x0, y: n.y, width: n.w, height: n.h, rx: 8, fill, stroke, 'stroke-width': 1.3, ...(dash ? { 'stroke-dasharray': dash } : {}) }, ng);
    }
    textBlock(ng, n.x, n.y + n.h / 2, n.text, { size: n.size || 11.5, color: tc, weight });
  }

  for (const e of edges) {
    const [a, b, label, o = {}] = e;
    const A = N[a], B = N[b];
    const f = o.f || 'b', t = o.t || 't';
    const p1 = anchor(A, f), p2 = anchor(B, t);
    let pts;
    if (o.pts) pts = [p1, ...o.pts, p2];
    else {
      const vf = f === 't' || f === 'b', vt = t === 't' || t === 'b';
      if (vf && vt) pts = p1[0] === p2[0] ? [p1, p2] : [p1, [p1[0], (p1[1] + p2[1]) / 2], [p2[0], (p1[1] + p2[1]) / 2], p2];
      else if (!vf && !vt) pts = p1[1] === p2[1] ? [p1, p2] : [p1, [(p1[0] + p2[0]) / 2, p1[1]], [(p1[0] + p2[0]) / 2, p2[1]], p2];
      else if (vf) pts = [p1, [p1[0], p2[1]], p2];
      else pts = [p1, [p2[0], p1[1]], p2];
    }
    el('polyline', { points: pts.map(p => p.join(',')).join(' '), fill: 'none', stroke: C.line, 'stroke-width': 1.3, 'marker-end': `url(#ah${container.id})`, ...(o.dash ? { 'stroke-dasharray': '5 4' } : {}) }, eg);
    if (label) {
      let lx, ly, an = 'start';
      if (o.lx !== undefined) { lx = o.lx; ly = o.ly; an = o.la || 'middle'; }
      else if (f === 'b') { lx = p1[0] + 7; ly = p1[1] + 14; }
      else if (f === 't') { lx = p1[0] + 7; ly = p1[1] - 6; }
      else if (f === 'r') { lx = p1[0] + 6; ly = p1[1] - 6; }
      else { lx = p1[0] - 6; ly = p1[1] - 6; an = 'end'; }
      const t = el('text', { x: lx, y: ly, 'font-size': 10.5, fill: C.gold, 'font-weight': 'bold', 'text-anchor': an }, eg);
      t.textContent = label;
    }
  }
  container.appendChild(svg);
}
