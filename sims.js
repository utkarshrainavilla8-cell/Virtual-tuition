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
function txt(g, s, x, y, col = C.ink, size = 12, align = 'center', weight = 400) { g.fillStyle = col; g.font = `${weight} ${size}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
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

const SIMS = {};

SIMS.charge = u => {
  let mode = 'rest', T = 0;
  const msg = {rest:'At rest: <b>electric field only</b>.', uni:'Constant velocity: <b>electric and magnetic fields</b>.', acc:'Accelerating: <b>electric field, magnetic field and EM waves</b>.'};
  const seg = u.seg('Motion of the charge', [['rest','At rest'],['uni','Steady velocity'],['acc','Accelerating']], mode, v => { mode = v; u.out(msg[v]); });
  u.out(msg[mode]);
  const set = v => { seg.set(v); mode = v; u.out(msg[v]); };
  return {
    draw(g, t) {
      let x = 180; const y = 180;
      if (mode === 'uni') x = 90 + (t*45) % 180;
      if (mode === 'acc') { x = 180 + Math.sin(t*4)*22; for (let i = 0; i < 4; i++) { const r = ((t*55 + i*45) % 180); g.globalAlpha = 1 - r/180; ring(g, 180, 180, r+14, C.surf, 2); g.globalAlpha = 1; } txt(g, 'EM waves travel outward', 180, 340, C.surf, 13); }
      radial(g, x, y, 1, t, 10, 16, mode === 'acc' ? 85 : 120);
      if (mode === 'uni') { for (const dx of [-45, 45]) { ell(g, x+dx, y, 16, 58, C.force, 1.8); head(g, x+dx+16, y, Math.PI/2, C.force, 8); txt(g, 'B', x+dx, y-70, C.force, 14); } arrow(g, x+18, y-14, x+66, y-14, C.ink, 2); txt(g, 'v', x+72, y-14, C.ink, 13); }
      ball(g, x, y, 1, 15);
    },
    demo() { set('rest'); u.at(2, () => set('uni')); u.at(3, () => set('acc')); }
  };
};

SIMS.types = u => {
  let n = 2; // electrons; protons fixed at 4
  const P = 4;
  const note = () => { const q = P - n; u.out(`Protons <b>${P}</b>, electrons <b>${n}</b>. Net charge = <b>${q > 0 ? '+' : ''}${q}e</b>. ${q > 0 ? 'Electrons are missing, so lines go <b>outward</b>.' : q < 0 ? 'Extra electrons, so lines come <b>inward</b>.' : 'Neutral: no net field lines.'}`); };
  u.btn('Remove an electron', () => { n = Math.max(0, n-1); note(); });
  u.btn('Add an electron', () => { n = Math.min(8, n+1); note(); });
  note();
  return {
    draw(g, t) {
      const q = P - n;
      if (q) radial(g, 180, 180, Math.sign(q), t, 8 + Math.abs(q)*2, 62, 165);
      dot(g, 180, 180, 52, q > 0 ? 'rgba(255,107,107,.28)' : q < 0 ? 'rgba(77,155,255,.28)' : 'rgba(141,150,173,.25)');
      [[-9,-9],[9,-9],[-9,9],[9,9]].forEach(([x,y]) => ball(g, 180+x, 180+y, 1, 8));
      for (let i = 0; i < n; i++) { const a = i/n*TAU + t*.8; ball(g, 180 + Math.cos(a)*40, 180 + Math.sin(a)*40, -1, 6.5); }
      txt(g, q > 0 ? `Positive (+${q}e)` : q < 0 ? `Negative (${q}e)` : 'Neutral', 180, 345, q > 0 ? C.pos : q < 0 ? C.neg : C.neu, 15, 'center', 700);
    },
    demo() { n = 4; note(); const to = v => () => { n = v; note(); }; u.at(1, to(3)); u.at(1, to(2), 1000); u.at(2, to(3)); u.at(2, to(4), 900); u.at(3, to(5)); u.at(3, to(6), 1000); }
  };
};

SIMS.properties = u => {
  let tab = 'add', items = [3, -1], moved = 0, ne = 3, pair = 'pp', speed = .2, t0 = 0;
  const tabs = [['add','Additive'],['con','Conserved'],['qua','Quantised'],['rep','Repel / attract'],['inv','Invariant']];
  function build() {
    u.clear();
    u.seg('Property', tabs, tab, v => { tab = v; build(); });
    if (tab === 'add') { [2,-3,1].forEach(q => u.btn(`Add ${q > 0 ? '+' : ''}${q} C`, () => { if (items.length < 10) items.push(q); say(); })); u.btn('Clear', () => { items = []; say(); }); }
    if (tab === 'con') { u.btn('Move an electron A → B', () => { moved = Math.min(5, moved+1); say(); }); u.btn('Move one back', () => { moved = Math.max(-5, moved-1); say(); }); }
    if (tab === 'qua') { u.slider('Electrons added or removed (n)', -6, 6, 1, ne, v => v, v => { ne = v; say(); }); u.btn('Can a body hold 4 × 10⁻¹⁹ C?', () => u.out('4 × 10⁻¹⁹ ÷ 1.6 × 10⁻¹⁹ = <b>2.5</b>. n must be a whole number, so <b>no</b>.')); }
    if (tab === 'rep') u.seg('Signs', [['pp','+ and +'],['pm','+ and −'],['mm','− and −']], pair, v => { pair = v; say(); });
    if (tab === 'inv') u.slider('Speed (fraction of light speed)', 0, .99, .01, speed, v => v.toFixed(2) + ' c', v => { speed = v; say(); });
    say();
  }
  function say() {
    if (tab === 'add') u.out(`Total = ${items.length ? items.map(q => `(${q > 0 ? '+' : ''}${q})`).join(' + ') : '0'} = <b>${items.reduce((a,b) => a+b, 0)} C</b>`);
    if (tab === 'con') u.out(`A: <b>${moved > 0 ? '+' : ''}${moved}e</b> &nbsp; B: <b>${moved < 0 ? '+' : ''}${-moved}e</b> &nbsp; Total: <b>0</b>, always.`);
    if (tab === 'qua') u.out(`q = ${ne < 0 ? '−' : '+'}ne = <b>${sci(ne*1.6e-19)} C</b>. Electrons added give negative charge; removed give positive.`);
    if (tab === 'rep') u.out(pair === 'pm' ? 'Unlike charges <b>attract</b>.' : 'Like charges <b>repel</b>.');
    if (tab === 'inv') u.out(`Charge of the electron: <b>1.6 × 10⁻¹⁹ C</b> (same). Relativistic mass: <b>${(1/Math.sqrt(1-speed*speed)).toFixed(2)} × rest mass</b> (changes).`);
  }
  build();
  return {
    draw(g, t) {
      if (tab === 'add') { g.strokeStyle = C.dim; g.lineWidth = 2; g.strokeRect(40, 60, 280, 220); txt(g, 'isolated system', 180, 45, C.dim);
        items.forEach((q,i) => { const x = 80 + (i%4)*66, y = 105 + Math.floor(i/4)*65; ball(g, x, y, q, 14 + Math.abs(q)*3); txt(g, (q>0?'+':'')+q, x, y+34, C.ink); });
        txt(g, 'Total ' + items.reduce((a,b)=>a+b,0) + ' C', 180, 315, C.field, 20, 'center', 700); }
      if (tab === 'con') { [['A',100,moved],['B',260,-moved]].forEach(([n,x,q]) => { dot(g, x, 180, 60, q>0?'rgba(255,107,107,.3)':q<0?'rgba(77,155,255,.3)':'rgba(141,150,173,.25)'); ring(g, x, 180, 60, C.dim); txt(g, n, x, 100, C.ink, 16, 'center', 700); for (let i = 0; i < Math.abs(q); i++) ball(g, x-32+i*16, 180, q, 7); txt(g, (q>0?'+':'')+q+'e', x, 262, C.ink, 18); }); txt(g, 'A + B = 0', 180, 320, C.field, 20, 'center', 700); }
      if (tab === 'qua') { const m = Math.abs(ne); for (let i = 0; i < m; i++) ball(g, 180 - (m-1)*22 + i*44, 170, -Math.sign(ne)||0, 17); if (!m) ball(g, 180, 170, 0, 20); txt(g, `n = ${m} whole electron${m===1?'':'s'} ${ne<0?'added':ne>0?'removed':''}`, 180, 240, C.ink, 14); txt(g, 'No half steps exist', 180, 265, C.dim); }
      if (tab === 'rep') { const s = pair === 'pm' ? -1 : 1, sw = .36 + Math.sin(t*2)*.03, a = sw*s; const q1 = pair === 'mm' ? -1 : 1, q2 = pair === 'pp' ? 1 : -1;
        const x1 = 140 - Math.sin(a)*(s>0?170:120), x2 = 220 + Math.sin(a)*(s>0?170:120), y = 60 + Math.cos(a)*170; ln(g, 60, 60, 300, 60, C.dim, 3); ln(g, 140, 60, x1, y, C.ink); ln(g, 220, 60, x2, y, C.ink); ball(g, x1, y, q1, 18); ball(g, x2, y, q2, 18);
        arrow(g, x1-s*22, y+38, x1-s*66, y+38, C.force, 3); arrow(g, x2+s*22, y+38, x2+s*66, y+38, C.force, 3); txt(g, s>0?'push apart':'pull together', 180, 325, C.force, 15); }
      if (tab === 'inv') { const x = 40 + (t*(20 + speed*240)) % 280; ln(g, 30, 180, 330, 180, C.dim, 1, [4,4]); ball(g, x, 180, -1, 18); txt(g, 'q = −1.6 × 10⁻¹⁹ C', x < 90 ? 90 : x > 270 ? 270 : x, 140, C.field, 13); txt(g, 'v = ' + speed.toFixed(2) + ' c', 180, 250, C.ink, 16); }
    },
    demo() { tabs.forEach(([v], i) => u.at(i+1, () => { tab = v; build(); if (v === 'con') u.later(() => { moved = 2; say(); }, 1500); })); }
  };
};

SIMS.materials = u => {
  let on = false, temp = 300;
  const b = u.btn('Switch field on', () => flip(!on));
  const flip = v => { on = v; b.textContent = v ? 'Switch field off' : 'Switch field on'; };
  const ts = u.slider('Temperature of semiconductor', 0, 600, 50, temp, v => v + ' K', v => temp = v);
  u.out('Watch which electrons travel when the field is on. Electrons move <b>against</b> the field.');
  return {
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
  let start = null, T = 0, done = 0;
  const run = () => { start = T; done = 0; };
  u.btn('Rub', run); u.btn('Reset', () => { start = null; done = 0; say(); });
  const say = () => u.out(`Glass rod: <b>${done ? '+' : ''}${done}e</b> &nbsp; Silk: <b>${done ? '−' : ''}${done}e</b> &nbsp; Total: <b>0</b>`);
  say();
  return {
    draw(g, t) {
      T = t; const el = start === null ? 0 : t - start;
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
  let step = 0, sep = 0, rod = 0;
  const info = ['(a) Two neutral spheres touching.', '(b) Positive rod comes near. Electrons move towards it: right sphere −, left sphere +.', '(c) Spheres separated while the rod is still near.', '(d) Rod removed. The spheres <b>keep</b> opposite charges.'];
  const go = s => { step = s; u.out(info[s]); seg.set(s); };
  const seg = u.seg('Step', [[0,'a'],[1,'b'],[2,'c'],[3,'d']], 0, v => go(+v));
  u.btn('Next step', () => go((step+1) % 4));
  u.out(info[0]);
  return {
    draw(g, t, dt) {
      sep += ((step >= 2 ? 1 : 0) - sep) * Math.min(1, dt*3); rod += ((step === 1 || step === 2 ? 1 : 0) - rod) * Math.min(1, dt*3);
      const xl = lerp(92, 66, sep), xr = lerp(188, 222, sep);
      [[xl, -1], [xr, 1]].forEach(([x, side]) => {
        ln(g, x, 228, x, 285, C.dim, 7); ln(g, x-25, 288, x+25, 288, C.dim, 7);
        dot(g, x, 180, 47, side < 0 ? 'rgba(255,170,90,.35)' : 'rgba(120,190,255,.3)'); ring(g, x, 180, 47, C.ink);
        for (let i = 0; i < 6; i++) {
          const s = side < 0 ? '+' : '−', col = side < 0 ? C.pos : C.neg;
          if (step === 0) { const a = i/6*TAU; txt(g, i%2 ? '+' : '−', x + Math.cos(a)*24, 180 + Math.sin(a)*24, C.dim, 16); }
          else { const a = step === 3 ? i/6*TAU : (side < 0 ? Math.PI : 0) + (i-2.5)*.33; txt(g, s, x + Math.cos(a)*36, 180 + Math.sin(a)*36, col, 20, 'center', 700); }
        }
      });
      if (rod > .02) { g.globalAlpha = rod; const x = lerp(xr + 62, 290, sep) + (1-rod)*50; g.fillStyle = 'rgba(255,107,107,.35)'; g.fillRect(x, 168, 70, 24); txt(g, '+ + +', x+32, 180, C.ink, 17, 'center', 700); txt(g, 'rod', x+30, 153, C.pos); g.globalAlpha = 1; }
      txt(g, '(' + 'abcd'[step] + ')', 180, 330, C.ink, 18, 'center', 700);
    },
    demo() { go(0); u.at(1, () => go(1)); u.at(2, () => go(2)); u.at(2, () => go(3), 3000); }
  };
};

SIMS.conduction = u => {
  let q1 = 6, q2 = 2, a = 6, b = 2, start = null, T = 0;
  const say = after => u.out(after ? `After contact each has (${q1} + ${q2}) / 2 = <b>${+((q1+q2)/2).toFixed(1)} C</b>` : `Before contact: <b>${q1} C</b> and <b>${q2} C</b>. Total ${q1+q2} C.`);
  const reset = () => { start = null; a = q1; b = q2; say(); };
  u.btn('Touch the spheres', () => { a = q1; b = q2; start = T; }); u.btn('Reset', reset);
  u.slider('Left sphere', -8, 8, 1, q1, v => v + ' C', v => { q1 = v; reset(); });
  u.slider('Right sphere', -8, 8, 1, q2, v => v + ' C', v => { q2 = v; reset(); });
  say();
  let done = false;
  return {
    draw(g, t) {
      T = t; let gap = 80, flow = false;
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
    demo() { reset(); u.later(() => { start = T; }, 600); }
  };
};

SIMS.coulomb = u => {
  let q1 = 2, q2 = 2, r = 50, er = 1, vec = true;
  const F = () => K*Math.abs(q1*q2)*1e-12 / (er*(r/100)**2);
  const say = () => u.out(`F = (9×10⁹ × ${Math.abs(q1)}×10⁻⁶ × ${Math.abs(q2)}×10⁻⁶) / (${er > 1 ? er + ' × ' : ''}${r/100}²) = <b>${sci(F())} N</b>, ${q1*q2 > 0 ? 'repulsion' : q1*q2 < 0 ? 'attraction' : 'no force'}`);
  let s1, s2, sr;
  function build() {
    s1 = u.slider('q₁', -5, 5, 1, q1, v => v + ' µC', v => { q1 = v; say(); });
    s2 = u.slider('q₂', -5, 5, 1, q2, v => v + ' µC', v => { q2 = v; say(); });
    sr = u.slider('Distance r', 20, 100, 5, r, v => v + ' cm', v => { r = v; say(); });
    u.seg('Medium (εr)', [[1,'Vacuum 1'],[5,'Glass 5'],[80,'Water 80']], er, v => { er = +v; say(); });
    const b = u.btn('Hide vector labels', () => { vec = !vec; b.textContent = vec ? 'Hide vector labels' : 'Show vector labels'; });
  }
  build(); say();
  return {
    draw(g) {
      const h = r*1.35, x1 = 180 - h, x2 = 180 + h, s = Math.sign(q1*q2), L = s ? clamp(F()*250, 3, 110) : 0;
      ln(g, x1, 180, x2, 180, C.dim, 1, [4,4]); txt(g, `r = ${r} cm`, 180, 260, C.ink, 14); ln(g, x1, 240, x2, 240, C.dim); ln(g, x1, 232, x1, 248, C.dim); ln(g, x2, 232, x2, 248, C.dim);
      ball(g, x1, 180, q1, 16); ball(g, x2, 180, q2, 16); txt(g, 'q₁', x1, 210); txt(g, 'q₂', x2, 210);
      if (L) { arrow(g, x1, 140, x1 - s*L, 140, C.force, 3.5); arrow(g, x2, 110, x2 + s*L, 110, C.force, 3.5);
        if (vec) { txt(g, 'F₁₂ (on q₁)', clamp(x1, 45, 315), 158, C.force); txt(g, 'F₂₁ (on q₂)', clamp(x2, 45, 315), 92, C.force);
          arrow(g, 180+20, 292, 180-20, 292, C.ink, 2); txt(g, 'r̂₁₂ (2 → 1)', 100, 292, C.ink); arrow(g, 180-20, 318, 180+20, 318, C.ink, 2); txt(g, 'r̂₂₁ (1 → 2)', 262, 318, C.ink); } }
      txt(g, 'F₁₂ = −F₂₁', 180, 30, C.field, 17, 'center', 700);
      if (er > 1) txt(g, 'in a medium: force ÷ ' + er, 180, 52, C.surf);
    },
    demo() { q1 = q2 = 2; er = 1; r = 80; s1.set(2); s2.set(2); sr.set(80); say(); u.at(1, () => { r = 40; sr.set(40); say(); }); }
  };
};

SIMS.superposition = u => {
  const q = [{x:180,y:200,s:1,n:'q₁'}, {x:80,y:200,s:1,n:'q₂'}, {x:180,y:100,s:1,n:'q₃'}];
  let drag = null, moved = false, orbit = null, T = 0;
  u.out('Drag any charge. Tap a charge to flip its sign. The thick green arrow is the net force on q₁.');
  u.btn('Reset', () => { orbit = null; Object.assign(q[0], {x:180,y:200,s:1}); Object.assign(q[1], {x:80,y:200,s:1}); Object.assign(q[2], {x:180,y:100,s:1}); });
  return {
    down(x, y) { orbit = null; drag = q.find(c => Math.hypot(c.x-x, c.y-y) < 28) || null; moved = false; this.p = [x,y]; },
    move(x, y) { if (!drag) return; if (Math.hypot(x-this.p[0], y-this.p[1]) > 5) moved = true; if (moved) { drag.x = clamp(x, 20, 340); drag.y = clamp(y, 20, 340); } },
    up() { if (drag && !moved) drag.s *= -1; drag = null; },
    draw(g, t) {
      T = t; if (orbit !== null) { const a = -Math.PI/2 + (t-orbit)*.55; q[2].x = 180 + Math.cos(a)*100; q[2].y = 200 + Math.sin(a)*100; }
      const o = q[0], f = q.slice(1).map(c => { const dx = o.x-c.x, dy = o.y-c.y, r = Math.max(25, Math.hypot(dx,dy)), m = Math.min(100, 5e5/(r*r)) * o.s * c.s; return [dx/r*m, dy/r*m]; });
      q.slice(1).forEach(c => ln(g, o.x, o.y, c.x, c.y, 'rgba(151,164,207,.3)', 1, [3,5]));
      f.forEach(([a,b], i) => { arrow(g, o.x, o.y, o.x+a, o.y+b, i ? C.field : C.surf, 2.5); txt(g, i ? 'F₃' : 'F₂', o.x+a*1.15, o.y+b*1.15, i ? C.field : C.surf, 13, 'center', 700); });
      const rx = f[0][0]+f[1][0], ry = f[0][1]+f[1][1];
      ln(g, o.x+f[0][0], o.y+f[0][1], o.x+rx, o.y+ry, C.field, 1.2, [5,4]); ln(g, o.x+f[1][0], o.y+f[1][1], o.x+rx, o.y+ry, C.surf, 1.2, [5,4]);
      arrow(g, o.x, o.y, o.x+rx, o.y+ry, C.force, 4.5); txt(g, 'F net', o.x+rx*1.18, o.y+ry*1.18, C.force, 13, 'center', 700);
      q.forEach(c => { ball(g, c.x, c.y, c.s, 14); txt(g, c.n, c.x-24, c.y+14); });
    },
    demo() { orbit = T; q[0].x = 180; q[0].y = 200; }
  };
};

SIMS.square = u => {
  const P = {A:[70,70], B:[290,70], C:[290,290], D:[70,290]}, O = [180,180];
  const start = () => ({A:1, B:1, C:-1, D:-1});
  let Q = start(), q0 = 1, pick = 1, qu = 2, a = 10, chain = false, shown = {A:0,B:0,C:0,D:0}, segC;
  const SGN = v => v > 0 ? '+q' : v < 0 ? '−q' : '0';
  u.seg('1. Pick a charge, then tap a corner', [[1,'+q'],[-1,'−q'],[0,'Neutral']], pick, v => pick = +v);
  segC = u.seg('Charge at the centre', [[1,'+q'],[-1,'−q'],[0,'Neutral']], q0, v => { q0 = +v; say(); });
  u.btn("Question's charges", () => { Q = start(); q0 = 1; segC.set(1); say(); });
  u.btn('Empty the square', () => { Q = {A:0,B:0,C:0,D:0}; say(); });
  const tb = u.btn('Show vector addition', () => { chain = !chain; tb.textContent = chain ? 'Hide vector addition' : 'Show vector addition'; });
  u.slider('Size of q', 1, 10, 1, qu, v => v + ' µC', v => { qu = v; say(); });
  u.slider('Side of square a', 5, 50, 5, a, v => v + ' cm', v => { a = v; say(); });
  const vec = () => { const m = Q.A - Q.C, n = Q.B - Q.D; return {m, n, x:(m-n)/Math.SQRT2, y:(m+n)/Math.SQRT2}; };
  function dirName(x, y) {
    const z = v => Math.abs(v) < 1e-6;
    if (z(x)) return y > 0 ? 'straight down, towards side DC' : 'straight up, towards side AB';
    if (z(y)) return x > 0 ? 'straight right, towards side BC' : 'straight left, towards side AD';
    if (z(Math.abs(x)-Math.abs(y))) return 'towards corner ' + (x > 0 ? (y > 0 ? 'C' : 'B') : (y > 0 ? 'D' : 'A'));
    const deg = Math.round(Math.atan2(-y, x)*180/Math.PI);
    return `at ${Math.abs(deg)}° ${deg > 0 ? 'above' : 'below'} the line AB, pointing right`.replace(/pointing right/, x > 0 ? 'pointing right' : 'measured from the rightward direction');
  }
  function say() {
    const {m,n,x,y} = vec(), s = m*m + n*n, coef = {0:'0',1:'2',2:'2√2',4:'4',5:'2√5',8:'4√2'}[s];
    const q = qu*1e-6, d = a/100, one = 2*K*q*q/(d*d), E = Math.sqrt(s)*2*K*q/(d*d), F = Math.sqrt(s)*one*Math.abs(q0);
    let h = `A ${SGN(Q.A)} &nbsp; B ${SGN(Q.B)} &nbsp; C ${SGN(Q.C)} &nbsp; D ${SGN(Q.D)}<br>${q0 ? 'Force from each charged corner' : 'Field from each charged corner'}: ${q0 ? `2kq²/a² = <b>${sci(one)} N</b>` : `2kq/a² = <b>${sci(2*K*q/(d*d))} N/C</b>`}<br>`;
    h += `<span style="color:var(--field-t)">Net field E</span> = ${coef} kq/a² = <b>${sci(E)} N/C</b>${s ? ', ' + dirName(x,y) : ''}<br>`;
    h += `<span style="color:var(--force-t)">Net force F</span> = ${q0 ? coef + ' kq²/a² = ' : ''}<b>${sci(F)} N</b>${s && q0 ? ', ' + dirName(x*q0, y*q0) : ''}`;
    if (!s) h += '<br>The pulls and pushes cancel completely.';
    if (!q0) h += '<br>A neutral centre feels no force, but the field is still there.';
    u.out(h);
  }
  say();
  return {
    down(x, y) { for (const k in P) if (Math.hypot(P[k][0]-x, P[k][1]-y) < 36) { Q[k] = pick; shown[k] = 0; say(); } },
    draw(g, t, dt) {
      g.strokeStyle = C.ink; g.lineWidth = 2; g.strokeRect(70, 70, 220, 220);
      ln(g, 70, 70, 290, 290, 'rgba(151,164,207,.35)', 1); ln(g, 290, 70, 70, 290, 'rgba(151,164,207,.35)', 1);
      for (const k in P) shown[k] = Math.min(1, shown[k] + dt*2.5);
      const L = 37, sg = q0 || 1;
      // each corner's push or pull on the centre
      for (const k in P) {
        if (!Q[k]) continue; const ux = (O[0]-P[k][0])/155.56, uy = (O[1]-P[k][1])/155.56, m = Q[k]*sg*L*ease(shown[k]);
        const ox = -uy*7, oy = ux*7;
        arrow(g, O[0]+ox, O[1]+oy, O[0]+ox+ux*m, O[1]+oy+uy*m, q0 ? C.ink : C.field, 2);
        const lx = O[0]+ox*2.3+ux*(m + Math.sign(m)*9), ly = O[1]+oy*2.3+uy*(m + Math.sign(m)*9); txt(g, q0 ? 'F' : 'E', lx-3, ly, C.ink, 14); txt(g, k, lx+6, ly+4, C.ink, 9, 'center', 700);
      }
      const {m,n,x,y} = vec();
      if (chain && (m || n)) { const s = L*sg/Math.SQRT2, v1 = [m*s, m*s], v2 = [-n*s, n*s];
        arrow(g, O[0], O[1], O[0]+v1[0], O[1]+v1[1], C.surf, 2, [5,3]); arrow(g, O[0]+v1[0], O[1]+v1[1], O[0]+v1[0]+v2[0], O[1]+v1[1]+v2[1], C.surf, 2, [5,3]); }
      const mag = Math.hypot(x,y);
      if (mag > .01) {
        const px = -y/mag*3.5, py = x/mag*3.5;
        const ex = O[0]+x*L, ey = O[1]+y*L, fx = O[0]+x*L*q0, fy = O[1]+y*L*q0;
        arrow(g, O[0]+px, O[1]+py, ex+px, ey+py, C.field, 4.5);
        txt(g, 'E net', ex + x/mag*14 + 24, ey + y/mag*14, C.field, 14, 'center', 700);
        if (q0) { arrow(g, O[0]-px, O[1]-py, fx-px, fy-py, C.force, 4.5); txt(g, 'F net', fx + x/mag*q0*14 - 24, fy + y/mag*q0*14, C.force, 14, 'center', 700); }
      }
      ball(g, O[0], O[1], q0, 12);
      for (const k in P) { const [px,py] = P[k]; ball(g, px, py, Q[k], 17); const ox = px < 180 ? -1 : 1, oy = py < 180 ? -1 : 1; txt(g, `${k} (${SGN(Q[k])})`, px + ox*14, py + oy*33, C.ink, 14, 'center', 700); }
      txt(g, `side a = ${a} cm`, 180, 55, C.dim);
    },
    demo() { Q = {A:0,B:0,C:0,D:0}; q0 = 1; segC.set(1); say(); const put = k => () => { Q[k] = start()[k]; shown[k] = 0; say(); }; u.at(0, put('A'), 1500); u.at(1, put('B')); u.at(1, put('C'), 2500); u.at(2, put('D')); }
  };
};

SIMS.field = u => {
  let Q = 1, q0 = 1, p = [270,125], drag = false, orbit = null, T = 0;
  const say = () => { const r = Math.max(30, Math.hypot(p[0]-180, p[1]-180))/1000, E = K*5e-9/(r*r); u.out(`Source Q = ${Q > 0 ? '+' : '−'}5 nC, r = ${(r*100).toFixed(1)} cm<br>E = kQ/r² = <b>${sci(E)} N/C</b><br>${q0 ? `F = qE on a ${q0 > 0 ? '+' : '−'}1 nC test charge = <b>${sci(E*1e-9)} N</b>` : 'No test charge: the field is still there.'}`); };
  u.seg('Source charge', [[1,'+Q'],[-1,'−Q']], Q, v => { Q = +v; say(); });
  u.seg('Test charge (drag it on the board)', [[1,'+q'],[-1,'−q'],[0,'None']], q0, v => { q0 = +v; say(); });
  say();
  return {
    down(x, y) { drag = true; orbit = null; this.move(x, y); },
    move(x, y) { if (drag) { p = [clamp(x, 15, 345), clamp(y, 15, 345)]; say(); } },
    up() { drag = false; },
    draw(g, t) {
      T = t; if (orbit !== null) { const s = t - orbit, r = 75 + 65*(1 - Math.cos(s*.5))/2, a = s*.5 - .6; p = [180 + Math.cos(a)*r, 180 + Math.sin(a)*r]; say(); }
      for (let x = 36; x < 360; x += 48) for (let y = 36; y < 360; y += 48) { const dx = x-180, dy = y-180, r = Math.hypot(dx,dy); if (r < 40) continue; const L = clamp(2000/r, 6, 22)*Q; g.globalAlpha = .45; arrow(g, x - dx/r*L/2, y - dy/r*L/2, x + dx/r*L/2, y + dy/r*L/2, C.field, 1.3); g.globalAlpha = 1; }
      const dx = p[0]-180, dy = p[1]-180, r = Math.max(30, Math.hypot(dx,dy)), m = Math.min(110, 6e5/(r*r))*Q, ux = dx/r, uy = dy/r;
      ln(g, 180, 180, p[0], p[1], C.dim, 1, [4,4]); ball(g, 180, 180, Q, 20); txt(g, 'Q', 180, 212);
      arrow(g, p[0], p[1], p[0]+ux*m, p[1]+uy*m, C.field, 4); txt(g, 'E', p[0]+ux*(m+Math.sign(m)*12), p[1]+uy*(m+Math.sign(m)*12), C.field, 15, 'center', 700);
      if (q0) { const ox = -uy*9, oy = ux*9; arrow(g, p[0]+ox, p[1]+oy, p[0]+ox+ux*m*q0, p[1]+oy+uy*m*q0, C.force, 3); txt(g, 'F', p[0]+ox*2.4+ux*m*q0, p[1]+oy*2.4+uy*m*q0, C.force, 15, 'center', 700); ball(g, p[0], p[1], q0, 10); } else dot(g, p[0], p[1], 5, C.ink);
    },
    demo() { orbit = T; }
  };
};

SIMS.fieldlines = u => {
  let cs = [], lines = [], dirty = true, drag = null, tray = null, T = 0;
  const rebuild = () => { dirty = true; say(); };
  function say() {
    const p = cs.filter(c => c.s > 0).length, n = cs.length - p;
    u.out(!cs.length ? 'Drag a charge from the tray onto the board, or just tap it.' : !n ? `${p === 1 ? 'A positive charge: lines go <b>radially outward</b> to infinity. Now add a negative charge.' : 'Like charges: the lines push away from each other and never cross.'}` : !p ? (n === 1 ? 'A negative charge: lines come <b>radially inward</b> from infinity.' : 'Like charges: the lines never cross.') : 'Lines start on <b>+</b> and bend into <b>−</b>. Drag the charges and watch them change.');
  }
  function add(s, x, y) {
    if (cs.length >= 6) return u.out('The board holds 6 charges. Remove one first.');
    if (x === undefined) [x, y] = [[110,180],[250,180],[180,85],[180,275],[85,85],[275,275]].find(([a,b]) => !cs.some(c => Math.hypot(c.x-a, c.y-b) < 45)) || [180,180];
    cs.push({x, y, s, q:0}); rebuild();
  }
  [[1,'+ Positive charge','pos'],[-1,'− Negative charge','neg']].forEach(([s, label, cls]) => {
    const b = u.btn(label, () => { if (!tray?.used) add(s); tray = null; }, 'tray ' + cls);
    b.addEventListener('pointerdown', e => tray = {s, x:e.clientX, y:e.clientY, used:false});
  });
  u.on(window, 'pointerup', e => {
    if (!tray || Math.hypot(e.clientX-tray.x, e.clientY-tray.y) < 14) return;
    const [x, y] = u.toBoard(e); tray.used = true; if (x > 0 && x < 360 && y > 0 && y < 360) add(tray.s, x, y);
  });
  u.btn('Remove last', () => { cs.pop(); rebuild(); });
  u.btn('Clear board', () => { cs = []; rebuild(); });
  say();
  return {
    down(x, y) { drag = cs.find(c => Math.hypot(c.x-x, c.y-y) < 26) || null; },
    move(x, y) { if (drag) { drag.x = clamp(x, 14, 346); drag.y = clamp(y, 14, 346); dirty = true; } },
    up() { drag = null; },
    draw(g, t, dt) {
      T = t;
      for (const c of cs) if (c.q !== c.s) { c.q += clamp(c.s - c.q, -dt*.9, dt*.9); if (Math.abs(c.s - c.q) < .01) c.q = c.s; dirty = true; }
      if (dirty) { lines = fieldLines(cs, 14); dirty = false; }
      drawLines(g, lines, t);
      cs.forEach(c => ball(g, c.x, c.y, c.s, 13));
      if (!cs.length) { txt(g, 'Empty board', 180, 170, C.dim, 18); txt(g, 'place a charge to see its field', 180, 195, C.dim, 13); }
    },
    demo() { cs = []; rebuild(); u.at(1, () => add(1, 110, 180)); u.at(2, () => add(-1, 250, 180)); u.at(3, () => { if (cs[1]) { cs[1].s = 1; say(); } }); }
  };
};

SIMS.dipole = u => {
  let sep = 90, q = 2, lines = [], dirty = true, sweep = null, T = 0, show = true;
  const say = () => u.out(`p = q × 2l = ${q} nC × ${(sep/10).toFixed(1)} cm = <b>${sci(q*1e-9*sep/1000)} C m</b><br>Direction: from <b>−q to +q</b>. Total charge: 0.`);
  const s1 = u.slider('Separation 2l', 30, 220, 2, sep, v => (v/10).toFixed(1) + ' cm', v => { sep = v; sweep = null; dirty = true; say(); });
  u.slider('Charge q', 1, 5, 1, q, v => v + ' nC', v => { q = v; say(); });
  const b = u.btn('Hide field lines', () => { show = !show; b.textContent = show ? 'Hide field lines' : 'Show field lines'; });
  say();
  return {
    draw(g, t) {
      T = t; if (sweep !== null) { sep = Math.round(125 - 95*Math.cos((t-sweep)*.6)); s1.set(sep); dirty = true; say(); }
      const x1 = 180 - sep/2, x2 = 180 + sep/2;
      if (dirty) { lines = fieldLines([{x:x1,y:180,q:-1}, {x:x2,y:180,q:1}], 14); dirty = false; }
      if (show) drawLines(g, lines, t);
      ball(g, x1, 180, -1, 13); ball(g, x2, 180, 1, 13); txt(g, '−q', x1, 203, C.neg, 14, 'center', 700); txt(g, '+q', x2, 203, C.pos, 14, 'center', 700);
      ln(g, x1, 318, x2, 318, C.ink); ln(g, x1, 310, x1, 326, C.ink); ln(g, x2, 310, x2, 326, C.ink); txt(g, '2l', 180, 333, C.ink, 14);
      const hp = Math.min(100, sep*q/10); g.fillStyle = 'rgba(15,24,51,.92)'; g.fillRect(180-hp-12, 8, 2*hp+24, 42); arrow(g, 180 - hp, 38, 180 + hp, 38, C.surf, 4.5); txt(g, 'p', 180, 19, C.surf, 17, 'center', 700);
    },
    demo() { sweep = T; }
  };
};

SIMS.axial = u => {
  let r = 100, sweep = null, T = 0; const l = 30;
  const say = () => { const R = r/1000, L = l/1000, p = 1e-9*2*L, ex = 9*(1/(R-L)**2 - 1/(R+L)**2), ap = 2*K*p/R**3;
    u.out(`q = 1 nC, l = 3 cm, r = ${(r/10).toFixed(1)} cm<br>Exact: <b>${sci(ex)} N/C</b><br>Short dipole 2kp/r³: <b>${sci(ap)} N/C</b><br>Difference: <b>${Math.round(Math.abs(ex-ap)/ex*100)}%</b>`); };
  const s = u.slider('Distance r of P from centre', 55, 240, 1, r, v => (v/10).toFixed(1) + ' cm', v => { r = v; sweep = null; say(); });
  say();
  return {
    draw(g, t) {
      T = t; if (sweep !== null) { r = Math.round(147 - 90*Math.cos((t-sweep)*.45)); s.set(r); say(); }
      const O = 80, x1 = O-l, x2 = O+l, P = O+r, y = 190;
      ln(g, 10, y, 350, y, C.dim, 1, [5,4]); txt(g, 'axis', 340, y+16, C.dim);
      const e1 = Math.min(130, 2.4e5/(r-l)**2), e2 = Math.min(130, 2.4e5/(r+l)**2);
      ball(g, x1, y, -1, 12); ball(g, x2, y, 1, 12); txt(g, '−q', x1, y+25, C.neg); txt(g, '+q', x2, y+25, C.pos); dot(g, O, y, 3, C.ink); txt(g, 'O', O, y+25);
      arrow(g, P, y-34, P+e1, y-34, C.pos, 3.5); txt(g, 'E of +q', clamp(P + e1/2, 30, 320), y-49, C.pos);
      arrow(g, P, y+48, P-e2, y+48, C.neg, 3.5); txt(g, 'E of −q', clamp(P - e2/2, 30, 320), y+63, C.neg);
      arrow(g, P, y, P+e1-e2, y, C.field, 5); dot(g, P, y, 4.5, C.ink); txt(g, 'P', P, y-13, C.ink, 14, 'center', 700);
      txt(g, 'E net', clamp(P + e1 - e2 + 22, 30, 332), y-12, C.field, 13, 'center', 700);
      ln(g, O, 300, P, 300, C.ink); ln(g, O, 292, O, 308, C.ink); ln(g, P, 292, P, 308, C.ink); txt(g, 'r', (O+P)/2, 315, C.ink, 14);
      arrow(g, 30, 45, 110, 45, C.surf, 4); txt(g, 'p', 122, 45, C.surf, 16, 'center', 700); txt(g, 'net field is along p', 240, 45, C.dim);
    },
    demo() { sweep = T; }
  };
};

SIMS.equator = u => {
  let r = 130, parts = true, sweep = null, T = 0; const l = 80;
  const say = () => { const R = r/1000, L = l/1000, p = 1e-9*2*L;
    u.out(`q = 1 nC, l = 8 cm, r = ${(r/10).toFixed(1)} cm<br>Exact kp/(r²+l²)^(3/2): <b>${sci(K*p/(R*R+L*L)**1.5)} N/C</b><br>cos θ = l/√(r²+l²) = <b>${(l/Math.hypot(r,l)).toFixed(2)}</b><br>Direction: <b>opposite to p</b>`); };
  const s = u.slider('Distance r of P from centre', 40, 240, 1, r, v => (v/10).toFixed(1) + ' cm', v => { r = v; sweep = null; say(); });
  const b = u.btn('Hide components', () => { parts = !parts; b.textContent = parts ? 'Hide components' : 'Show components'; });
  say();
  return {
    draw(g, t) {
      T = t; if (sweep !== null) { r = Math.round(140 - 90*Math.cos((t-sweep)*.45)); s.set(r); say(); }
      const A = [100,295], B = [260,295], P = [180, 295-r], d = Math.hypot(l, r), m = Math.min(95, 1.2e6/(d*d));
      ln(g, 180, 20, 180, 295, C.dim, 1, [5,4]); ln(g, A[0], A[1], P[0], P[1], C.dim, 1); ln(g, B[0], B[1], P[0], P[1], C.dim, 1); ln(g, A[0], 295, B[0], 295, C.dim, 1);
      const e1 = [-l/d*m, -r/d*m], e2 = [-l/d*m, r/d*m];
      if (parts) { const h = l/d*m, v = r/d*m;
        arrow(g, P[0]+2, P[1], P[0]+2, P[1]-v, C.pos, 1.8, [4,3]); arrow(g, P[0]+2, P[1], P[0]+2, P[1]+v, C.neg, 1.8, [4,3]); arrow(g, P[0], P[1]-4, P[0]-h, P[1]-4, C.pos, 1.8, [4,3]); arrow(g, P[0], P[1]+4, P[0]-h, P[1]+4, C.neg, 1.8, [4,3]); txt(g, 'sin parts cancel', 236, P[1], C.dim, 11, 'left'); }
      arrow(g, P[0], P[1], P[0]+e1[0], P[1]+e1[1], C.pos, 3); txt(g, 'E₁', P[0]+e1[0]*1.2-6, P[1]+e1[1]*1.2, C.pos, 14, 'center', 700);
      arrow(g, P[0], P[1], P[0]+e2[0], P[1]+e2[1], C.neg, 3); txt(g, 'E₂', P[0]+e2[0]*1.2-6, P[1]+e2[1]*1.2, C.neg, 14, 'center', 700);
      const net = 2*l/d*m; arrow(g, P[0], P[1], P[0]-net, P[1], C.field, 5); txt(g, 'E net', P[0]-net-24, P[1], C.field, 13, 'center', 700);
      dot(g, P[0], P[1], 4.5, C.ink); txt(g, 'P', P[0]+14, P[1]-12, C.ink, 14, 'center', 700);
      ball(g, A[0], A[1], -1, 12); ball(g, B[0], B[1], 1, 12); txt(g, '−q', A[0], 318, C.neg); txt(g, '+q', B[0], 318, C.pos);
      arrow(g, 140, 340, 220, 340, C.surf, 4); txt(g, 'p', 232, 340, C.surf, 16, 'center', 700);
    },
    demo() { parts = true; b.textContent = 'Hide components'; sweep = T; }
  };
};

SIMS.particle = u => {
  let E = 500, start = null, T = 0;
  const say = () => u.out(`E = ${E} N/C<br>Proton: a = qE/m = <b>${sci(1.6e-19*E/1.67e-27)} m/s²</b>, along E<br>Electron: a = <b>${sci(1.6e-19*E/9.11e-31)} m/s²</b>, against E<br>Neutron: a = <b>0</b><br><small>Screen speeds are not to scale.</small>`);
  const go = () => start = T;
  u.btn('Release particles', go); u.btn('Reset', () => start = null);
  u.slider('Field strength E', 100, 1000, 100, E, v => v + ' N/C', v => { E = v; say(); });
  say();
  return {
    draw(g, t) {
      T = t; const s = start === null ? 0 : t - start, k = E/500;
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
  const say = () => { const s = Math.sin(th*Math.PI/180), note = Math.abs(th) < .6 ? 'Stable equilibrium.' : Math.abs(Math.abs(th)-180) < .6 ? 'Unstable equilibrium.' : Math.abs(Math.abs(th)-90) < .6 ? 'Maximum torque.' : 'The torque turns p towards E.';
    u.out(`p = 10⁻⁹ C m, E = 1000 N/C, θ = ${Math.abs(Math.round(th))}°<br>τ = pE sin θ = <b>${sci(1e-6*Math.abs(s) < 1e-12 ? 0 : 1e-6*Math.abs(s))} N m</b><br>${note} Net force = 0.`); };
  const sl = u.slider('Angle θ between p and E', 0, 180, 1, th, v => v + '°', v => { th = v; free = false; say(); });
  const set = v => { th = v; free = false; sl.set(v); say(); };
  u.btn('Stable 0°', () => set(0)); u.btn('Maximum 90°', () => set(90)); u.btn('Unstable 180°', () => set(180));
  u.btn('Release', () => { free = true; w = 0; });
  say();
  return {
    down(x, y) { drag = true; this.move(x, y); },
    move(x, y) { if (drag) set(Math.round(Math.abs(Math.atan2(180-y, x-180))*180/Math.PI)); },
    up() { drag = false; },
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
  let kind = 'line', Q = 6, s = 2, sweep = null, T = 0, sl;
  const say = () => { const m = kind === 'line' ? s : kind === 'area' ? s*s : s**3, sym = {line:'λ = Q/L', area:'σ = Q/A', vol:'ρ = Q/V'}[kind], unit = {line:'C/m', area:'C/m²', vol:'C/m³'}[kind];
    u.out(`${sym} = ${Q} µC / ${+m.toFixed(2)} ${kind === 'line' ? 'm' : kind === 'area' ? 'm²' : 'm³'} = <b>${sci(Q*1e-6/m)} ${unit}</b>`); };
  const seg = u.seg('Shape', [['line','Line'],['area','Surface'],['vol','Volume']], kind, v => { kind = v; sweep = null; say(); });
  u.slider('Total charge Q', 1, 12, 1, Q, v => v + ' µC', v => { Q = v; say(); });
  sl = u.slider('Length or side', .5, 3, .1, s, v => v.toFixed(1) + ' m', v => { s = v; sweep = null; say(); });
  say();
  return {
    draw(g, t) {
      T = t; if (sweep !== null) { s = +(1.75 - 1.25*Math.cos((t-sweep)*.7)).toFixed(1); sl.set(s); say(); }
      const w = s*90;
      if (kind === 'line') { const x = 180 - w/2; ln(g, x, 180, x+w, 180, C.dim, 8); for (let i = 0; i < Q; i++) ball(g, x + (i+.5)*w/Q, 180, 1, 8); txt(g, `L = ${s.toFixed(1)} m`, 180, 220, C.ink, 14); }
      else { const d = w*.3, x = 180 - w/2, y = 180 - w/2, n = Math.ceil(Math.sqrt(Q));
        g.fillStyle = 'rgba(196,161,255,.18)'; g.strokeStyle = C.surf; g.lineWidth = 1.5;
        if (kind === 'vol') { const o = d*.6; g.strokeRect(x+o, y-o, w, w); [[x,y],[x+w,y],[x,y+w],[x+w,y+w]].forEach(([a,b]) => ln(g, a, b, a+o, b-o, C.surf)); }
        g.fillRect(x, y, w, w); g.strokeRect(x, y, w, w);
        for (let i = 0; i < Q; i++) { const o = kind === 'vol' ? (i%3)*d*.25 : 0; ball(g, x + (i%n+.5)*w/n + o, y + (Math.floor(i/n)+.5)*w/Math.ceil(Q/n) - o, 1, Math.min(8, w/n/3)); }
        txt(g, kind === 'area' ? `A = ${s.toFixed(1)} × ${s.toFixed(1)} m` : `V = ${s.toFixed(1)}³ m³`, 180, 345, C.ink, 14); }
    },
    demo() { kind = 'line'; seg.set('line'); sweep = T; u.at(2, () => { kind = 'area'; seg.set('area'); say(); }); u.at(2, () => { kind = 'vol'; seg.set('vol'); say(); }, 3000); }
  };
};

SIMS.ring = u => {
  let X = 90, sweep = null, T = 0; const R = 80, E = x => x/Math.pow(R*R + x*x, 1.5), Em = E(R/Math.SQRT2);
  const say = () => { const x = X/1000, r = R/1000; u.out(`R = 8 cm, Q = 1 nC, x = ${(X/10).toFixed(1)} cm<br>E = kQx/(R²+x²)^(3/2) = <b>${sci(9*x/Math.pow(r*r+x*x, 1.5))} N/C</b><br>Maximum at x = R/√2 = 5.7 cm`); };
  const s = u.slider('Distance x of P along the axis', 0, 250, 1, X, v => (v/10).toFixed(1) + ' cm', v => { X = v; sweep = null; say(); });
  say();
  return {
    draw(g, t) {
      T = t; if (sweep !== null) { X = Math.round(125 - 125*Math.cos((t-sweep)*.4)); s.set(X); say(); }
      const cx = 70, cy = 125, P = cx + X;
      ln(g, 15, cy, 345, cy, C.dim, 1, [5,4]); ell(g, cx, cy, 24, R, C.pos, 3);
      for (let i = 0; i < 14; i++) { const a = i/14*TAU; txt(g, '+', cx + Math.cos(a)*24, cy + Math.sin(a)*R, C.ink, 15, 'center', 700); }
      const d = Math.hypot(X, R), m = 6e5/(d*d);
      for (const sg of [-1, 1]) { const y = cy + sg*R; ln(g, cx, y, P, cy, C.dim, 1, [3,3]); arrow(g, P, cy, P + X/d*m, cy - sg*R/d*m, sg < 0 ? C.surf : C.neg, 2.2); }
      arrow(g, P, cy, P + E(X)/Em*75, cy, C.field, 5); dot(g, P, cy, 4.5, C.ink); txt(g, 'P', P, cy+16, C.ink, 14, 'center', 700);
      ln(g, 40, 335, 340, 335, C.ink); ln(g, 40, 335, 40, 245, C.ink); txt(g, 'E', 30, 250, C.field, 13); txt(g, 'x', 345, 348, C.ink, 13);
      g.strokeStyle = C.field; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 250; x += 4) g.lineTo(40 + x*1.15, 335 - E(x)/Em*75); g.stroke();
      dot(g, 40 + X*1.15, 335 - E(X)/Em*75, 5, C.ink); ln(g, 40 + R/Math.SQRT2*1.15, 335, 40 + R/Math.SQRT2*1.15, 260, C.dim, 1, [3,3]); txt(g, 'R/√2', 40 + R/Math.SQRT2*1.15, 348, C.dim, 11);
    },
    demo() { sweep = T; }
  };
};

SIMS.flux = u => {
  let th = 30, spin = null, T = 0;
  const say = () => { const c = Math.cos(th*Math.PI/180), v = 20*c; u.out(`E = 100 N/C, A = 0.2 m², θ = ${th}°<br>Φ = EA cos θ = 100 × 0.2 × ${(Math.abs(c) < 1e-9 ? 0 : c).toFixed(2)} = <b>${(Math.abs(v) < 1e-9 ? 0 : v).toFixed(1)} N m²/C</b>`); };
  const s = u.slider('Angle θ between E and area vector A', 0, 180, 1, th, v => v + '°', v => { th = v; spin = null; say(); });
  [[0,'Case 1: 0°'],[90,'Case 2: 90°'],[180,'Case 3: 180°']].forEach(([v,l]) => u.btn(l, () => { th = v; spin = null; s.set(v); say(); }));
  say();
  return {
    draw(g, t) {
      T = t; if (spin !== null) { th = Math.min(180, Math.round((t-spin)*12)); s.set(th); say(); }
      const a = th*Math.PI/180, R = 85, hh = R*Math.abs(Math.cos(a)); let count = 0;
      for (let y = 60; y <= 300; y += 20) { const hit = Math.abs(y-180) < hh - 1; if (hit) count++; const col = hit ? C.field : 'rgba(255,201,77,.25)'; arrow(g, 15, y, 345, y, col, hit ? 2 : 1); head(g, 80, y, 0, col, 7); }
      g.save(); g.translate(180, 180); g.rotate(-a); g.fillStyle = 'rgba(196,161,255,.3)'; g.beginPath(); g.ellipse(0, 0, 15, R, 0, 0, TAU); g.fill(); ell(g, 0, 0, 15, R, C.surf, 2.5); g.restore();
      arrow(g, 180, 180, 180 + Math.cos(a)*100, 180 - Math.sin(a)*100, C.force, 4); txt(g, 'A', 180 + Math.cos(a)*115, 180 - Math.sin(a)*115, C.force, 17, 'center', 700);
      ell(g, 180, 180, 40, 40, C.ink, 1.2, 0, -a, 0); txt(g, th + '°', 180 + Math.cos(a/2)*56, 180 - Math.sin(a/2)*56 - 8, C.ink, 13);
      txt(g, `lines through surface: ${count}`, 180, 338, C.field, 14, 'center', 700); txt(g, 'E →', 30, 30, C.field, 15);
    },
    demo() { spin = T; }
  };
};

SIMS.gauss = u => {
  const cs = [{x:150,y:165,q:1}, {x:215,y:210,q:1}, {x:320,y:70,q:-1}];
  let drag = null, moved, lines = [], dirty = true, tour = null, T = 0; const R = 105;
  function say() { const inside = cs.filter(c => Math.hypot(c.x-180, c.y-180) < R), q = inside.reduce((a,c) => a + c.q, 0);
    u.out(`Each charge is ±1 nC. Drag them; tap one to flip its sign.<br>q enclosed = <b>${q > 0 ? '+' : ''}${q} nC</b> &nbsp; Φ = q/ε₀ = <b>${(q*1e-9/EPS).toFixed(0)} N m²/C</b>`); }
  say();
  return {
    down(x, y) { tour = null; drag = cs.find(c => Math.hypot(c.x-x, c.y-y) < 26) || null; moved = false; this.p = [x,y]; },
    move(x, y) { if (!drag) return; if (Math.hypot(x-this.p[0], y-this.p[1]) > 5) moved = true; if (moved) { drag.x = clamp(x, 14, 346); drag.y = clamp(y, 14, 346); dirty = true; say(); } },
    up() { if (drag && !moved) { drag.q *= -1; dirty = true; say(); } drag = null; },
    draw(g, t) {
      T = t; if (tour !== null) { const k = (1 - Math.cos((t-tour)*.55))/2; cs[2].x = lerp(320, 205, k); cs[2].y = lerp(70, 135, k); dirty = true; say(); }
      if (dirty) { lines = fieldLines(cs, 10); dirty = false; }
      drawLines(g, lines, t);
      dot(g, 180, 180, R, 'rgba(196,161,255,.14)'); ring(g, 180, 180, R, C.surf, 3, [9,5]); txt(g, 'Gaussian surface', 180, 180+R+18, C.surf, 13, 'center', 700);
      cs.forEach(c => ball(g, c.x, c.y, c.q, 13));
    },
    demo() { tour = T; }
  };
};

// ---------- Gauss applications: auto-drawn surface, 90° zoom ----------
SIMS.applications = u => {
  let which = null, t0 = 0, T = 0, size = {sphere:110, wire:90, sheet:90}, sl = null, seg, last = '';
  const Z = 4.2;
  const names = {sphere:'Charged sphere', wire:'Long straight wire', sheet:'Infinite plane sheet'};
  function pick(k, speak) {
    which = k; t0 = T; last = ''; build(); if (speak) u.narrate('case-' + k);
  }
  function build() {
    u.clear();
    seg = u.seg('Choose a condition: the Gaussian surface draws itself', Object.entries(names), which, v => pick(v, true));
    if (!which) return u.out('Pick one of the three conditions.');
    const cfg = {sphere:['Radius r of Gaussian sphere',70,150], wire:['Radius r of Gaussian cylinder',40,135], sheet:['Half length of Gaussian cylinder',50,140]}[which];
    sl = u.slider(cfg[0], cfg[1], cfg[2], 1, size[which], v => (v/10).toFixed(1) + ' cm', v => { size[which] = v; say(); });
    u.btn('Replay 90° zoom', () => t0 = T - 1.4);
    say();
  }
  function say() {
    if (!which) return;
    const r = size[which]/1000;
    const h = {
      sphere:`Surface: concentric sphere, area 4πr²<br>E ∥ dA everywhere, so ∮E·dA = E(4πr²) = q/ε₀<br><b>E = q / 4πε₀r²</b><br>q = 2 nC: E = <b>${sci(18/(r*r))} N/C</b>. Inside a conductor E = 0.`,
      wire:`Surface: coaxial cylinder, length l<br>Flat ends: E ⟂ dA, flux 0. Curved side: E ∥ dA<br>E(2πrl) = λl/ε₀<br><b>E = λ / 2πε₀r = 2kλ/r</b><br>λ = 1 nC/m: E = <b>${sci(18/r)} N/C</b>`,
      sheet:`Surface: cylinder through the sheet, end area A<br>Curved side: flux 0. Two flat ends: E ∥ dA<br>2EA = σA/ε₀<br><b>E = σ / 2ε₀</b><br>σ = 1 nC/m²: E = <b>${(1e-9/(2*EPS)).toFixed(1)} N/C</b> at every distance`
    };
    u.out(h[which]);
  }
  build();

  const stroke = (g, p, fn) => { if (p <= 0) return; fn(p); };
  function marker(g, x, y, ang, m = 8, col = C.ink) { // right-angle square where the field (angle ang) leaves a surface
    const c = Math.cos(ang), s = Math.sin(ang);
    g.strokeStyle = col; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - c*m, y - s*m); g.lineTo(x - c*m + s*m, y - s*m - c*m); g.lineTo(x + s*m, y - c*m); g.stroke();
  }
  function flowHeads(g, x1, y1, x2, y2, t) { ln(g, x1, y1, x2, y2, C.field, 1.6); const a = Math.atan2(y2-y1, x2-x1), len = Math.hypot(x2-x1, y2-y1); for (let d = (t*22) % 55 + 12; d < len; d += 55) head(g, x1 + Math.cos(a)*d, y1 + Math.sin(a)*d, a, C.field, 6.5); }

  function scene(g, t, p, showMarks, zoomed) {
    const r = size[which];
    if (which === 'sphere') {
      for (let i = 0; i < 12; i++) { const a = i/12*TAU; flowHeads(g, 180 + Math.cos(a)*46, 180 + Math.sin(a)*46, 180 + Math.cos(a)*176, 180 + Math.sin(a)*176, t); }
      const gr = g.createRadialGradient(165, 165, 5, 180, 180, 46); gr.addColorStop(0, '#ffb0b0'); gr.addColorStop(1, '#b63b4d'); dot(g, 180, 180, 46, gr);
      for (let i = 0; i < 10; i++) { const a = i/10*TAU + .3; txt(g, '+', 180 + Math.cos(a)*36, 180 + Math.sin(a)*36, '#fff', 13, 'center', 700); }
      if (p > 0) { g.fillStyle = `rgba(196,161,255,${.13*p})`; g.beginPath(); g.arc(180, 180, r, 0, TAU); g.fill();
        ell(g, 180, 180, r, r, C.surf, 2.5, 0, 0, TAU*Math.min(1, p*1.3));
        if (p > .5) { ell(g, 180, 180, r, r*.28, C.surf, 1, 0, 0, TAU*(p-.5)*2, [6,4]); ell(g, 180, 180, r*.34, r, C.surf, 1, 0, 0, TAU*(p-.5)*2, [6,4]); } }
      if (showMarks) for (let i = 0; i < 12; i++) { const a = i/12*TAU; if (i || !zoomed) marker(g, 180 + Math.cos(a)*r, 180 + Math.sin(a)*r, a, 7); }
    }
    if (which === 'wire') {
      const ys = [50, 115, 150, 180, 210, 245, 310];
      for (const y of ys) { flowHeads(g, 186, y, 354, y, t); flowHeads(g, 174, y, 6, y, t); }
      ln(g, 180, 4, 180, 356, C.pos, 5); for (let y = 24; y < 350; y += 24) txt(g, '+', 180, y, '#fff', 14, 'center', 700); txt(g, '∞', 196, 34, C.pos, 16); txt(g, '∞', 196, 332, C.pos, 16);
      if (p > 0) { const ry = r*.22, top = 90, bot = 270;
        ell(g, 180, top, r, ry, C.surf, 2.5, 0, 0, TAU*Math.min(1, p*2));
        const q = clamp(p*2 - .6, 0, 1); if (q) { ln(g, 180-r, top, 180-r, top + (bot-top)*q, C.surf, 2.5); ln(g, 180+r, top, 180+r, top + (bot-top)*q, C.surf, 2.5); g.fillStyle = 'rgba(196,161,255,.13)'; g.fillRect(180-r, top, 2*r, (bot-top)*q); }
        if (p > .7) ell(g, 180, bot, r, ry, C.surf, 2.5, 0, 0, TAU*clamp((p-.7)/.3, 0, 1)); }
      if (showMarks) for (const y of ys.filter(y => y > 100 && y < 260)) { if (y !== 180 || !zoomed) marker(g, 180+r, y, 0); marker(g, 180-r, y, Math.PI); }
    }
    if (which === 'sheet') {
      const ys = [70, 110, 162, 180, 198, 250, 290];
      for (const y of ys) flowHeads(g, 174, y, 6, y, t);
      g.fillStyle = 'rgba(255,107,107,.3)'; g.strokeStyle = C.pos; g.lineWidth = 2; g.beginPath(); g.moveTo(155, 52); g.lineTo(205, 22); g.lineTo(205, 308); g.lineTo(155, 338); g.closePath(); g.fill(); g.stroke();
      for (let y = 60; y < 310; y += 34) for (let k = 0; k < 2; k++) txt(g, '+', 166 + k*28, y + 8 - k*16, '#fff', 14, 'center', 700);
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
      T = t;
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
        ln(g, tx, 180-24, tx, 180+24, C.surf, 2.2); ln(g, tx-30, 180, tx+30, 180, C.field, 2.2);
        marker(g, tx, 180, 0, 10, '#fff');
        arrow(g, tx, 187, tx+22, 187, C.force, 1.6);
        txt(g, '90°', tx-18, 165, '#fff', 8, 'center', 700); txt(g, 'E', tx+31, 174, C.field, 8, 'center', 700); txt(g, 'dA', tx+29, 190, C.force, 7, 'center', 700); txt(g, 'surface', tx+4, 207, C.surf, 6, 'left');
      }
      g.restore();
      if (z > .95) {
        g.fillStyle = 'rgba(9,14,32,.92)'; g.fillRect(0, 0, 360, 52); g.fillRect(0, 312, 360, 48);
        txt(g, 'E is at 90° to the Gaussian surface', 180, 20, '#fff', 15, 'center', 700); txt(g, 'so E is parallel to dA', 180, 39, C.dim, 12);
        txt(g, 'angle between E and dA = 0°,  cos 0° = 1', 180, 336, C.field, 13);
      } else if (p >= 1 && e >= 5.4) txt(g, 'Gaussian surface: ' + {sphere:'sphere', wire:'coaxial cylinder', sheet:'cylinder through sheet'}[which], 180, 14, C.surf, 12, 'center', 700);
    },
    demo() { ['sphere','wire','sheet'].forEach((k, i) => u.later(() => pick(k, false), 500 + i*7000)); }
  };
};

SIMS.spheres = u => {
  let x = .5, sweep = null, T = 0;
  const hollow = r => r < 1 ? 0 : 1/(r*r), solid = r => r <= 1 ? r : 1/(r*r);
  const say = () => u.out(`r = ${x.toFixed(2)} R<br>Hollow sphere: E = <b>${hollow(x).toFixed(2)}</b> × kQ/R²<br>Solid sphere: E = <b>${solid(x).toFixed(2)}</b> × kQ/R²`);
  const s = u.slider('Probe distance r from centre', 0, 3, .05, x, v => v.toFixed(2) + ' R', v => { x = v; sweep = null; say(); });
  say();
  return {
    draw(g, t) {
      T = t; if (sweep !== null) { x = +(1.5 - 1.5*Math.cos((t-sweep)*.4)).toFixed(2); s.set(x); say(); }
      [[95,'Hollow',false],[265,'Solid',true]].forEach(([cx,n,full]) => {
        if (full) { dot(g, cx, 85, 45, 'rgba(255,107,107,.35)'); for (let i = 0; i < 19; i++) { const a = i*2.4, r = Math.sqrt(i/19)*38; txt(g, '+', cx + Math.cos(a)*r, 85 + Math.sin(a)*r, C.ink, 11); } }
        else for (let i = 0; i < 18; i++) { const a = i/18*TAU; txt(g, '+', cx + Math.cos(a)*45, 85 + Math.sin(a)*45, C.pos, 13, 'center', 700); }
        ring(g, cx, 85, 45, C.pos, 1.5);
        const px = Math.min(x, 1.8)*45; ln(g, cx, 85, cx+px, 85, C.ink, 1.5); dot(g, cx+px, 85, 4.5, C.field); txt(g, n, cx, 152, C.ink, 14, 'center', 700);
      });
      const X = r => 40 + r*100, Y = v => 320 - v*115;
      ln(g, 40, 320, 345, 320, C.ink); ln(g, 40, 320, 40, 185, C.ink); txt(g, 'E', 28, 192, C.ink, 13); txt(g, 'r', 350, 333, C.ink, 13);
      ln(g, X(1), 320, X(1), Y(1), C.dim, 1, [3,3]); txt(g, 'R', X(1), 336, C.dim); txt(g, '2R', X(2), 336, C.dim); txt(g, '3R', X(3), 336, C.dim);
      for (const [f, col, dash] of [[solid, C.field, null], [hollow, C.surf, [7,4]]]) { g.save(); g.strokeStyle = col; g.lineWidth = 2.5; if (dash) g.setLineDash(dash); g.beginPath(); for (let r = 0; r <= 3.001; r += .01) g.lineTo(X(r), Y(f(r))); g.stroke(); g.restore(); dot(g, X(x), Y(f(x)), 5, col); }
      txt(g, 'solid', 300, 215, C.field, 13); txt(g, 'hollow (dashed)', 300, 234, C.surf, 12);
    },
    demo() { sweep = T; }
  };
};
