// One simulation per concept. Board is 360 x 360 logical units.
const TAU = Math.PI * 2;
const C = {pos:'#ff6b6b', neg:'#4d9bff', field:'#ffc94d', force:'#4ade80', surf:'#c4a1ff', ink:'#eef2ff', dim:'#97a4cf', neu:'#8d96ad'};
const K = 9e9, EPS = 8.85e-12;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2;
const sci = v => { if (!v) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); if (e > -2 && e < 4) return String(+v.toPrecision(3)); return (v / 10**e).toFixed(2) + ' × 10<sup>' + e + '</sup>'; };

function ln(g, x1, y1, x2, y2, col, w = 1.5, dash) { g.save(); g.strokeStyle = col; g.lineWidth = w; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); }
function head(g, x, y, a, col, s = 7) { g.fillStyle = col; g.beginPath(); g.moveTo(x + Math.cos(a)*s*.6, y + Math.sin(a)*s*.6); g.lineTo(x + Math.cos(a+2.5)*s, y + Math.sin(a+2.5)*s); g.lineTo(x + Math.cos(a-2.5)*s, y + Math.sin(a-2.5)*s); g.closePath(); g.fill(); }
function arrow(g, x1, y1, x2, y2, col, w = 2.5, dash) { const d = Math.hypot(x2-x1, y2-y1); if (d < 2) return; const a = Math.atan2(y2-y1, x2-x1), s = Math.min(5 + w*1.5, d); ln(g, x1, y1, x2 - Math.cos(a)*s, y2 - Math.sin(a)*s, col, w, dash); head(g, x2 - Math.cos(a)*s*.6, y2 - Math.sin(a)*s*.6, a, col, s); }
function txt(g, s, x, y, col = C.ink, size = 12, align = 'center', weight = 400) { g.fillStyle = col; g.font = `${weight} ${size}px "Atkinson Hyperlegible", "Noto Sans Devanagari", system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function dot(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ring(g, x, y, r, col, w = 1.5, dash) { g.save(); g.strokeStyle = col; g.lineWidth = w; if (dash) g.setLineDash(dash); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.restore(); }
function ell(g, x, y, rx, ry, col, w = 1.5, rot = 0, a0 = 0, a1 = TAU, dash) { g.save(); g.strokeStyle = col; g.lineWidth = w; if (dash) g.setLineDash(dash); g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, a0, a1); g.stroke(); g.restore(); }
function ball(g, x, y, q, r = 14) { const col = q > 0 ? C.pos : q < 0 ? C.neg : C.neu; dot(g, x, y, r, col); ring(g, x, y, r, 'rgba(255,255,255,.55)', 1); const s = r * .5; g.save(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.6, r*.18); g.beginPath(); if (q) { g.moveTo(x-s, y); g.lineTo(x+s, y); if (q > 0) { g.moveTo(x, y-s); g.lineTo(x, y+s); } } else g.arc(x, y, s*.8, 0, TAU); g.stroke(); g.restore(); }

// ---------- field line engine ----------
function fieldAt(cs, x, y) { let ex = 0, ey = 0; for (const c of cs) { const dx = x-c.x, dy = y-c.y, r2 = dx*dx + dy*dy + 4, f = c.q / (r2 * Math.sqrt(r2)); ex += dx*f; ey += dy*f; } return [ex, ey]; }
function trace(cs, x, y, dir) {
  const pts = [[x, y]], h = 3.5; let hit = null, lx = 0, ly = 0;
  for (let i = 0; i < 480; i++) {
    let [ex, ey] = fieldAt(cs, x, y), m = Math.hypot(ex, ey); if (m < 1e-9) break;
    const [fx, fy] = fieldAt(cs, x + dir*ex/m*h/2, y + dir*ey/m*h/2), n = Math.hypot(fx, fy); if (n < 1e-9) break;
    if (fx*lx + fy*ly < 0) break; // stop at a neutral point
    lx = fx; ly = fy;
    x += dir*fx/n*h; y += dir*fy/n*h; pts.push([x, y]);
    hit = cs.find(c => c.q*dir < 0 && Math.hypot(x-c.x, y-c.y) < 11) || null;
    if (hit || x < -200 || x > 560 || y < -200 || y > 560) break;
  }
  return {pts, hit};
}
function fieldLines(all, per = 14) {
  const cs = all.filter(c => Math.abs(c.q) > .04), lines = [], arrivals = new Map();
  for (const c of cs.filter(c => c.q > 0)) {
    const n = Math.max(2, Math.round(per*c.q));
    for (let k = 0; k < n; k++) {
      const a = k/n*TAU + .002, r = trace(cs, c.x + Math.cos(a)*11, c.y + Math.sin(a)*11, 1); lines.push(r.pts);
      if (r.hit) { const p = r.pts[r.pts.length-1]; if (!arrivals.has(r.hit)) arrivals.set(r.hit, []); arrivals.get(r.hit).push(Math.atan2(p[1]-r.hit.y, p[0]-r.hit.x)); }
    }
  }
  for (const c of cs.filter(c => c.q < 0)) {
    const n = Math.max(2, Math.round(-per*c.q)), got = arrivals.get(c) || [];
    for (let k = 0; k < n; k++) {
      const a = k/n*TAU + .002;
      if (got.some(v => Math.abs(Math.atan2(Math.sin(v-a), Math.cos(v-a))) < Math.PI/n*1.1)) continue;
      const r = trace(cs, c.x + Math.cos(a)*11, c.y + Math.sin(a)*11, -1);
      if (!r.hit) lines.push(r.pts.reverse());
    }
  }
  return lines;
}
// arrowheads travel along each line in the direction of E
function drawLines(g, lines, t, col = C.field) {
  const h = 3.5, gap = 64, off = (t*24) % gap;
  g.save(); g.strokeStyle = col; g.lineWidth = 1.3; g.globalAlpha = .85;
  for (const p of lines) { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.stroke(); }
  g.globalAlpha = 1;
  for (const p of lines) {
    for (let d = off + 8; d < (p.length-1)*h; d += gap) {
      const i = Math.floor(d/h), a = p[i], b = p[i+1]; if (!b) break;
      if (a[0] < 0 || a[0] > 360 || a[1] < 0 || a[1] > 360) continue;
      head(g, a[0], a[1], Math.atan2(b[1]-a[1], b[0]-a[0]), col, 6.5);
    }
  }
  g.restore();
}
function radial(g, x, y, sign, t, n = 10, r0 = 20, r1 = 120, strength = 1) {
  for (let i = 0; i < n; i++) {
    const a = i/n*TAU, c = Math.cos(a), s = Math.sin(a), R = r0 + (r1-r0)*strength;
    ln(g, x+c*r0, y+s*r0, x+c*R, y+s*R, C.field, 1.4);
    const f = ((t*.45) % .5);
    for (const k of [0, .5]) { const u = sign > 0 ? f + k : 1 - (f + k), d = r0 + u*(R-r0); head(g, x+c*d, y+s*d, sign > 0 ? a : a + Math.PI, C.field, 7); }
  }
}


// a caption bar that shrinks its text to fit the board
function cap(g, text, y = 345, col = '#fff', size = 14) {
  g.fillStyle = 'rgba(9,14,32,.88)'; g.fillRect(0, y-15, 360, 30);
  g.font = `700 ${size}px "Atkinson Hyperlegible", "Noto Sans Devanagari", system-ui`; const w = g.measureText(text).width; if (w > 348) size *= 348/w;
  txt(g, text, 180, y, col, size, 'center', 700);
}
// Cancelling fields: each pair of equal and opposite arrows shrinks into a spark, then a zero pulses.
// pairs: [{a: angle of the first arrow, len, n1, n2}], s: seconds since the animation began
const CSTEP = 2.4;
function burst(g, x, y, k, size) {
  if (k <= 0 || k >= 1) return; g.save(); g.globalAlpha = 1 - k;
  for (let i = 0; i < 10; i++) { const a = i/10*TAU, r0 = size*(.3 + k), r1 = size*(.7 + k*1.8); ln(g, x + Math.cos(a)*r0, y + Math.sin(a)*r0, x + Math.cos(a)*r1, y + Math.sin(a)*r1, '#fff', 2.4); }
  dot(g, x, y, size*.6*(1 - k) + 2, C.field); g.restore();
}
function cancelAnim(g, s, x, y, pairs, o = {}) {
  const end = .4 + pairs.length*CSTEP, e = o.once ? s : s % (end + 2.6);
  let now = -1;
  pairs.forEach((p, i) => {
    const k = e - .4 - i*CSTEP, left = k < 1 ? 1 : 1 - ease(clamp((k-1)/.7, 0, 1));
    if (k >= 0 && k < CSTEP) now = i;
    if (left <= 0) return;
    g.save(); g.globalAlpha = k >= 0 ? 1 : .35;
    for (const [sg, col, name] of [[1, C.field, p.n1], [-1, '#7dd3fc', p.n2]]) {
      const c = Math.cos(p.a)*sg, sn = Math.sin(p.a)*sg, L = p.len*left;
      if (L > 3) arrow(g, x, y, x + c*L, y + sn*L, col, k >= 0 ? (o.w || 5) : 2.5);
      if (name && left > .6) txt(g, name, x + c*(p.len + 15), y + sn*(p.len + 15), col, o.size || 14, 'center', 700);
    }
    g.restore();
  });
  pairs.forEach((p, i) => burst(g, x, y, (e - .4 - i*CSTEP - 1.4)/.8, o.spark || 16));
  const done = e - end;
  if (done > 0) {
    const R = o.R || 48;
    g.save(); for (let i = 0; i < 3; i++) { const r = (done*R*.7 + i*R/3) % R; g.globalAlpha = 1 - r/R; ring(g, x, y, (o.r || 14) + r, C.force, 2.5); } g.restore();
    if (o.badge) { const bx = x + (o.bx || 0), by = y + (o.by ?? 46); g.font = '700 16px "Atkinson Hyperlegible", system-ui'; const w = g.measureText(o.badge).width + 14; g.fillStyle = 'rgba(9,14,32,.9)'; g.fillRect(bx - w/2, by - 12, w, 24); txt(g, o.badge, bx, by, C.force, 16, 'center', 700); }
  }
  return {now, done: done > 0};
}

const SIMS = {};

SIMS.charge = u => {
  let mode = 'rest', tm = 0, px = 180;
  const badge = () => u.value('Field: <b>' + {rest:'E', uni:'E + B', acc:'E + B + waves'}[mode] + '</b>');
  const msg = {rest:T('At rest: <b>electric field only</b>.', 'Rest पर: सिर्फ़ <b>electric field</b>।'), uni:T('Constant velocity: <b>electric and magnetic fields</b>.', 'Constant velocity: <b>electric और magnetic fields</b> दोनों।'), acc:T('Accelerating: <b>electric field, magnetic field and EM waves</b>.', 'Accelerating: <b>electric field, magnetic field और EM waves</b>।')};
  const seg = u.seg('Motion of the charge', [['rest','At rest'],['uni','Steady velocity'],['acc','Accelerating']], mode, v => { mode = v; u.out(msg[v]); badge(); u.zoom(.3); });
  badge();
  u.out(msg[mode]);
  const set = v => { seg.set(v); mode = v; u.out(msg[v]); badge(); u.zoom(.3); };
  return {
    zoom: () => ({at: () => [px, 180], scale: 2.1, title: {rest:T('At rest: only electric field', 'Rest पर: सिर्फ़ electric field'), uni:T('Moving: magnetic field circles appear', 'चलने पर: magnetic field के circles'), acc:T('Accelerating: waves leave the charge', 'Accelerate: waves बाहर जाती हैं')}[mode]}),
    draw(g, t) {
      let x = 180; const y = 180;
      if (mode === 'uni') x = 90 + (t*45) % 180;
      if (mode === 'acc') { x = 180 + Math.sin(t*4)*22; for (let i = 0; i < 4; i++) { const r = ((t*55 + i*45) % 180); g.globalAlpha = 1 - r/180; ring(g, 180, 180, r+14, C.surf, 2); g.globalAlpha = 1; } txt(g, T('EM waves travel outward', 'EM waves बाहर की तरफ़ जाती हैं'), 180, 340, C.surf, 13); }
      radial(g, x, y, 1, t, 10, 16, mode === 'acc' ? 85 : 120);
      if (mode === 'uni') { for (const dx of [-45, 45]) { ell(g, x+dx, y, 16, 58, C.force, 1.8); head(g, x+dx+16, y, Math.PI/2, C.force, 8); txt(g, 'B', x+dx, y-70, C.force, 14); } arrow(g, x+18, y-14, x+66, y-14, C.ink, 2); txt(g, 'v', x+72, y-14, C.ink, 13); }
      px = x; ball(g, x, y, 1, 15);
    },
    demo() { set('rest'); u.at(2, () => set('uni')); u.at(3, () => set('acc')); }
  };
};

SIMS.types = u => {
  let n = 2, c0 = null; // electrons; protons fixed at 4
  const P = 4;
  let pal; const badge = () => { const q = P - n; pal?.set(Math.sign(q)); u.value(`Net charge <b>${q > 0 ? '+' : ''}${q}e</b>`); };
  const note = () => { const q = P - n; badge(); u.out(`Protons <b>${P}</b>, electrons <b>${n}</b>${T('.', '।')} Net charge = <b>${q > 0 ? '+' : ''}${q}e</b>${T('.', '।')} ${q > 0 ? T('Electrons are missing, so lines go <b>outward</b>.', 'Electrons कम हैं, इसलिए lines <b>बाहर</b> जाती हैं।') : q < 0 ? T('Extra electrons, so lines come <b>inward</b>.', 'Extra electrons हैं, इसलिए lines <b>अंदर</b> आती हैं।') : T('Neutral: no net field lines.', 'Neutral: बाहर और अंदर वाले fields cancel, net field zero।')}`); };
  pal = u.palette('Make it', [[1,'+'],[0,'0'],[-1,'−']], 1, v => { n = v > 0 ? 2 : v < 0 ? 6 : 4; note(); if (v) u.zoom(.3); });
  u.btn('Remove an electron', () => { n = Math.max(0, n-1); note(); });
  u.btn('Add an electron', () => { n = Math.min(8, n+1); note(); });
  note();
  return {
    zoom: () => ({at: [180,180], scale: n === P ? 1.3 : 2.6, title: n === P ? T('A neutral body', 'Neutral body') : T('Inside the charged body', 'Charged body के अंदर'), sub: () => `4 protons, ${n} electrons`}),
    draw(g, t) {
      const q = P - n;
      if (q) radial(g, 180, 180, Math.sign(q), t, 8 + Math.abs(q)*2, 62, 165);
      dot(g, 180, 180, 52, q > 0 ? 'rgba(255,107,107,.28)' : q < 0 ? 'rgba(77,155,255,.28)' : 'rgba(141,150,173,.25)');
      [[-9,-9],[9,-9],[-9,9],[9,9]].forEach(([x,y]) => ball(g, 180+x, 180+y, 1, 8));
      for (let i = 0; i < n; i++) { const a = i/n*TAU + t*.8; ball(g, 180 + Math.cos(a)*40, 180 + Math.sin(a)*40, -1, 6.5); }
      if (q) c0 = null;
      else {
        if (c0 === null) c0 = t;
        let done = false;
        for (let k = 0; k < 4; k++) { const a = Math.PI/4 + k*Math.PI/2; done = cancelAnim(g, u.still ? 99 : t - c0, 180 + Math.cos(a)*105, 180 + Math.sin(a)*105, [{a, len:30}], {w:4, spark:9, r:6, R:20}).done; }
        cap(g, done ? T('Net field E = 0', 'Net electric field E = 0') : T('Outward (from +) and inward (from −) cancel', '+ वाला बाहर, − वाला अंदर: cancel'), 24, done ? C.force : '#fff');
      }
      txt(g, q > 0 ? `Positive (+${q}e)` : q < 0 ? `Negative (${q}e)` : 'Neutral', 180, 345, q > 0 ? C.pos : q < 0 ? C.neg : C.neu, 15, 'center', 700);
    },
    demo() { n = 4; note(); const to = v => () => { n = v; note(); }; u.at(1, to(3)); u.at(1, to(2), 1000); u.at(2, to(3)); u.at(2, to(4), 900); u.at(3, to(5)); u.at(3, to(6), 1000); }
  };
};

SIMS.properties = u => {
  let tab = 'add', items = [3, -1], moved = 0, ne = 3, a1 = 1, a2 = 1, speed = .2, bx = 180;
  const tabs = [['add','Additive'],['con','Conserved'],['qua','Quantised'],['rep','Repel / attract'],['inv','Invariant']];
  function build() {
    u.clear(); u.clearHud();
    u.seg('Property', tabs, tab, v => { tab = v; build(); });
    if (tab === 'add') { [2,-3,1].forEach(q => u.btn(`Add ${q > 0 ? '+' : ''}${q} C`, () => { if (items.length < 10) items.push(q); say(); })); u.btn('Clear', () => { items = []; say(); }, 'ghost'); }
    if (tab === 'con') { u.btn('Move an electron A → B', () => { moved = Math.min(5, moved+1); say(); }); u.btn('Move one back', () => { moved = Math.max(-5, moved-1); say(); }); }
    if (tab === 'qua') { u.slider('Electrons added or removed (n)', -6, 6, 1, ne, v => v, v => { ne = v; say(); }); u.btn('Can a body hold 4 × 10⁻¹⁹ C?', () => u.out(M('n = {4 × 10^{−19}|1.6 × 10^{−19}} = 2.5', true) + T('n must be a whole number, so <b>no</b>.', 'n पूरा number होना चाहिए, इसलिए <b>नहीं</b>।'))); }
    if (tab === 'rep') { u.toggle('q₁', a1, v => { a1 = v; say(); u.zoom(.3); }); u.toggle('q₂', a2, v => { a2 = v; say(); u.zoom(.3); }); }
    if (tab === 'inv') u.slider('Speed (fraction of light speed)', 0, .99, .01, speed, v => v.toFixed(2) + ' c', v => { speed = v; say(); });
    say();
  }
  function say() {
    u.value({add: `Total <b>${items.reduce((a,b) => a+b, 0)} C</b>`, con: 'Total <b>0</b>', qua: `q = <b>${sci(ne*1.6e-19)} C</b>`, rep: a1*a2 > 0 ? '<b>Repel</b>' : '<b>Attract</b>', inv: 'q = <b>1.6 × 10<sup>−19</sup> C</b>'}[tab]);
    if (tab === 'add') u.out(`Total = ${items.length ? items.map(q => `(${q > 0 ? '+' : ''}${q})`).join(' + ') : '0'} = <b>${items.reduce((a,b) => a+b, 0)} C</b>`);
    if (tab === 'con') u.out(`A: <b>${moved > 0 ? '+' : ''}${moved}e</b> &nbsp; B: <b>${moved < 0 ? '+' : ''}${-moved}e</b> &nbsp; Total: <b>0</b>${T(', always.', ', हमेशा।')}`);
    if (tab === 'qua') u.out(`q = ${ne < 0 ? '−' : '+'}ne = <b>${sci(ne*1.6e-19)} C</b>. ${T('Electrons added give negative charge; removed give positive.', 'Electrons जोड़ने से negative charge, निकालने से positive।')}`);
    if (tab === 'rep') u.out(a1*a2 < 0 ? T('Unlike charges <b>attract</b>.', 'Unlike charges <b>attract</b> करते हैं।') : T('Like charges <b>repel</b>.', 'Like charges <b>repel</b> करते हैं।'));
    if (tab === 'inv') u.out(`Charge of the electron: <b>1.6 × 10⁻¹⁹ C</b> (${T('same', 'वही रहता है')}). Relativistic mass: <b>${(1/Math.sqrt(1-speed*speed)).toFixed(2)} × rest mass</b> (${T('changes', 'बदलता है')}).`);
  }
  build();
  return {
    zoom: () => ({add: {at: [180,300], scale: 1.8, title: T('Add the charges with their signs', 'Charges को sign के साथ जोड़ो')}, con: {at: [180,180], scale: 1.5, title: T('What one loses, the other gains', 'एक जो खोता है, दूसरा पाता है')}, qua: {at: [180,170], scale: 1.7, title: T('Only whole electrons', 'सिर्फ़ पूरे electrons')}, rep: {at: [180,235], scale: 1.6, title: a1*a2 > 0 ? T('Like charges push apart', 'Like charges दूर धकेलते हैं') : T('Unlike charges pull together', 'Unlike charges पास खींचते हैं')}, inv: {at: () => [bx,180], scale: 2.2, title: T('Fast or slow, the charge is the same', 'तेज़ हो या धीमा, charge वही')}}[tab]),
    draw(g, t) {
      if (tab === 'add') { g.strokeStyle = C.dim; g.lineWidth = 2; g.strokeRect(40, 60, 280, 220); txt(g, 'isolated system', 180, 45, C.dim);
        items.forEach((q,i) => { const x = 80 + (i%4)*66, y = 105 + Math.floor(i/4)*65; ball(g, x, y, q, 14 + Math.abs(q)*3); txt(g, (q>0?'+':'')+q, x, y+34, C.ink); });
        txt(g, 'Total ' + items.reduce((a,b)=>a+b,0) + ' C', 180, 315, C.field, 20, 'center', 700); }
      if (tab === 'con') { [['A',100,moved],['B',260,-moved]].forEach(([n,x,q]) => { dot(g, x, 180, 60, q>0?'rgba(255,107,107,.3)':q<0?'rgba(77,155,255,.3)':'rgba(141,150,173,.25)'); ring(g, x, 180, 60, C.dim); txt(g, n, x, 100, C.ink, 16, 'center', 700); for (let i = 0; i < Math.abs(q); i++) ball(g, x-32+i*16, 180, q, 7); txt(g, (q>0?'+':'')+q+'e', x, 262, C.ink, 18); }); txt(g, 'A + B = 0', 180, 320, C.field, 20, 'center', 700); }
      if (tab === 'qua') { const m = Math.abs(ne); for (let i = 0; i < m; i++) ball(g, 180 - (m-1)*22 + i*44, 170, -Math.sign(ne)||0, 17); if (!m) ball(g, 180, 170, 0, 20); txt(g, `n = ${m} whole electron${m===1?'':'s'} ${ne<0?'added':ne>0?'removed':''}`, 180, 240, C.ink, 14); txt(g, 'No half steps exist', 180, 265, C.dim); }
      if (tab === 'rep') { const s = a1*a2 > 0 ? 1 : -1, sw = .36 + Math.sin(t*2)*.03, a = sw*s; const q1 = a1, q2 = a2;
        const x1 = 140 - Math.sin(a)*(s>0?170:120), x2 = 220 + Math.sin(a)*(s>0?170:120), y = 60 + Math.cos(a)*170; ln(g, 60, 60, 300, 60, C.dim, 3); ln(g, 140, 60, x1, y, C.ink); ln(g, 220, 60, x2, y, C.ink); ball(g, x1, y, q1, 18); ball(g, x2, y, q2, 18);
        arrow(g, x1-s*22, y+38, x1-s*66, y+38, C.force, 3); arrow(g, x2+s*22, y+38, x2+s*66, y+38, C.force, 3); txt(g, s>0?'push apart':'pull together', 180, 325, C.force, 15); }
      if (tab === 'inv') { const x = 40 + (t*(20 + speed*240)) % 280; bx = x; ln(g, 30, 180, 330, 180, C.dim, 1, [4,4]); ball(g, x, 180, -1, 18); txt(g, 'q = −1.6 × 10⁻¹⁹ C', x < 90 ? 90 : x > 270 ? 270 : x, 140, C.field, 13); txt(g, 'v = ' + speed.toFixed(2) + ' c', 180, 250, C.ink, 16); }
    },
    demo() { tabs.forEach(([v], i) => u.at(i+1, () => { tab = v; build(); if (v === 'con') u.later(() => { moved = 2; say(); }, 1500); })); }
  };
};

SIMS.materials = u => {
  let on = false, temp = 300;
  const b = u.btn('⚡ Switch field on', () => { flip(!on); if (on) u.zoom(.5); }, 'go');
  const flip = v => { on = v; b.textContent = v ? '⚡ Switch field off' : '⚡ Switch field on'; u.value('Field <b>' + (v ? 'ON' : 'OFF') + '</b>'); };
  u.value('Field <b>OFF</b>');
  const ts = u.slider('Temperature of semiconductor', 0, 600, 50, temp, v => v + ' K', v => temp = v);
  u.out(T('Watch which electrons travel when the field is on. Electrons move <b>against</b> the field.', 'Field on करके देखिए कौन से electrons चलते हैं। Electrons field के <b>opposite</b> चलते हैं।'));
  return {
    zoom: () => ({at: [120,85], scale: 2.6, title: T('Free electrons in a conductor', 'Conductor में free electrons'), sub: on ? T('They drift against E', 'वे E के opposite drift करते हैं') : T('They wander about', 'वे इधर उधर घूमते हैं')}),
    draw(g, t) {
      if (on) { arrow(g, 110, 22, 250, 22, C.field, 3); txt(g, 'E', 262, 22, C.field, 15); }
      [['Conductor (copper)', 48, 1], ['Insulator (wood)', 154, 0], ['Semiconductor (silicon)', 260, temp/900]].forEach(([name, y, free]) => {
        txt(g, name, 24, y, C.ink, 13, 'left', 700); g.strokeStyle = C.dim; g.lineWidth = 1.5; g.strokeRect(24, y+12, 312, 62);
        for (let i = 0; i < 18; i++) {
          const hx = 46 + (i%9)*33, hy = y + 29 + Math.floor(i/9)*28; dot(g, hx, hy, 7, 'rgba(255,107,107,.28)');
          const moves = ((i*7) % 18) / 18 < free;
          let x = hx + Math.sin(t*9 + i)*3, ey = hy + Math.cos(t*7 + i*2)*3;
          if (moves && on) x = 24 + ((hx - 24 - t*50) % 312 + 312) % 312;
          else if (moves) x = hx + Math.sin(t*1.7 + i*3)*13;
          dot(g, x, ey + 6, 4, C.neg);
        }
      });
    },
    demo() { flip(true); u.at(4, () => { temp = 600; ts.set(600); }); }
  };
};

SIMS.friction = u => {
  let start = null, tm = 0, done = 0;
  const run = () => { start = tm; done = 0; u.zoom(.2); };
  u.btn('✋ Rub', run, 'go'); u.btn('↺ Reset', () => { start = null; done = 0; say(); }, 'reset');
  const say = () => u.value(`Rod <b>${done ? '+' : ''}${done}e</b><br>Silk <b>${done ? '−' : ''}${done}e</b>`) || u.out(`Glass rod: <b>${done ? '+' : ''}${done}e</b> &nbsp; Silk: <b>${done ? '−' : ''}${done}e</b> &nbsp; Total: <b>0</b>`);
  say();
  return {
    zoom: () => ({at: [180,170], scale: 2, title: T('Electrons jump from glass to silk', 'Electrons glass से silk पर जाते हैं')}),
    draw(g, t) {
      tm = t; const el = start === null ? 0 : t - start;
      const d = start === null ? 0 : Math.min(6, Math.floor(el/.7)); if (d !== done) { done = d; say(); }
      const sx = start !== null && el < 4.5 ? Math.sin(el*9)*30 : 0;
      g.fillStyle = 'rgba(190,220,255,.18)'; g.fillRect(40, 110, 280, 46); g.strokeStyle = '#bcd6ff'; g.strokeRect(40, 110, 280, 46); txt(g, 'glass rod', 180, 90, C.ink, 14);
      g.fillStyle = 'rgba(196,161,255,.28)'; g.fillRect(70+sx, 190, 220, 66); txt(g, 'silk cloth', 180+sx, 275, C.surf, 14);
      for (let i = 0; i < 6; i++) {
        const x = 65 + i*46; if (i < done) txt(g, '+', x, 133, C.pos, 24, 'center', 700);
        const p = start === null ? 0 : clamp(el/.7 - i, 0, 1);
        ball(g, lerp(x, 90 + i*36 + sx, ease(p)), lerp(140, 222, ease(p)), -1, 6.5);
      }
      txt(g, 'Only electrons move', 180, 325, C.dim);
    },
    demo() { u.at(1, run); }
  };
};

SIMS.induction = u => {
  let step = 0, sep = 0, rod = 0, rs = 1;
  const info = () => [T('(a) Two neutral spheres touching.', '(a) दो neutral spheres एक दूसरे को छू रहे हैं।'), rs > 0 ? T('(b) Positive rod comes near. Electrons move towards it: right sphere −, left sphere +.', '(b) Positive rod पास आती है। Electrons उसकी तरफ़ जाते हैं: right sphere −, left sphere +।') : T('(b) Negative rod comes near. Electrons are pushed away: right sphere +, left sphere −.', '(b) Negative rod पास आती है। Electrons दूर धकेले जाते हैं: right sphere +, left sphere −।'), T('(c) Spheres separated while the rod is still near.', '(c) Rod पास रहते हुए spheres अलग किए गए।'), T('(d) Rod removed. The spheres <b>keep</b> opposite charges.', '(d) Rod हटा दी। Spheres पर opposite charges <b>बने रहते हैं</b>।')];
  const sg = v => v > 0 ? '+' : '−';
  const badge = () => u.value(step ? `Left <b>${sg(rs)}</b> &nbsp; Right <b>${sg(-rs)}</b>` : 'Both <b>neutral</b>');
  const go = s => { step = s; u.out(info()[s]); seg.set(s); badge(); if (s === 1) u.zoom(.6); };
  const seg = u.seg('Step', [[0,'a'],[1,'b'],[2,'c'],[3,'d']], 0, v => go(+v));
  u.btn('▶ Next step', () => go((step+1) % 4), 'go');
  u.palette('Rod', [[1,'+'],[-1,'−']], 1, v => { rs = v; go(1); });
  u.out(info()[0]); badge();
  return {
    zoom: () => ({at: () => [lerp(188,222,sep) + 30, 180], scale: 2.2, title: [T('Neutral: + and − are evenly mixed', 'Neutral: + और − बराबर मिले हुए'), rs > 0 ? T('Electrons gather near the positive rod', 'Electrons positive rod के पास आते हैं') : T('Electrons move away from the negative rod', 'Electrons negative rod से दूर जाते हैं'), T('Separated: each keeps its charge', 'अलग किए: हर एक अपना charge रखता है'), T('Rod gone: the charge stays', 'Rod हटी: charge बना रहा')][step], sub: T('The rod never touches the spheres', 'Rod spheres को कभी नहीं छूती')}),
    draw(g, t, dt) {
      sep += ((step >= 2 ? 1 : 0) - sep) * Math.min(1, dt*3); rod += ((step === 1 || step === 2 ? 1 : 0) - rod) * Math.min(1, dt*3);
      const xl = lerp(92, 66, sep), xr = lerp(188, 222, sep);
      [[xl, -1], [xr, 1]].forEach(([x, side]) => {
        ln(g, x, 228, x, 285, C.dim, 7); ln(g, x-25, 288, x+25, 288, C.dim, 7);
        dot(g, x, 180, 47, side < 0 ? 'rgba(255,170,90,.35)' : 'rgba(120,190,255,.3)'); ring(g, x, 180, 47, C.ink);
        for (let i = 0; i < 6; i++) {
          const s = side*rs < 0 ? '+' : '−', col = side*rs < 0 ? C.pos : C.neg;
          if (step === 0) { const a = i/6*TAU; txt(g, i%2 ? '+' : '−', x + Math.cos(a)*24, 180 + Math.sin(a)*24, C.dim, 16); }
          else { const a = step === 3 ? i/6*TAU : (side < 0 ? Math.PI : 0) + (i-2.5)*.33; txt(g, s, x + Math.cos(a)*36, 180 + Math.sin(a)*36, col, 20, 'center', 700); }
        }
      });
      if (rod > .02) { g.globalAlpha = rod; const x = lerp(xr + 62, 290, sep) + (1-rod)*50; g.fillStyle = rs > 0 ? 'rgba(255,107,107,.35)' : 'rgba(77,155,255,.4)'; g.fillRect(x, 168, 70, 24); txt(g, rs > 0 ? '+ + +' : '− − −', x+32, 180, C.ink, 17, 'center', 700); txt(g, 'rod', x+30, 153, rs > 0 ? C.pos : C.neg); g.globalAlpha = 1; }
      txt(g, '(' + 'abcd'[step] + ')', 180, 330, C.ink, 18, 'center', 700);
    },
    demo() { go(0); u.at(1, () => go(1)); u.at(2, () => go(2)); u.at(2, () => go(3), 3000); }
  };
};

SIMS.conduction = u => {
  let q1 = 6, q2 = 2, a = 6, b = 2, start = null, tm = 0;
  const say = after => u.value(`Total <b>${q1+q2} C</b>`) || u.out(after ? T('After contact each has ', 'छूने के बाद हर एक पर ') + M(`q′ = {(${q1}) + (${q2})|2} = ${((q1+q2)/2).toFixed(1)} "C"`, true) : T(`Before contact: <b>${q1} C</b> and <b>${q2} C</b>. Total ${q1+q2} C.`, `छूने से पहले: <b>${q1} C</b> और <b>${q2} C</b>। Total ${q1+q2} C।`));
  const reset = () => { start = null; a = q1; b = q2; say(); };
  u.btn('🤝 Touch the spheres', () => { a = q1; b = q2; start = tm; u.zoom(.4); }, 'go'); u.btn('↺ Reset', reset, 'reset');
  const l1 = u.slider('Left sphere', -8, 8, 1, q1, v => v + ' C', v => { q1 = v; reset(); });
  const l2 = u.slider('Right sphere', -8, 8, 1, q2, v => v + ' C', v => { q2 = v; reset(); });
  const t1 = u.toggle('Left', Math.sign(q1) || 1, v => { q1 = Math.abs(q1)*v; l1.set(q1); reset(); });
  const t2 = u.toggle('Right', Math.sign(q2) || 1, v => { q2 = Math.abs(q2)*v; l2.set(q2); reset(); });
  say();
  let done = false;
  return {
    zoom: () => ({at: [180,180], scale: 2.4, title: T('Charge flows through the contact', 'Contact से charge बहता है'), sub: T('until both are equal', 'जब तक दोनों बराबर न हो जाएँ')}),
    draw(g, t) {
      tm = t; let gap = 80, flow = false;
      if (start !== null) {
        const e = t - start, m = (q1+q2)/2;
        if (e < 1) gap = lerp(80, 50, ease(e)); else if (e < 3) { gap = 50; flow = true; const p = ease((e-1)/2); a = lerp(q1, m, p); b = lerp(q2, m, p); done = false; }
        else { gap = lerp(50, 80, ease(clamp(e-3, 0, 1))); a = b = m; if (!done) { done = true; say(true); } }
      }
      [[180-gap, a], [180+gap, b]].forEach(([x, q]) => { dot(g, x, 180, 50, q > .05 ? 'rgba(255,107,107,.35)' : q < -.05 ? 'rgba(77,155,255,.35)' : 'rgba(141,150,173,.3)'); ring(g, x, 180, 50, C.ink); txt(g, +a.toFixed(1) && x < 180 || +b.toFixed(1) && x > 180 ? +q.toFixed(1) + ' C' : '0 C', x, 180, C.ink, 20, 'center', 700); });
      if (flow && q1 !== q2) for (let i = 0; i < 4; i++) { const p = (t*1.2 + i/4) % 1; dot(g, lerp(150, 210, q1 < q2 ? p : 1-p), 150 + i*20, 4, C.neg); }
      txt(g, 'identical metal spheres', 180, 270, C.dim);
      if (flow && q1 !== q2) txt(g, 'electrons moving', 180, 290, C.neg);
    },
    demo() { reset(); u.later(() => { start = tm; }, 600); }
  };
};

SIMS.coulomb = u => {
  let q1 = 2, q2 = 2, r = 50, er = 1, vec = true;
  const F = () => K*Math.abs(q1*q2)*1e-12 / (er*(r/100)**2);
  const say = () => { u.value(`F = <b>${sci(F())} N</b><br>${q1*q2 > 0 ? 'repulsion' : q1*q2 < 0 ? 'attraction' : 'no force'}`);
    u.out(M(`F = {9×10^9 × ${Math.abs(q1)}×10^{−6} × ${Math.abs(q2)}×10^{−6}|${er > 1 ? er + ' × ' : ''}(${r/100})^2}`, true) + `F = <b>${sci(F())} N</b>`); };
  let s1, s2, sr;
  function build() {
    const g1 = u.toggle('q₁', Math.sign(q1) || 1, v => { q1 = Math.abs(q1)*v; s1.set(q1); say(); u.zoom(.3); });
    const g2 = u.toggle('q₂', Math.sign(q2) || 1, v => { q2 = Math.abs(q2)*v; s2.set(q2); say(); u.zoom(.3); });
    s1 = u.slider('q₁', -5, 5, 1, q1, v => v + ' µC', v => { q1 = v; if (v) g1.set(Math.sign(v)); say(); });
    s2 = u.slider('q₂', -5, 5, 1, q2, v => v + ' µC', v => { q2 = v; if (v) g2.set(Math.sign(v)); say(); });
    sr = u.slider('Distance r', 20, 100, 5, r, v => v + ' cm', v => { r = v; say(); });
    u.seg('Medium (εr)', [[1,'Vacuum 1'],[5,'Glass 5'],[80,'Water 80']], er, v => { er = +v; say(); });
    const b = u.btn('Hide vector labels', () => { vec = !vec; b.textContent = vec ? 'Hide vector labels' : 'Show vector labels'; });
  }
  build(); say();
  return {
    zoom: () => ({at: [180,148], scale: 1.6, title: T('Equal and opposite forces', 'बराबर और opposite forces'), sub: 'F₁₂ = −F₂₁'}),
    draw(g) {
      const h = r*1.35, x1 = 180 - h, x2 = 180 + h, s = Math.sign(q1*q2), L = s ? clamp(F()*250, 3, 110) : 0;
      ln(g, x1, 180, x2, 180, C.dim, 1, [4,4]); txt(g, `r = ${r} cm`, 180, 260, C.ink, 14); ln(g, x1, 240, x2, 240, C.dim); ln(g, x1, 232, x1, 248, C.dim); ln(g, x2, 232, x2, 248, C.dim);
      ball(g, x1, 180, q1, 16); ball(g, x2, 180, q2, 16); txt(g, 'q₁', x1, 210); txt(g, 'q₂', x2, 210);
      if (L) { arrow(g, x1, 140, x1 - s*L, 140, C.force, 3.5); arrow(g, x2, 110, x2 + s*L, 110, C.force, 3.5);
        if (vec) { txt(g, 'F₁₂ (on q₁)', clamp(x1, 45, 315), 158, C.force); txt(g, 'F₂₁ (on q₂)', clamp(x2, 45, 315), 92, C.force);
          arrow(g, 180+20, 292, 180-20, 292, C.ink, 2); txt(g, 'r̂₁₂ (2 → 1)', 100, 292, C.ink); arrow(g, 180-20, 318, 180+20, 318, C.ink, 2); txt(g, 'r̂₂₁ (1 → 2)', 262, 318, C.ink); } }
      txt(g, 'F₁₂ = −F₂₁', 180, 30, C.field, 17, 'center', 700);
      if (er > 1) txt(g, T('in a medium: force ÷ ', 'medium में: force ÷ ') + er, 180, 52, C.surf);
    },
    demo() { q1 = q2 = 2; er = 1; r = 80; s1.set(2); s2.set(2); sr.set(80); say(); u.at(1, () => { r = 40; sr.set(40); say(); }); }
  };
};

SIMS.superposition = u => {
  const q = [{x:180,y:200,s:1,n:'q₁'}, {x:80,y:200,s:1,n:'q₂'}, {x:180,y:100,s:1,n:'q₃'}];
  let drag = null, moved = false, orbit = null, tm = 0, pick = 1, mid = [200,220], was = false, c0 = 0;
  u.palette('Pick, tap a charge', [[1,'+'],[-1,'−']], 1, v => pick = v);
  u.out(T('Each charge is 2 µC. Drag any charge. To change a sign, pick + or − at the top left and tap the charge.', 'हर charge 2 µC है। किसी भी charge को drag कीजिए। Sign बदलने के लिए ऊपर left से + या − चुनकर charge पर tap कीजिए।'));
  u.btn('Reset', () => { orbit = null; Object.assign(q[0], {x:180,y:200,s:1}); Object.assign(q[1], {x:80,y:200,s:1}); Object.assign(q[2], {x:180,y:100,s:1}); }, 'ghost');
  u.btn(T('⚖ Show F net = 0', '⚖ Net F = 0 देखो'), () => { orbit = null; Object.assign(q[0], {x:180,y:200,s:1}); Object.assign(q[1], {x:80,y:200,s:1}); Object.assign(q[2], {x:280,y:200,s:1}); was = false; u.narrate('case-cancel'); }, 'go');
  // let a charge settle exactly into the balancing spot when it is dropped close to it
  function snap(c) {
    const [a, b, d] = q, other = c === b ? d : b;
    if (c === a) { if (b.s === d.s && Math.hypot(a.x - (b.x+d.x)/2, a.y - (b.y+d.y)/2) < 22) Object.assign(a, {x:(b.x+d.x)/2, y:(b.y+d.y)/2}); return; }
    const x = 2*a.x - other.x, y = 2*a.y - other.y;
    if (c.s === other.s && x > 15 && x < 345 && y > 15 && y < 345 && Math.hypot(c.x-x, c.y-y) < 22) Object.assign(c, {x, y});
  }
  return {
    down(x, y) { orbit = null; drag = q.find(c => Math.hypot(c.x-x, c.y-y) < 28) || null; moved = false; this.p = [x,y]; },
    move(x, y) { if (!drag) return; if (Math.hypot(x-this.p[0], y-this.p[1]) > 5) moved = true; if (moved) { drag.x = clamp(x, 20, 340); drag.y = clamp(y, 20, 340); } },
    up() { if (drag && !moved) { drag.s = pick; u.zoom(.3); } if (drag) snap(drag); drag = null; },
    zoom: () => ({at: () => mid, scale: was ? 1.6 : 2, title: was ? T('Two equal pulls cancel: F = 0', 'दो बराबर forces cancel: F = 0') : T('Tip to tail gives the resultant', 'Tip to tail से resultant मिलता है')}),
    draw(g, t) {
      tm = t; if (orbit !== null) { const a = -Math.PI/2 + (t-orbit)*.55; q[2].x = 180 + Math.cos(a)*100; q[2].y = 200 + Math.sin(a)*100; }
      const o = q[0], f = q.slice(1).map(c => { const dx = o.x-c.x, dy = o.y-c.y, r = Math.max(25, Math.hypot(dx,dy)), m = Math.min(100, 5e5/(r*r)) * o.s * c.s; return [dx/r*m, dy/r*m]; });
      q.slice(1).forEach(c => ln(g, o.x, o.y, c.x, c.y, 'rgba(151,164,207,.3)', 1, [3,5]));
      const net = [f[0][0]+f[1][0], f[0][1]+f[1][1]], zero = Math.hypot(...net) < .04*Math.hypot(...f[0]);
      if (zero !== was) { was = zero; c0 = t; }
      if (zero) {
        u.value(`<span style="color:var(--mint)"><b>F net = 0</b><br>F₂ = F₃, ${T('opposite', 'opposite')}</span>`); mid = [o.x, o.y];
        q.forEach(c => { ball(g, c.x, c.y, c.s, 14); txt(g, c.n, c.x-24, c.y+14); });
        const r = cancelAnim(g, u.still ? 99 : t - c0, o.x, o.y, [{a: Math.atan2(f[0][1], f[0][0]), len: clamp(Math.hypot(...f[0]), 40, 75), n1:'F₂', n2:'F₃'}], {badge:'F net = 0'});
        cap(g, r.done ? T('The two forces cancel: F net = 0', 'दोनों forces cancel: F net = 0') : T('F₂ and F₃: equal and opposite', 'F₂ और F₃: बराबर और opposite'), 340, r.done ? C.force : '#fff');
        return;
      }
      f.forEach(([a,b], i) => { arrow(g, o.x, o.y, o.x+a, o.y+b, i ? C.field : C.surf, 2.5); txt(g, i ? 'F₃' : 'F₂', o.x+a*1.15, o.y+b*1.15, i ? C.field : C.surf, 13, 'center', 700); });
      const rx = f[0][0]+f[1][0], ry = f[0][1]+f[1][1]; mid = [o.x + rx/2, o.y + ry/2];
      const N = q.slice(1).map(c => { const dx = o.x-c.x, dy = o.y-c.y, r = Math.max(25, Math.hypot(dx,dy)); return [dx/r*3.6e4/(r*r)*o.s*c.s, dy/r*3.6e4/(r*r)*o.s*c.s]; });
      u.value(`F₂ ${sci(Math.hypot(...N[0]))} N<br>F₃ ${sci(Math.hypot(...N[1]))} N<br><b>F net ${sci(Math.hypot(N[0][0]+N[1][0], N[0][1]+N[1][1]))} N</b>`);
      ln(g, o.x+f[0][0], o.y+f[0][1], o.x+rx, o.y+ry, C.field, 1.2, [5,4]); ln(g, o.x+f[1][0], o.y+f[1][1], o.x+rx, o.y+ry, C.surf, 1.2, [5,4]);
      arrow(g, o.x, o.y, o.x+rx, o.y+ry, C.force, 4.5); txt(g, 'F net', o.x+rx*1.18, o.y+ry*1.18, C.force, 13, 'center', 700);
      q.forEach(c => { ball(g, c.x, c.y, c.s, 14); txt(g, c.n, c.x-24, c.y+14); });
    },
    demo() { orbit = tm; q[0].x = 180; q[0].y = 200; }
  };
};

SIMS.square = u => {
  const P = {A:[70,70], B:[290,70], C:[290,290], D:[70,290]}, O = [180,180];
  const start = () => ({A:1, B:1, C:-1, D:-1});
  let Q = start(), q0 = 1, pick = 1, qu = 2, a = 10, chain = false, shown = {A:0,B:0,C:0,D:0}, segC;
  const SGN = v => v > 0 ? '+q' : v < 0 ? '−q' : '0';
  u.palette('Pick, tap a corner', [[1,'+'],[-1,'−'],[0,'0']], pick, v => pick = v);
  segC = u.seg('Charge at the centre', [[1,'+q'],[-1,'−q'],[0,'Neutral']], q0, v => { q0 = +v; say(); });
  u.btn('★ Question', () => { Q = start(); q0 = 1; segC.set(1); shown = {A:0,B:0,C:0,D:0}; say(); u.zoom(1); }, 'go');
  let ck = '', c0 = 0;
  u.btn(T('⚖ Show E = 0', '⚖ E = 0 देखो'), () => { Q = {A:1,B:1,C:1,D:1}; q0 = 1; segC.set(1); shown = {A:1,B:1,C:1,D:1}; ck = ''; say(); u.narrate('case-cancel'); }, 'go');
  u.btn('Empty the square', () => { Q = {A:0,B:0,C:0,D:0}; say(); }, 'ghost');
  const tb = u.btn('Show vector addition', () => { chain = !chain; tb.textContent = chain ? 'Hide vector addition' : 'Show vector addition'; });
  u.slider('Size of q', 1, 10, 1, qu, v => v + ' µC', v => { qu = v; say(); });
  u.slider('Side of square a', 5, 50, 5, a, v => v + ' cm', v => { a = v; say(); });
  const vec = () => { const m = Q.A - Q.C, n = Q.B - Q.D; return {m, n, x:(m-n)/Math.SQRT2, y:(m+n)/Math.SQRT2}; };
  function dirName(x, y) {
    const z = v => Math.abs(v) < 1e-6;
    if (z(x)) return y > 0 ? T('straight down, towards side DC', 'सीधा नीचे, side DC की तरफ़') : T('straight up, towards side AB', 'सीधा ऊपर, side AB की तरफ़');
    if (z(y)) return x > 0 ? T('straight right, towards side BC', 'सीधा right, side BC की तरफ़') : T('straight left, towards side AD', 'सीधा left, side AD की तरफ़');
    if (z(Math.abs(x)-Math.abs(y))) return 'towards corner ' + (x > 0 ? (y > 0 ? 'C' : 'B') : (y > 0 ? 'D' : 'A'));
    const deg = Math.round(Math.atan2(-y, x)*180/Math.PI);
    return `at ${Math.abs(deg)}° ${deg > 0 ? 'above' : 'below'} the line AB, pointing right`.replace(/pointing right/, x > 0 ? 'pointing right' : 'measured from the rightward direction');
  }
  function say() {
    const {m,n,x,y} = vec(), s = m*m + n*n, coef = {0:'0',1:'2',2:'2√2',4:'4',5:'2√5',8:'4√2'}[s];
    const q = qu*1e-6, d = a/100, one = 2*K*q*q/(d*d), E = Math.sqrt(s)*2*K*q/(d*d), F = Math.sqrt(s)*one*Math.abs(q0);
    let h = `A ${SGN(Q.A)} &nbsp; B ${SGN(Q.B)} &nbsp; C ${SGN(Q.C)} &nbsp; D ${SGN(Q.D)}<br>${q0 ? T('Force from each charged corner', 'हर charged corner से force') : T('Field from each charged corner', 'हर charged corner से field')}: ${q0 ? M('F_1 = {2kq^2|a^2}') + ` = <b>${sci(one)} N</b>` : M('E_1 = {2kq|a^2}') + ` = <b>${sci(2*K*q/(d*d))} N/C</b>`}<br>`;
    h += `<span style="color:var(--field-t)">Net field E</span> = ${M(`{${coef} kq|a^2}`)} = <b>${sci(E)} N/C</b>${s ? ', ' + dirName(x,y) : ''}<br>`;
    h += `<span style="color:var(--force-t)">Net force F</span> = ${q0 ? M(`{${coef} kq^2|a^2}`) + ' = ' : ''}<b>${sci(F)} N</b>${s && q0 ? ', ' + dirName(x*q0, y*q0) : ''}`;
    if (!s) h += T('<br>The pulls and pushes cancel completely.', '<br>सारे push और pull पूरी तरह <b>cancel</b> हो जाते हैं।');
    if (!q0) h += T('<br>A neutral centre feels no force, but the field is still there.', '<br>Neutral centre पर कोई force नहीं, पर field अब भी है।');
    const ar = (X, Y) => ['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(Y, X)/(Math.PI/4)) + 8) % 8];
    u.value(!s && (Q.A || Q.B || Q.C || Q.D) ? `<span style="color:var(--mint)"><b>E net = 0</b><br><b>F net = 0</b><br>✓ cancel</span>` : `<span style="color:var(--amber)">E = <b>${sci(E)} N/C</b> ${s ? ar(x,y) : ''}</span><br><span style="color:var(--mint)">F = <b>${sci(F)} N</b> ${s && q0 ? ar(x*q0, y*q0) : ''}</span>`);
    u.out(h);
  }
  say();
  return {
    down(x, y) { for (const k in P) if (Math.hypot(P[k][0]-x, P[k][1]-y) < 36) { Q[k] = pick; shown[k] = 0; say(); } },
    zoom: () => { const v = vec(); return !v.m && !v.n ? {at: [180,190], scale: 1.4, title: T('Opposite fields cancel: E = 0', 'Opposite fields cancel: E = 0')} : {at: [180,212], scale: 1.9, title: T('Four arrows add to one', 'चार arrows मिलकर एक'), sub: T('opposite parts cancel, the rest add', 'opposite हिस्से cancel, बाकी जुड़ते हैं')}; },
    draw(g, t, dt) {
      g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(70, 70, 220, 220);
      ln(g, 70, 70, 290, 290, 'rgba(151,164,207,.35)', 1); ln(g, 290, 70, 70, 290, 'rgba(151,164,207,.35)', 1);
      for (const k in P) shown[k] = Math.min(1, shown[k] + dt*2.5);
      const L = 37, sg = q0 || 1, tags = [];
      // opposite corners with the same charge cancel: show it happening
      const pairs = [['A','C'],['B','D']].filter(([a,b]) => Q[a] && Q[a] === Q[b]), key = pairs.length ? `${Q.A},${Q.B},${Q.C},${Q.D}` : '';
      if (key !== ck) { ck = key; c0 = t; }
      const zero = pairs.length && !vec().m && !vec().n, anim = pairs.length && (zero || t - c0 < .4 + pairs.length*CSTEP);
      // each corner's push or pull on the centre
      for (const k in P) {
        if (anim || !Q[k]) continue; const ux = (O[0]-P[k][0])/155.56, uy = (O[1]-P[k][1])/155.56, m = Q[k]*sg*L*ease(shown[k]);
        const ox = -uy*7, oy = ux*7;
        arrow(g, O[0]+ox, O[1]+oy, O[0]+ox+ux*m, O[1]+oy+uy*m, q0 ? C.ink : C.field, 2);
        const lx = O[0]+ox*2.3+ux*(m + Math.sign(m)*9), ly = O[1]+oy*2.3+uy*(m + Math.sign(m)*9); tags.push([k, lx, ly]);
      }
      const {m,n,x,y} = vec();
      if (!anim && chain && (m || n)) { const s = L*sg/Math.SQRT2, v1 = [m*s, m*s], v2 = [-n*s, n*s];
        arrow(g, O[0], O[1], O[0]+v1[0], O[1]+v1[1], C.surf, 2, [5,3]); arrow(g, O[0]+v1[0], O[1]+v1[1], O[0]+v1[0]+v2[0], O[1]+v1[1]+v2[1], C.surf, 2, [5,3]); }
      const mag = Math.hypot(x,y);
      if (!anim && mag > .01) {
        const px = -y/mag*3.5, py = x/mag*3.5;
        const ex = O[0]+x*L, ey = O[1]+y*L, fx = O[0]+x*L*q0, fy = O[1]+y*L*q0;
        arrow(g, O[0]+px, O[1]+py, ex+px, ey+py, C.field, 4.5);
        txt(g, 'E net', ex + x/mag*14 + 24, ey + y/mag*14, C.field, 14, 'center', 700);
        if (q0) { arrow(g, O[0]-px, O[1]-py, fx-px, fy-py, C.force, 4.5); txt(g, 'F net', fx + x/mag*q0*14 - 24, fy + y/mag*q0*14, C.force, 14, 'center', 700); }
      }
      for (const [k, lx, ly] of tags) { g.fillStyle = 'rgba(11,18,48,.82)'; g.fillRect(lx-10, ly-8, 22, 18); txt(g, q0 ? 'F' : 'E', lx-3, ly, C.ink, 14); txt(g, k, lx+6, ly+4, C.ink, 9, 'center', 700); }
      ball(g, O[0], O[1], q0, 12);
      for (const k in P) { const [px,py] = P[k]; ball(g, px, py, Q[k], 17); const ox = px < 180 ? -1 : 1, oy = py < 180 ? -1 : 1; txt(g, `${k} (${SGN(Q[k])})`, px + ox*14, py + oy*33, C.ink, 14, 'center', 700); }
      txt(g, `side a = ${a} cm`, 180, 55, C.dim);
      if (anim) {
        const list = pairs.map(([a,b]) => ({a: Math.atan2(O[1]-P[a][1], O[0]-P[a][0]) + (Q[a] < 0 ? Math.PI : 0), len: 72, n1: `E(${a})`, n2: `E(${b})`}));
        const r = cancelAnim(g, u.still ? 99 : t - c0, O[0], O[1], list, zero ? {badge: 'E net = 0', by: 62} : {once: true});
        if (r.now >= 0) { const [a, b] = pairs[r.now]; cap(g, T(`E(${a}) and E(${b}): equal and opposite, so they cancel`, `E(${a}) और E(${b}): बराबर और opposite → cancel`), 346); }
        else if (r.done && zero) cap(g, T('All fields cancel: net E = 0', 'सारे fields cancel: net E = 0'), 346, C.force);
      }
    },
    demo() { Q = {A:0,B:0,C:0,D:0}; q0 = 1; segC.set(1); say(); const put = k => () => { Q[k] = start()[k]; shown[k] = 0; say(); }; u.at(0, put('A'), 1500); u.at(1, put('B')); u.at(1, put('C'), 2500); u.at(2, put('D')); }
  };
};

SIMS.field = u => {
  let Q = 1, q0 = 1, p = [270,125], drag = false, orbit = null, tm = 0;
  const say = () => { const r = Math.max(30, Math.hypot(p[0]-180, p[1]-180))/1000, E = K*5e-9/(r*r);
    u.value(`<span style="color:var(--amber)">E = <b>${sci(E)} N/C</b></span><br><span style="color:var(--mint)">F = <b>${sci(q0 ? E*1e-9 : 0)} N</b></span>`);
    u.out(`Source Q = ${Q > 0 ? '+' : '−'}5 nC, r = ${(r*100).toFixed(1)} cm` + M(`E = {kQ|r^2}`, true) + `E = <b>${sci(E)} N/C</b><br>${q0 ? `${T('F = qE on a', 'F = qE,')} ${q0 > 0 ? '+' : '−'}1 nC ${T('test charge', 'test charge पर')} = <b>${sci(E*1e-9)} N</b>` : T('No test charge: the field is still there.', 'कोई test charge नहीं: field फिर भी मौजूद है।')}`); };
  u.palette('Source Q', [[1,'+'],[-1,'−']], Q, v => { Q = v; say(); u.zoom(.3); });
  u.seg('Test charge (drag it on the board)', [[1,'+q'],[-1,'−q'],[0,'None']], q0, v => { q0 = +v; say(); });
  say();
  return {
    down(x, y) { drag = true; orbit = null; this.move(x, y); },
    move(x, y) { if (drag) { p = [clamp(x, 15, 345), clamp(y, 15, 345)]; say(); } },
    up() { drag = false; },
    zoom: () => ({at: () => p, scale: 2.2, title: T('F lies along E', 'F, E की direction में'), sub: 'F = qE'}),
    draw(g, t) {
      tm = t; if (orbit !== null) { const s = t - orbit, r = 75 + 65*(1 - Math.cos(s*.5))/2, a = s*.5 - .6; p = [180 + Math.cos(a)*r, 180 + Math.sin(a)*r]; say(); }
      for (let x = 36; x < 360; x += 48) for (let y = 36; y < 360; y += 48) { const dx = x-180, dy = y-180, r = Math.hypot(dx,dy); if (r < 40) continue; const L = clamp(2000/r, 6, 22)*Q; g.globalAlpha = .45; arrow(g, x - dx/r*L/2, y - dy/r*L/2, x + dx/r*L/2, y + dy/r*L/2, C.field, 1.3); g.globalAlpha = 1; }
      const dx = p[0]-180, dy = p[1]-180, r = Math.max(30, Math.hypot(dx,dy)), m = Math.min(110, 6e5/(r*r))*Q, ux = dx/r, uy = dy/r;
      ln(g, 180, 180, p[0], p[1], C.dim, 1, [4,4]); ball(g, 180, 180, Q, 20); txt(g, 'Q', 180, 212);
      arrow(g, p[0], p[1], p[0]+ux*m, p[1]+uy*m, C.field, 4); txt(g, 'E', p[0]+ux*(m+Math.sign(m)*12), p[1]+uy*(m+Math.sign(m)*12), C.field, 15, 'center', 700);
      if (q0) { const ox = -uy*9, oy = ux*9; arrow(g, p[0]+ox, p[1]+oy, p[0]+ox+ux*m*q0, p[1]+oy+uy*m*q0, C.force, 3); txt(g, 'F', p[0]+ox*2.4+ux*m*q0, p[1]+oy*2.4+uy*m*q0, C.force, 15, 'center', 700); ball(g, p[0], p[1], q0, 10); } else dot(g, p[0], p[1], 5, C.ink);
    },
    demo() { orbit = tm; }
  };
};

SIMS.fieldlines = u => {
  let cs = [], lines = [], dirty = true, drag = null, tray = null, tm = 0, neutral = null, c0 = null;
  const rebuild = () => { dirty = true; say(); };
  function say() {
    const p = cs.filter(c => c.s > 0).length, n = cs.length - p;
    u.value(cs.length ? `Net charge <b>${p === n ? '0' : (p > n ? '+' : '') + (p - n) + 'q'}</b>` : '');
    u.out(!cs.length ? T('Drag a + or − from the top left onto the board, or just tap it.', 'ऊपर left से + या − को board पर drag कीजिए, या बस tap कीजिए।') : !n ? `${p === 1 ? T('A positive charge: lines go <b>radially outward</b> to infinity. Now add a negative charge.', 'Positive charge: lines <b>radially outward</b> infinity तक जाती हैं। अब negative charge जोड़िए।') : T('Like charges: the lines push away from each other and never cross.', 'Like charges: lines एक दूसरे से दूर हटती हैं, cross कभी नहीं करतीं।')}` : !p ? (n === 1 ? T('A negative charge: lines come <b>radially inward</b> from infinity.', 'Negative charge: lines infinity से <b>radially inward</b> आती हैं।') : T('Like charges: the lines never cross.', 'Like charges: lines कभी cross नहीं करतीं।')) : T('Lines start on <b>+</b> and bend into <b>−</b>. Drag the charges and watch them change.', 'Lines <b>+</b> से निकलकर <b>−</b> में मुड़ती हैं। Charges को drag करके देखिए।'));
  }
  function add(s, x, y) {
    if (cs.length >= 6) return u.out(T('The board holds 6 charges. Remove one first.', 'Board पर 6 charges ही आ सकते हैं। पहले एक हटाइए।'));
    if (x === undefined) [x, y] = [[110,180],[250,180],[180,85],[180,275],[85,85],[275,275]].find(([a,b]) => !cs.some(c => Math.hypot(c.x-a, c.y-b) < 45)) || [180,180];
    cs.push({x, y, s, q:0}); rebuild(); if (cs.length === 2) u.zoom(2.4);
  }
  const pal = u.palette('Drag or tap', [[1,'+'],[-1,'−']], null, v => { if (!tray?.used) add(v); tray = null; });
  pal.buttons.forEach((b, k) => b.addEventListener('pointerdown', e => tray = {s: k ? -1 : 1, x:e.clientX, y:e.clientY, used:false}));
  u.on(window, 'pointerup', e => {
    if (!tray || Math.hypot(e.clientX-tray.x, e.clientY-tray.y) < 14) return;
    const [x, y] = u.toBoard(e); tray.used = true; if (x > 0 && x < 360 && y > 0 && y < 360) add(tray.s, x, y);
  });
  u.btn(T('⚖ Neutral point', '⚖ Neutral point देखो'), () => { cs = [{x:110,y:180,s:1,q:1}, {x:250,y:180,s:1,q:1}]; c0 = null; rebuild(); u.narrate('case-cancel'); }, 'go');
  // where like charges pull the field in opposite directions equally, E is zero
  function findNeutral() {
    if (cs.length < 2 || cs.some(c => c.s !== cs[0].s || c.q !== c.s)) return null;
    const x = cs.reduce((a,c) => a + c.x, 0)/cs.length, y = cs.reduce((a,c) => a + c.y, 0)/cs.length;
    const v = cs.map((c, i) => ({i, r: Math.hypot(x-c.x, y-c.y), a: Math.atan2(y-c.y, x-c.x) + (c.s < 0 ? Math.PI : 0)}));
    if (v.some(a => a.r < 35)) return null;
    const pairs = [], left = [...v];
    while (left.length) {
      const p = left.shift(), j = left.findIndex(o => Math.cos(o.a - p.a) < -.99 && Math.abs(o.r - p.r) < 8);
      if (j < 0) return null;
      const o = left.splice(j, 1)[0]; pairs.push({a: p.a, len: 36, n1: 'E' + '₁₂₃₄₅₆'[p.i], n2: 'E' + '₁₂₃₄₅₆'[o.i]});
    }
    return {x, y, pairs};
  }
  u.btn('⌫ Remove last', () => { cs.pop(); rebuild(); });
  u.btn('✕ Clear board', () => { cs = []; rebuild(); }, 'ghost');
  say();
  return {
    down(x, y) { drag = cs.find(c => Math.hypot(c.x-x, c.y-y) < 26) || null; },
    move(x, y) { if (drag) { drag.x = clamp(x, 14, 346); drag.y = clamp(y, 14, 346); dirty = true; } },
    up() { drag = null; },
    zoom: () => { if (!lines.length) return null; const L = lines[Math.min(lines.length-1, 2)], i = Math.min(20, L.length-3), a = L[i], b = L[i+2], n = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, ux = (b[0]-a[0])/n, uy = (b[1]-a[1])/n;
      return {at: a, scale: 3, title: T('The tangent gives the direction of E', 'Tangent से E की direction मिलती है'), mark: g => { ln(g, a[0]-ux*30, a[1]-uy*30, a[0]+ux*30, a[1]+uy*30, '#fff', .8, [3,2]); arrow(g, a[0], a[1], a[0]+ux*24, a[1]+uy*24, C.force, 2); dot(g, a[0], a[1], 2.5, '#fff'); txt(g, T('E here', 'E यहाँ'), a[0]+ux*24-uy*9, a[1]+uy*24+ux*9, C.force, 7, 'center', 700); }}; },
    draw(g, t, dt) {
      tm = t;
      for (const c of cs) if (c.q !== c.s) { c.q += clamp(c.s - c.q, -dt*.9, dt*.9); if (Math.abs(c.s - c.q) < .01) c.q = c.s; dirty = true; }
      if (dirty) { lines = fieldLines(cs, 14); neutral = findNeutral(); dirty = false; }
      if (!neutral) c0 = null; else if (c0 === null) c0 = t;
      drawLines(g, lines, t);
      cs.forEach(c => ball(g, c.x, c.y, c.s, 13));
      if (neutral) {
        const {x, y, pairs} = neutral;
        dot(g, x, y, 5, C.force);
        const r = cancelAnim(g, u.still ? 99 : t - c0, x, y, pairs, {w: 4, size: 13, badge: 'E = 0', by: 66, R: 30, r: 8});
        cap(g, r.done ? T('Neutral point: E = 0 here', 'Neutral point: यहाँ E = 0') : T('Equal and opposite fields cancel', 'बराबर और opposite fields cancel'), 338, r.done ? C.force : '#fff');
      }
      if (!cs.length) { txt(g, T('Empty board', 'Board ख़ाली है'), 180, 170, C.dim, 18); txt(g, T('place a charge to see its field', 'field देखने के लिए charge रखिए'), 180, 195, C.dim, 13); }
    },
    demo() { c0 = null; cs = []; rebuild(); u.at(1, () => add(1, 110, 180)); u.at(2, () => add(-1, 250, 180)); u.at(3, () => { if (cs[1]) { cs[1].s = 1; say(); } }); }
  };
};

SIMS.dipole = u => {
  let sep = 90, q = 2, lines = [], dirty = true, sweep = null, tm = 0, show = true;
  const say = () => { u.value(`<span style="color:var(--violet)">p = <b>${sci(q*1e-9*sep/1000)} C m</b> →</span>`);
    u.out(M(`p = q × 2l = ${q} "nC" × ${(sep/10).toFixed(1)} "cm"`, true) + `p = <b>${sci(q*1e-9*sep/1000)} C m</b><br>${T('Direction: from <b>−q to +q</b>. Total charge: 0.', 'Direction: <b>−q से +q</b> की तरफ़। Total charge: 0।')}`); };
  const s1 = u.slider('Separation 2l', 30, 220, 2, sep, v => (v/10).toFixed(1) + ' cm', v => { sep = v; sweep = null; dirty = true; say(); });
  u.slider('Charge q', 1, 5, 1, q, v => v + ' nC', v => { q = v; say(); });
  const b = u.btn('Hide field lines', () => { show = !show; b.textContent = show ? 'Hide field lines' : 'Show field lines'; });
  say();
  return {
    zoom: () => ({at: [180,180], scale: 2.1, title: T('Between the charges E runs + → −', 'Charges के बीच E: + → −'), sub: T('but p points from − → +', 'पर p की direction: − → +')}),
    draw(g, t) {
      tm = t; if (sweep !== null) { sep = Math.round(125 - 95*Math.cos((t-sweep)*.6)); s1.set(sep); dirty = true; say(); }
      const x1 = 180 - sep/2, x2 = 180 + sep/2;
      if (dirty) { lines = fieldLines([{x:x1,y:180,q:-1}, {x:x2,y:180,q:1}], 14); dirty = false; }
      if (show) drawLines(g, lines, t);
      ball(g, x1, 180, -1, 13); ball(g, x2, 180, 1, 13); txt(g, '−q', x1, 203, C.neg, 14, 'center', 700); txt(g, '+q', x2, 203, C.pos, 14, 'center', 700);
      ln(g, x1, 318, x2, 318, C.ink); ln(g, x1, 310, x1, 326, C.ink); ln(g, x2, 310, x2, 326, C.ink); txt(g, '2l', 180, 333, C.ink, 14);
      const hp = Math.min(100, sep*q/10); g.fillStyle = 'rgba(15,24,51,.92)'; g.fillRect(180-hp-12, 8, 2*hp+24, 42); arrow(g, 180 - hp, 38, 180 + hp, 38, C.surf, 4.5); txt(g, 'p', 180, 19, C.surf, 17, 'center', 700);
    },
    demo() { sweep = tm; }
  };
};

// a measured length: line with arrowheads, end ticks and a label
function dim(g, x1, y1, x2, y2, label, on) {
  const col = on ? '#fff' : C.dim, a = Math.atan2(y2-y1, x2-x1), nx = -Math.sin(a)*6, ny = Math.cos(a)*6;
  if (on) { g.save(); g.globalAlpha = .35; ln(g, x1, y1, x2, y2, C.surf, 9); g.restore(); }
  ln(g, x1, y1, x2, y2, col, on ? 2 : 1.2); ln(g, x1-nx, y1-ny, x1+nx, y1+ny, col, 1.4); ln(g, x2-nx, y2-ny, x2+nx, y2+ny, col, 1.4);
  head(g, x1 + Math.cos(a)*4, y1 + Math.sin(a)*4, a + Math.PI, col, 6); head(g, x2 - Math.cos(a)*4, y2 - Math.sin(a)*4, a, col, 6);
  const mx = (x1+x2)/2, my = (y1+y2)/2; g.font = '700 13px "Atkinson Hyperlegible", system-ui'; const w = g.measureText(label).width + 10;
  g.fillStyle = '#101a38'; g.fillRect(mx-w/2, my-9, w, 18); txt(g, label, mx, my, col, 13, 'center', 700);
}
const faded = (g, on, fn) => { g.save(); g.globalAlpha = on ? 1 : .28; fn(); g.restore(); };

SIMS.axial = u => {
  let r = 160, l = 40, step = 0, sweep = null, tm = 0; const O = 92, Y = 108;
  const say = () => { const R = r/1000, L = l/1000, p = 1e-9*2*L, ex = 9*(1/(R-L)**2 - 1/(R+L)**2), ap = 2*K*p/R**3;
    u.value(`<span style="color:var(--amber)">E net = <b>${sci(ex)} N/C</b> →</span><br>along p`);
    u.out(`q = 1 nC, l = ${(l/10).toFixed(1)} cm, r = ${(r/10).toFixed(1)} cm<br>${T('Exact value', 'Exact value')}: <b>${sci(ex)} N/C</b><br>Short dipole ${M('{2kp|r^3}')} = <b>${sci(ap)} N/C</b><br>${T('Difference', 'फ़र्क')}: <b>${Math.round(Math.abs(ex-ap)/ex*100)}%</b>`); };
  const sr = u.slider('r (centre O to point P)', 100, 215, 1, r, v => (v/10).toFixed(1) + ' cm', v => { r = v; sweep = null; say(); });
  u.slider('l (centre O to each charge)', 20, 45, 1, l, v => (v/10).toFixed(1) + ' cm', v => { l = v; say(); });
  say();
  u.derive('Axial field', [
    [T('Distances of P from the charges', 'P की दोनों charges से दूरी'), 'BP = r − l,  AP = r + l'],
    [T('Field of +q at B (away from +q →)', 'B पर +q का field (+q से दूर →)'), 'E_{+} = {kq|(r−l)^2}'],
    [T('Field of −q at A (towards −q ←)', 'A पर −q का field (−q की तरफ़ ←)'), 'E_{−} = {kq|(r+l)^2}'],
    [T('Opposite directions, so subtract', 'Directions opposite हैं, इसलिए घटाओ'), 'E = kq [ {1|(r−l)^2} − {1|(r+l)^2} ]'],
    [T('Take a common denominator', 'Common denominator लो'), 'E = kq {(r+l)^2 − (r−l)^2|(r^2−l^2)^2}'],
    [T('Simplify the top', 'ऊपर वाला simplify करो'), 'E = kq {4rl|(r^2−l^2)^2}'],
    [T('Put p = q × 2l', 'p = q × 2l रखो'), 'E = {2kpr|(r^2−l^2)^2}'],
    [T('Short dipole, r ≫ l', 'Short dipole, r ≫ l'), 'E ≈ {2kp|r^3}  " along " p⃗']
  ], 'case-axialD', i => { step = i; });
  return {
    height: 290,
    zoom: () => ({at: [O+r, Y-20], scale: 2.1, title: T('Two opposite fields at P', 'P पर दो opposite fields'), sub: T('the nearer charge +q wins', 'पास वाला +q जीतता है')}),
    draw(g, t) {
      tm = t; if (sweep !== null) { r = Math.round(158 - 57*Math.cos((t-sweep)*.45)); sr.set(r); say(); }
      const A = O-l, B = O+l, P = O+r, on = k => [['l','r','rm','rp'],['rm'],['rp'],[],['rm','rp'],['rm','rp'],['l'],['r']][step].includes(k);
      ln(g, 8, Y, 352, Y, C.dim, 1, [7,3,2,3]); txt(g, 'axis (imaginary line)', 300, Y+13, C.dim, 10);
      for (const x of [A, O, B, P]) ln(g, x, Y+14, x, 270, 'rgba(151,164,207,.45)', 1, [3,4]);
      ball(g, A, Y, -1, 11); ball(g, B, Y, 1, 11); dot(g, O, Y, 3.5, C.ink); txt(g, 'A', A, Y-20, C.neg, 13, 'center', 700); txt(g, 'B', B, Y-20, C.pos, 13, 'center', 700); txt(g, '−q', A, Y+22, C.neg, 12); txt(g, '+q', B, Y+22, C.pos, 12); txt(g, 'O', O, Y+22, C.ink, 12);
      const e1 = Math.min(350-P, 6e5/(r-l)**2), e2 = Math.min(110, 6e5/(r+l)**2), v = [0,1,3,4,5,6,7].includes(step), w = [0,2,3,4,5,6,7].includes(step);
      faded(g, v, () => { arrow(g, P, Y-24, P+e1, Y-24, C.pos, 3.5); txt(g, 'E₊', P+e1+11, Y-24, C.pos, 13, 'center', 700); });
      faded(g, w, () => { arrow(g, P, Y-44, P-e2, Y-44, C.neg, 3.5); txt(g, 'E₋', P-e2-11, Y-44, C.neg, 13, 'center', 700); });
      ln(g, P, Y-48, P, Y, 'rgba(255,255,255,.35)', 1, [2,3]);
      faded(g, step === 0 || step >= 3, () => { arrow(g, P, Y, P+Math.max(3, e1-e2), Y, C.field, 5); });
      dot(g, P, Y, 4.5, C.ink); txt(g, 'P', P, Y-12, C.ink, 14, 'center', 700);
      dim(g, A, 150, O, 150, 'l', on('l')); dim(g, O, 150, B, 150, 'l', on('l'));
      dim(g, O, 184, P, 184, 'r', on('r'));
      dim(g, B, 218, P, 218, 'r − l', on('rm'));
      dim(g, A, 252, P, 252, 'r + l', on('rp'));
      arrow(g, 30, 30, 92, 30, C.surf, 3.5); txt(g, 'p', 102, 30, C.surf, 15, 'center', 700);
    },
    demo() { sweep = tm; }
  };
};

SIMS.equator = u => {
  let r = 150, l = 80, step = 0, sweep = null, tm = 0, c2 = null; const O = [160, 262];
  const say = () => { const R = r/1000, L = l/1000, p = 1e-9*2*L, E = K*p/(R*R+L*L)**1.5;
    u.value(`<span style="color:var(--amber)">E net = <b>${sci(E)} N/C</b> ←</span><br>opposite to p`);
    u.out(`q = 1 nC, l = ${(l/10).toFixed(1)} cm, r = ${(r/10).toFixed(1)} cm<br>` + M('E = {kp|(r^2+l^2)^{3/2}}') + ` = <b>${sci(E)} N/C</b><br>` + M('cosθ = {l|√{r^2+l^2}}') + ` = <b>${(l/Math.hypot(r,l)).toFixed(2)}</b>`); };
  const sr = u.slider('r (centre O to point P)', 90, 200, 1, r, v => (v/10).toFixed(1) + ' cm', v => { r = v; sweep = null; say(); });
  u.slider('l (centre O to each charge)', 50, 95, 1, l, v => (v/10).toFixed(1) + ' cm', v => { l = v; say(); });
  say();
  u.derive('Equatorial field', [
    [T('Distance of P from each charge', 'P की हर charge से दूरी'), 'AP = BP = √{r^2+l^2}'],
    [T('Both fields have the same size', 'दोनों fields का size बराबर'), 'E_1 = E_2 = E = {kq|r^2+l^2}'],
    [T('Up and down parts cancel', 'ऊपर और नीचे वाले हिस्से cancel'), 'E_1 sinθ − E_2 sinθ = 0'],
    [T('Sideways parts add', 'Sideways हिस्से जुड़ते हैं'), 'E_{"net"} = 2E cosθ'],
    [T('From the triangle', 'Triangle से'), 'cosθ = {l|√{r^2+l^2}}'],
    [T('Substitute E and cos θ', 'E और cos θ की value रखो'), 'E_{"net"} = 2 × {kq|r^2+l^2} × {l|√{r^2+l^2}}'],
    [T('Put p = q × 2l', 'p = q × 2l रखो'), 'E_{"net"} = {kp|(r^2+l^2)^{3/2}}'],
    [T('Short dipole, r ≫ l', 'Short dipole, r ≫ l'), 'E_{"net"} ≈ {kp|r^3}  " opposite to " p⃗']
  ], 'case-equatorD', i => { step = i; });
  return {
    height: 340,
    zoom: () => ({at: [O[0]-10, O[1]-r], scale: 2.1, title: T('Up and down parts cancel', 'ऊपर नीचे वाले हिस्से cancel'), sub: T('sideways parts add, opposite to p', 'sideways जुड़ते हैं, p के opposite')}),
    draw(g, t) {
      tm = t; if (sweep !== null) { r = Math.round(145 - 55*Math.cos((t-sweep)*.45)); sr.set(r); say(); }
      const A = [O[0]-l, O[1]], B = [O[0]+l, O[1]], P = [O[0], O[1]-r], d = Math.hypot(l, r), m = Math.min(85, 1.1e6/(d*d)), h = l/d*m, v = r/d*m;
      ln(g, O[0], 14, O[0], O[1], C.dim, 1, [7,3,2,3]); txt(g, 'perpendicular bisector (imaginary)', O[0]+6, 12, C.dim, 10, 'left');
      ln(g, A[0], A[1], B[0], B[1], C.dim, 1, [5,4]);
      const hyp = [0,4,5].includes(step);
      for (const Q of [A, B]) ln(g, Q[0], Q[1], P[0], P[1], hyp ? '#fff' : C.dim, hyp ? 2.2 : 1.1);
      for (const s of [-1, 1]) { g.save(); g.translate(O[0] + s*(l/2 + r/d*13), O[1] - r/2 - l/d*13); g.rotate(s*Math.atan2(r, l)); txt(g, '√(r² + l²)', 0, 0, hyp ? '#fff' : C.dim, 12, 'center', 700); g.restore(); }
      g.strokeStyle = C.ink; g.lineWidth = 1; g.strokeRect(O[0], O[1]-10, 10, 10);
      const th = Math.atan2(r, l); ell(g, A[0], A[1], 22, 22, C.field, 1.5, 0, -th, 0); ell(g, B[0], B[1], 22, 22, C.field, 1.5, 0, Math.PI, Math.PI + th); txt(g, 'θ', A[0]+31, A[1]-11, C.field, 12); txt(g, 'θ', B[0]-31, B[1]-11, C.field, 12);
      if (step !== 2) { c2 = null; faded(g, step !== 3, () => { arrow(g, P[0]+3, P[1], P[0]+3, P[1]-v, C.pos, 2, [4,3]); arrow(g, P[0]+3, P[1], P[0]+3, P[1]+v, C.neg, 2, [4,3]); }); }
      faded(g, step !== 2, () => { arrow(g, P[0], P[1]-4, P[0]-h, P[1]-4, C.pos, 2, [4,3]); arrow(g, P[0], P[1]+4, P[0]-h, P[1]+4, C.neg, 2, [4,3]); });
      faded(g, step < 3 || step === 4, () => { arrow(g, P[0], P[1], P[0]-h, P[1]-v, C.pos, 3); txt(g, 'E₁', P[0]-h-10, P[1]-v-6, C.pos, 14, 'center', 700); arrow(g, P[0], P[1], P[0]-h, P[1]+v, C.neg, 3); txt(g, 'E₂', P[0]-h-10, P[1]+v+6, C.neg, 14, 'center', 700); });
      faded(g, step === 0 || step >= 3, () => { arrow(g, P[0], P[1], P[0]-2*h, P[1], C.field, 5); txt(g, 'E net', P[0]-2*h-22, P[1], C.field, 13, 'center', 700); });
      dot(g, P[0], P[1], 4.5, C.ink); txt(g, 'P', P[0]+13, P[1]-9, C.ink, 14, 'center', 700);
      if (step === 2) { if (c2 === null) c2 = t; cancelAnim(g, u.still ? 99 : t - c2, P[0]+3, P[1], [{a: -Math.PI/2, len: v, n1: 'E₁ sinθ', n2: 'E₂ sinθ'}], {w: 3.5, size: 12, spark: 10, r: 6, R: 22, badge: '= 0', bx: 40, by: 0}); }
      ball(g, A[0], A[1], -1, 11); ball(g, B[0], B[1], 1, 11); txt(g, 'A  −q', A[0]-26, A[1], C.neg, 12, 'center', 700); txt(g, 'B', B[0], B[1]-19, C.pos, 12, 'center', 700);
      dim(g, A[0], 290, O[0], 290, 'l', [0,4,5,6].includes(step)); dim(g, O[0], 290, B[0], 290, 'l', [0,4,5,6].includes(step));
      const X = Math.min(342, B[0] + 34); ln(g, O[0], P[1], X+6, P[1], 'rgba(151,164,207,.45)', 1, [3,4]); ln(g, B[0]+12, O[1], X+6, O[1], 'rgba(151,164,207,.45)', 1, [3,4]);
      dim(g, X, O[1], X, P[1], 'r', [0,4,7].includes(step)); txt(g, '+q', B[0]+22, B[1]-8, C.pos, 12, 'center', 700);
      arrow(g, 125, 322, 195, 322, C.surf, 3.5); txt(g, 'p', 206, 322, C.surf, 15, 'center', 700);
    },
    demo() { sweep = tm; }
  };
};

SIMS.particle = u => {
  let E = 500, start = null, tm = 0;
  const say = () => { u.value(`On p and e<br>F = qE = <b>${sci(1.6e-19*E)} N</b>`);
    u.out(`E = ${E} N/C` + M(`a = {qE|m}`, true) + `Proton: <b>${sci(1.6e-19*E/1.67e-27)} m/s²</b>, ${T('along E', 'E की direction में')}<br>Electron: <b>${sci(1.6e-19*E/9.11e-31)} m/s²</b>, ${T('against E', 'E के opposite')}<br>Neutron: <b>0</b><br><small>${T('Screen speeds are not to scale.', 'Screen की speed असली scale पर नहीं है।')}</small>`); };
  const go = () => start = tm;
  u.btn('🚀 Release particles', go, 'go'); u.btn('↺ Reset', () => start = null, 'reset');
  u.slider('Field strength E', 100, 1000, 100, E, v => v + ' N/C', v => { E = v; say(); });
  say();
  return {
    zoom: () => ({at: () => [Math.min(315, 60 + .5*40*(E/500)*(start === null ? 0 : tm - start)**2), 90], scale: 2, title: T('The proton is pushed along E', 'Proton E की direction में धकेला जाता है'), sub: 'F = qE'}),
    draw(g, t) {
      tm = t; const s = start === null ? 0 : t - start, k = E/500;
      for (let y = 45; y < 360; y += 45) { arrow(g, 40, y, 320, y, 'rgba(255,201,77,.45)', 1.3); }
      g.fillStyle = 'rgba(255,107,107,.3)'; g.fillRect(14, 25, 16, 310); g.fillStyle = 'rgba(77,155,255,.3)'; g.fillRect(330, 25, 16, 310);
      for (let y = 45; y < 340; y += 40) { txt(g, '+', 22, y, C.pos, 16); txt(g, '−', 338, y, C.neg, 16); }
      const px = Math.min(315, 60 + .5*40*k*s*s), ex = Math.max(45, 300 - .5*320*k*s*s);
      [[px, 90, 1, 'proton', 1], [ex, 180, -1, 'electron', -1], [180, 270, 0, 'neutron', 0]].forEach(([x,y,q,n,dir]) => {
        ball(g, x, y, q, q < 0 ? 9 : 14); txt(g, n, x, y+26, C.ink);
        if (dir) arrow(g, x, y-22, x + dir*30*Math.sqrt(k), y-22, C.force, 3);
      });
      txt(g, 'E →', 180, 14, C.field, 14, 'center', 700);
    },
    demo() { start = null; u.at(1, go); u.at(1, go, 6000); }
  };
};

SIMS.torque = u => {
  let th = 50, w = 0, free = false, drag = false, shownTh = -1;
  const say = () => { const s = Math.sin(th*Math.PI/180), note = Math.abs(th) < .6 ? T('Stable equilibrium.', 'Stable equilibrium।') : Math.abs(Math.abs(th)-180) < .6 ? T('Unstable equilibrium.', 'Unstable equilibrium।') : Math.abs(Math.abs(th)-90) < .6 ? T('Maximum torque.', 'Torque maximum है।') : T('The torque turns p towards E.', 'Torque, p को E की तरफ़ घुमाता है।');
    u.value(`τ = <b>${sci(Math.abs(s) < 1e-6 ? 0 : 1e-6*Math.abs(s))} N m</b><br>Net F = <b>0</b>`);
    u.out(`p = 10⁻⁹ C m, E = 1000 N/C, θ = ${Math.abs(Math.round(th))}°` + M('τ = pE sinθ', true) + `τ = <b>${sci(1e-6*Math.abs(s) < 1e-12 ? 0 : 1e-6*Math.abs(s))} N m</b><br>${note} Net force = 0.`); };
  const sl = u.slider('Angle θ between p and E', 0, 180, 1, th, v => v + '°', v => { th = v; free = false; say(); });
  const set = v => { th = v; free = false; sl.set(v); say(); };
  u.btn('Stable 0°', () => set(0)); u.btn('Maximum 90°', () => set(90)); u.btn('Unstable 180°', () => set(180));
  u.btn('🌀 Release', () => { free = true; w = 0; }, 'go');
  say();
  return {
    down(x, y) { drag = true; this.move(x, y); },
    move(x, y) { if (drag) set(Math.round(Math.abs(Math.atan2(180-y, x-180))*180/Math.PI)); },
    up() { drag = false; },
    zoom: () => ({at: [180,180], scale: 1.6, title: T('Equal forces on different lines', 'बराबर forces, अलग lines पर'), sub: T('they form a turning pair', 'इसलिए dipole घूमता है')}),
    draw(g, t, dt) {
      if (free) { w += (-420*Math.sin(th*Math.PI/180) - w*.9)*dt; th += w*dt; if (Math.abs(th - shownTh) > 2) { shownTh = th; sl.set(Math.round(Math.abs(th))); say(); } }
      for (let y = 40; y < 340; y += 40) arrow(g, 10, y, 350, y, 'rgba(255,201,77,.35)', 1.2);
      txt(g, 'E', 345, 26, C.field, 15, 'center', 700);
      const a = th*Math.PI/180, L = 72, pc = [180 + Math.cos(a)*L, 180 - Math.sin(a)*L], nc = [180 - Math.cos(a)*L, 180 + Math.sin(a)*L];
      ln(g, nc[0], nc[1], pc[0], pc[1], C.ink, 4);
      arrow(g, pc[0], pc[1], pc[0]+62, pc[1], C.force, 4); arrow(g, nc[0], nc[1], nc[0]-62, nc[1], C.force, 4);
      txt(g, 'qE', pc[0]+52, pc[1]-13, C.force, 13, 'center', 700); txt(g, 'qE', nc[0]-52, nc[1]+15, C.force, 13, 'center', 700);
      if (Math.abs(pc[1]-nc[1]) > 10) { const x = 180; ln(g, pc[0], pc[1], x, pc[1], C.dim, 1, [3,3]); ln(g, nc[0], nc[1], x, nc[1], C.dim, 1, [3,3]); ln(g, x, pc[1], x, nc[1], C.surf, 1.8, [5,3]); txt(g, '2l sin θ', x+6, (pc[1]+nc[1])/2 + 24, C.surf, 12, 'left'); }
      if (Math.abs(Math.sin(a)) > .05) { const cw = Math.sin(a) > 0; ell(g, 180, 180, 98, 98, C.field, 2.5, 0, -2.0, -1.15); head(g, 180 + Math.cos(cw ? -1.15 : -2.0)*98, 180 + Math.sin(cw ? -1.15 : -2.0)*98, cw ? .45 : -3.57, C.field, 11); txt(g, 'τ', 180, 68, C.field, 17, 'center', 700); }
      ball(g, pc[0], pc[1], 1, 13); ball(g, nc[0], nc[1], -1, 13);
    },
    demo() { set(150); u.at(1, () => { free = true; w = 0; }); u.at(2, () => set(180)); u.at(2, () => { th = 178; free = true; w = 0; }, 4000); }
  };
};

SIMS.density = u => {
  let kind = 'line', Q = 6, s = 2, sweep = null, tm = 0, sl;
  const say = () => { const m = kind === 'line' ? s : kind === 'area' ? s*s : s**3, sym = {line:'λ = Q/L', area:'σ = Q/A', vol:'ρ = Q/V'}[kind], unit = {line:'C/m', area:'C/m²', vol:'C/m³'}[kind];
    u.value(`${sym[0]} = <b>${sci(Q*1e-6/m)} ${unit}</b>`);
    u.out(M(`${sym[0]} = {Q|${sym.slice(-1)}} = {${Q} "µC"|${+m.toFixed(2)} "${kind === 'line' ? 'm' : kind === 'area' ? 'm²' : 'm³'}"}`, true) + `${sym[0]} = <b>${sci(Q*1e-6/m)} ${unit}</b>`); };
  const seg = u.seg('Shape', [['line','Line'],['area','Surface'],['vol','Volume']], kind, v => { kind = v; sweep = null; say(); });
  u.slider('Total charge Q', 1, 12, 1, Q, v => v + ' µC', v => { Q = v; say(); });
  sl = u.slider('Length or side', .5, 3, .1, s, v => v.toFixed(1) + ' m', v => { s = v; sweep = null; say(); });
  say();
  return {
    zoom: () => { const w = s*90, n = Math.ceil(Math.sqrt(Q)), k = Math.floor(Q/2), x = 180 - w/2;
      const at = kind === 'line' ? [x + (k+.5)*w/Q, 180] : [x + (k%n+.5)*w/n + (kind === 'vol' ? (k%3)*w*.075 : 0), 180 - w/2 + (Math.floor(k/n)+.5)*w/Math.ceil(Q/n) - (kind === 'vol' ? (k%3)*w*.075 : 0)];
      const d = {line:'dq = λ dl', area:'dq = σ dA', vol:'dq = ρ dV'}[kind];
      return {at, scale: 3, title: T('A tiny piece holds a tiny charge', 'छोटा टुकड़ा, छोटा charge'), sub: d, mark: g => { g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(at[0]-12, at[1]-12, 24, 24); txt(g, d, at[0], at[1]-19, '#fff', 8, 'center', 700); }}; },
    draw(g, t) {
      tm = t; if (sweep !== null) { s = +(1.75 - 1.25*Math.cos((t-sweep)*.7)).toFixed(1); sl.set(s); say(); }
      const w = s*90;
      if (kind === 'line') { const x = 180 - w/2; ln(g, x, 180, x+w, 180, C.dim, 8); for (let i = 0; i < Q; i++) ball(g, x + (i+.5)*w/Q, 180, 1, 8); txt(g, `L = ${s.toFixed(1)} m`, 180, 220, C.ink, 14); }
      else { const d = w*.3, x = 180 - w/2, y = 180 - w/2, n = Math.ceil(Math.sqrt(Q));
        g.fillStyle = 'rgba(196,161,255,.18)'; g.strokeStyle = C.surf; g.lineWidth = 1.5;
        if (kind === 'vol') { const o = d*.6; g.strokeRect(x+o, y-o, w, w); [[x,y],[x+w,y],[x,y+w],[x+w,y+w]].forEach(([a,b]) => ln(g, a, b, a+o, b-o, C.surf)); }
        g.fillRect(x, y, w, w); g.strokeRect(x, y, w, w);
        for (let i = 0; i < Q; i++) { const o = kind === 'vol' ? (i%3)*d*.25 : 0; ball(g, x + (i%n+.5)*w/n + o, y + (Math.floor(i/n)+.5)*w/Math.ceil(Q/n) - o, 1, Math.min(8, w/n/3)); }
        txt(g, kind === 'area' ? `A = ${s.toFixed(1)} × ${s.toFixed(1)} m` : `V = ${s.toFixed(1)}³ m³`, 180, 345, C.ink, 14); }
    },
    demo() { kind = 'line'; seg.set('line'); sweep = tm; u.at(2, () => { kind = 'area'; seg.set('area'); say(); }); u.at(2, () => { kind = 'vol'; seg.set('vol'); say(); }, 3000); }
  };
};

SIMS.ring = u => {
  let X = 90, sweep = null, tm = 0, sg0 = 1, c0 = null; const R = 80, E = x => x/Math.pow(R*R + x*x, 1.5), Em = E(R/Math.SQRT2);
  const say = () => { const x = X/1000, r = R/1000, v = 9*x/Math.pow(r*r+x*x, 1.5); u.value(`<span style="color:var(--amber)">E = <b>${sci(v)} N/C</b> ${v ? (sg0 > 0 ? '→' : '←') : ''}</span>`); u.out(`R = 8 cm, |Q| = 1 nC, x = ${(X/10).toFixed(1)} cm` + M('E = {kQx|(R^2+x^2)^{3/2}}', true) + `E = <b>${sci(9*x/Math.pow(r*r+x*x, 1.5))} N/C</b><br>${T('Maximum at x = 5.7 cm', 'x = 5.7 cm पर maximum')}`); };
  const s = u.slider('Distance x of P along the axis', 0, 250, 1, X, v => (v/10).toFixed(1) + ' cm', v => { X = v; sweep = null; say(); });
  u.btn(T('⚖ Centre: E = 0', '⚖ Centre पर E = 0'), () => { X = 0; sweep = null; s.set(0); say(); u.narrate('case-cancel'); }, 'go');
  u.toggle('Ring Q', 1, v => { sg0 = v; say(); u.zoom(.3); });
  say();
  return {
    zoom: () => ({at: () => [70 + X, 125], scale: 2.1, title: T('Sideways parts cancel', 'Sideways हिस्से cancel'), sub: T('parts along the axis add', 'axis वाले हिस्से जुड़ते हैं')}),
    draw(g, t) {
      tm = t; if (sweep !== null) { X = Math.round(125 - 125*Math.cos((t-sweep)*.4)); s.set(X); say(); }
      const cx = 70, cy = 125, P = cx + X;
      ln(g, 15, cy, 345, cy, C.dim, 1, [5,4]); ell(g, cx, cy, 24, R, sg0 > 0 ? C.pos : C.neg, 3);
      for (let i = 0; i < 14; i++) { const a = i/14*TAU; txt(g, sg0 > 0 ? '+' : '−', cx + Math.cos(a)*24, cy + Math.sin(a)*R, C.ink, 15, 'center', 700); }
      const d = Math.hypot(X, R), m = 6e5/(d*d), atCentre = X < 3;
      if (!atCentre) c0 = null; else if (c0 === null) c0 = t;
      if (!atCentre)
      for (const sg of [-1, 1]) { const y = cy + sg*R; ln(g, cx, y, P, cy, C.dim, 1, [3,3]); arrow(g, P, cy, P + sg0*X/d*m, cy - sg0*sg*R/d*m, sg < 0 ? C.surf : C.neg, 2.2); }
      if (!atCentre) arrow(g, P, cy, P + sg0*E(X)/Em*75, cy, C.field, 5);
      dot(g, P, cy, 4.5, C.ink); if (!atCentre) txt(g, 'P', P, cy+16, C.ink, 14, 'center', 700);
      else {
        // two pairs of opposite pieces of the ring, and the fields they make at the centre
        const at = a => [cx + Math.cos(a)*24, cy + Math.sin(a)*R], pieces = [-Math.PI/2, -.12*Math.PI];
        const list = pieces.map(a => { const [x, y] = at(a); dot(g, x, y, 6, C.field); dot(g, ...at(a + Math.PI), 6, '#7dd3fc'); return {a: Math.atan2(cy-y, cx-x) + (sg0 < 0 ? Math.PI : 0), len: 52}; });
        const r = cancelAnim(g, u.still ? 99 : t - c0, cx, cy, list, {w: 4, spark: 11, badge: 'E = 0', bx: 52, by: -20, r: 8, R: 30});
        cap(g, r.done ? T('At the centre E = 0', 'Centre पर E = 0') : T('Opposite pieces of the ring cancel', 'Ring के आमने सामने वाले टुकड़े cancel'), 22, r.done ? C.force : '#fff');
      }
      ln(g, 40, 335, 340, 335, C.ink); ln(g, 40, 335, 40, 245, C.ink); txt(g, 'E', 30, 250, C.field, 13); txt(g, 'x', 345, 348, C.ink, 13);
      g.strokeStyle = C.field; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 250; x += 4) g.lineTo(40 + x*1.15, 335 - E(x)/Em*75); g.stroke();
      dot(g, 40 + X*1.15, 335 - E(X)/Em*75, 5, C.ink); ln(g, 40 + R/Math.SQRT2*1.15, 335, 40 + R/Math.SQRT2*1.15, 260, C.dim, 1, [3,3]); txt(g, 'R/√2', 40 + R/Math.SQRT2*1.15, 348, C.dim, 11);
    },
    demo() { sweep = tm; }
  };
};

SIMS.flux = u => {
  let th = 30, spin = null, tm = 0;
  const say = () => { const c = Math.cos(th*Math.PI/180), v = 20*c; u.value(`Φ = <b>${(Math.abs(v) < 1e-9 ? 0 : v).toFixed(1)} N m²/C</b>`); u.out(`E = 100 N/C, A = 0.2 m², θ = ${th}°` + M('Φ = EA cosθ', true) + `Φ = 100 × 0.2 × ${(Math.abs(c) < 1e-9 ? 0 : c).toFixed(2)} = <b>${(Math.abs(v) < 1e-9 ? 0 : v).toFixed(1)} N m²/C</b>`); };
  const s = u.slider('Angle θ between E and area vector A', 0, 180, 1, th, v => v + '°', v => { th = v; spin = null; say(); });
  [[0,'Case 1: 0°'],[90,'Case 2: 90°'],[180,'Case 3: 180°']].forEach(([v,l]) => u.btn(l, () => { th = v; spin = null; s.set(v); say(); }));
  say();
  return {
    zoom: () => ({at: [200,165], scale: 1.9, title: T('θ is the angle between E and A', 'θ, E और A के बीच का angle है'), sub: T('A is perpendicular to the surface', 'A, surface के perpendicular है')}),
    draw(g, t) {
      tm = t; if (spin !== null) { th = Math.min(180, Math.round((t-spin)*12)); s.set(th); say(); }
      const a = th*Math.PI/180, R = 85, hh = R*Math.abs(Math.cos(a)); let count = 0;
      for (let y = 60; y <= 300; y += 20) { const hit = Math.abs(y-180) < hh - 1; if (hit) count++; const col = hit ? C.field : 'rgba(255,201,77,.25)'; arrow(g, 15, y, 345, y, col, hit ? 2 : 1); head(g, 80, y, 0, col, 7); }
      g.save(); g.translate(180, 180); g.rotate(-a); g.fillStyle = 'rgba(196,161,255,.3)'; g.beginPath(); g.ellipse(0, 0, 15, R, 0, 0, TAU); g.fill(); ell(g, 0, 0, 15, R, C.surf, 2.5); g.restore();
      arrow(g, 180, 180, 180 + Math.cos(a)*100, 180 - Math.sin(a)*100, C.force, 4); txt(g, 'A', 180 + Math.cos(a)*115, 180 - Math.sin(a)*115, C.force, 17, 'center', 700);
      ell(g, 180, 180, 40, 40, C.ink, 1.2, 0, -a, 0); txt(g, th + '°', 180 + Math.cos(a/2)*56, 180 - Math.sin(a/2)*56 - 8, C.ink, 13);
      txt(g, T(`lines through surface: ${count}`, `surface से गुज़रती lines: ${count}`), 180, 338, C.field, 14, 'center', 700); txt(g, 'E →', 30, 30, C.field, 15);
    },
    demo() { spin = tm; }
  };
};

SIMS.gauss = u => {
  const cs = [{x:150,y:165,q:1}, {x:215,y:210,q:1}, {x:320,y:70,q:-1}];
  let drag = null, moved, lines = [], dirty = true, tour = null, tm = 0, pick = 1; const R = 105;
  u.palette('Pick, then tap', [[1,'+'],[-1,'−']], 1, v => pick = v);
  u.btn('⌫ Remove last charge', () => { cs.pop(); dirty = true; say(); }, 'ghost');
  function say() { const inside = cs.filter(c => Math.hypot(c.x-180, c.y-180) < R), q = inside.reduce((a,c) => a + c.q, 0);
    u.value(`q inside <b>${q > 0 ? '+' : ''}${q} nC</b><br>Φ = <b>${(q*1e-9/EPS).toFixed(0)} N m²/C</b>`);
    u.out(T('Each charge is 1 nC. Drag them. Pick + or − at the top left, then tap a charge to change it, or tap empty space to add one.', 'हर charge 1 nC है। Drag कीजिए। ऊपर left से + या − चुनें, फिर charge पर tap करके बदलें, या ख़ाली जगह पर tap करके नया जोड़ें।') + M('Φ = {q_{"enc"}|ε_0}', true) + `q enclosed = <b>${q > 0 ? '+' : ''}${q} nC</b> &nbsp; Φ = q/ε₀ = <b>${(q*1e-9/EPS).toFixed(0)} N m²/C</b>`); }
  say();
  return {
    down(x, y) { tour = null; drag = cs.find(c => Math.hypot(c.x-x, c.y-y) < 26) || null; if (!drag && cs.length < 6) { cs.push({x, y, q:pick}); dirty = true; say(); } moved = false; this.p = [x,y]; },
    move(x, y) { if (!drag) return; if (Math.hypot(x-this.p[0], y-this.p[1]) > 5) moved = true; if (moved) { drag.x = clamp(x, 14, 346); drag.y = clamp(y, 14, 346); dirty = true; say(); } },
    up() { if (drag && !moved) { drag.q = pick; dirty = true; say(); } drag = null; },
    zoom: () => { const o = cs.find(c => Math.hypot(c.x-180, c.y-180) >= R), a = o ? Math.atan2(o.y-180, o.x-180) : 0;
      return {at: [180 + Math.cos(a)*R, 180 + Math.sin(a)*R], scale: 2.3, title: T('Only the charge inside counts', 'सिर्फ़ अंदर का charge गिना जाता है'), sub: T('outside charges add zero net flux', 'बाहर के charges का net flux zero')}; },
    draw(g, t) {
      tm = t; if (tour !== null) { const k = (1 - Math.cos((t-tour)*.55))/2; cs[2].x = lerp(320, 205, k); cs[2].y = lerp(70, 135, k); dirty = true; say(); }
      if (dirty) { lines = fieldLines(cs, 10); dirty = false; }
      drawLines(g, lines, t);
      dot(g, 180, 180, R, 'rgba(196,161,255,.14)'); ring(g, 180, 180, R, C.surf, 3, [9,5]); txt(g, 'Gaussian surface', 180, 180+R+18, C.surf, 13, 'center', 700);
      cs.forEach(c => ball(g, c.x, c.y, c.q, 13));
    },
    demo() { tour = tm; }
  };
};

// ---------- point charge and a cube (3D) ----------
SIMS.cube = u => {
  const POS = {centre:[0,0,0], face:[1,0,0], edge:[1,1,0], corner:[1,1,1]}, NUM = {centre:1, face:2, edge:4, corner:8};
  const where = {centre:'centre', face:T('centre of a face', 'face के centre'), edge:T('middle of an edge', 'edge के बीच'), corner:'corner'};
  const dirs = [[1,1,1],[3,1,1],[1,3,1],[1,1,3]].flatMap(v => [0,1,2,3,4,5,6,7].map(m => { const d = v.map((c,i) => c * (m >> i & 1 ? -1 : 1)), n = Math.hypot(...d); return d.map(c => c/n); }));
  let pos = 'centre', q = 1, t0 = null, tm = 0, yaw = .62, dragX = null;
  const inside = d => POS[pos].every((p, i) => !p || d[i]*p < 0);
  const others = () => POS[pos].reduce((list, p, i) => p ? list.concat(list.map(o => o.map((c, j) => j === i ? 2 : c))) : list, [[0,0,0]]).slice(1);
  function say() {
    const n = NUM[pos], v = q*113/n, den = n === 1 ? 'ε_0' : n + 'ε_0';
    u.value(`${M(`Φ = {${q < 0 ? '−q' : 'q'}|${den}}`)}<br><b>${v.toFixed(1)} N m²/C</b>`);
    const face = {centre: T('Each of the 6 faces: ', 'छहों faces में से हर एक: ') + M('{q|6ε_0}'), face: T('Face holding the charge: <b>0</b>. The other 5 faces together: ', 'जिस face पर charge है: <b>0</b>। बाकी 5 faces मिलकर: ') + M('{q|2ε_0}'), edge: T('2 faces touching the edge: <b>0</b>. The other 4 together: ', 'Edge को छूने वाले 2 faces: <b>0</b>। बाकी 4 मिलकर: ') + M('{q|4ε_0}'), corner: T('3 faces touching the corner: <b>0</b>. Each of the other 3: ', 'Corner को छूने वाले 3 faces: <b>0</b>। बाकी 3 में से हर एक: ') + M('{q|24ε_0}')}[pos];
    u.out(T(`Charge at the <b>${where[pos]}</b>. Cubes needed to enclose it: <b>${n}</b>`, `Charge <b>${where[pos]}</b> पर है। उसे enclose करने के लिए cubes: <b>${n}</b>`) + M(`Φ_{"cube"} = {1|${n}} × {q|ε_0} = {q|${den}}`, true) + face + `<br><small>${T('Value shown for |q| = 1 nC. Drag the picture to turn it.', 'Value |q| = 1 nC के लिए है। घुमाने के लिए picture drag करें।')}</small>`);
  }
  const seg = u.seg('Where is the charge?', [['centre','Centre'],['face','Face (side)'],['edge','Edge'],['corner','Corner']], pos, v => { pick(v); u.narrate('case-cube-' + v); });
  function pick(v) { pos = v; t0 = tm; seg.set(v); say(); }
  u.palette('Charge', [[1,'+'],[-1,'−']], 1, v => { q = v; say(); });
  u.btn('▶ Replay animation', () => t0 = tm, 'go');
  say();
  return {
    touch: 'pan-y', down(x) { dragX = x; }, move(x) { if (dragX !== null) { yaw += (x - dragX)*.012; dragX = x; } }, up() { dragX = null; },
    draw(g, t) {
      tm = t; if (t0 === null) t0 = t;
      const e = u.still ? 99 : t - t0, P = POS[pos], n = NUM[pos], moving = ease(clamp(e/1.2, 0, 1));
      const near = e < 1.2 ? 0 : e < 2.2 ? ease(e-1.2) : e < 4.2 ? 1 : e < 5.2 ? ease(5.2-e) : 0;
      const c = P.map(v => v*moving), focus = P.map(v => v*ease(clamp(e-1.2, 0, 1)));
      const S = (pos === 'centre' ? 76 : lerp(76, pos === 'corner' ? 50 : 56, ease(clamp(e-4.2, 0, 1)))) * (1 + near*.75);
      const ca = Math.cos(yaw), sa = Math.sin(yaw), cp = Math.cos(.45), sp = Math.sin(.45);
      const pr = v => { const x = v[0]-focus[0], y = v[1]-focus[1], z = v[2]-focus[2], x1 = x*ca + z*sa, z1 = -x*sa + z*ca, y1 = y*cp - z1*sp, z2 = y*sp + z1*cp, f = 11/(11-z2); return [180 + x1*S*f, 188 - y1*S*f]; };
      const vert = (o, m) => [0,1,2].map(i => o[i] + (m >> i & 1 ? 1 : -1));
      const face = (o, a, side, fill) => { const [b, d] = [0,1,2].filter(i => i !== a); g.beginPath(); [[0,0],[1,0],[1,1],[0,1]].forEach(([j,k], i) => { const m = (side > 0 ? 1 << a : 0) | j << b | k << d, p = pr(vert(o, m)); i ? g.lineTo(...p) : g.moveTo(...p); }); g.closePath(); g.fillStyle = fill; g.fill(); };
      const edges = (o, col, w) => { for (let m = 0; m < 8; m++) for (let a = 0; a < 3; a++) if (!(m >> a & 1)) { const p = pr(vert(o, m)), r = pr(vert(o, m | 1 << a)); ln(g, p[0], p[1], r[0], r[1], col, w); } };
      const list = others(); let arrived = 0;
      list.forEach((o, k) => { const a = ease(clamp((e - 5.2 - k*2.4/list.length)/.7, 0, 1)); if (!a) return; if (a > .95) arrived++; const off = o.map(v => v*(1 + (1-a)*1.3)); g.save(); g.globalAlpha = a; for (let ax = 0; ax < 3; ax++) for (const s of [-1,1]) face(off, ax, s, 'rgba(45,212,191,.045)'); edges(off, 'rgba(45,212,191,.75)', 1.2); g.restore(); });
      const lit = pos === 'centre' && e > 5 ? Math.min(6, Math.floor((e-5)/.45) + 1) : 0;
      [[0,1],[1,1],[2,1],[0,-1],[1,-1],[2,-1]].forEach(([ax, s], k) => { const zero = e > 1.2 && P[ax] === s; face([0,0,0], ax, s, zero ? 'rgba(255,107,107,.3)' : k < lit ? 'rgba(255,201,77,.24)' : 'rgba(196,161,255,.11)'); });
      edges([0,0,0], C.surf, 2.6);
      for (const d of dirs) {
        const into = e < 1.2 || inside(d), end = c.map((v, i) => v + d[i]*1.55), a = pr(c), b = pr(end);
        ln(g, a[0], a[1], b[0], b[1], into ? 'rgba(255,201,77,.9)' : 'rgba(151,164,207,.28)', into ? 1.6 : 1);
        if (into) { let f = (t*.45) % 1; if (q < 0) f = 1 - f; f = .28 + .68*f; const h = pr(c.map((v, i) => v + d[i]*1.55*f)); head(g, h[0], h[1], Math.atan2(b[1]-a[1], b[0]-a[0]) + (q < 0 ? Math.PI : 0), C.field, 6); }
      }
      const cs = pr(c); ball(g, cs[0], cs[1], q, 13);
      const count = dirs.filter(inside).length;
      const msg = e < 1.2 ? T(`Charge moves to the ${where[pos]}`, `Charge ${where[pos]} पर जा रहा है`) : e < 5.2 ? T(`Lines ${q > 0 ? 'entering' : 'from'} our cube: ${count} of 32`, `हमारे cube की lines: 32 में से ${count}`) : pos === 'centre' ? (lit < 6 ? T(`Face ${lit} of 6 gets its share`, `Face ${lit} of 6 को अपना हिस्सा`) : T('6 faces share equally', 'छहों faces का बराबर हिस्सा')) : arrived < list.length ? T(`Cubes around the charge: ${arrived+1} of ${n}`, `Charge के चारों तरफ़ cube: ${arrived+1} / ${n}`) : T(`${n} cubes enclose the charge`, `${n} cubes charge को घेरते हैं`);
      cap(g, msg, 15);
      if (pos !== 'centre' && e > 2.2 && e <= 4.2) cap(g, T('red faces: lines only slide along them', 'लाल faces: lines बस साथ फिसलती हैं'), 345, '#ff9b9b');
      if (e > 4.2) cap(g, pos === 'centre' ? T('one face = 1/6 of q/ε₀', 'एक face = q/ε₀ का 1/6') : T(`our cube (violet) gets 1/${n} of q/ε₀`, `हमारे violet cube को q/ε₀ का 1/${n}`), 345, C.field);
    },
    demo() { ['centre','face','edge','corner'].forEach((v, i) => u.later(() => pick(v), i*9000 + 50)); }
  };
};

// ---------- Gauss applications: auto-drawn surface, 90° zoom ----------
SIMS.applications = u => {
  let which = null, sg = 1, t0 = 0, tm = 0, size = {sphere:110, wire:90, sheet:90}, sl = null, seg, last = '';
  const Z = 4.2;
  const names = {sphere:'Charged sphere', wire:'Long straight wire', sheet:'Infinite plane sheet'};
  function pick(k, speak) {
    which = k; t0 = tm; last = ''; build(); if (speak) u.narrate('case-' + k);
  }
  function build() {
    u.clear();
    seg = u.seg('Choose a condition: the Gaussian surface draws itself', Object.entries(names), which, v => pick(v, true));
    if (!which) return u.out(T('Pick one of the three conditions.', 'तीन conditions में से एक चुनिए।'));
    const cfg = {sphere:['Radius r of Gaussian sphere',70,150], wire:['Radius r of Gaussian cylinder',40,135], sheet:['Half length of Gaussian cylinder',50,140]}[which];
    sl = u.slider(cfg[0], cfg[1], cfg[2], 1, size[which], v => (v/10).toFixed(1) + ' cm', v => { size[which] = v; say(); });
    u.btn('🔍 Replay 90° zoom', () => t0 = tm - 1.4, 'go');
    say();
  }
  function say() {
    if (!which) return u.value('Pick a case');
    const r = size[which]/1000;
    const val = {sphere: 18/(r*r), wire: 18/r, sheet: 1e-9/(2*EPS)}[which];
    u.value(`<span style="color:var(--amber)">E = <b>${sci(val)} N/C</b></span><br>${sg > 0 ? 'outward' : 'inward'}`);
    const h = {
      sphere: 'Surface: concentric sphere of area 4πr²' + M('∮E·dA = E(4πr^2) = {q|ε_0}', true) + M('E = {q|4πε_0 r^2}', true) + `|q| = 2 nC: E = <b>${sci(val)} N/C</b>. ${T('Inside a conductor E = 0.', 'Conductor के अंदर E = 0।')}`,
      wire: T('Surface: coaxial cylinder of length l. No flux through the flat ends.', 'Surface: length l का coaxial cylinder। Flat सिरों से कोई flux नहीं।') + M('E(2πrl) = {λl|ε_0}', true) + M('E = {λ|2πε_0 r} = {2kλ|r}', true) + `|λ| = 1 nC/m: E = <b>${sci(val)} N/C</b>`,
      sheet: T('Surface: cylinder through the sheet with end area A. No flux through the curved side.', 'Surface: sheet को पार करता cylinder, end area A। Curved side से flux नहीं।') + M('2EA = {σA|ε_0}', true) + M('E = {σ|2ε_0}', true) + `|σ| = 1 nC/m²: E = <b>${val.toFixed(1)} N/C</b> ${T('at every distance', 'हर distance पर')}`
    };
    u.out(h[which]);
  }
  u.palette('Charge', [[1,'+'],[-1,'−']], 1, v => { sg = v; say(); t0 = which ? tm - 1.4 : t0; });
  build();

  const stroke = (g, p, fn) => { if (p <= 0) return; fn(p); };
  function marker(g, x, y, ang, m = 8, col = C.ink) { // right-angle square where the field (angle ang) leaves a surface
    const c = Math.cos(ang), s = Math.sin(ang);
    g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - c*m, y - s*m); g.lineTo(x - c*m + s*m, y - s*m - c*m); g.lineTo(x + s*m, y - c*m); g.stroke();
  }
  function flowHeads(g, x1, y1, x2, y2, t) { if (sg < 0) [x1, y1, x2, y2] = [x2, y2, x1, y1]; ln(g, x1, y1, x2, y2, C.field, 1.6); const a = Math.atan2(y2-y1, x2-x1), len = Math.hypot(x2-x1, y2-y1); for (let d = (t*22) % 55 + 12; d < len; d += 55) head(g, x1 + Math.cos(a)*d, y1 + Math.sin(a)*d, a, C.field, 6.5); }

  function scene(g, t, p, showMarks, zoomed) {
    const r = size[which];
    if (which === 'sphere') {
      for (let i = 0; i < 12; i++) { const a = i/12*TAU; flowHeads(g, 180 + Math.cos(a)*46, 180 + Math.sin(a)*46, 180 + Math.cos(a)*176, 180 + Math.sin(a)*176, t); }
      const gr = g.createRadialGradient(165, 165, 5, 180, 180, 46); gr.addColorStop(0, sg > 0 ? '#ffb0b0' : '#b0d4ff'); gr.addColorStop(1, sg > 0 ? '#b63b4d' : '#2456b0'); dot(g, 180, 180, 46, gr);
      for (let i = 0; i < 10; i++) { const a = i/10*TAU + .3; txt(g, sg > 0 ? '+' : '−', 180 + Math.cos(a)*36, 180 + Math.sin(a)*36, '#fff', 13, 'center', 700); }
      if (p > 0) { g.fillStyle = `rgba(196,161,255,${.13*p})`; g.beginPath(); g.arc(180, 180, r, 0, TAU); g.fill();
        ell(g, 180, 180, r, r, C.surf, 2.5, 0, 0, TAU*Math.min(1, p*1.3));
        if (p > .5) { ell(g, 180, 180, r, r*.28, C.surf, 1, 0, 0, TAU*(p-.5)*2, [6,4]); ell(g, 180, 180, r*.34, r, C.surf, 1, 0, 0, TAU*(p-.5)*2, [6,4]); } }
      if (showMarks) for (let i = 0; i < 12; i++) { const a = i/12*TAU; if (i || !zoomed) marker(g, 180 + Math.cos(a)*r, 180 + Math.sin(a)*r, a, 7); }
    }
    if (which === 'wire') {
      const ys = [50, 115, 150, 180, 210, 245, 310];
      for (const y of ys) { flowHeads(g, 186, y, 354, y, t); flowHeads(g, 174, y, 6, y, t); }
      ln(g, 180, 4, 180, 356, sg > 0 ? C.pos : C.neg, 5); for (let y = 24; y < 350; y += 24) txt(g, sg > 0 ? '+' : '−', 180, y, '#fff', 14, 'center', 700); txt(g, '∞', 196, 34, C.pos, 16); txt(g, '∞', 196, 332, C.pos, 16);
      if (p > 0) { const ry = r*.22, top = 90, bot = 270;
        ell(g, 180, top, r, ry, C.surf, 2.5, 0, 0, TAU*Math.min(1, p*2));
        const q = clamp(p*2 - .6, 0, 1); if (q) { ln(g, 180-r, top, 180-r, top + (bot-top)*q, C.surf, 2.5); ln(g, 180+r, top, 180+r, top + (bot-top)*q, C.surf, 2.5); g.fillStyle = 'rgba(196,161,255,.13)'; g.fillRect(180-r, top, 2*r, (bot-top)*q); }
        if (p > .7) ell(g, 180, bot, r, ry, C.surf, 2.5, 0, 0, TAU*clamp((p-.7)/.3, 0, 1)); }
      if (showMarks) for (const y of ys.filter(y => y > 100 && y < 260)) { if (y !== 180 || !zoomed) marker(g, 180+r, y, 0); marker(g, 180-r, y, Math.PI); }
    }
    if (which === 'sheet') {
      const ys = [70, 110, 162, 180, 198, 250, 290];
      for (const y of ys) flowHeads(g, 174, y, 6, y, t);
      g.fillStyle = sg > 0 ? 'rgba(255,107,107,.3)' : 'rgba(77,155,255,.3)'; g.strokeStyle = sg > 0 ? C.pos : C.neg; g.lineWidth = 2; g.beginPath(); g.moveTo(155, 52); g.lineTo(205, 22); g.lineTo(205, 308); g.lineTo(155, 338); g.closePath(); g.fill(); g.stroke();
      for (let y = 60; y < 310; y += 34) for (let k = 0; k < 2; k++) txt(g, sg > 0 ? '+' : '−', 166 + k*28, y + 8 - k*16, '#fff', 14, 'center', 700);
      for (const y of ys) flowHeads(g, 180, y, 354, y, t);
      if (p > 0) { const L = r, ry = 34, a = 180 - L, b = 180 + L;
        ell(g, a, 180, 11, ry, C.surf, 2.5, 0, 0, TAU*Math.min(1, p*2));
        const q = clamp(p*2 - .6, 0, 1); if (q) { ln(g, a, 180-ry, a + 2*L*q, 180-ry, C.surf, 2.5); ln(g, a, 180+ry, a + 2*L*q, 180+ry, C.surf, 2.5); g.fillStyle = 'rgba(196,161,255,.16)'; g.fillRect(a, 180-ry, 2*L*q, 2*ry); }
        if (p > .7) ell(g, b, 180, 11, ry, C.surf, 2.5, 0, 0, TAU*clamp((p-.7)/.3, 0, 1)); }
      if (showMarks) for (const y of [162, 180, 198]) { if (y !== 180 || !zoomed) marker(g, 180+r, y, 0, 7); marker(g, 180-r, y, Math.PI, 7); }
    }
  }
  return {
    draw(g, t) {
      tm = t;
      if (!which) {
        ball(g, 70, 170, 1, 34); txt(g, 'sphere', 70, 235, C.dim, 13);
        ln(g, 180, 110, 180, 230, C.pos, 6); txt(g, 'long wire', 180, 250, C.dim, 13);
        g.fillStyle = 'rgba(255,107,107,.35)'; g.fillRect(268, 125, 44, 90); txt(g, 'plane sheet', 290, 235, C.dim, 13);
        txt(g, 'Choose a condition below', 180, 60, C.ink, 16, 'center', 700);
        return;
      }
      // timeline: surface draws (0-1.4 s), zoom in 1 s, hold 2 s, zoom out 1 s
      const e = u.still ? 9 : t - t0, p = clamp(e/1.4, 0, 1);
      let z = 0; if (e > 1.4 && e <= 2.4) z = ease(e - 1.4); else if (e > 2.4 && e <= 4.4) z = 1; else if (e > 4.4 && e < 5.4) z = ease(5.4 - e);
      const tx = 180 + size[which], s = 1 + (Z-1)*z, cx = lerp(180, tx, z), cy = 180;
      g.save(); g.translate(180, 180); g.scale(s, s); g.translate(-cx, -cy);
      scene(g, t, p, p >= 1, z > .6);
      if (z > .6) { // highlight the chosen crossing
        ln(g, tx, 180-24, tx, 180+24, C.surf, 2.2); ln(g, tx-30, 180, tx+30, 180, C.field, 2.2); head(g, tx+20, 180, sg > 0 ? 0 : Math.PI, C.field, 7);
        marker(g, tx, 180, 0, 10, '#fff');
        arrow(g, tx, 187, tx+22, 187, C.force, 1.6);
        txt(g, '90°', tx-18, 165, '#fff', 8, 'center', 700); txt(g, 'E', tx+31, 174, C.field, 8, 'center', 700); txt(g, 'dA', tx+29, 190, C.force, 7, 'center', 700); txt(g, 'surface', tx+4, 207, C.surf, 6, 'left');
      }
      g.restore();
      if (z > .95) {
        g.fillStyle = 'rgba(9,14,32,.92)'; g.fillRect(0, 0, 360, 52); g.fillRect(0, 312, 360, 48);
        txt(g, T('E is at 90° to the Gaussian surface', 'E, Gaussian surface से 90° पर है'), 180, 20, '#fff', 15, 'center', 700); txt(g, sg > 0 ? T('so E is parallel to dA', 'इसलिए E, dA के parallel है') : T('pointing inward, opposite to dA', 'अंदर की तरफ़, dA के opposite'), 180, 39, C.dim, 12);
        txt(g, sg > 0 ? 'angle between E and dA = 0°,  cos 0° = 1' : 'angle between E and dA = 180°,  cos 180° = −1', 180, 336, C.field, 13);
      } else if (p >= 1 && e >= 5.4) txt(g, 'Gaussian surface: ' + {sphere:'sphere', wire:'coaxial cylinder', sheet:'cylinder through sheet'}[which], 180, 14, C.surf, 12, 'center', 700);
    },
    demo() { ['sphere','wire','sheet'].forEach((k, i) => u.later(() => pick(k, false), 500 + i*7000)); }
  };
};

SIMS.spheres = u => {
  let x = .5, sweep = null, tm = 0;
  const hollow = r => r < 1 ? 0 : 1/(r*r), solid = r => r <= 1 ? r : 1/(r*r);
  const say = () => u.value(`r = <b>${x.toFixed(2)} R</b><br>Solid <b>${solid(x).toFixed(2)}</b> · Hollow <b>${hollow(x).toFixed(2)}</b>`) || u.out(`r = ${x.toFixed(2)} R<br>Hollow sphere: E = <b>${hollow(x).toFixed(2)}</b> × ${M('{kQ|R^2}')}<br>Solid sphere: E = <b>${solid(x).toFixed(2)}</b> × ${M('{kQ|R^2}')}`);
  const s = u.slider('Probe distance r from centre', 0, 3, .05, x, v => v.toFixed(2) + ' R', v => { x = v; sweep = null; say(); });
  say();
  return {
    zoom: () => x < 1 ? {at: [95 + x*45, 85], scale: 3, title: T('Inside the hollow sphere E = 0', 'Hollow sphere के अंदर E = 0'), sub: T('near and far parts cancel', 'पास और दूर वाले हिस्से cancel')} : {at: [140,205], scale: 2.3, title: T('At r = R the two curves meet', 'r = R पर दोनों curves मिलती हैं'), sub: T('E is largest at the surface', 'Surface पर E सबसे बड़ा')},
    draw(g, t) {
      tm = t; if (sweep !== null) { x = +(1.5 - 1.5*Math.cos((t-sweep)*.4)).toFixed(2); s.set(x); say(); }
      [[95,'Hollow',false],[265,'Solid',true]].forEach(([cx,n,full]) => {
        if (full) { dot(g, cx, 85, 45, 'rgba(255,107,107,.35)'); for (let i = 0; i < 19; i++) { const a = i*2.4, r = Math.sqrt(i/19)*38; txt(g, '+', cx + Math.cos(a)*r, 85 + Math.sin(a)*r, C.ink, 11); } }
        else for (let i = 0; i < 18; i++) { const a = i/18*TAU; txt(g, '+', cx + Math.cos(a)*45, 85 + Math.sin(a)*45, C.pos, 13, 'center', 700); }
        ring(g, cx, 85, 45, C.pos, 1.5);
        const px = Math.min(x, 1.8)*45; ln(g, cx, 85, cx+px, 85, C.ink, 1.5); dot(g, cx+px, 85, 4.5, C.field); txt(g, n, cx, 152, C.ink, 14, 'center', 700);
      });
      // inside the hollow sphere (and at the centre of the solid one) opposite parts cancel
      if (x < 1) cancelAnim(g, u.still ? 99 : t, 95 + x*45, 85, [{a: Math.PI, len: 24}], {w: 3, spark: 8, r: 5, R: 16});
      if (x === 0) cancelAnim(g, u.still ? 99 : t, 265, 85, [{a: Math.PI, len: 24}], {w: 3, spark: 8, r: 5, R: 16});
      const X = r => 40 + r*100, Y = v => 320 - v*115;
      ln(g, 40, 320, 345, 320, C.ink); ln(g, 40, 320, 40, 185, C.ink); txt(g, 'E', 28, 192, C.ink, 13); txt(g, 'r', 350, 333, C.ink, 13);
      ln(g, X(1), 320, X(1), Y(1), C.dim, 1, [3,3]); txt(g, 'R', X(1), 336, C.dim); txt(g, '2R', X(2), 336, C.dim); txt(g, '3R', X(3), 336, C.dim);
      for (const [f, col, dash] of [[solid, C.field, null], [hollow, C.surf, [7,4]]]) { g.save(); g.strokeStyle = col; g.lineWidth = 2.5; if (dash) g.setLineDash(dash); g.beginPath(); for (let r = 0; r <= 3.001; r += .01) g.lineTo(X(r), Y(f(r))); g.stroke(); g.restore(); dot(g, X(x), Y(f(x)), 5, col); }
      txt(g, 'solid', 300, 215, C.field, 13); txt(g, 'hollow (dashed)', 300, 234, C.surf, 12);
    },
    demo() { sweep = tm; }
  };
};
