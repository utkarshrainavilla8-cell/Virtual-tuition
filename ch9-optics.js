// Shared ray drawing for Chapter 9, then the simulations for sections 9.1 to 9.3.
const OP = {obj:'#4ade80', img:'#ff7ab0', r1:'#ffc94d', r2:'#6fd8ff', r3:'#c4a1ff', edge:'#8fd3ff', glass:'rgba(111,200,255,.18)', water:'rgba(56,140,255,.24)', mir:'#dbeaff'};
const RAD = Math.PI/180;
const num = (v, d = 1) => (Math.abs(v) < .5/10**d ? 0 : v).toFixed(d).replace('-', '−');
const signed = (v, d = 1) => (v > 0 ? '+' : '') + num(v, d);
const swing = (lo, hi, t, w = .5) => lo + (hi - lo)*(1 - Math.cos(t*w))/2;
const sag = (dy, R) => R - Math.sqrt(Math.max(0, R*R - dy*dy));

function cutPath(pts, len) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length && len > 0; i++) {
    const a = pts[i-1], b = pts[i], d = Math.hypot(b[0]-a[0], b[1]-a[1]);
    out.push(d <= len ? b : [a[0] + (b[0]-a[0])*len/d, a[1] + (b[1]-a[1])*len/d]); len -= d;
  }
  return out;
}
// a ray of light: a path with arrowheads that travel along it
function beam(g, pts, col, t, o = {}) {
  const p = o.upto === undefined ? pts : cutPath(pts, o.upto); if (p.length < 2) return;
  g.save(); g.strokeStyle = col; g.lineWidth = o.w || 2; g.lineJoin = 'round'; if (o.dash) g.setLineDash(o.dash); if (o.a !== undefined) g.globalAlpha = o.a;
  g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.stroke();
  if (!o.dash && t !== null) {
    let s = (t*34) % 64 + 16;
    for (let i = 1; i < p.length; i++) {
      const a = p[i-1], b = p[i], d = Math.hypot(b[0]-a[0], b[1]-a[1]); if (!d) continue;
      const an = Math.atan2(b[1]-a[1], b[0]-a[0]);
      for (; s < d; s += 64) head(g, a[0] + (b[0]-a[0])*s/d, a[1] + (b[1]-a[1])*s/d, an, col, 6.5);
      s -= d;
    }
  }
  g.restore();
}
const along = (a, b, len = 700) => { const d = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1; return [a[0] + (b[0]-a[0])/d*len, a[1] + (b[1]-a[1])/d*len]; };
function axisLine(g, y, x0 = 4, x1 = 356) { ln(g, x0, y, x1, y, C.dim, 1, [7,3,2,3]); }
function point(g, x, y, label, col = C.ink, dy = 14) { dot(g, x, y, 3.5, col); txt(g, label, x, y+dy, col, 13, 'center', 700); }
// the pole label sits behind the mirror so the curve does not run through it
function pole(g, x, ay, concave) { dot(g, x, ay, 3.5, C.ink); txt(g, 'P', x + (concave ? 13 : -13), ay+13, C.ink, 13, 'center', 700); }
function stick(g, x, ay, h, col, label, dashed) {
  arrow(g, x, ay, x, ay-h, col, 4, dashed ? [5,3] : undefined);
  if (label) txt(g, label, clamp(x, 40, 320), ay - h + (h > 0 ? -11 : 12), col, 12, 'center', 700);
}
function arcAng(g, x, y, r, a0, a1, label, col = C.ink, gap = 11) {
  const d = Math.atan2(Math.sin(a1-a0), Math.cos(a1-a0));
  ell(g, x, y, r, r, col, 1.7, 0, d >= 0 ? a0 : a0+d, d >= 0 ? a0+d : a0);
  if (label) txt(g, label, x + Math.cos(a0+d/2)*(r+gap), y + Math.sin(a0+d/2)*(r+gap), col, 12, 'center', 700);
}
// spherical mirror with its back hatched; f < 0 concave, f > 0 convex, light comes from the left
function mirrorShape(g, x, ay, half, f) {
  const R = 2*Math.abs(f), s = f < 0 ? -1 : 1, X = dy => x + s*sag(dy, R); half = Math.min(half, R*.92);
  for (let dy = -half; dy <= half; dy += 9) ln(g, X(dy), ay+dy, X(dy)+9, ay+dy-6, 'rgba(219,234,255,.45)', 1.3);
  g.save(); g.strokeStyle = OP.mir; g.lineWidth = 3.5; g.beginPath();
  for (let i = 0; i <= 40; i++) { const dy = -half + 2*half*i/40; i ? g.lineTo(X(dy), ay+dy) : g.moveTo(X(dy), ay+dy); }
  g.stroke(); g.restore();
}
function lensShape(g, x, ay, half, convex, bulge = 15, fill = OP.glass, edge = OP.edge) {
  g.save(); g.beginPath();
  if (convex) { g.moveTo(x, ay-half); g.quadraticCurveTo(x+bulge*1.4, ay, x, ay+half); g.quadraticCurveTo(x-bulge*1.4, ay, x, ay-half); }
  else { const w = 5 + bulge*.5; g.moveTo(x-w, ay-half); g.lineTo(x+w, ay-half); g.quadraticCurveTo(x+w-bulge*.8, ay, x+w, ay+half); g.lineTo(x-w, ay+half); g.quadraticCurveTo(x-w+bulge*.8, ay, x-w, ay-half); }
  g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.8; g.stroke(); g.restore();
}
// rays and image for a mirror or a thin lens at x = xe; f and u are in board units with Cartesian signs
function imaging(g, t, o) {
  const {mirror, xe, ay, f, u, h} = o, half = o.half || 80, rays = o.rays || [1,2,3];
  let inv = mirror ? 1/f - 1/u : 1/f + 1/u; const far = Math.abs(inv) < 1/1500; if (far) inv = (inv < 0 ? -1 : 1)/1500;
  const v = 1/inv, m = mirror ? -v/u : v/u, yi = m*h, xi = xe + v, real = mirror ? v < 0 : v > 0, xo = xe + u;
  const O = [xo, ay-h], I = [xi, ay-yi];
  const face = dy => mirror ? xe + (f < 0 ? -1 : 1)*sag(dy, 2*Math.abs(f)) : xe;
  const Fin = mirror ? xe + f : xe - f, list = [];
  if (rays.includes(1)) list.push([[face(h), ay-h], OP.r1]);
  if (rays.includes(2) && Math.abs(yi) <= half + 20) list.push([[face(yi), ay-yi], OP.r2, true]);
  if (rays.includes(3)) list.push([[xe, ay], OP.r3]);
  for (const [H, col, second] of list) {
    const E = second ? [H[0] + (mirror ? -700 : 700), H[1]] : real ? along(H, I) : along(H, [2*H[0]-I[0], 2*H[1]-I[1]]);
    beam(g, [O, H, E], col, t, {upto: o.upto});
    if (!real && !far) beam(g, [H, I], col, null, {dash:[5,4], a:.75});
    if (second) { if (Fin < xo) beam(g, [[Fin, ay], O], col, null, {dash:[3,4], a:.6}); else if (Fin > xe) beam(g, [H, [Fin, ay]], col, null, {dash:[3,4], a:.6}); }
  }
  if (rays.includes(1) && (mirror ? f > 0 : f < 0)) beam(g, [[face(h), ay-h], [xe+f, ay]], OP.r1, null, {dash:[3,4], a:.6});
  stick(g, xo, ay, h, OP.obj, o.oLabel);
  if (!far) stick(g, xi, ay, yi, OP.img, o.iLabel, !real);
  return {v, m, xi, yi, real, far, xo};
}
const nature = r => r.far ? 'Image at infinity' : (r.real ? 'Real, inverted' : 'Virtual, erect') + (Math.abs(r.m) > 1.02 ? ', magnified' : Math.abs(r.m) < .98 ? ', diminished' : ', same size');
// refraction of direction d at a surface with normal n (towards the incoming side); null means total reflection
function bend(d, n, eta) {
  const c = -(n[0]*d[0] + n[1]*d[1]), k = 1 - eta*eta*(1 - c*c); if (k < 0) return null;
  const a = eta*c - Math.sqrt(k); return [eta*d[0] + a*n[0], eta*d[1] + a*n[1]];
}
// follow a ray through a glass polygon of index mu
function traceGlass(poly, mu, start, dir) {
  const pts = [start], hits = []; let p = start, d = dir, inside = false;
  for (let bounce = 0; bounce < 10; bounce++) {
    let best = null;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i+1) % poly.length], ex = b[0]-a[0], ey = b[1]-a[1], den = d[0]*ey - d[1]*ex; if (Math.abs(den) < 1e-9) continue;
      const s = ((a[0]-p[0])*ey - (a[1]-p[1])*ex)/den, q = ((a[0]-p[0])*d[1] - (a[1]-p[1])*d[0])/den;
      if (s > .01 && q >= -1e-6 && q <= 1+1e-6 && (!best || s < best.s)) best = {s, ex, ey};
    }
    if (!best) break;
    p = [p[0] + d[0]*best.s, p[1] + d[1]*best.s]; pts.push(p);
    const L = Math.hypot(best.ex, best.ey); let n = [-best.ey/L, best.ex/L]; if (n[0]*d[0] + n[1]*d[1] > 0) n = [-n[0], -n[1]];
    const r = bend(d, n, inside ? mu : 1/mu), c = d[0]*n[0] + d[1]*n[1];
    hits.push({p, n, tir: !r});
    if (r) { d = r; inside = !inside; } else d = [d[0] - 2*c*n[0], d[1] - 2*c*n[1]];
  }
  pts.push([p[0] + d[0]*600, p[1] + d[1]*600]);
  return {pts, hits, out: inside ? null : d};
}
function polygon(g, pts, fill = OP.glass, edge = OP.edge, w = 2) { g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = w; g.stroke(); g.restore(); }
const badge = (u, lines) => u.value(lines.join('<br>'));
const hi = (col, s) => `<span style="color:${col}">${s}</span>`;

// ---------- 9.1 light and reflection ----------
SIMS.light = u => {
  let a = 40, sweep = null, tm = 0, drag = false; const O = [180, 235];
  const say = () => { badge(u, [hi(OP.r1, `∠i = <b>${Math.round(a)}°</b>`), hi(OP.r2, `∠r = <b>${Math.round(a)}°</b>`)]);
    u.out(`Drag on the board, or use the slider, to move the torch. The two angles are measured from the normal.${M('∠i = ∠r', true)}`); };
  const s = u.slider('Angle of incidence', 0, 80, 1, a, v => v + '°', v => { a = v; sweep = null; say(); }); say();
  const set = x => { a = clamp(Math.asin(clamp((O[0]-x)/170, 0, .985))/RAD, 0, 80); sweep = null; s.set(Math.round(a)); say(); };
  return {
    height: 330, touch: 'pan-y',
    down(x) { drag = true; set(x); }, move(x) { if (drag) set(x); }, up() { drag = false; },
    zoom: () => ({at: [O[0], O[1]-25], scale: 2.4, title: 'Angle i = angle r', sub: 'both measured from the normal'}),
    draw(g, t) {
      tm = t; if (sweep !== null) { a = swing(12, 72, t-sweep, .6); s.set(Math.round(a)); say(); }
      const S = [O[0] - 170*Math.sin(a*RAD), O[1] - 170*Math.cos(a*RAD)], R = [2*O[0]-S[0], S[1]];
      ln(g, 28, O[1], 332, O[1], OP.mir, 4); for (let x = 32; x < 332; x += 12) ln(g, x, O[1]+2, x-8, O[1]+12, 'rgba(219,234,255,.45)', 1.3);
      ln(g, O[0], O[1], O[0], 30, C.dim, 1.4, [6,5]); txt(g, 'normal', O[0]+28, 36, C.dim, 11);
      beam(g, [S, O], OP.r1, t, {w:3}); beam(g, [O, R], OP.r2, t, {w:3});
      const up = -Math.PI/2; if (a > 3) { arcAng(g, O[0], O[1], 40, up, up - a*RAD, 'i', OP.r1); arcAng(g, O[0], O[1], 48, up, up + a*RAD, 'r', OP.r2); }
      g.save(); g.translate(S[0], S[1]); g.rotate(Math.atan2(O[1]-S[1], O[0]-S[0])); g.fillStyle = '#8d96ad'; g.fillRect(-30, -9, 24, 18); g.fillStyle = '#e8ecff'; g.fillRect(-6, -13, 10, 26); g.restore();
      point(g, O[0], O[1], 'O', C.ink, 24);
      const gr = g.createLinearGradient(50, 0, 310, 0); ['#7b2ff7','#2f55ff','#00c2ff','#20d060','#ffe23a','#ff8a1f','#ff3b3b'].forEach((c, i) => gr.addColorStop(i/6, c));
      g.fillStyle = gr; g.fillRect(50, 288, 260, 14); txt(g, '400 nm', 50, 315, C.dim, 11); txt(g, 'visible light', 180, 315, C.ink, 12, 'center', 700); txt(g, '750 nm', 310, 315, C.dim, 11);
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.2 spherical mirrors: the terms ----------
SIMS.mirrors = u => {
  let concave = true, t0 = null;
  const say = () => { badge(u, [concave ? hi(OP.obj, '<b>Real focus</b>') : hi(OP.img, '<b>Virtual focus</b>'), 'R = 2f']);
    u.out(`<b>P</b> pole · <b>C</b> centre of curvature · <b>F</b> principal focus<br>The line through P and C is the principal axis.<br>${concave ? 'Concave: reflecting side curves inwards. It gathers parallel rays.' : 'Convex: reflecting side bulges out. It spreads parallel rays.'}`); };
  const set = v => { concave = v === 'c'; t0 = null; pick.set(v); say(); };
  const pick = u.chips('Mirror', [['c','Concave'], ['x','Convex']], 'c', set);
  u.btn('▶ Send parallel rays', () => { t0 = null; }, 'go'); say();
  return {
    height: 320,
    zoom: () => ({at: [concave ? 200 : 260, 165], scale: 2.2, title: concave ? 'All rays meet at F' : 'Rays seem to come from F', sub: 'F is halfway between P and C'}),
    draw(g, t) {
      if (t0 === null) t0 = t; const upto = u.still ? 1e4 : (t-t0)*210;
      const xe = concave ? 260 : 210, f = concave ? -60 : 60, ay = 165, F = xe+f, Cx = xe+2*f;
      axisLine(g, ay);
      for (const dy of [-60, -34, 34, 60]) {
        const H = [xe + (concave ? -1 : 1)*sag(dy, 120), ay+dy];
        const E = concave ? along(H, [F, ay]) : along([F, ay], H, 700);
        beam(g, [[6, ay+dy], H, E], OP.r1, t, {upto});
        if (!concave && upto > H[0]) beam(g, [H, [F, ay]], OP.r1, null, {dash:[4,4], a:.8});
      }
      mirrorShape(g, xe, ay, 82, f);
      pole(g, xe, ay, concave); point(g, F, ay, 'F', C.field); point(g, Cx, ay, 'C', C.surf);
      txt(g, 'principal axis', 46, ay-9, C.dim, 10);
      dim(g, F, 268, xe, 268, 'f', false); dim(g, Cx, 296, xe, 296, 'R', false);
      for (const x of [F, xe, Cx]) ln(g, x, ay+22, x, x === Cx ? 296 : 268, 'rgba(151,164,207,.4)', 1, [3,4]);
    },
    demo() { set('c'); u.at(2, () => set('x')); }
  };
};

// ---------- 9.2.1 sign convention ----------
SIMS.signs = u => {
  let concave = true, xo = 100, sweep = null, tm = 0, drag = false; const xe = 255, ay = 180, S = 5;
  const pick = u.chips('Mirror', [['c','Concave'], ['x','Convex']], 'c', v => { concave = v === 'c'; });
  u.out('Drag the object left and right. Distances are measured from P. Along the light is +, against it is −.');
  return {
    height: 340, touch: 'pan-y',
    down(x) { drag = true; sweep = null; xo = clamp(x, 14, xe-14); }, move(x) { if (drag) xo = clamp(x, 14, xe-14); }, up() { drag = false; },
    zoom: () => ({at: [xe, ay], scale: 2, title: 'Every distance starts at the pole', sub: 'left of P: minus, right of P: plus'}),
    draw(g, t) {
      tm = t; if (sweep !== null) xo = swing(30, xe-20, t-sweep, .45);
      const f = concave ? -60 : 60, uu = xo - xe;
      axisLine(g, ay); mirrorShape(g, xe, ay, 72, f);
      const r = imaging(g, t, {mirror:true, xe, ay, f, u:uu, h:38, half:72, rays:[1,3], oLabel:'object'});
      arrow(g, 20, 20, 110, 20, C.field, 3); txt(g, 'incident light: +x', 118, 20, C.field, 12, 'left', 700);
      arrow(g, 130, 40, 40, 40, C.dim, 2); txt(g, '−x', 140, 40, C.dim, 12, 'left', 700);
      arrow(g, 330, 70, 330, 30, C.force, 2); txt(g, '+y', 346, 40, C.force, 12); arrow(g, 330, 78, 330, 112, C.neg, 2); txt(g, '−y', 346, 102, C.neg, 12);
      pole(g, xe, ay, concave); point(g, xe+f, ay, 'F', C.field, -13);
      dim(g, xo, 268, xe, 268, `u = ${num(uu/S)}`, true);
      if (!r.far && r.xi > -20 && r.xi < 380) dim(g, Math.min(r.xi, xe), 294, Math.max(r.xi, xe), 294, `v = ${signed(r.v/S)}`, false);
      dim(g, Math.min(xe, xe+f), 320, Math.max(xe, xe+f), 320, `f = ${signed(f/S)}`, false);
      badge(u, [`u = <b>${num(uu/S)} cm</b>`, `v = <b>${r.far ? '∞' : signed(r.v/S) + ' cm'}</b>`, `f = <b>${signed(f/S)} cm</b>`, `h′ = <b>${r.far ? '—' : signed(r.yi/S)} cm</b>`]);
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.2.2 f = R/2 ----------
SIMS.focal = u => {
  let h = 68, step = 0, sweep = null, tm = 0; const R = 170, Cx = 120, ay = 180, P = Cx + R, S = 5;
  const say = () => { const th = Math.asin(h/R), fp = R - R/(2*Math.cos(th));
    badge(u, [`θ = <b>${num(th/RAD)}°</b>`, hi(C.field, `FP = <b>${num(fp/S)} cm</b>`), `R/2 = <b>${num(R/2/S)} cm</b>`]);
    u.out(`R = ${R/S} cm. The closer the ray is to the axis, the closer FP is to R/2.`); };
  const s = u.slider('Height of the ray above the axis', 16, 112, 1, h, v => (v/S).toFixed(1) + ' cm', v => { h = v; sweep = null; say(); }); say();
  u.derive('f = R/2', [
    ['The ray hits at M. CM is the normal', 'CM = "normal at " M'],
    ['Alternate angles', '∠MCP = θ'],
    ['Law of reflection', '∠MFP = 2θ'],
    ['Drop MD perpendicular to the axis', '"tan" θ = {MD|CD},  "tan" 2θ = {MD|FD}'],
    ['Small aperture', 'θ ≈ {MD|CD},  2θ ≈ {MD|FD}'],
    ['Put 2θ = 2 × θ', '{MD|FD} = {2 MD|CD}  ⇒  FD = {CD|2}'],
    ['D is very close to P', 'f = {R|2}']
  ], 'case-focalD', i => { step = i; });
  return {
    height: 320, auto: false,
    zoom: () => ({at: [P - R/2, ay - 10], scale: 2.1, title: 'F is halfway from C to P', sub: 'f = R / 2'}),
    draw(g, t) {
      tm = t; if (sweep !== null) { h = swing(20, 110, t-sweep, .55); s.set(Math.round(h)); say(); }
      const th = Math.asin(h/R), Mx = Cx + R*Math.cos(th), My = ay - h, Fx = Cx + R/(2*Math.cos(th));
      axisLine(g, ay);
      for (let a = -44; a <= 44; a += 4) { const x = Cx + R*Math.cos(a*RAD), y = ay + R*Math.sin(a*RAD); ln(g, x, y, x+9, y-6, 'rgba(219,234,255,.45)', 1.3); }
      ell(g, Cx, ay, R, R, OP.mir, 3.5, 0, -44*RAD, 44*RAD);
      beam(g, [[6, My], [Mx, My], along([Mx, My], [Fx, ay], 260)], OP.r1, t, {w:2.5});
      ln(g, Cx, ay, Mx, My, step <= 2 ? C.surf : C.dim, step <= 2 ? 2.5 : 1.3, [6,4]);
      ln(g, Mx, My, Mx, ay, step === 3 || step === 4 ? '#fff' : C.dim, step === 3 || step === 4 ? 2.2 : 1, [3,3]);
      const toC = Math.atan2(ay-My, Cx-Mx), toF = Math.atan2(ay-My, Fx-Mx);
      faded(g, step === 1 || step === 2, () => { arcAng(g, Mx, My, 30, Math.PI, toC, 'θ', C.field); arcAng(g, Cx, ay, 32, 0, -th, 'θ', C.field); });
      faded(g, step === 2, () => { arcAng(g, Mx, My, 22, toC, toF, 'θ', C.field, 9); arcAng(g, Fx, ay, 20, 0, Math.atan2(My-ay, Mx-Fx), '2θ', OP.r2, 13); });
      point(g, Cx, ay, 'C', C.surf); point(g, Fx, ay, 'F', C.field); pole(g, P, ay, true); point(g, Mx, My, 'M', C.ink, -14); point(g, Mx, ay, 'D', C.ink, 14);
      dim(g, Cx, 238, Mx, 238, 'CD ≈ R', step === 3 || step === 4 || step === 5);
      dim(g, Fx, 266, Mx, 266, 'FD ≈ f', step === 3 || step === 5 || step === 6);
      dim(g, Cx, 296, P, 296, 'R', step === 6);
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.2.3 images by mirrors ----------
SIMS.mimage = u => {
  let concave = true, xo = 110, sweep = null, tm = 0, drag = false, cover = false; const xe = 290, ay = 172, S = 5, H = 40;
  const pick = u.chips('Mirror', [['c','Concave'], ['x','Convex']], 'c', v => { concave = v === 'c'; cover = false; });
  const pre = u.seg('Put the object', [['140','Beyond C'], ['170','At C'], ['200','C to F'], ['262','Inside F']], '', v => { xo = +v; sweep = null; });
  u.btn('◐ Cover lower half', () => { cover = true; concave = true; pick.set('c'); sweep = null; xo = 140; u.narrate('case-cover'); }, 'go');
  u.btn('↺ Uncover', () => { cover = false; }, 'reset');
  const move = x => { xo = clamp(x, 14, xe-12); sweep = null; pre.set(''); };
  return {
    height: 330, touch: 'pan-y',
    down(x) { drag = true; move(x); }, move(x) { if (drag) move(x); }, up() { drag = false; },
    zoom() { const f = concave ? -60 : 60, uu = xo-xe, v = 1/(1/f - 1/uu), x = clamp(xe+v, 60, 340);
      return {at: [x, ay], scale: 1.9, title: cover ? 'The whole image still forms' : v < 0 ? 'Rays really meet: real image' : 'Rays only seem to meet: virtual image'}; },
    draw(g, t) {
      tm = t; if (sweep !== null) xo = swing(40, 268, t-sweep, .4);
      const f = concave ? -60 : 60, uu = xo - xe;
      axisLine(g, ay); mirrorShape(g, xe, ay, 88, f);
      let r;
      if (!cover) r = imaging(g, t, {mirror:true, xe, ay, f, u:uu, h:H, half:88, oLabel:'object', iLabel:'image'});
      else {
        const v = 1/(1/f - 1/uu), m = -v/uu, xi = xe+v;
        for (const [y, col] of [[H, OP.r1], [H/2, OP.r2], [0, OP.r3]]) {
          for (const dy of [-55, -18]) { const P = [xe - sag(dy, 120), ay+dy]; beam(g, [[xo, ay-y], P, along(P, [xi, ay-m*y], 330)], col, t, {w:1.6}); }
          beam(g, [[xo, ay-y], [xe - sag(35, 120) - 5, ay+35]], col, t, {w:1.2, a:.5});
        }
        stick(g, xo, ay, H, OP.obj, 'object'); stick(g, xi, ay, m*H, OP.img, 'whole image');
        g.fillStyle = '#3a4466'; g.fillRect(xe-34, ay+3, 44, 90); txt(g, 'covered', xe-12, ay+105, C.ink, 11, 'center', 700);
        r = {v, m, real: v < 0, far: false};
      }
      pole(g, xe, ay, concave); point(g, xe+f, ay, 'F', C.field); point(g, xe+2*f, ay, 'C', C.surf);
      cap(g, cover ? 'Half the light: same image, only dimmer' : nature(r), 312, r.real ? OP.obj : OP.img);
      badge(u, [`u = <b>${num(uu/S)} cm</b>`, `v = <b>${r.far ? '∞' : signed(r.v/S) + ' cm'}</b>`, `m = <b>${r.far ? '∞' : signed(r.m, 2)}</b>`, `f = ${signed(f/S, 0)} cm`]);
    },
    demo() { cover = false; concave = true; pick.set('c'); pre.set(''); sweep = tm; }
  };
};

// ---------- 9.2.3 mirror equation ----------
SIMS.meq = u => {
  let d = 36, fd = 12, step = 0, sweep = null, tm = 0; const xe = 300, ay = 160, S = 5, H = 50;
  const say = () => { const v = 1/(-1/fd + 1/d), m = v/d;
    badge(u, [`u = <b>−${d} cm</b>`, `f = <b>−${fd} cm</b>`, hi(OP.img, `v = <b>${num(v)} cm</b>`), `m = <b>${num(m, 2)}</b>`]);
    u.out(`${M('{1|v} = {1|f} − {1|u}')}<br>1/v = −1/${fd} + 1/${d}, so v = <b>${num(v)} cm</b><br>${M('m = −{v|u}')} = <b>${num(m, 2)}</b> (real, inverted)`); };
  const s = u.slider('Object distance', 18, 44, 1, d, v => v + ' cm', v => { d = v; sweep = null; say(); });
  u.slider('Focal length', 9, 13, .5, fd, v => v + ' cm', v => { fd = v; say(); }); say();
  u.derive('Mirror equation', [
    ['Two rays from the tip A', 'A → M → F → A′,  A → P → A′'],
    ['Triangles A′B′F and MPF are similar', '{B′A′|PM} = {B′F|FP}'],
    ['PM = AB', '{B′A′|BA} = {B′F|FP}'],
    ['Triangles A′B′P and ABP are similar', '{B′A′|BA} = {B′P|BP}'],
    ['Equate, with B′F = B′P − FP', '{B′P − FP|FP} = {B′P|BP}'],
    ['B′P = −v, FP = −f, BP = −u', '{v − f|f} = {v|u}'],
    ['Divide by v', '{1|v} + {1|u} = {1|f}'],
    ['Magnification', 'm = {h′|h} = −{v|u}']
  ], 'case-meqD', i => { step = i; });
  return {
    height: 320, auto: false,
    zoom: () => { const v = 1/(-1/(fd*S) + 1/(d*S)); return {at: [clamp(xe+v, 90, 260), ay+10], scale: 1.9, title: 'Similar triangles', sub: 'give the mirror equation'}; },
    draw(g, t) {
      tm = t; if (sweep !== null) { d = Math.round(swing(20, 42, t-sweep, .45)); s.set(d); say(); }
      const f = -fd*S, uu = -d*S, v = 1/(1/f - 1/uu), m = -v/uu, xo = xe+uu, xi = xe+v;
      const A = [xo, ay-H], B = [xo, ay], A2 = [xi, ay-m*H], B2 = [xi, ay], F = [xe+f, ay], P = [xe, ay], Mm = [xe - sag(H, 2*fd*S), ay-H];
      axisLine(g, ay);
      if (step === 1 || step === 2) { polygon(g, [A2, B2, F], 'rgba(255,122,176,.35)', OP.img, 1); polygon(g, [Mm, P, F], 'rgba(255,201,77,.3)', C.field, 1); }
      if (step === 3 || step === 4) { polygon(g, [A2, B2, P], 'rgba(255,122,176,.35)', OP.img, 1); polygon(g, [A, B, P], 'rgba(74,222,128,.28)', OP.obj, 1); }
      mirrorShape(g, xe, ay, 88, f);
      beam(g, [A, Mm, along(Mm, A2, 360)], OP.r1, t); beam(g, [A, P, along(P, A2, 360)], OP.r3, t);
      stick(g, xo, ay, H, OP.obj); stick(g, xi, ay, m*H, OP.img);
      txt(g, 'A', xo-9, ay-H-6, OP.obj, 13, 'center', 700); txt(g, 'B', xo-9, ay+11, OP.obj, 13, 'center', 700);
      txt(g, 'A′', xi-11, ay-m*H+8, OP.img, 13, 'center', 700); txt(g, 'B′', xi-6, ay-11, OP.img, 13, 'center', 700);
      txt(g, 'M', Mm[0]+13, Mm[1]-6, C.ink, 13, 'center', 700); pole(g, P[0], ay, true); point(g, F[0], ay, 'F', C.field); point(g, xe+2*f, ay, 'C', C.surf);
      dim(g, xo, 278, xe, 278, 'u', step >= 5); dim(g, xi, 304, xe, 304, 'v', step >= 5);
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.2 textbook numericals ----------
SIMS.mnum = u => {
  let mode = '10', d = 10, run = null, tm = 0; const xe = 250, ay = 180, S = 6;
  function say() {
    if (mode === 'j') return;
    const inv = -1/7.5 + 1/d, v = Math.abs(inv) < 1e-6 ? Infinity : 1/inv;
    u.out(`<b>Concave mirror, R = 15 cm. Object at ${d} cm.</b><br>f = −R/2 = −7.5 cm, u = −${d} cm<br>${M('{1|v} = {1|f} − {1|u}')} = −1/7.5 + 1/${d}<br>` + (isFinite(v) ? `v = <b>${signed(v)} cm</b><br>m = −v/u = <b>${signed(v/d, 2)}</b><br>${v < 0 ? 'Real, inverted' : 'Virtual, erect'}` : 'The rays leave parallel: image at infinity'));
  }
  const pick = u.chips('Question', [['10','u = 10 cm'], ['5','u = 5 cm'], ['j','Jogger']], '10', v => set(v));
  const s = u.slider('Change the object distance', 4, 20, .5, d, v => v + ' cm', v => { d = v; if (mode === 'j') { mode = '10'; pick.set('10'); } say(); });
  u.btn('▶ Jogger runs', () => { set('j'); pick.set('j'); u.narrate('case-jogger'); }, 'go');
  function set(v) {
    mode = v; run = null;
    if (v === 'j') u.out(`<b>Convex side mirror, R = 2 m. Jogger runs at 5 m/s.</b><br>f = +1 m, ${M('v = {u f|u − f}')}<br>Average image speed in the next 1 s:<br>39 m: 1/280 m/s · 29 m: 1/150 m/s<br>19 m: 1/60 m/s · 9 m: 1/10 m/s`);
    else { d = +v; s.set(d); say(); }
  }
  say();
  return {
    height: 320,
    zoom: () => mode === 'j' ? {at: [255, 95], scale: 1.8, title: 'The image in the mirror is tiny'} : {at: [d > 7.5 ? 100 : 320, ay], scale: 1.8, title: d > 7.5 ? 'Beyond F: real and inverted' : 'Inside F: virtual and erect'},
    draw(g, t) {
      tm = t;
      if (mode === 'j') {
        if (run === null) run = t; const dist = Math.max(4, 39 - ((t-run) % 9)*5), v = dist/(dist+1), mag = 1/(1+dist);
        const person = (x, y, k, col) => { g.save(); g.translate(x, y); g.scale(k, k); const sw = Math.sin(t*11)*8; dot(g, 0, -46, 8, col); ln(g, 0, -38, 0, -16, col, 5); ln(g, 0, -34, sw, -22, col, 4); ln(g, 0, -34, -sw, -22, col, 4); ln(g, 0, -16, sw, 0, col, 4.5); ln(g, 0, -16, -sw, 0, col, 4.5); g.restore(); };
        dot(g, 255, 95, 72, '#223463'); ring(g, 255, 95, 72, OP.mir, 4); txt(g, 'in the convex mirror', 255, 180, C.dim, 11);
        g.save(); g.beginPath(); g.arc(255, 95, 70, 0, TAU); g.clip(); ln(g, 185, 130, 325, 130, C.dim, 2); person(255, 130, clamp(mag*9, .14, 2), OP.img); g.restore();
        ln(g, 10, 250, 352, 250, C.dim, 2); const x = 318 - dist*7.6; person(x, 250, .9, OP.obj); ell(g, 336, 228, 10, 24, OP.mir, 4, 0, Math.PI*.5, Math.PI*1.5);
        dim(g, x, 270, 328, 270, `${Math.round(dist)} m`, true); cap(g, `Jogger: 5 m/s.  Image: ${num(5/(dist+1)**2, 3)} m/s`, 303, C.field);
        badge(u, [`u = <b>−${num(dist)} m</b>`, `v = <b>+${num(v, 3)} m</b>`, `m = <b>+${num(mag, 3)}</b>`]);
        return;
      }
      axisLine(g, ay); mirrorShape(g, xe, ay, 80, -45);
      const r = imaging(g, t, {mirror:true, xe, ay, f:-45, u:-d*S, h:24, half:80, oLabel:'object', iLabel:'image'});
      pole(g, xe, ay, true); point(g, xe-45, ay, 'F', C.field); point(g, xe-90, ay, 'C', C.surf);
      cap(g, nature(r), 302, r.real ? OP.obj : OP.img);
      badge(u, [`u = <b>−${d} cm</b>`, `v = <b>${r.far ? '∞' : signed(r.v/S) + ' cm'}</b>`, `m = <b>${r.far ? '∞' : signed(r.m, 2)}</b>`]);
    },
    demo() { set('j'); pick.set('j'); }
  };
};

// ---------- 9.3 refraction ----------
const MEDIA = {air:['Air', 1.00, 'rgba(255,255,255,.02)'], water:['Water', 1.33, 'rgba(56,140,255,.22)'], glass:['Glass', 1.50, 'rgba(111,220,230,.24)'], diamond:['Diamond', 2.42, 'rgba(196,161,255,.3)']};
SIMS.snell = u => {
  let a = 45, top = 'air', low = 'glass', back = false, sweep = null, tm = 0, drag = false; const O = [180, 170], L = 175;
  const calc = () => { const n1 = MEDIA[top][1], n2 = MEDIA[low][1], s = n1/n2*Math.sin(a*RAD); return {n1, n2, r: s <= 1 ? Math.asin(s)/RAD : null}; };
  function say() {
    const {n1, n2, r} = calc();
    badge(u, [hi(OP.r1, `i = <b>${Math.round(a)}°</b>`), r === null ? '<b>Reflects fully</b>' : hi(OP.r2, `r = <b>${num(r)}°</b>`), r === null ? '' : `sin i / sin r = <b>${num(n2/n1, 2)}</b>`].filter(Boolean));
    u.out(`${M('n_{21} = {n_2|n_1}')} = <b>${num(n2/n1, 2)}</b> &nbsp; ${M('n_{12} = {1|n_{21}}')} = <b>${num(n1/n2, 2)}</b><br>Speed in medium 1: ${num(3/n1, 2)} × 10<sup>8</sup> m/s<br>Speed in medium 2: ${num(3/n2, 2)} × 10<sup>8</sup> m/s<br>${n2 > n1 ? 'Into a denser medium: bends towards the normal.' : n2 < n1 ? 'Into a rarer medium: bends away from the normal.' : 'Same medium: no bending.'}`);
  }
  const s = u.slider('Angle of incidence', 0, 80, 1, a, v => v + '°', v => { a = v; sweep = null; say(); });
  u.seg('Medium 1 (top)', [['air','Air'], ['water','Water'], ['glass','Glass']], top, v => { top = v; say(); });
  u.seg('Medium 2 (bottom)', [['air','Air'], ['water','Water'], ['glass','Glass'], ['diamond','Diamond']], low, v => { low = v; say(); });
  u.btn('⇄ Reverse the ray', () => { back = !back; }, 'go'); say();
  const set = x => { a = clamp(Math.asin(clamp((O[0]-x)/170, 0, .985))/RAD, 0, 80); sweep = null; s.set(Math.round(a)); say(); };
  return {
    height: 340, touch: 'pan-y',
    down(x) { drag = true; set(x); }, move(x) { if (drag) set(x); }, up() { drag = false; },
    zoom: () => { const {n1, n2} = calc(); return {at: O, scale: 2.2, title: n2 > n1 ? 'Bends towards the normal' : n2 < n1 ? 'Bends away from the normal' : 'No bending', sub: 'because the speed of light changes'}; },
    draw(g, t) {
      tm = t; if (sweep !== null) { a = swing(12, 70, t-sweep, .5); s.set(Math.round(a)); say(); }
      const {n1, n2, r} = calc();
      g.fillStyle = MEDIA[top][2]; g.fillRect(0, 0, 360, O[1]); g.fillStyle = MEDIA[low][2]; g.fillRect(0, O[1], 360, 340-O[1]);
      ln(g, 0, O[1], 360, O[1], OP.edge, 2); ln(g, O[0], 14, O[0], 326, C.dim, 1.4, [6,5]); txt(g, 'normal', O[0]+28, 320, C.dim, 11);
      txt(g, `1: ${MEDIA[top][0]}, n = ${num(n1, 2)}`, 12, O[1]-12, C.ink, 12, 'left', 700); txt(g, `2: ${MEDIA[low][0]}, n = ${num(n2, 2)}`, 12, O[1]+14, C.ink, 12, 'left', 700);
      const S = [O[0] - L*Math.sin(a*RAD), O[1] - L*Math.cos(a*RAD)];
      const out = r === null ? [O[0] + L*Math.sin(a*RAD), S[1]] : [O[0] + L*Math.sin(r*RAD), O[1] + L*Math.cos(r*RAD)];
      // dots of light: slower in the denser medium
      const run = (p, q, n, col) => { ln(g, p[0], p[1], q[0], q[1], col, 2.5); for (let k = (t*70/n) % 34; k < L; k += 34) dot(g, p[0] + (q[0]-p[0])*k/L, p[1] + (q[1]-p[1])*k/L, 4, col); };
      const m2 = r === null ? n1 : n2;
      if (back) { run(out, O, m2, OP.r2); run(O, S, n1, OP.r1); head(g, (S[0]+O[0])/2, (S[1]+O[1])/2, Math.atan2(S[1]-O[1], S[0]-O[0]), OP.r1, 11); }
      else { run(S, O, n1, OP.r1); run(O, out, m2, OP.r2); head(g, (S[0]+O[0])/2, (S[1]+O[1])/2, Math.atan2(O[1]-S[1], O[0]-S[0]), OP.r1, 11); }
      if (a > 4) { arcAng(g, O[0], O[1], 38, -Math.PI/2, -Math.PI/2 - a*RAD, 'i', OP.r1); if (r !== null && r > 3) arcAng(g, O[0], O[1], 42, Math.PI/2, Math.PI/2 - r*RAD, 'r', OP.r2); }
      if (back) cap(g, 'Reversed: the light retraces the same path', 20, C.force, 12);
    },
    demo() { back = false; top = 'air'; low = 'glass'; sweep = tm; }
  };
};

// ---------- 9.3 glass slab ----------
SIMS.slab = u => {
  let a = 50, th = 100, n = 1.5, sweep = null, tm = 0; const P1 = [120, 100], S = 20;
  const calc = () => { const r = Math.asin(Math.sin(a*RAD)/n), d = th*Math.sin(a*RAD - r)/Math.cos(r); return {r, d}; };
  function say() { const {r, d} = calc();
    badge(u, [`i = <b>${Math.round(a)}°</b>`, `r = <b>${num(r/RAD)}°</b>`, `e = <b>${Math.round(a)}°</b>`, hi(C.field, `d = <b>${num(d/S, 2)} cm</b>`)]);
    u.out(`${M('d = {t sin(i − r)|cos r}')}<br>t = ${num(th/S)} cm, n = ${num(n, 2)}, so d = <b>${num(d/S, 2)} cm</b>`); }
  u.slider('Angle of incidence', 0, 70, 1, a, v => v + '°', v => { a = v; say(); });
  const s = u.slider('Thickness of slab', 40, 160, 2, th, v => (v/S).toFixed(1) + ' cm', v => { th = v; sweep = null; say(); });
  u.seg('Slab material', [['1.5','Glass'], ['1.33','Water']], '1.5', v => { n = +v; say(); }); say();
  return {
    height: 340,
    zoom: () => { const {r} = calc(); return {at: [P1[0] + th*Math.tan(r) + 12, P1[1]+th+18], scale: 2.1, title: 'Out parallel, but shifted', sub: 'this sideways gap is the lateral shift'}; },
    draw(g, t) {
      tm = t; if (sweep !== null) { th = swing(46, 156, t-sweep, .55); s.set(Math.round(th/2)*2); say(); }
      const {r, d} = calc(), ai = a*RAD, P2 = [P1[0] + th*Math.tan(r), P1[1]+th], dir = [Math.sin(ai), Math.cos(ai)];
      g.fillStyle = n > 1.4 ? 'rgba(111,220,230,.24)' : OP.water; g.fillRect(16, P1[1], 328, th); g.strokeStyle = OP.edge; g.lineWidth = 2; g.strokeRect(16, P1[1], 328, th);
      for (const P of [P1, P2]) ln(g, P[0], P[1]-36, P[0], P[1]+36, C.dim, 1.2, [5,4]);
      const src = [P1[0] - 90*dir[0], P1[1] - 90*dir[1]], end = [P2[0] + 130*dir[0], P2[1] + 130*dir[1]];
      beam(g, [src, P1, P2, end], OP.r1, t, {w:2.8});
      const ghost = [P1[0] + (th/Math.cos(ai) + 120)*dir[0], P1[1] + (th/Math.cos(ai) + 120)*dir[1]];
      ln(g, P1[0], P1[1], ghost[0], ghost[1], '#fff', 1.2, [4,5]);
      if (d > 4) { const k = (P2[0]-P1[0])*dir[0] + (P2[1]-P1[1])*dir[1] + 30, Q = [P2[0] + 30*dir[0], P2[1] + 30*dir[1]], R = [P1[0] + k*dir[0], P1[1] + k*dir[1]]; dim(g, Q[0], Q[1], R[0], R[1], 'd', true); }
      if (a > 5) { arcAng(g, P1[0], P1[1], 26, -Math.PI/2, -Math.PI/2 - ai, 'i', C.field); arcAng(g, P1[0], P1[1], 28, Math.PI/2, Math.PI/2 - r, 'r', OP.r2); arcAng(g, P2[0], P2[1], 24, Math.PI/2, Math.PI/2 - ai, 'e', C.field); }
      dim(g, 332, P1[1], 332, P1[1]+th, 't', false);
      txt(g, 'dashed: path with no slab', 12, 326, C.dim, 11, 'left');
    },
    demo() { a = Math.max(a, 45); sweep = tm; }
  };
};

// ---------- 9.3 apparent depth ----------
SIMS.depth = u => {
  let D = 150, n = 1.33, sweep = null, tm = 0; const floor = 296, X = 170, S = 4;
  function say() { badge(u, [`real = <b>${num(D/S)} cm</b>`, hi(OP.img, `apparent = <b>${num(D/n/S)} cm</b>`), `n = <b>${num(n, 2)}</b>`]);
    u.out(`${M('n = {"real depth"|"apparent depth"}')}<br>apparent depth = ${num(D/S)} ÷ ${num(n, 2)} = <b>${num(D/n/S)} cm</b><br>The coin seems raised by <b>${num((D - D/n)/S)} cm</b>.`); }
  const s = u.slider('Depth of liquid', 60, 190, 2, D, v => (v/S).toFixed(1) + ' cm', v => { D = v; sweep = null; say(); });
  u.seg('Liquid', [['1.33','Water'], ['1.47','Glycerine'], ['1.5','Glass block']], '1.33', v => { n = +v; say(); }); say();
  return {
    height: 330,
    zoom: () => ({at: [X, floor - D + D/n], scale: 2.3, title: 'The coin seems to be here', sub: 'higher than it really is'}),
    draw(g, t) {
      tm = t; if (sweep !== null) { D = swing(70, 188, t-sweep, .5); s.set(Math.round(D/2)*2); say(); }
      const y = floor - D, ya = y + D/n, i = 6*RAD, r = Math.asin(n*Math.sin(i));
      g.fillStyle = OP.water; g.fillRect(16, y, 328, D+8); ln(g, 16, y, 344, y, OP.edge, 2.5); ln(g, 16, floor+8, 344, floor+8, OP.mir, 3);
      for (const sg of [-1, 1]) {
        const H = [X + sg*D*Math.tan(i), y], E = [H[0] + sg*(y-34)*Math.tan(r), 34];
        beam(g, [[X, floor], H, E], OP.r1, t); beam(g, [H, [X, ya]], OP.img, null, {dash:[5,4]});
      }
      ell(g, X, floor, 15, 6, '#ffd76a', 3); dot(g, X, floor, 4, '#ffd76a'); g.save(); g.globalAlpha = .55; ell(g, X, ya, 15, 6, OP.img, 3); g.restore();
      txt(g, 'real coin', X+46, floor-2, '#ffd76a', 12, 'center', 700); txt(g, 'seen here', X+48, ya, OP.img, 12, 'center', 700);
      ell(g, X, 24, 30, 11, C.ink, 2); dot(g, X, 24, 6, C.ink); txt(g, 'eye', X+46, 22, C.dim, 11);
      dim(g, 46, y, 46, floor, 'real', false); dim(g, 312, y, 312, ya, 'apparent', true);
    },
    demo() { sweep = tm; }
  };
};
