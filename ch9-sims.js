// Chapter 9 simulations for sections 9.4 to 9.7.2. Needs ch9-optics.js.
// ---------- 9.4 total internal reflection ----------
SIMS.tir = u => {
  let a = 35, mat = 'water', sweep = null, tm = 0, drag = false; const O = [180, 140], L = 172, N = {water:1.33, glass:1.52, diamond:2.42}, NAME = {water:'water', glass:'crown glass', diamond:'diamond'};
  const ic = () => Math.asin(1/N[mat])/RAD;
  function say() { const c = ic(), st = Math.abs(a-c) < .8 ? 'Grazing the surface' : a < c ? 'Light escapes' : 'Total reflection';
    badge(u, [`i = <b>${num(a)}°</b>`, hi(C.field, `i<sub>c</sub> = <b>${num(c)}°</b>`), `<b>${st}</b>`]);
    u.out(`${M('sin i_c = {n_2|n_1} = {1|n}')} = 1/${num(N[mat], 2)}<br>Critical angle of ${NAME[mat]} = <b>${num(c)}°</b>`); }
  u.chips('Denser medium', [['water','Water'], ['glass','Glass'], ['diamond','Diamond']], mat, v => { mat = v; say(); });
  const s = u.slider('Angle of incidence', 0, 75, .5, a, v => v + '°', v => { a = v; sweep = null; say(); });
  u.btn('◎ Set critical angle', () => { sweep = null; a = ic(); s.set(Math.round(a*2)/2); say(); u.zoom(.3); }, 'go'); say();
  const set = x => { a = clamp(Math.asin(clamp((O[0]-x)/165, 0, .97))/RAD, 0, 75); sweep = null; s.set(Math.round(a*2)/2); say(); };
  return {
    height: 320, touch: 'pan-y',
    down(x) { drag = true; set(x); }, move(x) { if (drag) set(x); }, up() { drag = false; },
    zoom: () => ({at: [O[0]+12, O[1]], scale: 2.2, title: a < ic()-.8 ? 'Refracted away from the normal' : a <= ic()+.8 ? 'Critical angle: ray grazes' : 'All the light comes back'}),
    draw(g, t) {
      tm = t; if (sweep !== null) { a = clamp(12 + (t-sweep)*5, 12, Math.min(72, ic()+22)); s.set(Math.round(a*2)/2); say(); }
      const n = N[mat], c = ic(), ai = a*RAD;
      g.fillStyle = MEDIA[mat][2]; g.fillRect(0, O[1], 360, 320-O[1]); ln(g, 0, O[1], 360, O[1], OP.edge, 2.5);
      txt(g, 'air (rarer)', 12, O[1]-12, C.dim, 12, 'left'); txt(g, `${NAME[mat]} (denser), n = ${num(n, 2)}`, 12, 306, C.ink, 12, 'left', 700);
      ln(g, O[0], 40, O[0], 260, C.dim, 1.3, [6,5]);
      const Sx = [O[0] - L*Math.sin(ai), O[1] + L*Math.cos(ai)], refl = [O[0] + L*Math.sin(ai), Sx[1]];
      beam(g, [Sx, O], OP.r1, t, {w:3});
      const total = a > c + .8;
      beam(g, [O, refl], total ? OP.r1 : OP.r2, t, {w: total ? 3 : 1.5, a: total ? 1 : .35});
      if (!total) { const r = Math.asin(Math.min(1, n*Math.sin(ai))), R = [O[0] + L*Math.sin(r), O[1] - L*Math.cos(r) - (a >= c-.8 ? 2 : 0)]; beam(g, [O, R], OP.r2, t, {w:3, a: clamp(1.15 - a/c*.4, .6, 1)}); if (r > .06) arcAng(g, O[0], O[1], 34, -Math.PI/2, -Math.PI/2 + r, 'r', OP.r2); }
      ln(g, O[0], O[1], O[0] - L*Math.sin(c*RAD), O[1] + L*Math.cos(c*RAD), C.field, 1, [2,5]);
      if (a > 4) arcAng(g, O[0], O[1], 40, Math.PI/2, Math.PI/2 + ai, 'i', OP.r1);
      dot(g, Sx[0], Sx[1], 8, '#ffd76a'); dot(g, O[0], O[1], 4, C.ink);
      txt(g, 'dotted line: critical angle', 348, 288, C.field, 11, 'right');
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.4.1 prisms and fibres ----------
SIMS.tiruse = u => {
  let mode = 'fibre', tm = 0; const mu = 1.5;
  const TXT = {p90:'<b>Turn by 90°</b><br>The ray meets the slant face at 45°, more than the critical angle of about 42°.', p180:'<b>Turn by 180°</b><br>Two total reflections send the light straight back. Used in binoculars and reflectors.', erect:'<b>Turn the image upside down</b><br>The ray that entered on top leaves at the bottom. The size does not change.', fibre:'<b>Optical fibre</b><br>Core of higher index, cladding of slightly lower index. The light stays trapped in the core.'};
  function set(v) { mode = v; u.out(TXT[v]); badge(u, ['i &gt; i<sub>c</sub>', v === 'fibre' ? '<b>very little loss</b>' : '<b>no light lost</b>']); }
  const pick = u.chips('Use', [['p90','90°'], ['p180','180°'], ['erect','Erect'], ['fibre','Fibre']], mode, set); set(mode);
  const SHAPES = {
    p90: {poly: [[110,70], [110,240], [280,240]], rays: [140, 180], x0: 8},
    p180: {poly: [[110,60], [110,260], [210,160]], rays: [105, 135], x0: 8},
    erect: {poly: [[50,215], [110,155], [250,155], [310,215]], rays: [170, 196], x0: 4}
  };
  const wave = x => 165 + 55*Math.sin((x-10)/52);
  // bounce points lie on the wall of the core, measured square to the fibre
  const wall = (x, side) => { const m = 55/52*Math.cos((x-10)/52), l = Math.hypot(1, m); return [x - side*m/l*18.5, wave(x) + side/l*18.5]; };
  const path = [[8, wave(8)]]; for (let x = 32, k = 0; x < 345; x += 27, k++) path.push(wall(x, k % 2 ? -1 : 1)); path.push([356, wave(356)]);
  return {
    height: 320,
    zoom: () => mode === 'fibre' ? {at: [128, wave(128)], scale: 2.1, title: 'Reflects every time it meets the wall'} : {at: mode === 'p90' ? [175,175] : mode === 'p180' ? [165,160] : [180,215], scale: 1.9, title: 'Total internal reflection'},
    draw(g, t) {
      tm = t;
      if (mode === 'fibre') {
        const tube = (w, col) => { g.save(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let x = 6; x <= 356; x += 5) x === 6 ? g.moveTo(x, wave(x)) : g.lineTo(x, wave(x)); g.stroke(); g.restore(); };
        tube(56, 'rgba(196,161,255,.35)'); tube(40, 'rgba(111,200,255,.35)');
        beam(g, path, OP.r1, null, {w:2});
        let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i][0]-path[i-1][0], path[i][1]-path[i-1][1]);
        for (let k = (t*90) % 110; k < len; k += 110) { const p = cutPath(path, k), q = p[p.length-1]; dot(g, q[0], q[1], 9, 'rgba(255,215,106,.35)'); dot(g, q[0], q[1], 5, '#fff'); }
        txt(g, 'glass core', 60, 270, OP.edge, 12, 'center', 700); ln(g, 60, 260, 70, wave(70)+10, OP.edge, 1);
        txt(g, 'cladding (lower index)', 250, 60, C.surf, 12, 'center', 700); ln(g, 250, 70, 270, wave(270)-25, C.surf, 1);
        return;
      }
      const sh = SHAPES[mode]; polygon(g, sh.poly);
      sh.rays.forEach((y, i) => { const r = traceGlass(sh.poly, mu, [sh.x0, y], [1, 0]); beam(g, r.pts, i ? OP.r2 : OP.r1, t, {w:2.6}); r.hits.filter(h => h.tir).forEach(h => ring(g, h.p[0], h.p[1], 6 + Math.sin(t*5)*2, '#fff', 1.5)); });
      cap(g, mode === 'p90' ? 'Right angle prism: light turns 90°' : mode === 'p180' ? 'Same prism, other face: light turns 180°' : 'Erecting prism: top and bottom swap', 300, C.field, 13);
    },
    demo() { set('fibre'); pick.set('fibre'); }
  };
};

// ---------- 9.5.1 refraction at a spherical surface ----------
SIMS.surface = u => {
  let d = 100, n2 = 1.5, step = 0, sweep = null, tm = 0; const ay = 170, P = 170, Rd = 90, Cx = P+Rd, ny = 55, N = [Cx - Math.sqrt(Rd*Rd - ny*ny), ay-ny];
  const vOf = () => { const inv = (n2-1)/20 - 1/d; return Math.abs(inv) < 1e-4 ? Infinity : n2/inv; };
  function say() { const v = vOf();
    badge(u, [`u = <b>−${Math.round(d)} cm</b>`, `R = <b>+20 cm</b>`, hi(OP.img, `v = <b>${isFinite(v) ? signed(v, 0) + ' cm' : '∞'}</b>`)]);
    u.out(`Air (n₁ = 1) to n₂ = ${num(n2, 2)}, R = 20 cm<br>${M('{n_2|v} = {n_2 − n_1|R} + {n_1|u}')}<br>${num(n2, 2)}/v = ${num(n2-1, 2)}/20 − 1/${Math.round(d)}<br>v = <b>${isFinite(v) ? signed(v, 0) + ' cm' : 'infinity'}</b> ${!isFinite(v) ? '' : v > 0 ? '(real, inside)' : '(virtual, outside)'}`); }
  const s = u.slider('Object distance', 25, 100, 1, d, v => v + ' cm', v => { d = v; sweep = null; say(); });
  u.seg('Second medium', [['1.5','Glass 1.5'], ['1.33','Water 1.33']], '1.5', v => { n2 = +v; say(); }); say();
  u.derive('One curved surface', [
    ['A ray from O meets the surface at N', 'NC = "normal at " N'],
    ['Small aperture', '∠NOM ≈ {MN|OM},  ∠NCM ≈ {MN|MC},  ∠NIM ≈ {MN|MI}'],
    ['i is an exterior angle of triangle NOC', 'i = ∠NOM + ∠NCM'],
    ['r from triangle NCI', 'r = ∠NCM − ∠NIM'],
    ['Snell’s law for small angles', 'n_1 i = n_2 r'],
    ['Substitute and cancel MN', '{n_1|OM} + {n_2|MI} = {n_2 − n_1|MC}'],
    ['OM = −u, MI = +v, MC = +R', '{n_2|v} − {n_1|u} = {n_2 − n_1|R}']
  ], 'case-surfaceD', i => { step = i; });
  return {
    height: 320, auto: false,
    zoom: () => ({at: [N[0], N[1]+15], scale: 2.4, title: 'The ray bends towards the normal', sub: 'n₁ i = n₂ r'}),
    draw(g, t) {
      tm = t; if (sweep !== null) { d = Math.round(swing(27, 100, t-sweep, .4)); d = 127 - d; s.set(d); say(); }
      const v = vOf(), O = [P - clamp(d*1.45, 40, 152), ay], far = !isFinite(v) || v > 130 || v < -130;
      g.save(); g.beginPath(); g.moveTo(360, ay-78); g.arc(Cx, ay, Rd, Math.PI+1.05, Math.PI-1.05, true); g.lineTo(360, ay+78); g.closePath(); g.fillStyle = n2 > 1.4 ? 'rgba(111,220,230,.2)' : OP.water; g.fill(); g.restore();
      ell(g, Cx, ay, Rd, Rd, OP.edge, 3, 0, Math.PI-1.05, Math.PI+1.05);
      txt(g, 'n₁ = 1', 40, 56, C.ink, 13, 'center', 700); txt(g, 'n₂ = ' + num(n2, 2), 316, 56, C.ink, 13, 'center', 700);
      axisLine(g, ay);
      let I;
      beam(g, [O, N], OP.r1, t, {w:2.5});
      if (far) { I = null; beam(g, [N, v > 0 || !isFinite(v) ? [360, isFinite(v) ? N[1] + (ay-N[1])*(360-N[0])/200 : N[1]] : [360, N[1]-30]], OP.r2, t, {w:2.5}); }
      else if (v > 0) { I = [P + clamp(v*1.45, 106, 182), ay]; beam(g, [N, along(N, I, Math.hypot(I[0]-N[0], I[1]-N[1]) + 20)], OP.r2, t, {w:2.5}); }
      else { I = [P - clamp(-v*1.2, 60, 165), ay]; beam(g, [N, along(I, N, Math.hypot(N[0]-I[0], N[1]-I[1]) + 150)], OP.r2, t, {w:2.5}); beam(g, [N, I], OP.r2, null, {dash:[5,4]}); }
      const out = along([Cx, ay], N, Rd+42); ln(g, Cx, ay, out[0], out[1], C.surf, step === 0 ? 2.4 : 1.4, [6,4]);
      ln(g, N[0], N[1], N[0], ay, step === 1 || step === 5 ? '#fff' : C.dim, step === 1 || step === 5 ? 2.2 : 1, [3,3]);
      faded(g, step >= 2, () => { arcAng(g, N[0], N[1], 24, Math.atan2(out[1]-N[1], out[0]-N[0]), Math.atan2(O[1]-N[1], O[0]-N[0]), 'i', C.field); if (I && v > 0) arcAng(g, N[0], N[1], 30, Math.atan2(ay-N[1], Cx-N[0]), Math.atan2(I[1]-N[1], I[0]-N[0]), 'r', OP.r2); });
      point(g, O[0], ay, 'O', OP.obj); point(g, N[0], ay, 'M'); point(g, Cx, ay, 'C', C.surf); point(g, N[0], N[1], 'N', C.ink, -13);
      if (I) point(g, I[0], ay, 'I', OP.img, I[0] > Cx-12 && I[0] < Cx+12 ? -13 : 14);
      else txt(g, v > 0 || !isFinite(v) ? 'I is far away →' : 'virtual I is far left', 280, 200, OP.img, 12, 'center', 700);
      dim(g, O[0], 246, N[0], 246, 'u', step >= 5); if (I) dim(g, Math.min(I[0], N[0]), 272, Math.max(I[0], N[0]), 272, 'v', step >= 5); dim(g, N[0], 298, Cx, 298, 'R', step >= 5);
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.5.2 lens maker ----------
SIMS.lensmaker = u => {
  let r1 = 10, r2 = 15, n = 1.5, nm = 1, mode = 'd', step = 0, sweep = null, tm = 0; const ay = 165, X = 150, S = 5;
  const fOf = med => { const k = (n/med - 1)*(1/r1 + 1/r2); return Math.abs(k) < 1e-4 ? Infinity : 1/k; };
  const fm = v => isFinite(v) ? num(v) + ' cm' : '∞';
  function say() { badge(u, [`R₁ = <b>+${r1}</b>, R₂ = <b>−${r2}</b>`, `n = <b>${num(n, 2)}</b> in ${num(nm, 2)}`, hi(C.field, `f = <b>${fm(fOf(nm))}</b>`)]);
    u.out(`${M('{1|f} = (n_{21} − 1)({1|R_1} − {1|R_2})')}<br>1/f = (${num(n, 2)}/${num(nm, 2)} − 1)(1/${r1} + 1/${r2})<br>f = <b>${fm(fOf(nm))}</b><br>In air ${fm(fOf(1))} · in water ${fm(fOf(1.33))}`); }
  const pick = u.chips('Show', [['d','Derivation'], ['e','Try it']], mode, v => { mode = v; });
  const explore = () => { mode = 'e'; pick.set('e'); say(); };
  u.slider('Radius of first face, R₁', 5, 30, 1, r1, v => v + ' cm', v => { r1 = v; explore(); });
  u.slider('Radius of second face, R₂', 5, 30, 1, r2, v => v + ' cm', v => { r2 = v; explore(); });
  const sn = u.slider('Refractive index of lens', 1.47, 1.9, .01, n, v => v.toFixed(2), v => { n = v; explore(); });
  const med = u.seg('Lens is placed in', [['1','Air'], ['1.33','Water'], ['1.47','Liquid 1.47']], '1', v => { nm = +v; sweep = null; explore(); });
  u.btn('👻 Vanishing lens', () => { n = 1.47; nm = 1.47; sweep = null; sn.set(n); med.set('1.47'); explore(); u.narrate('case-vanish'); }, 'go'); say();
  u.derive('Lens maker', [
    ['First surface makes image I₁', '{n_2|v_1} − {n_1|u} = {n_2 − n_1|R_1}'],
    ['Second surface: I₁ is its object', '{n_1|v} − {n_2|v_1} = {n_1 − n_2|R_2}'],
    ['Add the two', '{n_1|v} − {n_1|u} = (n_2 − n_1)({1|R_1} − {1|R_2})'],
    ['Divide by n₁', '{1|v} − {1|u} = (n_{21} − 1)({1|R_1} − {1|R_2})'],
    ['Object at infinity, image at F', '{1|f} = (n_{21} − 1)({1|R_1} − {1|R_2})'],
    ['So for any object', '{1|v} − {1|u} = {1|f}']
  ], 'case-lensmakerD', i => { step = i; mode = 'd'; pick.set('d'); });
  return {
    height: 310, auto: false,
    zoom: () => mode === 'd' ? {at: [180, ay-20], scale: 2, title: 'Two surfaces, one after the other'} : {at: [isFinite(fOf(nm)) ? clamp(X + fOf(nm)*S, 150, 320) : X, ay], scale: 2, title: isFinite(fOf(nm)) ? 'Rays meet at the focus' : 'No bending: the lens vanishes'},
    draw(g, t) {
      tm = t; if (sweep !== null) { const k = Math.floor((t-sweep)/4) % 3, v = [1, 1.33, 1.47][k]; if (v !== nm) { nm = v; med.set(String(v)); say(); } }
      axisLine(g, ay);
      if (mode === 'd') {
        const O = [24, ay], I1 = [350, ay], I = [292, ay], N1 = [166, ay-48], N2x = 196, N2 = [N2x, N1[1] + (ay-N1[1])*(N2x-N1[0])/(I1[0]-N1[0])];
        g.save(); g.beginPath(); g.moveTo(180, ay-90); g.quadraticCurveTo(232, ay, 180, ay+90); g.quadraticCurveTo(128, ay, 180, ay-90); g.fillStyle = OP.glass; g.fill(); g.restore();
        const face = (side, on) => { g.save(); g.strokeStyle = on ? '#fff' : OP.edge; g.lineWidth = on ? 4 : 2; g.beginPath(); g.moveTo(180, ay-90); g.quadraticCurveTo(180 + side*52, ay, 180, ay+90); g.stroke(); g.restore(); };
        face(-1, step === 0 || step === 2); face(1, step === 1 || step === 2);
        if (step >= 4) { beam(g, [[6, N1[1]], N1, N2, I], OP.r1, t, {w:2.6}); point(g, I[0], ay, 'F', C.field); }
        else { beam(g, [O, N1, N2, I], OP.r1, t, {w:2.6}); point(g, O[0], ay, 'O', OP.obj); point(g, I[0], ay, 'I', OP.img); }
        if (step < 3) { beam(g, [N2, I1], OP.r2, null, {dash:[5,4], w:2}); point(g, I1[0], ay, 'I₁', OP.r2, -13); }
        txt(g, 'surface 1: R₁', 108, 62, C.ink, 12, 'center', 700); txt(g, 'surface 2: R₂', 262, 62, C.ink, 12, 'center', 700);
        txt(g, 'n₁', 90, 282, C.dim, 14, 'center', 700); txt(g, 'n₂', 180, 282, OP.edge, 14, 'center', 700); txt(g, 'n₁', 270, 282, C.dim, 14, 'center', 700);
        return;
      }
      const f = fOf(nm), same = !isFinite(f);
      if (nm > 1) { g.fillStyle = OP.water; g.fillRect(0, 26, 360, 270); txt(g, nm > 1.4 ? 'liquid n = 1.47' : 'water n = 1.33', 12, 244, C.ink, 12, 'left', 700); }
      const bulge = clamp(90*(1/r1 + 1/r2), 6, 34);
      lensShape(g, X, ay, 85, true, bulge, same ? 'rgba(111,200,255,.03)' : OP.glass, same ? 'rgba(143,211,255,.22)' : OP.edge);
      for (const dy of [-55, -28, 28, 55]) { const H = [X, ay+dy]; beam(g, [[6, ay+dy], H, same ? [356, ay+dy] : along(H, [X + f*S, ay], 500)], OP.r1, t); }
      if (!same && X + f*S < 356) { point(g, X + f*S, ay, 'F', C.field); dim(g, X, 268, X + f*S, 268, 'f', true); }
      else cap(g, same ? 'Same index: rays go straight' : `F is ${num(f, 0)} cm away, off the board`, 284, C.field, 13);
    },
    demo() { sweep = tm; mode = 'e'; pick.set('e'); n = 1.47; sn.set(n); say(); }
  };
};

// ---------- 9.5.2 images by lenses ----------
SIMS.lensimage = u => {
  let convex = true, xo = 60, sweep = null, tm = 0, drag = false; const xe = 180, ay = 172, S = 5;
  const pick = u.chips('Lens', [['c','Convex'], ['x','Concave']], 'c', v => { convex = v === 'c'; });
  const pre = u.seg('Put the object', [['28','Beyond 2F'], ['60','At 2F'], ['90','F to 2F'], ['148','Inside F']], '60', v => { xo = +v; sweep = null; });
  const move = x => { xo = clamp(x, 10, xe-10); sweep = null; pre.set(''); };
  u.out('Drag the object. Yellow ray: parallel to the axis. Violet ray: through the optical centre. Blue ray: through the first focus.');
  return {
    height: 330, touch: 'pan-y',
    down(x) { drag = true; move(x); }, move(x) { if (drag) move(x); }, up() { drag = false; },
    zoom() { const f = convex ? 60 : -60, uu = xo-xe, v = 1/(1/f + 1/uu); return {at: [clamp(xe+v, 70, 320), ay], scale: 1.9, title: v > 0 ? 'Rays meet: real image' : 'Virtual image, same side as object'}; },
    draw(g, t) {
      tm = t; if (sweep !== null) xo = swing(20, 158, t-sweep, .4);
      const f = convex ? 60 : -60, uu = xo - xe;
      axisLine(g, ay); lensShape(g, xe, ay, 90, convex);
      const r = imaging(g, t, {mirror:false, xe, ay, f, u:uu, h:38, half:90, oLabel:'object', iLabel:'image'});
      point(g, xe, ay, 'O'); point(g, xe-60, ay, 'F₁', C.field); point(g, xe+60, ay, 'F₂', C.field); point(g, xe-120, ay, '2F', C.surf); point(g, xe+120, ay, '2F', C.surf);
      cap(g, nature(r), 312, r.real ? OP.obj : OP.img);
      badge(u, [`u = <b>${num(uu/S)} cm</b>`, `v = <b>${r.far ? '∞' : signed(r.v/S) + ' cm'}</b>`, `m = <b>${r.far ? '∞' : signed(r.m, 2)}</b>`, `f = ${signed(f/S, 0)} cm`]);
    },
    demo() { convex = true; pick.set('c'); pre.set(''); sweep = tm; }
  };
};

// ---------- 9.5.3 power ----------
SIMS.power = u => {
  let convex = true, f = 25, sweep = null, tm = 0; const X = 130, ay = 165, S = 4;
  function say() { const P = (convex ? 100 : -100)/f, sf = convex ? f : -f;
    badge(u, [`f = <b>${signed(sf, 0)} cm</b>`, hi(C.field, `P = <b>${signed(P, 2)} D</b>`)]);
    u.out(`${M('P = {1|f}')} with f in metres<br>P = 1 / (${signed(sf/100, 2)} m) = <b>${signed(P, 2)} D</b><br>A ray ${num(40/S, 0)} cm from the centre turns by ${num(Math.atan(40/S/f)/RAD)}°.`); }
  const pick = u.chips('Lens', [['c','Convex'], ['x','Concave']], 'c', v => { convex = v === 'c'; say(); });
  const s = u.slider('Focal length (size)', 10, 50, 1, f, v => v + ' cm', v => { f = v; sweep = null; say(); }); say();
  return {
    height: 320,
    zoom: () => ({at: [convex ? clamp(X + f*S, X, 300) : clamp(X - f*S, 40, X), ay], scale: 2, title: convex ? 'Converging: power is positive' : 'Diverging: power is negative'}),
    draw(g, t) {
      tm = t; if (sweep !== null) { f = Math.round(swing(50, 12, t-sweep, .5)); s.set(f); say(); }
      const F = X + (convex ? 1 : -1)*f*S;
      axisLine(g, ay); lensShape(g, X, ay, 95, convex, clamp(500/f, 10, 32));
      for (const dy of [-70, -40, 40, 70]) { const H = [X, ay+dy]; beam(g, [[6, ay+dy], H, convex ? along(H, [F, ay]) : along([F, ay], H)], OP.r1, t); if (!convex) beam(g, [H, [F, ay]], OP.r1, null, {dash:[4,4], a:.7}); }
      if (F > 6 && F < 354) point(g, F, ay, 'F', C.field);
      if (F > -20 && F < 380) dim(g, Math.max(4, Math.min(X, F)), 285, Math.min(356, Math.max(X, F)), 285, `f = ${f} cm`, true);
      cap(g, `Power ${signed((convex ? 100 : -100)/f, 2)} D`, 24, C.field);
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.5.4 lenses in contact ----------
SIMS.combo = u => {
  let p1 = 4, p2 = 2, mode = 'two', step = 0, sweep = null, tm = 0; const X = 120, ay = 165, S = 4;
  const fm = p => Math.abs(p) < .01 ? '∞' : signed(100/p) + ' cm';
  function say() {
    if (mode === 'three') { badge(u, ['f₁ = +10, f₂ = −10', 'f₃ = +30 cm', hi(OP.img, '<b>v₃ = +30 cm</b>')]);
      u.out('<b>Three lenses, 5 cm and 10 cm apart. Object 30 cm before the first.</b><br>Lens 1: 1/v₁ = 1/10 − 1/30, v₁ = +15 cm<br>Lens 2: u₂ = +10 cm, 1/v₂ = −1/10 + 1/10, v₂ = ∞<br>Lens 3: u₃ = ∞, v₃ = <b>+30 cm</b>'); return; }
    const P = p1+p2;
    badge(u, [`P₁ = ${signed(p1)} D`, `P₂ = ${signed(p2)} D`, hi(C.field, `P = <b>${signed(P)} D</b>`), `f = <b>${fm(P)}</b>`]);
    u.out(`${M('{1|f} = {1|f_1} + {1|f_2}')}<br>f₁ = ${fm(p1)}, f₂ = ${fm(p2)}<br>P = P₁ + P₂ = <b>${signed(P)} D</b>, so f = <b>${fm(P)}</b>`);
  }
  const s1 = u.slider('Power of first lens', -6, 6, .5, p1, v => signed(v) + ' D', v => { p1 = v; mode = 'two'; sweep = null; say(); });
  const s2 = u.slider('Power of second lens', -6, 6, .5, p2, v => signed(v) + ' D', v => { p2 = v; mode = 'two'; sweep = null; say(); });
  u.btn('▶ Three lens numerical', () => { mode = 'three'; sweep = null; say(); u.narrate('case-three'); }, 'go');
  u.btn('↺ Two lenses', () => { mode = 'two'; say(); }, 'reset'); say();
  u.derive('Lenses in contact', [
    ['The first lens alone', '{1|v_1} − {1|u} = {1|f_1}'],
    ['I₁ is the virtual object of lens 2', '{1|v} − {1|v_1} = {1|f_2}'],
    ['Add the two', '{1|v} − {1|u} = {1|f_1} + {1|f_2}'],
    ['One equivalent lens', '{1|f} = {1|f_1} + {1|f_2}'],
    ['In power and magnification', 'P = P_1 + P_2,  m = m_1 × m_2']
  ], 'case-comboD', i => { step = i; });
  const shape = (g, x, p) => { if (Math.abs(p) < .01) polygon(g, [[x-4, ay-80], [x+4, ay-80], [x+4, ay+80], [x-4, ay+80]]); else lensShape(g, x, ay, 80, p > 0, 5 + Math.abs(p)*2.4); };
  return {
    height: 310, auto: false,
    zoom: () => mode === 'three' ? {at: [190, ay], scale: 1.8, title: 'Parallel between lenses 2 and 3'} : {at: [p1+p2 > .4 ? clamp(X + 400/(p1+p2), 160, 320) : X, ay], scale: 2, title: 'Powers add up'},
    draw(g, t) {
      tm = t; if (sweep !== null) { const v = Math.round(swing(3, -6, t-sweep, .45)*2)/2; if (v !== p2) { p2 = v; s2.set(v); say(); } }
      axisLine(g, ay);
      if (mode === 'three') {
        const L1 = 150, L2 = 172, L3 = 216, O = [18, ay], I = [348, ay];
        lensShape(g, L1, ay, 70, true, 9); lensShape(g, L2, ay, 70, false, 9); lensShape(g, L3, ay, 70, true, 5);
        for (const k of [-1, 1]) { beam(g, [O, [L1, ay+40*k], [L2, ay+26.7*k], [L3, ay+26.7*k], I], OP.r1, t); beam(g, [[L2, ay+26.7*k], [L1+66, ay]], OP.r2, null, {dash:[4,4], a:.7}); }
        point(g, O[0], ay, 'O', OP.obj); point(g, I[0], ay, 'I', OP.img); point(g, L1+66, ay, 'I₁', OP.r2, -12);
        txt(g, '+10', L1-6, 82, C.ink, 12, 'center', 700); txt(g, '−10', L2+6, 68, C.ink, 12, 'center', 700); txt(g, '+30', L3+8, 82, C.ink, 12, 'center', 700);
        dim(g, O[0], 258, L1, 258, '30 cm', false); dim(g, L3, 258, I[0], 258, '30 cm', true); dim(g, L1, 286, L2, 286, '5', false); dim(g, L2, 286, L3, 286, '10', false);
        return;
      }
      const P = p1+p2, F = X + 100/P*S;
      shape(g, X-7, p1); shape(g, X+9, p2);
      for (const dy of [-55, -28, 28, 55]) {
        const H = [X, ay+dy], E = Math.abs(P) < .01 ? [356, ay+dy] : P > 0 ? along(H, [F, ay]) : along([F, ay], H);
        beam(g, [[6, ay+dy], H, E], OP.r1, t);
        if (P < -.01) beam(g, [H, [F, ay]], OP.r1, null, {dash:[4,4], a:.6});
        if (step < 2 && Math.abs(p1) > .01 && Math.abs(dy) > 40) beam(g, [H, p1 > 0 ? along(H, [X + 100/p1*S, ay]) : along([X + 100/p1*S, ay], H)], OP.r2, null, {dash:[3,5], a:.8});
      }
      if (Math.abs(P) > .01 && F > 4 && F < 356) { point(g, F, ay, 'F', C.field); dim(g, Math.min(X, F), 268, Math.max(X, F), 268, 'f', true); }
      txt(g, 'lens 1', X-34, 62, C.ink, 12, 'center', 700); txt(g, 'lens 2', X+38, 62, C.ink, 12, 'center', 700);
      if (Math.abs(P) < .01) cap(g, 'Powers cancel: rays go straight', 292, C.field, 13);
    },
    demo() { mode = 'two'; p1 = 4; s1.set(p1); sweep = tm; say(); }
  };
};

// ---------- 9.6 prism ----------
SIMS.prism = u => {
  let A = 60, n = 1.5, i = 60, step = 0, sweep = null, tm = 0, drag = false; const top = 52, base = 210, X = 180;
  const at = (a, mu = n, ang = A) => { const r1 = Math.asin(Math.sin(a*RAD)/mu)/RAD, r2 = ang - r1, s = mu*Math.sin(r2*RAD); if (s > 1 || s < -1) return null; const e = Math.asin(s)/RAD; return {r1, r2, e, d: a + e - ang}; };
  const Dm = () => { const s = n*Math.sin(A*RAD/2); return s < 1 ? 2*Math.asin(s)/RAD - A : null; };
  const lowest = () => { let a = 0; while (a < 89 && !at(a)) a++; return a; };
  function say() { const r = at(i), m = Dm();
    badge(u, [`i = <b>${Math.round(i)}°</b>`, r ? `e = <b>${num(r.e)}°</b>` : '<b>TIR inside</b>', r ? hi(C.field, `δ = <b>${num(r.d)}°</b>`) : '', m === null ? '' : `D<sub>m</sub> = <b>${num(m)}°</b>`].filter(Boolean));
    u.out((r ? `r₁ = ${num(r.r1)}°, r₂ = ${num(r.r2)}°, r₁ + r₂ = <b>${A}° = A</b><br>δ = i + e − A = <b>${num(r.d)}°</b><br>` : 'No emergent ray: total internal reflection at the second face. Increase i.<br>') + (m === null ? '' : `${M('n_{21} = {sin((A + D_m)/2)|sin(A/2)}')} = <b>${num(Math.sin((A+m)/2*RAD)/Math.sin(A/2*RAD), 2)}</b>`)); }
  const si = u.slider('Angle of incidence', 25, 85, 1, i, v => v + '°', v => { i = v; sweep = null; say(); });
  u.slider('Angle of prism A', 30, 60, 1, A, v => v + '°', v => { A = v; say(); });
  u.seg('Prism material', [['1.33','Water 1.33'], ['1.5','Glass 1.5'], ['1.62','Flint 1.62']], '1.5', v => { n = +v; say(); });
  u.btn('◎ Minimum deviation', () => { const m = Dm(); if (m === null) return; sweep = null; i = (A+m)/2; si.set(Math.round(i)); say(); }, 'go'); say();
  u.derive('Prism formula', [
    ['Quadrilateral AQNR', 'A + ∠QNR = 180°'],
    ['Triangle QNR', 'r_1 + r_2 + ∠QNR = 180°'],
    ['Compare the two', 'r_1 + r_2 = A'],
    ['Add the turns at Q and R', 'δ = (i − r_1) + (e − r_2) = i + e − A'],
    ['At minimum deviation', 'i = e,  r_1 = r_2 = {A|2}'],
    ['So', 'i = {A + D_m|2}'],
    ['Snell’s law', 'n_{21} = {sin((A + D_m)/2)|sin(A/2)}'],
    ['Thin prism', 'D_m = (n_{21} − 1)A']
  ], 'case-prismD', k => { step = k; if (k >= 4 && k <= 6 && Dm() !== null) { sweep = null; i = (A + Dm())/2; si.set(Math.round(i)); say(); } });
  return {
    height: 390, auto: false,
    zoom: () => ({at: [X, 130], scale: 1.9, title: 'r₁ + r₂ = A', sub: Math.abs(i - (at(i)?.e ?? 99)) < 1.5 ? 'minimum deviation: ray parallel to base' : ''}),
    draw(g, t) {
      tm = t; if (sweep !== null) { i = swing(Math.max(25, lowest()+1), 85, t-sweep, .45); si.set(Math.round(i)); say(); }
      const half = (base-top)*Math.tan(A/2*RAD), T0 = [X, top], BL = [X-half, base], BR = [X+half, base];
      const Q = [(T0[0]+BL[0])/2, (T0[1]+BL[1])/2], dirA = (A/2 - i)*RAD, d = [Math.cos(dirA), Math.sin(dirA)];
      polygon(g, [T0, BR, BL]); txt(g, 'A', X, top-11, C.ink, 14, 'center', 700); arcAng(g, X, top, 22, Math.PI/2 - A/2*RAD, Math.PI/2 + A/2*RAD, '', C.ink);
      const start = [Q[0] - d[0]*130, Q[1] - d[1]*130], path = traceGlass([T0, BR, BL], n, start, d), r = at(i);
      beam(g, r ? path.pts.slice(0, 4) : path.pts.slice(0, 5), OP.r1, t, {w:2.8});
      const R = path.pts[2];
      const n1 = [Math.cos(A/2*RAD), Math.sin(A/2*RAD)], n2 = [-n1[0], n1[1]];
      if (r && R) {
        const den = n1[0]*n2[1] - n1[1]*n2[0], k = ((R[0]-Q[0])*n2[1] - (R[1]-Q[1])*n2[0])/den, N = [Q[0] + n1[0]*k, Q[1] + n1[1]*k];
        for (const [P, v] of [[Q, n1], [R, n2]]) ln(g, P[0] - v[0]*38, P[1] - v[1]*38, N[0], N[1], C.dim, 1.2, [5,4]);
        point(g, Q[0], Q[1], 'Q', C.ink, -13); point(g, R[0], R[1], 'R', C.ink, -13); point(g, N[0], N[1], 'N', C.surf);
        const e = path.out, cross = d[0]*e[1] - d[1]*e[0];
        if (Math.abs(cross) > .02) { const s = ((R[0]-Q[0])*e[1] - (R[1]-Q[1])*e[0])/cross, K = [Q[0] + d[0]*s, Q[1] + d[1]*s];
          beam(g, [Q, [K[0] + d[0]*80, K[1] + d[1]*80]], '#fff', null, {dash:[4,5], w:1.2}); beam(g, [R, K], '#fff', null, {dash:[4,5], w:1.2});
          faded(g, step === 3 || sweep !== null, () => arcAng(g, K[0], K[1], 30, Math.atan2(d[1], d[0]), Math.atan2(e[1], e[0]), 'δ', C.field)); }
      }
      // graph of deviation against angle of incidence
      const gx = a => 44 + (a-20)/70*296, pts = []; for (let a = 20; a <= 90; a++) { const q = at(a); if (q) pts.push([a, q.d]); }
      if (!pts.length) return;
      const ds = pts.map(p => p[1]), lo = Math.min(...ds) - 3, hiD = Math.max(...ds) + 3, gy = v => 368 - (v-lo)/(hiD-lo)*110;
      ln(g, 44, 250, 44, 370, C.dim, 1.2); ln(g, 44, 370, 346, 370, C.dim, 1.2); txt(g, 'δ', 30, 258, C.field, 14, 'center', 700); txt(g, 'angle of incidence i →', 270, 382, C.dim, 11);
      g.save(); g.strokeStyle = C.field; g.lineWidth = 2.5; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(gx(p[0]), gy(p[1])) : g.moveTo(gx(p[0]), gy(p[1]))); g.stroke(); g.restore();
      const m = Dm(); if (m !== null) { const im = (A+m)/2; ln(g, 44, gy(m), gx(im), gy(m), C.dim, 1, [3,4]); ln(g, gx(im), gy(m), gx(im), 370, C.dim, 1, [3,4]); txt(g, 'Dm', 24, gy(m), C.force, 12, 'center', 700); dot(g, gx(im), gy(m), 4, C.force); }
      if (r) dot(g, gx(i), gy(r.d), 6 + Math.sin(t*5), '#fff');
    },
    demo() { sweep = tm; }
  };
};

// ---------- 9.7.1 simple microscope ----------
SIMS.simplemic = u => {
  let near = true, f = 5, sweep = null, tm = 0; const X = 262, ay = 210, S = 8, H = 16;
  const uOf = () => near ? 1/(-1/25 - 1/f) : -f;
  function say() { const m = near ? 1 + 25/f : 25/f;
    badge(u, [`f = <b>${num(f)} cm</b>`, `u = <b>${num(uOf())} cm</b>`, hi(C.field, `m = <b>${num(m)}</b>`)]);
    u.out(near ? `${M('m = 1 + {D|f}')} = 1 + 25/${num(f)} = <b>${num(m)}</b><br>Image at the near point, 25 cm away. The eye works hardest.` : `${M('m = {D|f}')} = 25/${num(f)} = <b>${num(m)}</b><br>Object at the focus, image at infinity. The eye is relaxed.`); }
  const pick = u.chips('Image at', [['n','Near point'], ['i','Infinity']], 'n', v => { near = v === 'n'; say(); });
  const s = u.slider('Focal length of lens', 5, 10, .5, f, v => v + ' cm', v => { f = v; sweep = null; say(); }); say();
  return {
    height: 320,
    zoom: () => ({at: near ? [110, ay-60] : [X-30, ay-20], scale: 1.8, title: near ? 'A big, erect, virtual image' : 'Parallel rays: image at infinity'}),
    draw(g, t) {
      tm = t; if (sweep !== null) { f = Math.round(swing(10, 5, t-sweep, .5)*2)/2; s.set(f); say(); }
      const uu = uOf()*S, xo = X+uu;
      axisLine(g, ay); lensShape(g, X, ay, 100, true, 100/f);
      if (near) imaging(g, t, {mirror:false, xe:X, ay, f:f*S, u:uu, h:H, half:100, rays:[1,3], oLabel:'object', iLabel:'image'});
      else {
        const dir = [X-xo, H], T0 = [xo, ay-H];
        for (const h of [H, 0]) { const P = [X, ay-h], E = [P[0] + dir[0]*3, P[1] + dir[1]*3]; beam(g, [T0, P, E], h ? OP.r1 : OP.r3, t); beam(g, [P, [P[0] - dir[0]*8, P[1] - dir[1]*8]], h ? OP.r1 : OP.r3, null, {dash:[5,4], a:.6}); }
        stick(g, xo, ay, H, OP.obj, 'object'); txt(g, 'image at infinity ←', 70, 40, OP.img, 12, 'center', 700);
      }
      point(g, X - f*S, ay, 'F', C.field); point(g, X + f*S, ay, 'F', C.field);
      ell(g, X+66, ay, 12, 20, C.ink, 2); dot(g, X+62, ay, 6, C.ink); txt(g, 'eye', X+68, ay+34, C.dim, 11);
      if (near) dim(g, X-200, 292, X, 292, 'D = 25 cm', true);
    },
    demo() { near = true; pick.set('n'); sweep = tm; }
  };
};

// ---------- 9.7.1 compound microscope ----------
SIMS.compound = u => {
  let near = false, fo = 1, fe = 2, L = 20, step = 0, tm = 0, t0 = null; const Xo = 80, Xe = 265, ay = 165;
  function say() { const mo = L/fo, me = (near ? 1 : 0) + 25/fe;
    badge(u, [`m<sub>o</sub> = <b>${num(mo)}</b>`, `m<sub>e</sub> = <b>${num(me)}</b>`, hi(C.field, `m = <b>${Math.round(mo*me)}</b>`)]);
    u.out(`${M('m = m_o × m_e')}<br>m<sub>o</sub> = L / f<sub>o</sub> = ${L}/${fo} = ${num(mo)}<br>m<sub>e</sub> = ${near ? '1 + D/f<sub>e</sub> = 1 + 25/' + fe : 'D / f<sub>e</sub> = 25/' + fe} = ${num(me)}<br>m = <b>${Math.round(mo*me)}</b>`); }
  const pick = u.chips('Final image', [['i','Infinity'], ['n','Near point']], 'i', v => { near = v === 'n'; t0 = null; say(); });
  u.slider('Focal length of objective', .5, 2, .25, fo, v => v + ' cm', v => { fo = v; say(); });
  u.slider('Focal length of eyepiece', 1, 5, .5, fe, v => v + ' cm', v => { fe = v; say(); });
  u.slider('Tube length L', 10, 30, 1, L, v => v + ' cm', v => { L = v; say(); });
  u.btn('▶ Send the light', () => { t0 = null; }, 'go'); say();
  u.derive('Magnification', [
    ['Objective: similar triangles', 'm_o = {h′|h} = {L|f_o}'],
    ['Eyepiece works as a simple microscope', 'm_e = 1 + {D|f_e}  "  or  "  {D|f_e}'],
    ['Multiply them', 'm = m_o × m_e'],
    ['Final image at infinity', 'm = {L|f_o} × {D|f_e}']
  ], 'case-compoundD', i => { step = i; });
  return {
    height: 320, auto: false,
    zoom: () => ({at: [near ? 220 : 215, ay+22], scale: 2, title: 'Real image made by the objective', sub: 'the eyepiece magnifies it again'}),
    draw(g, t) {
      tm = t; if (t0 === null) t0 = t; const upto = u.still ? 1e4 : (t-t0)*190;
      const xo = 50, h = 11, feu = near ? 60 : 45, xi = near ? 225 : Xe-feu, v = xi - Xo, s = Xo - xo, fou = 1/(1/v + 1/s), hi2 = h*v/s, I = [xi, ay+hi2], T0 = [xo, ay-h];
      axisLine(g, ay); lensShape(g, Xo, ay, 60, true, 13); lensShape(g, Xe, ay, 100, true, near ? 10 : 13);
      // direction of the rays after the eyepiece
      let virt = null; if (near) { const ve = 1/(1/feu + 1/(xi-Xe)); virt = [Xe+ve, ay + hi2*ve/(xi-Xe)]; }
      for (const [H, col] of [[[Xo, ay-h], OP.r1], [[Xo, ay], OP.r3]]) {
        const k = (Xe-H[0])/(I[0]-H[0]), P = [Xe, H[1] + (I[1]-H[1])*k];
        const E = near ? along(virt, P, Math.hypot(P[0]-virt[0], P[1]-virt[1]) + 110) : along(P, [P[0] + Xe-I[0], P[1] + ay-I[1]], 130);
        beam(g, [T0, H, I, P, E], col, t, {upto});
        if (upto > 300) beam(g, [P, near ? virt : [P[0] - (Xe-I[0])*3.4, P[1] - (ay-I[1])*3.4]], col, null, {dash:[4,4], a:.55});
      }
      stick(g, xo, ay, h, OP.obj, 'object');
      if (upto > 150) stick(g, xi, ay, -hi2, OP.r2, 'image 1');
      if (near && upto > 330) stick(g, virt[0], ay, ay-virt[1], OP.img, 'final', true);
      else if (upto > 330) txt(g, 'final image at infinity ↙', 100, 292, OP.img, 12, 'center', 700);
      point(g, Xo+fou, ay, 'Fo', C.field, -12); if (!near) point(g, Xe-feu, ay, 'Fe', C.field, -12);
      txt(g, 'objective', Xo, 92, C.ink, 12, 'center', 700); txt(g, 'eyepiece', Xe, 52, C.ink, 12, 'center', 700);
      dim(g, Xo+fou, 66, Xe-feu, 66, 'L', step === 0 || step === 3); txt(g, 'not to scale', 346, 310, C.dim, 10, 'right');
    },
    demo() { t0 = null; }
  };
};

// ---------- 9.7.2 refracting telescope ----------
SIMS.telescope = u => {
  let fo = 100, fe = 5, step = 0, tm = 0, t0 = null; const Xo = 56, ay = 160, al = 7*RAD;
  function say() { badge(u, [`f<sub>o</sub> = <b>${fo} cm</b>`, `f<sub>e</sub> = <b>${fe} cm</b>`, hi(C.field, `m = <b>${num(fo/fe)}</b>`), `length = <b>${fo+fe} cm</b>`]);
    u.out(`${M('m = {f_o|f_e}')} = ${fo}/${fe} = <b>${num(fo/fe)}</b><br>Tube length = f<sub>o</sub> + f<sub>e</sub> = <b>${fo+fe} cm</b><br>A large objective collects more light and shows finer detail.`); }
  u.slider('Focal length of objective', 60, 200, 5, fo, v => v + ' cm', v => { fo = v; say(); });
  u.slider('Focal length of eyepiece', 1, 20, 1, fe, v => v + ' cm', v => { fe = v; say(); });
  u.btn('▶ Light from a star', () => { t0 = null; }, 'go'); say();
  u.derive('Magnifying power', [
    ['Angle of the distant object', 'α ≈ {h|f_o}'],
    ['Angle seen through the eyepiece', 'β ≈ {h|f_e}'],
    ['Magnifying power', 'm = {β|α} = {f_o|f_e}'],
    ['Distance between the lenses', 'L = f_o + f_e']
  ], 'case-telescopeD', i => { step = i; });
  return {
    height: 310, auto: false,
    zoom: () => ({at: [Xo + 150 + (fo-100)*.6, ay+18], scale: 2.1, title: 'The two focal points meet', sub: 'the image forms right there'}),
    draw(g, t) {
      tm = t; if (t0 === null) t0 = t; const upto = u.still ? 1e4 : (t-t0)*200;
      const Fo = 150 + (fo-100)*.6, Fe = 24 + fe*2.6, xf = Xo+Fo, Xe = xf+Fe, I = [xf, ay + Fo*Math.tan(al)];
      axisLine(g, ay); lensShape(g, Xo, ay, 80, true, 10); lensShape(g, Xe, ay, 78, true, clamp(220/Fe, 7, 17));
      for (const dy of [-34, 0, 34]) {
        const H = [Xo, ay+dy], S0 = [Xo - 56, ay + dy - 56*Math.tan(al)], k = (Xe-Xo)/(I[0]-Xo), P = [Xe, H[1] + (I[1]-H[1])*k];
        beam(g, [S0, H, I, P, along(P, [P[0] + Fe, P[1] + ay - I[1]], 100)], dy === 0 ? OP.r3 : OP.r1, t, {upto});
      }
      if (upto > 250) stick(g, xf, ay, ay - I[1], OP.img, 'h');
      arcAng(g, Xo, ay, 38, 0, al, 'α', C.field, 12); ln(g, Xo, ay, Xo+60, ay + 60*Math.tan(al), C.field, 1, [3,4]);
      const be = Math.atan2(I[1]-ay, Fe); ln(g, Xe, ay, Xe + 40*Math.cos(be), ay - 40*Math.sin(be), C.field, 1, [3,4]); arcAng(g, Xe, ay, 20, 0, -be, 'β', C.field, 12);
      point(g, xf, ay, 'F', C.field, -12);
      dim(g, Xo, 270, xf, 270, 'f_o'.replace('_o', 'o'), step !== 1); dim(g, xf, 270, Xe, 270, 'fe', step >= 1);
      txt(g, 'objective', Xo, 66, C.ink, 12, 'center', 700); txt(g, 'eyepiece', Math.min(Xe, 322), 66, C.ink, 12, 'center', 700);
    },
    demo() { t0 = null; }
  };
};

// ---------- 9.7.2 reflecting telescope ----------
SIMS.reflector = u => {
  let tm = 0, t0 = null; const ay = 165, P = 292, F1 = 92, Xs = 138, F2 = 314, Xe = 332;
  badge(u, ['<b>Cassegrain</b>', 'no colour fringes']);
  u.out('<b>Why mirrors?</b><br>No chromatic aberration. A parabolic mirror removes spherical aberration. A mirror can be supported from behind, so it can be very large.');
  u.btn('▶ Follow the light', () => { t0 = null; }, 'go');
  return {
    height: 320,
    zoom: () => ({at: [Xs+14, ay], scale: 2, title: 'The small convex mirror turns the light', sub: 'back through the hole'}),
    draw(g, t) {
      tm = t; if (t0 === null) t0 = t; const upto = u.still ? 1e4 : (t-t0)*230;
      axisLine(g, ay);
      const px = dy => P - dy*dy/(4*(P-F1));
      for (const dy of [-96, -66, 66, 96]) {
        const H = [px(dy), ay+dy], Sx = [Xs, ay + dy*(Xs-F1)/(H[0]-F1)], E = [Xe, ay - (Sx[1]-ay)*(Xe-F2)/(F2-Xs)];
        beam(g, [[6, ay+dy], H, Sx, [F2, ay], E, [356, E[1]]], OP.r1, t, {upto});
        if (upto > 400) beam(g, [Sx, [F1, ay]], OP.r1, null, {dash:[3,5], a:.45});
      }
      for (const [a, b] of [[-112, -15], [15, 112]]) { g.save(); g.strokeStyle = OP.mir; g.lineWidth = 4; g.beginPath(); for (let k = 0; k <= 20; k++) { const dy = a + (b-a)*k/20; k ? g.lineTo(px(dy), ay+dy) : g.moveTo(px(dy), ay+dy); } g.stroke(); g.restore(); for (let dy = a; dy <= b; dy += 10) ln(g, px(dy), ay+dy, px(dy)+9, ay+dy-6, 'rgba(219,234,255,.45)', 1.3); }
      ell(g, Xs+34, ay, 36, 44, OP.mir, 4, 0, Math.PI-.6, Math.PI+.6);
      lensShape(g, Xe, ay, 20, true, 7);
      point(g, F1, ay, 'F', C.field); txt(g, 'convex secondary', Xs+8, ay-48, C.ink, 12, 'center', 700); txt(g, 'concave primary', P-26, 28, C.ink, 12, 'center', 700); txt(g, 'eyepiece', Xe, ay+38, C.ink, 12, 'center', 700);
      txt(g, 'light from a star →', 66, 40, C.field, 12, 'center', 700);
    },
    demo() { t0 = null; }
  };
};
