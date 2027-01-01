// Small notation to MathML: {top|bottom} is a stacked fraction, ^ _ scripts, √{..}, "words"
function M(src, block) {
  let i = 0;
  const wrap = a => a.length === 1 ? a[0] : `<mrow>${a.join('')}</mrow>`;
  const seq = stop => { const out = []; while (i < src.length && !stop.includes(src[i])) { const a = scripted(); if (a) out.push(a); } return wrap(out); };
  function atom() {
    const c = src[i];
    if (c === '{') { i++; const a = seq('|}'); if (src[i] === '|') { i++; const b = seq('}'); i++; return `<mfrac>${a}${b}</mfrac>`; } i++; return a; }
    if (c === '√') { i++; return `<msqrt>${atom()}</msqrt>`; }
    if (c === '"') { const j = src.indexOf('"', i+1), s = src.slice(i+1, j); i = j+1; return `<mtext>${s.replace(/ /g, '&#160;')}</mtext>`; }
    if (c === ' ') { i++; return ''; }
    if (c === ',') { i++; return '<mrow><mo>,</mo><mspace width="0.6em"></mspace></mrow>'; }
    let m = /^\d+(\.\d+)?/.exec(src.slice(i)); if (m) { i += m[0].length; return `<mn>${m[0]}</mn>`; }
    m = /^(cos|sin)/.exec(src.slice(i)); if (m) { i += 3; return `<mrow><mi>${m[0]}</mi><mspace width="0.17em"></mspace></mrow>`; }
    i++;
    if (/\p{L}/u.test(c)) { if (src[i] === '\u20D7') { i++; return `<mover accent="true"><mi>${c}</mi><mo>→</mo></mover>`; } return `<mi>${c}</mi>`; }
    return `<mo>${c === '<' ? '&lt;' : c === '>' ? '&gt;' : c}</mo>`;
  }
  function scripted() {
    const base = atom(); let sub = null, sup = null;
    while (src[i] === '^' || src[i] === '_') { const k = src[i++], a = atom(); if (k === '^') sup = a; else sub = a; }
    return sub && sup ? `<msubsup>${base}${sub}${sup}</msubsup>` : sup ? `<msup>${base}${sup}</msup>` : sub ? `<msub>${base}${sub}</msub>` : base;
  }
  return `<math${block ? ' display="block"' : ''}>${seq('')}</math>`;
}
const rich = s => s.replace(/\$([^$]+)\$/g, (_, m) => M(m));
