// The Lantern of Wenlow: scene artwork (all original, drawn with animated SVG shapes)
'use strict';
const W = 400, H = 250;
const r = (x, y, w, h, f, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
const p = (d, f, ex = '') => `<path d="${d}" fill="${f}" ${ex}/>`;
const c = (x, y, R, f, ex = '') => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${ex}/>`;
const el = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`;
const ln = (x1, y1, x2, y2, s, w = 1, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" ${ex}/>`;

// ---- animation helpers (SVG SMIL, cheap on phones) ----
let AN = 0;
const beg = () => `${((AN++ * 0.61) % 4).toFixed(2)}s`;
const an = (attr, values, dur, ex = '') => `<animate attributeName="${attr}" values="${values}" dur="${dur}s" repeatCount="indefinite" ${ex}/>`;
const anT = (type, values, dur, ex = '') => `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}s" repeatCount="indefinite" ${ex}/>`;
const anT1 = (type, values, dur, ex = '') => `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}s" fill="freeze" ${ex}/>`;
const once = (attr, from, to, dur, delay = 0) => `<animate attributeName="${attr}" from="${from}" to="${to}" dur="${dur}s" begin="${delay}s" fill="freeze"/>`;

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lgrad(id, stops, x2 = 0, y2 = 1) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, col, op]) => `<stop offset="${o}" stop-color="${col}"${op !== undefined ? ` stop-opacity="${op}"` : ''}/>`).join('')}</linearGradient></defs>`;
}
function rgrad(id, inner, outer, op = 0) {
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${inner}"/><stop offset="1" stop-color="${outer}" stop-opacity="${op}"/></radialGradient></defs>`;
}
function sky(id, top, bot, mid) { return lgrad(id, mid ? [[0, top], [.55, mid], [1, bot]] : [[0, top], [1, bot]]) + r(0, 0, W, H, `url(#${id})`); }
function sunGlow(x, y, R, col) { const id = 'sg' + (AN++); return rgrad(id, col, col) + c(x, y, R, `url(#${id})`, 'opacity=".55"'); }

function hills(y, col, amp, seed, freq = 1) {
  const R = rng(seed); const ph = R() * 6; const ph2 = R() * 6;
  let d = `M0,${H} L0,${y}`;
  for (let x = 0; x <= W; x += 10) d += ` L${x},${(y + Math.sin(x / 60 * freq + ph) * amp + Math.sin(x / 23 * freq + ph2) * amp * .3).toFixed(1)}`;
  return p(d + ` L${W},${H}Z`, col);
}
function stars(n, seed, maxY = 120) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const op = (R() * .7 + .3).toFixed(2), tw = R() < .35;
    s += c((R() * W).toFixed(1), (R() * maxY).toFixed(1), (R() * 1 + .3).toFixed(2), '#fff', `opacity="${op}"`).replace('/>', tw ? `>${an('opacity', `${op};.1;${op}`, (2 + R() * 3).toFixed(1), `begin="${beg()}"`)}</circle>` : '/>');
  }
  return s;
}
function cloud(x, y, s = 1, col = '#ffffff', o = .85, drift = 40) {
  return `<g opacity="${o}"><g>${anT('translate', `0 0;${drift} 0;0 0`, (50 + drift).toFixed(0))}<g transform="translate(${x} ${y}) scale(${s})">${el(0, 0, 22, 8, col)}${el(-14, 2, 14, 6, col)}${el(14, 1, 16, 7, col)}${el(-4, -5, 12, 7, col)}${el(0, 4, 26, 4, '#000', 'opacity=".05"')}</g></g></g>`;
}
function birds(seed, n = 3, y0 = 30) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const y = y0 + R() * 40, dur = (22 + R() * 14).toFixed(1), b = (R() * 20).toFixed(1);
    s += `<g>${anT('translate', `-30 ${y};430 ${y - 15}`, dur, `begin="-${b}s"`)}<g>${anT('scale', '1 1;1 -.5;1 1', (.4 + R() * .2).toFixed(2))}${p('M-5,0 Q-2.5,-3 0,0 Q2.5,-3 5,0', 'none', 'stroke="#2a2a33" stroke-width="1.1"')}</g></g>`;
  }
  return s;
}
function mist(y, n, seed, col = '#e8ecf2', op = .35) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) { const x = R() * W, w = 50 + R() * 60, d = (14 + R() * 12).toFixed(1); s += `<g>${anT('translate', `0 0;${(R() * 40 + 20).toFixed(0)} 0;0 0`, d)}${el(x, y + R() * 30, w, 7 + R() * 5, col, `opacity="${(op * (.6 + R() * .6)).toFixed(2)}"`)}</g>`; }
  return s;
}
function smoke(x, y, n = 4, col = '#ddd') {
  let s = '';
  for (let i = 0; i < n; i++) {
    const d = 4.5, b = (-i * d / n).toFixed(2);
    s += `<circle cx="${x}" cy="${y}" r="3" fill="${col}" opacity="0">${an('cy', `${y};${y - 45}`, d, `begin="${b}s"`)}${an('cx', `${x};${x + 6};${x + 14}`, d, `begin="${b}s"`)}${an('r', '3;9', d, `begin="${b}s"`)}${an('opacity', '.55;0', d, `begin="${b}s"`)}</circle>`;
  }
  return s;
}
function flame(x, y, s = 1, outer = '#ff8a2a', inner = '#ffd36b') {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g>${anT('scale', '1 1;1.07 1.16;.94 .92;1.03 1.1;1 1', (.5 + (AN++ % 5) * .07).toFixed(2))}${p('M-9,0 Q-8,-12 -2,-18 Q0,-26 3,-17 Q8,-12 9,0Z', outer)}${p('M-5,0 Q-4,-9 0,-15 Q4,-9 5,0Z', inner)}</g></g>`;
}
function glow(x, y, R, col, lo = .14, hi = .24) { const id = 'gl' + (AN++); return rgrad(id, col, col) + `<circle cx="${x}" cy="${y}" r="${R}" fill="url(#${id})" opacity="${lo}">${an('opacity', `${lo};${hi};${lo * 1.1};${hi * .9};${lo}`, 1.7)}</circle>`; }
function fireflies(n, seed, x0, y0, w, h, col = '#e8ff9a') {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * w, y = y0 + R() * h, d = (3 + R() * 4).toFixed(1);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3" fill="${col}">${an('opacity', '0;1;0', (1.5 + R() * 2).toFixed(1), `begin="${beg()}"`)}${an('cx', `${x.toFixed(1)};${(x + 8 - R() * 16).toFixed(1)};${x.toFixed(1)}`, d)}${an('cy', `${y.toFixed(1)};${(y - 6 + R() * 12).toFixed(1)};${y.toFixed(1)}`, d)}</circle>`;
  }
  return s;
}
function tree(x, y, s = 1, leaf = '#3f6b2f', dark = '#2c4f22', trunk = '#5a3d22') {
  return `<g transform="translate(${x} ${y}) scale(${s})">${r(-3, -22, 6, 22, trunk)}<g>${anT('rotate', '0 0 -20;1.2 0 -20;0 0 -20;-1 0 -20;0 0 -20', (5 + (AN++ % 3)).toFixed(0))}${c(0, -34, 16, dark)}${c(-9, -28, 11, dark)}${c(9, -28, 11, dark)}${c(-3, -38, 11, leaf)}${c(6, -32, 8, leaf)}${c(-6, -41, 4, '#ffffff', 'opacity=".12"')}</g></g>`;
}
function pine(x, y, s = 1, col = '#24452a', trunk = '#3b2a1a') {
  return `<g transform="translate(${x} ${y}) scale(${s})">${r(-2, -8, 4, 8, trunk)}${p('M0,-60 L-12,-30 L-6,-30 L-16,-8 L16,-8 L6,-30 L12,-30Z', col)}${p('M0,-60 L-12,-30 L-6,-30 L-16,-8 L0,-8Z', '#000', 'opacity=".12"')}</g>`;
}
function bricks(id, base, line, w = 24, h = 12) {
  return `<defs><pattern id="${id}" width="${w}" height="${h * 2}" patternUnits="userSpaceOnUse">${r(0, 0, w, h * 2, base)}${ln(0, h, w, h, line, 1)}${ln(0, h * 2, w, h * 2, line, 1)}${ln(w / 2, 0, w / 2, h, line, 1)}${ln(0, h, 0, h * 2, line, 1)}${r(2, 2, w / 2 - 4, 3, '#fff', 'opacity=".05"')}</pattern></defs>`;
}
function crenels(x, y, w, col, step = 14) { let s = ''; for (let i = x; i < x + w; i += step) s += r(i, y - 8, step / 2, 8, col); return s; }
function shade(x, y, w, h, op = .25, dir = 'down') { const id = 'sh' + (AN++); return lgrad(id, dir === 'down' ? [[0, '#000', 0], [1, '#000', op]] : [[0, '#000', op], [1, '#000', 0]]) + r(x, y, w, h, `url(#${id})`); }
function parchment(x, y, s = 1) { return `<g transform="translate(${x} ${y}) scale(${s})">${p('M-6,-4 L6,-5 L7,4 L-5,5Z', '#f3e6c0', 'stroke="#a8884a" stroke-width=".8"')}${ln(-3, -2, 4, -2.5, '#8a6a3a', .6)}${ln(-3, 0, 4, -.5, '#8a6a3a', .6)}${ln(-3, 2, 2, 1.7, '#8a6a3a', .6)}<circle r="9" fill="#ffe9a0" opacity=".25">${an('opacity', '.05;.35;.05', 1.8)}</circle></g>`; }

// A person, feet at (x,y). Options choose clothes and features. Blinks and breathes unless still.
function person(x, y, o = {}) {
  const s = o.s || 1, skin = o.skin || '#e2b791', t = o.tunic || '#4f7a35', leg = o.legs || '#4a3222', hair = o.hair || '#5a3a1a';
  let g = `<g transform="translate(${x} ${y}) scale(${o.flip ? -s : s} ${s})">`;
  g += el(0, 0, 14, 3, '#0005');
  g += `<g>${o.still ? '' : anT('translate', '0 0;0 -.7;0 0', (3 + (AN++ % 3) * .4).toFixed(1))}`;
  if (o.cloak) g += `<g>${o.still ? '' : anT('skewX', '0;2;0;-1.5;0', 5)}${p('M-13,-2 L13,-2 L10,-50 L-10,-50Z', o.cloak)}</g>`;
  if (o.robe) g += p('M-12,0 L12,0 L9,-48 L-9,-48Z', t) + p('M-12,0 L0,0 L0,-48 L-9,-48Z', '#000', 'opacity=".1"');
  else g += r(-7, -22, 5, 22, leg) + r(2, -22, 5, 22, leg) + r(-8, -3, 7, 3, '#2a1c10') + r(1, -3, 7, 3, '#2a1c10') + p('M-11,-20 L11,-20 L9,-48 L-9,-48Z', t) + p('M-11,-20 L0,-20 L0,-48 L-9,-48Z', '#000', 'opacity=".1"') + r(-10, -25, 20, 3, o.belt || '#3a2510');
  if (o.apron) g += p('M-7,-44 L7,-44 L9,-14 L-9,-14Z', o.apron);
  const sl = o.sleeve || t;
  g += p('M-8,-47 L-15,-27 L-11,-25 L-5,-42Z', sl) + c(-13, -25, 2.6, skin);
  if (o.hammer) g += `<g>${anT('rotate', '-75 9 -45;8 9 -45;8 9 -45;-75 9 -45', 1.2, 'keyTimes="0;.14;.3;1"')}${p('M8,-47 L15,-27 L11,-25 L5,-42Z', sl)}${c(13, -25, 2.6, skin)}${r(12, -36, 2, 14, '#6b4a26')}${r(9, -39, 8, 5, '#555')}</g>`;
  else g += p('M8,-47 L15,-27 L11,-25 L5,-42Z', sl) + c(13, -25, 2.6, skin);
  if (o.sword) g += r(12, -48, 2.2, 24, '#cfd6dc') + r(9, -26, 8, 2, '#8a6a2a');
  if (o.staff) g += r(-16, -70, 2.5, 70, '#6b4a26');
  if (o.hood) g += p('M-11,-50 Q-12,-72 0,-72 Q12,-72 11,-50Z', o.hood);
  g += r(-3, -52, 6, 5, skin);
  g += c(0, -59, 8, o.hidden ? '#15151c' : skin);
  if (o.hidden) g += `<g>${an('opacity', '1;1;.2;1', 5, 'keyTimes="0;.9;.95;1"')}${c(-3, -59, 1.3, '#bfe7ff')}${c(3, -59, 1.3, '#bfe7ff')}</g>`;
  else {
    if (!o.hood && !o.helm && !o.scarf) g += p('M-8.5,-59 Q-8,-68 0,-68 Q8,-68 8.5,-59 Q4,-64 0,-64 Q-4,-64 -8.5,-59Z', hair);
    if (o.longhair) g += p('M-8.6,-60 L-10,-44 L-6,-46 L-6,-60Z', hair) + p('M8.6,-60 L10,-44 L6,-46 L6,-60Z', hair);
    const eye = (ex) => o.closed ? ln(ex - 1.3, -59, ex + 1.3, -59, '#222', .8) : `<ellipse cx="${ex}" cy="-59" rx="1.1" ry="1.1" fill="#222">${o.still ? '' : an('ry', '1.1;1.1;.1;1.1', (3.5 + (AN % 4) * .6).toFixed(1), `keyTimes="0;.93;.96;1" begin="${beg()}"`)}</ellipse>`;
    g += eye(-3) + eye(3);
    if (o.cheeks) g += c(-5, -56, 1.6, '#e88', 'opacity=".4"') + c(5, -56, 1.6, '#e88', 'opacity=".4"');
    if (o.beard) g += p('M-7.5,-57 Q0,-38 7.5,-57 Q0,-52 -7.5,-57Z', o.beard);
    if (o.mask) g += r(-8, -57, 16, 6, o.mask);
  }
  if (o.hood) g += p('M-11,-50 Q-12,-72 0,-72 Q12,-72 11,-50 L8,-52 Q9,-66 0,-67 Q-9,-66 -8,-52Z', o.hood);
  if (o.scarf) g += p('M-9.5,-58 Q-10,-71 0,-71 Q10,-71 9.5,-58 L9,-48 L7,-58 Q0,-66 -7,-58 L-9,-48Z', o.scarf);
  if (o.helm) g += p('M-9,-58 Q-9,-70 0,-70 Q9,-70 9,-58Z', o.helm) + r(-1, -61, 2, 8, o.helm);
  if (o.crown) g += p('M-7,-65 L-6,-72 L-3,-67 L0,-74 L3,-67 L6,-72 L7,-65Z', '#e8c040');
  g += '</g></g>';
  return g;
}

function wolf(x, y, s = 1, id = '') {
  return `<g ${id ? `id="${id}"` : ''}><g transform="translate(${x} ${y}) scale(${s})">${el(0, 0, 34, 4, '#0006')}
  <g>${anT('rotate', '0 -30 -18;-12 -30 -18;0 -30 -18', 1.6)}${p('M-30,-22 Q-46,-30 -48,-14 Q-40,-22 -30,-16Z', '#5d6068')}</g>
  <g>${anT('scale', '1 1;1 1.03;1 1', 2.2)}${el(-4, -22, 28, 12, '#6e727b')}${el(-4, -18, 26, 7, '#5d6068', 'opacity=".5"')}</g>
  ${r(-26, -16, 6, 16, '#5d6068')}${r(-14, -14, 6, 14, '#5d6068')}${r(12, -14, 6, 14, '#5d6068')}${r(20, -16, 6, 16, '#5d6068')}
  ${p('M18,-30 L40,-26 L46,-16 L30,-14 L18,-18Z', '#7d828b')}${p('M20,-30 L22,-42 L28,-31Z', '#5d6068')}${p('M28,-30 L32,-41 L35,-29Z', '#5d6068')}
  <circle cx="32" cy="-24" r="1.8" fill="#ffd23a">${an('r', '1.8;1.8;.2;1.8', 4, 'keyTimes="0;.92;.95;1"')}</circle>${p('M38,-17 L45,-16 L44,-14 L38,-15Z', '#fff')}</g></g>`;
}
function cat(x, y) {
  return `<g transform="translate(${x} ${y})">${el(0, 0, 12, 2, '#0004')}${el(0, -6, 10, 6, '#c77d3a')}${c(9, -11, 5, '#c77d3a')}${p('M6,-15 L7,-20 L9,-15Z', '#c77d3a')}${p('M10,-15 L12,-20 L13,-14Z', '#c77d3a')}
  ${ln(7.5, -11, 9.5, -11, '#222', .8)}${ln(10.5, -11, 12.5, -11, '#222', .8)}<g>${anT('rotate', '0 -9 -5;25 -9 -5;0 -9 -5', 2.4)}${p('M-9,-5 Q-18,-6 -16,-14', 'none', 'stroke="#c77d3a" stroke-width="3" stroke-linecap="round"')}</g>
  <text x="14" y="-20" font-size="6" fill="#fff" opacity="0" font-family="serif">z${an('opacity', '0;.8;0', 3)}${an('y', '-20;-30', 3)}</text></g>`;
}
function chicken(x, y, flip) {
  return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><g>${anT('rotate', '0 0 0;0 0 0;25 3 -4;0 0 0', 2.6, `keyTimes="0;.6;.75;1" begin="${beg()}"`)}${el(0, -5, 6, 4.5, '#f4f0e6')}${c(5, -9, 2.8, '#f4f0e6')}${p('M7.5,-9 L10,-8 L7.5,-7Z', '#e8a020')}${p('M4,-12 L5,-14 L6,-12Z', '#d03a2a')}${c(5.6, -9.5, .5, '#222')}</g>${ln(-1, -1, -1, 1, '#e8a020', .8)}${ln(1, -1, 1, 1, '#e8a020', .8)}</g>`;
}

function lantern(x, y, lit, id = '') {
  let g = `<g transform="translate(${x} ${y})" ${id ? `id="${id}"` : ''}>`;
  if (lit) { const gid = 'lg' + (AN++); g += rgrad(gid, '#fff6b0', '#ffb030') + `<circle cx="0" cy="-40" r="70" fill="url(#${gid})" opacity=".85">${an('r', '68;74;70;68', 2.2)}</circle>`; }
  g += r(-26, 0, 52, 10, '#4b4f57') + r(-18, -6, 36, 6, '#5a5f68');
  g += p('M-16,-6 L16,-6 L20,-62 L-20,-62Z', lit ? '#ffe680' : '#1e2430', 'stroke="#2b2f36" stroke-width="3"');
  g += ln(0, -6, 0, -62, '#2b2f36', 2) + ln(-18, -34, 18, -34, '#2b2f36', 2);
  g += p('M-26,-62 L26,-62 L0,-84Z', '#3c4048') + c(0, -88, 5, 'none', 'stroke="#3c4048" stroke-width="2.5"');
  if (lit) g += `<g>${anT('scale', '1 1;1.05 1.12;.96 .94;1 1', .7)}${el(0, -30, 6, 12, '#fff', 'opacity=".95"')}${el(0, -26, 4, 8, '#ffb347')}</g>`;
  return g + '</g>';
}

// ---------------- Scenes ----------------
const ART = {};

function hallBase(night) {
  let s = bricks('hb', night ? '#4f4a46' : '#6f6a63', night ? '#3e3a36' : '#57524c') + r(0, 0, W, 195, 'url(#hb)');
  s += lgrad('hf', [[0, '#4a4038'], [1, '#2c251f']]) + r(0, 190, W, 60, 'url(#hf)');
  for (let i = 0; i < 9; i++) s += ln(i * 50 - 20, 250, i * 50 + 10 - (i - 4) * 12, 190, '#00000055', 1);
  s += ln(0, 215, W, 215, '#00000040') + ln(0, 236, W, 236, '#00000040');
  s += p('M186,70 L186,30 Q200,10 214,30 L214,70Z', night ? '#1a2244' : '#8fb8e0') + ln(200, 18, 200, 70, '#57524c', 2) + ln(186, 45, 214, 45, '#57524c', 2);
  if (!night) s += lgrad('wb', [[0, '#fff8d8', .35], [1, '#fff8d8', 0]]) + p('M186,70 L214,70 L240,190 L170,190Z', 'url(#wb)');
  else s += stars(5, 9, 0).replace(/cy="0\.?\d*"/g, 'cy="40"');
  for (const [bx, col] of [[160, '#8a1f24'], [240, '#1f3f8a']]) s += `<g>${anT('rotate', `0 ${bx} 40;1.3 ${bx} 40;0 ${bx} 40;-1.3 ${bx} 40;0 ${bx} 40`, 6, `begin="${beg()}"`)}${p(`M${bx - 13},40 L${bx + 13},40 L${bx + 13},110 L${bx},100 L${bx - 13},110Z`, col)}${c(bx, 66, 7, '#d9b44a')}${p(`M${bx},60 L${bx + 3},66 L${bx},72 L${bx - 3},66Z`, col)}</g>${r(bx - 16, 37, 32, 4, '#4a3018')}`;
  s += p('M18,212 L18,140 Q43,112 68,140 L68,212Z', '#3d2817') + p('M23,212 L23,142 Q43,120 63,142 L63,212Z', '#5b3b20');
  for (let i = 0; i < 4; i++) s += ln(30 + i * 9, 130, 30 + i * 9, 212, '#3d2817', 1.5);
  s += c(55, 178, 2.5, '#c9a24a');
  return s;
}
ART.hall = (f) => {
  let s = hallBase(false);
  // shield on wall
  if (!f.shield) s += c(105, 100, 17, '#e8e2d0') + c(105, 100, 17, 'none', 'stroke="#7a5a2a" stroke-width="3"') + el(105, 106, 5, 3.5, '#f4f1ea', 'stroke="#2f5a3a" stroke-width=".8"') + c(109, 102, 2.4, '#f4f1ea', 'stroke="#2f5a3a" stroke-width=".8"') + p('M108,100 L106,92 M108,96 L104,94 M110,100 L112,92 M111,96 L115,94', 'none', 'stroke="#2f5a3a" stroke-width="1.1"') + ln(102, 109, 101, 114, '#2f5a3a', 1) + ln(108, 109, 109, 114, '#2f5a3a', 1);
  else s += c(105, 100, 17, '#00000022');
  // lectern with book
  s += r(97, 180, 6, 32, '#5b3b20') + r(90, 209, 20, 4, '#4a2e18') + p('M86,182 L114,176 L116,182 L88,188Z', '#6b4426') + p('M88,180 L101,177 L101,171 L88,174Z', '#efe4c4') + p('M101,177 L114,174 L114,168 L101,171Z', '#e6d9b4');
  if (!f.readVerse) s += glow(101, 175, 14, '#fff3b0', .2, .4);
  // banner page peeking
  if (f.readVerse && !f.page1) s += parchment(171, 104, .9);
  // bier & king
  s += r(140, 168, 120, 30, '#8a847a') + r(136, 162, 128, 8, '#9c968b') + r(140, 196, 120, 4, '#5e5850');
  if (f.ending) s += person(200, 196, { robe: true, tunic: '#5a2a7a', beard: '#eee', hair: '#ddd', crown: true, s: 1.1 });
  else {
    s += `<g>${anT('scale', '1 1;1 1.02;1 1', 4.5)}${p('M158,162 Q200,148 250,156 L252,163 L158,163Z', '#5a2a7a')}</g>` + r(150, 158, 16, 6, '#e8e2d0');
    s += c(158, 152, 8, '#e2b791') + p('M152,155 Q158,168 164,155Z', '#eee') + p('M151,146 L153,139 L156,144 L158,137 L160,144 L163,139 L165,146Z', '#e8c040') + ln(155, 151, 157, 151, '#333', .7) + ln(159.5, 151, 161.5, 151, '#333', .7);
    s += p('M150,170 L150,172', 'none') + `<g opacity=".7">${p('M164,140 Q170,130 166,122', 'none', 'stroke="#cfe" stroke-width=".8"')}<text x="166" y="128" font-size="7" fill="#dfe" font-family="serif" opacity="0">z${an('opacity', '0;.8;0', 4)}${an('y', '140;115', 4)}</text></g>`;
  }
  for (const cx of [132, 268]) s += r(cx - 3, 140, 6, 30, '#eee5cc') + r(cx - 6, 168, 12, 4, '#8c6b30') + flame(cx, 140, .45) + glow(cx, 134, 22, '#ffd56b', .12, .22);
  s += person(322, 218, { robe: true, tunic: '#365b4a', scarf: '#efe8d8', s: 1.15 });
  if (f.ending) s += lgrad('dawn', [[0, '#fff3b0'], [1, '#fff3b0', 0]]) + r(186, 20, 28, 170, 'url(#dawn)', 'opacity=".8"');
  s += shade(0, 0, W, 60, .25, 'up');
  return s;
};

ART.courtyard = (f) => {
  let s = sky('cs', '#6fa6de', '#d6e8f4') + sunGlow(330, 20, 60, '#fff6c8') + cloud(80, 30, 1.2) + cloud(300, 22, .9) + birds(3, 3, 20);
  s += bricks('cb', '#8c857a', '#6f685e') + r(0, 70, W, 110, 'url(#cb)') + crenels(0, 70, W, '#8c857a') + shade(0, 70, W, 110, .18);
  s += p('M165,180 L165,110 Q200,78 235,110 L235,180Z', '#2c2a28') + p('M172,180 L172,113 Q200,88 228,113 L228,180Z', '#89b86a') + r(172, 150, 56, 30, '#6b9a4e') + p('M190,180 L210,180 L204,150 L196,150Z', '#c7ad7a') + tree(214, 152, .5);
  for (let i = 0; i < 6; i++) s += ln(176 + i * 10, 92, 176 + i * 10, 104, '#3a3632', 2);
  s += r(0, 178, W, 72, '#a79c86') + p('M150,250 L190,180 L210,180 L250,250Z', '#bcae92');
  const R = rng(5); for (let i = 0; i < 40; i++) s += el(R() * W, 182 + R() * 66, 4, 1.5, '#8f846f');
  s += r(0, 120, 110, 62, '#5d4630') + p('M-5,122 L118,122 L100,98 L0,98Z', '#7a3b26') + p('M-5,122 L118,122 L116,126 L-5,126Z', '#00000033');
  s += r(14, 148, 40, 34, '#4a4440') + r(18, 152, 32, 18, '#ff7b29') + `<rect x="22" y="156" width="24" height="10" fill="#ffd36b">${an('opacity', '1;.7;1;.85;1', 1.1)}</rect>` + glow(34, 160, 30, '#ff9a40', .15, .3);
  // anvil + sparks in front of the smith
  s += p('M112,196 L136,196 L132,190 L116,190Z', '#3a3a3e') + r(120, 196, 8, 8, '#3a3a3e');
  for (let i = 0; i < 4; i++) s += `<circle cx="124" cy="189" r="1" fill="#ffd36b" opacity="0">${an('opacity', '0;1;0;0', 1.2, 'keyTimes="0;.14;.4;1"')}${an('cx', `124;${118 + i * 4}`, 1.2, 'keyTimes="0;1"')}${an('cy', `189;${176 - i * 2}`, 1.2)}</circle>`;
  s += person(100, 214, { tunic: '#7a4a2a', apron: '#4b3a2e', beard: '#2b1d12', hair: '#2b1d12', hammer: true, s: 1.1 });
  s += r(320, 60, 70, 122, '#7d766b') + crenels(320, 60, 70, '#7d766b', 12) + p('M336,182 L336,140 Q352,122 368,140 L368,182Z', '#5b3b20') + c(362, 162, 2, '#c9a24a');
  s += el(270, 186, 16, 8, '#d8c070') + el(268, 180, 14, 7, '#e5d084');
  if (!f.cat) s += cat(262, 176);
  else { s += cat(300, 72); if (!f.page2) s += parchment(266, 180, .9); }
  return s;
};

ART.crossroads = (f) => {
  let s = sky('xs', '#5f9cd8', '#eef2dc', '#a9cbe8') + sunGlow(240, 30, 70, '#fff8d0') + cloud(130, 28, 1) + cloud(260, 40, .8) + birds(11, 2, 40);
  s += p('M130,110 L180,40 L205,70 L230,30 L290,110Z', '#8d93a0') + p('M180,40 L205,70 L230,30 L240,110 L180,110Z', '#000', 'opacity=".08"') + p('M180,40 L170,56 L186,52 L192,58Z', '#fff') + p('M230,30 L218,50 L232,46 L240,52Z', '#fff');
  s += hills(100, '#7d9a62', 8, 3, .7);
  s += r(52, 38, 16, 50, '#6b6f78') + p('M48,40 L60,22 L72,40Z', '#4d5058') + r(57, 52, 4, 8, f.lit ? '#ffd36b' : '#20232a');
  if (f.lit) s += glow(60, 30, 26, '#fff3a0', .4, .6);
  for (const [mx, my, mw] of [[60, 78, 34], [48, 86, 26], [74, 70, 22], [60, 62, 18]]) s += `<g>${anT('translate', `0 0;${6 + mw / 4} 0;0 0`, (9 + mw / 3).toFixed(1))}${el(mx, my, mw, 5, '#e8ecf2', `opacity="${f.warden ? .2 : .55}"`)}</g>`;
  s += r(352, 70, 34, 26, '#9a948a') + r(348, 58, 10, 38, '#9a948a') + r(380, 58, 10, 38, '#9a948a') + crenels(348, 58, 42, '#9a948a', 8) + `<g>${anT('skewX', '0;8;0;-6;0', 3)}${p('M353,48 L353,40 L362,44Z', '#8a1f24')}</g>` + ln(353, 48, 353, 58, '#333', 1);
  s += hills(120, '#6c9150', 10, 7);
  for (let i = 0; i < 9; i++) s += pine(5 + i * 11, 190 - (i % 3) * 6, .9 + (i % 2) * .3, i % 2 ? '#1f3d26' : '#2a4f2f');
  for (const [hx, hy] of [[330, 140], [360, 132], [385, 145]]) s += r(hx - 12, hy - 14, 24, 16, '#e6dcc4') + p(`M${hx - 15},${hy - 13} L${hx},${hy - 26} L${hx + 15},${hy - 13}Z`, '#8a4a2a');
  s += smoke(362, 112, 3);
  s += hills(150, '#7fa85c', 4, 9);
  s += p('M185,250 L195,150 L205,150 L235,250Z', '#c9b48a') + p('M196,152 L190,112 L206,112 L204,152Z', '#c9b48a');
  s += p('M0,175 L195,155 L200,162 L0,195Z', '#c9b48a') + p('M400,160 L205,152 L205,160 L400,180Z', '#c9b48a');
  s += r(198, 118, 5, 60, '#6b4a26') + p('M170,124 L198,124 L198,134 L170,134 L164,129Z', '#a07a44') + p('M203,128 L232,128 L238,133 L232,138 L203,138Z', '#a07a44') + p('M180,142 L198,142 L198,150 L180,150 L175,146Z', '#a07a44');
  s += tree(270, 205, 1.2) + tree(120, 215, 1);
  return s;
};

ART.village = (f) => {
  let s = sky('vs', '#7cb2e6', '#f2f4e4') + sunGlow(60, 25, 60, '#fff8d0') + cloud(200, 30, 1.1) + birds(21, 3, 25);
  s += hills(130, '#88a866', 6, 2);
  const house = (x, y, w, h, roof, wall = '#efe4c8') => r(x, y, w, h, wall) + ln(x, y + h / 2, x + w, y + h / 2, '#5a3a22', 2) + ln(x + w / 2, y, x + w / 2, y + h, '#5a3a22', 2) + ln(x, y, x + w / 2, y + h / 2, '#5a3a22', 2) + p(`M${x - 6},${y + 2} L${x + w / 2},${y - h * .7} L${x + w + 6},${y + 2}Z`, roof) + p(`M${x - 6},${y + 2} L${x + w + 6},${y + 2} L${x + w + 4},${y + 6} L${x - 4},${y + 6}Z`, '#00000030');
  s += house(20, 105, 70, 55, '#7d4a2a') + house(110, 98, 60, 55, '#6b5a3a') + smoke(60, 70, 3);
  s += house(270, 100, 110, 90, '#8a3c24') + smoke(352, 50, 4);
  s += r(300, 140, 30, 50, '#4b2e18') + c(322, 166, 2, '#c9a24a') + r(345, 150, 22, 16, '#ffd98a', 'opacity=".9"') + ln(356, 150, 356, 166, '#5a3a22', 2);
  s += ln(340, 120, 372, 120, '#3a2614', 3) + `<g>${anT('rotate', '0 359 120;4 359 120;0 359 120;-4 359 120;0 359 120', 4)}${r(348, 122, 22, 18, '#b98a4a')}${p('M354,126 L364,126 L364,136 L354,136Z', '#f3e5b0')}${p('M364,128 Q369,131 364,134', 'none', 'stroke="#f3e5b0" stroke-width="2"')}</g>`;
  s += r(0, 175, W, 75, '#bfae8c');
  const R = rng(11); for (let i = 0; i < 50; i++) s += r(R() * W, 178 + R() * 70, 6, 3, '#a99a7a');
  s += el(205, 200, 42, 12, '#7a7f88') + el(205, 196, 38, 9, '#6fa3cf') + r(201, 160, 8, 36, '#8c919a') + el(205, 160, 14, 4, '#8c919a');
  s += `<path d="M205,152 Q195,160 192,195 M205,152 Q215,160 218,195" fill="none" stroke="#bfe3ff" stroke-width="2" stroke-dasharray="4 3">${an('stroke-dashoffset', '0;-14', .6)}</path>`;
  for (let i = 0; i < 2; i++) s += `<ellipse cx="205" cy="196" rx="5" ry="1.5" fill="none" stroke="#e0f2ff" stroke-width=".8">${an('rx', '5;30', 2.4, `begin="${-i * 1.2}s"`)}${an('ry', '1.5;7', 2.4, `begin="${-i * 1.2}s"`)}${an('opacity', '.9;0', 2.4, `begin="${-i * 1.2}s"`)}</ellipse>`;
  if (!f.fountain) s += `<circle cx="220" cy="197" r="2.2" fill="#e8e8f0">${an('opacity', '1;.4;1', 1.2)}</circle>`;
  s += chicken(250, 228) + chicken(275, 238, true) + chicken(80, 238);
  s += person(120, 212, { robe: true, tunic: '#6d6654', hood: '#5a5446', beard: '#bbb', s: .95, closed: !f.fedBeggar && false }) + (f.fedBeggar ? '' : el(138, 210, 5, 2, '#5a4a3a'));
  s += p('M0,215 L60,205 L60,250 L0,250Z', '#c9b48a');
  return s;
};

ART.tavern = (f) => {
  let s = r(0, 0, W, H, '#3b2a1c');
  for (let i = 0; i < 12; i++) s += r(i * 36, 0, 3, 130, '#2e2015');
  s += r(0, 18, W, 8, '#2a1c10') + r(0, 175, W, 75, '#5a3f28');
  for (let i = 0; i < 8; i++) s += ln(0, 180 + i * 10, W, 180 + i * 10, '#4a3320', 1);
  s += r(20, 100, 80, 85, '#6f6a63') + r(32, 130, 56, 55, '#1b120c') + flame(60, 184, 1.4) + flame(48, 184, .8) + flame(73, 184, .9) + glow(60, 160, 70, '#ff9a40', .16, .28);
  s += r(140, 60, 130, 6, '#5a3a20'); for (let i = 0; i < 6; i++) s += r(148 + i * 20, 46, 10, 14, '#c8b58c') + r(148 + i * 20, 46, 3, 14, '#fff', 'opacity=".15"');
  // notice board with page
  s += r(290, 50, 48, 40, '#7a5230') + r(293, 53, 42, 34, '#a07a4a') + r(297, 57, 14, 12, '#efe4c4') + r(314, 60, 16, 10, '#efe4c4') + ln(299, 61, 309, 61, '#8a6a3a', .6) + ln(299, 64, 307, 64, '#8a6a3a', .6);
  if (!f.page4) s += parchment(318, 78, 1.1);
  s += r(354, 100, 40, 90, '#2a1a0e') + r(358, 104, 32, 86, '#5b3b20');
  // dozing patron
  s += r(330, 180, 50, 6, '#6b4426') + r(334, 186, 4, 20, '#4a2e18') + r(372, 186, 4, 20, '#4a2e18');
  s += person(355, 214, { tunic: '#5a6a3a', hair: '#7a5a3a', closed: true, s: .95 }) + `<text x="364" y="150" font-size="8" fill="#f3e6c8" font-family="serif" opacity="0">z${an('opacity', '0;.9;0', 3)}${an('y', '150;132', 3)}</text>`;
  s += person(205, 178, { robe: true, tunic: '#8a4a5a', hair: '#c9842e', longhair: true, apron: '#e8dcc0', cheeks: true, s: 1.1 });
  s += r(120, 140, 200, 45, '#6b4426') + r(115, 136, 210, 8, '#8a5a32') + r(120, 144, 200, 3, '#00000040');
  s += r(150, 124, 10, 12, '#c8b58c') + r(260, 126, 18, 10, '#d6c49a') + smoke(269, 122, 2, '#eee');
  for (const bx of [330]) s += '';
  s += shade(0, 0, W, H, .0);
  return s;
};

ART.darkwood = (f) => {
  let s = sky('ds', '#121c1a', '#33463a');
  const R = rng(21);
  for (let i = 0; i < 18; i++) { const x = R() * W, w = 8 + R() * 14; s += r(x, 0, w, 210, i % 2 ? '#1a2018' : '#232b20'); }
  s += el(200, 120, 40, 30, '#4a6450', 'opacity=".5"');
  for (const [ex, ey] of [[70, 120], [330, 100], [290, 150]]) s += `<g opacity="0">${an('opacity', '0;0;.9;.9;0', 9, `begin="${beg()}" keyTimes="0;.6;.65;.8;1"`)}${c(ex, ey, 1.4, '#ffd23a')}${c(ex + 6, ey, 1.4, '#ffd23a')}</g>`;
  s += r(0, 180, W, 70, '#1f2a1c') + p('M150,250 L185,135 L215,135 L250,250Z', '#3d3a2a');
  for (let i = 0; i < 6; i++) { const x = R() * W; s += r(x, 0, 22 + R() * 10, 230, '#121611'); }
  for (let i = 0; i < 12; i++) s += el(R() * W, 200 + R() * 40, 18, 6, '#24331f');
  s += fireflies(14, 5, 0, 90, 400, 120);
  if (!f.wolfGone) s += wolf(200, 200, 1.25, 'wolf');
  s += p('M0,210 L70,205 L70,250 L0,250Z', '#3d3a2a');
  s += mist(150, 6, 31, '#9fb7a8', .1);
  return s;
};

ART.moonpool = (f) => {
  let s = sky('ms', '#081028', '#26305a') + stars(70, 4, 110) + glow(320, 40, 40, '#f4f1dc', .15, .22) + c(320, 40, 18, '#f4f1dc') + c(314, 36, 4, '#e0dcc4') + c(326, 46, 3, '#e0dcc4');
  for (let i = 0; i < 10; i++) s += pine(i * 44 - 10, 150, 1.4, '#0f1d1a');
  s += r(0, 145, W, 105, '#1f3326');
  const gid = 'pg' + (AN++);
  s += rgrad(gid, '#e6f6ff', '#9fd6ff') + `<ellipse cx="200" cy="180" rx="90" ry="30" fill="url(#${gid})" opacity=".3">${an('opacity', '.22;.4;.22', 4)}</ellipse>`;
  s += el(200, 180, 64, 18, '#5a6270') + el(200, 178, 56, 14, '#123050') + `<ellipse cx="200" cy="178" rx="30" ry="6" fill="#bfe6ff" opacity=".7">${an('rx', '26;34;26', 5)}</ellipse>` + c(200, 178, 4, '#fff');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += el(200 + Math.cos(a) * 62, 180 + Math.sin(a) * 18, 7, 5, '#7d8590') + el(200 + Math.cos(a) * 62, 178 + Math.sin(a) * 18, 5, 2, '#9aa3ad'); }
  if (f.ladyUp && !f.oil) s += `<g opacity=".75"><g>${anT('translate', '0 0;0 -4;0 0', 4)}${person(200, 172, { robe: true, tunic: '#cfe8ff', hair: '#e8f4ff', longhair: true, s: 1.2 })}</g></g>` + el(200, 172, 30, 6, '#e6f6ff', 'opacity=".5"');
  if (f.ropeTied) s += ln(254, 180, 210, 178, '#c9a96a', 2.5);
  s += fireflies(10, 9, 0, 120, 400, 90, '#bfe6ff');
  s += p('M0,200 L60,195 L60,250 L0,250Z', '#2d3a2a');
  return s;
};

ART.river = (f) => {
  let s = sky('rs', '#78b0e4', '#eaf0ee') + sunGlow(100, 30, 60, '#fff8d0') + cloud(90, 30) + cloud(280, 20, 1.2) + birds(41, 2, 20);
  s += hills(80, '#7ca061', 6, 12) + r(0, 92, W, 20, '#7ca061');
  s += r(198, 70, 34, 22, '#d8c8a2') + p('M194,72 L215,56 L236,72Z', '#9a7a3e') + r(222, 56, 5, 10, '#6b6f78') + smoke(224, 54, 4);
  s += lgrad('rw', [[0, '#5b93c2'], [1, '#2f6390']]) + r(0, 110, W, 60, 'url(#rw)');
  for (let i = 0; i < 16; i++) { const y = 116 + (i % 5) * 11, x = (i * 53) % 400, d = (2.5 + (i % 3) * .7).toFixed(1); s += `<line x1="${x}" y1="${y}" x2="${x + 18}" y2="${y}" stroke="#a8d4f5" stroke-width="1.5" opacity="0">${anT('translate', '0 0;40 0', d, `begin="-${(i * .3).toFixed(1)}s"`)}${an('opacity', '0;.8;0', d, `begin="-${(i * .3).toFixed(1)}s"`)}</line>`; }
  s += r(0, 168, W, 82, '#8aa865') + r(0, 168, W, 4, '#6b8a4e');
  s += `<g>${anT('skewX', '0;3;0;-3;0', 4)}`;
  for (let i = 0; i < 18; i++) { const x = 12 + i * 4; s += ln(x, 210, x + (i % 3 - 1) * 4, 150 + (i % 4) * 6, '#4f6b2a', 2) + el(x + (i % 3 - 1) * 4, 150 + (i % 4) * 6, 1.8, 5, '#6b4a26'); }
  s += '</g>';
  if (!f.spindle) s += r(40, 196, 14, 3, '#c49a5a') + `<circle cx="44" cy="197.5" r="3" fill="#a87a3a"/>` + `<circle cx="47" cy="197" r="7" fill="#ffe9a0" opacity=".2">${an('opacity', '.05;.35;.05', 2)}</circle>`;
  s += `<g>${anT('translate', '0 0;0 1.2;0 0', 3)}${p('M285,184 L370,184 L360,198 L295,198Z', '#6b4426')}${r(285, 182, 85, 3, '#8a5a32')}</g>`;
  s += person(270, 210, { tunic: '#3d5a7a', hair: '#888', beard: '#888', s: 1.05 }) + ln(258, 212, 250, 140, '#6b4a26', 2.5);
  s += p('M160,250 L180,222 L220,222 L240,250Z', '#c9b48a');
  return s;
};

ART.spinner = (f) => {
  let s = sky('ss', '#7cb2e6', '#f2f2e2') + cloud(320, 30) + birds(51, 2, 20);
  s += hills(110, '#86aa67', 6, 30);
  s += r(70, 90, 140, 95, '#e2d3b0') + p('M58,95 L140,40 L222,95Z', '#b08a44') + p('M58,95 L222,95 L218,100 L62,100Z', '#00000030') + r(122, 130, 34, 55, '#5b3b20') + r(84, 110, 26, 22, '#3a4a5a') + ln(97, 110, 97, 132, '#5b3b20', 2) + r(185, 30, 14, 40, '#7a7f88') + smoke(192, 28, 4);
  for (const [fx, fc] of [[230, '#d86a8a'], [245, '#f0c040'], [260, '#a86ad8'], [60, '#f0c040'], [44, '#d86a8a']]) s += `<g>${anT('rotate', `0 ${fx} 190;5 ${fx} 190;0 ${fx} 190;-5 ${fx} 190;0 ${fx} 190`, 3, `begin="${beg()}"`)}${ln(fx, 190, fx, 175, '#3f6b2f', 2)}${c(fx, 173, 4, fc)}</g>`;
  s += `<g>${anT('translate', '0 0;30 -10;60 5;20 15;0 0', 9)}${p('M232,150 l-4,-3 l0,6Z M232,150 l4,-3 l0,6Z', '#f0c040')}</g>`;
  s += r(0, 185, W, 65, '#9ab878');
  s += `<g>${f.wick ? anT('rotate', '0 285 165;360 285 165', 3) : ''}${c(285, 165, 22, 'none', 'stroke="#7a5230" stroke-width="3"')}${c(285, 165, 3, '#7a5230')}`;
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += ln(285, 165, 285 + Math.cos(a) * 22, 165 + Math.sin(a) * 22, '#7a5230', 1.5); }
  s += '</g>' + ln(270, 200, 285, 165, '#7a5230', 3) + ln(300, 200, 285, 165, '#7a5230', 3) + r(300, 175, 30, 4, '#7a5230');
  if (f.wick) s += `<line x1="310" y1="175" x2="330" y2="160" stroke="#fff6b0" stroke-width="1.5">${an('opacity', '.6;1;.6', 1)}</line>`;
  s += person(240, 212, { robe: true, tunic: '#7a5a8a', scarf: '#d8d0c0', cheeks: true, s: 1.05 });
  s += r(0, 215, 120, 35, '#4b86b8') + `<g>${anT('translate', '0 0;0 1.2;0 0', 3)}${p('M20,222 L95,222 L88,236 L28,236Z', '#6b4426')}</g>`;
  return s;
};

ART.mountain = (f) => {
  let s = sky('mts', '#8ab4e0', '#eef2f6') + cloud(60, 50, 1, '#fff', .8, 80) + cloud(250, 25, 1.4, '#fff', .7, 60);
  s += `<g><animateMotion path="M226,50 a34,12 0 1,1 68,0 a34,12 0 1,1 -68,0" dur="20s" repeatCount="indefinite"/><g>${anT('scale', '1 1;1 -.5;1 1', .5)}<path d="M-6,0 q3,-4 6,0 q3,-4 6,0" fill="none" stroke="#333" stroke-width="1.4"/></g></g>`;
  s += p('M0,140 L70,40 L120,90 L190,10 L260,80 L320,30 L400,120 L400,250 L0,250Z', '#8d8f98') + p('M190,10 L260,80 L320,30 L330,140 L190,140Z', '#000', 'opacity=".07"');
  s += p('M190,10 L172,36 L190,30 L204,40Z', '#fff') + p('M320,30 L306,50 L322,44 L334,52Z', '#fff') + p('M70,40 L60,56 L72,52 L80,58Z', '#fff');
  s += p('M0,170 L120,120 L260,110 L400,150 L400,250 L0,250Z', '#77787f');
  s += el(320, 92, 26, 20, '#1b1a1e') + p('M294,96 Q320,60 346,96Z', '#626269', 'opacity=".4"') + glow(320, 100, 14, '#ff9a40', .12, .2);
  s += p('M20,250 L80,215 L240,190 L230,170 L300,140 L310,108 L328,108 L318,145 L255,175 L262,195 L100,225 L70,250Z', '#a5977b');
  const R = rng(40); for (let i = 0; i < 16; i++) s += el(R() * W, 170 + R() * 80, 10 + R() * 10, 5 + R() * 4, '#6a6b72');
  for (let i = 0; i < 12; i++) { const x = R() * W, d = (4 + R() * 4).toFixed(1); s += `<circle cx="${x.toFixed(0)}" cy="0" r="1" fill="#fff" opacity=".7">${an('cy', '-5;250', d, `begin="-${(R() * 8).toFixed(1)}s"`)}${an('cx', `${x.toFixed(0)};${(x - 40).toFixed(0)}`, d, `begin="-${(R() * 8).toFixed(1)}s"`)}</circle>`; }
  if (!f.bandit) s += person(205, 200, { tunic: '#3f5a2a', hood: '#2f4a22', mask: '#222', sword: true, s: 1.15 });
  return s;
};

ART.hermit = (f) => {
  let s = r(0, 0, W, H, '#2a2622') + el(200, 40, 260, 70, '#1d1a17');
  s += p('M0,40 Q30,30 50,60 L55,200 Q30,215 0,210Z', '#d8e4ef') + lgrad('cm', [[0, '#fff', .3], [1, '#fff', 0]], 1, 0) + p('M50,60 L160,120 L160,220 L55,200Z', 'url(#cm)');
  s += r(0, 200, W, 50, '#3a332c');
  s += r(90, 90, 80, 5, '#5a4630'); for (let i = 0; i < 5; i++) s += r(96 + i * 15, 76, 9, 14, ['#8a6a3a', '#5a7a5a', '#a05a3a', '#c9b48a', '#6a6a8a'][i]);
  if (!f.page6) s += parchment(160, 82, .8);
  s += glow(190, 190, 70, '#ff9a40', .25, .38);
  s += el(190, 205, 26, 6, '#555') + flame(190, 205, 1.6) + flame(178, 205, .9) + flame(202, 205, 1);
  s += smoke(190, 170, 3, '#888');
  s += person(272, 212, { robe: true, tunic: '#6b5236', hood: '#5a4430', beard: '#f2f2f2', staff: true, s: 1.15 });
  return s;
};

ART.tower = (f) => {
  let s = sky('ts', '#4b5468', '#a8adb8') + cloud(60, 40, 1.3, '#c8ccd4') + cloud(330, 30, 1.1, '#c8ccd4');
  s += hills(170, '#5d6b52', 8, 50);
  s += bricks('tb', '#7a7d86', '#62656e', 20, 10) + r(150, 20, 100, 190, 'url(#tb)') + crenels(146, 20, 108, '#7a7d86', 12) + shade(150, 20, 30, 190, .3, 'up');
  s += r(192, 60, 10, 18, '#1a1c22') + r(192, 110, 10, 18, '#1a1c22');
  for (let i = 0; i < 3; i++) s += `<g><animateMotion path="M${170 - i * 6},${14 + i * 4} a${30 + i * 6},8 0 1,${i % 2} ${60 + i * 12},0 a${30 + i * 6},8 0 1,${i % 2} -${60 + i * 12},0" dur="${12 + i * 3}s" repeatCount="indefinite"/><g>${anT('scale', '1 1;1 -.5;1 1', .45)}<path d="M-4,0 q2,-3 4,0 q2,-3 4,0" fill="none" stroke="#222" stroke-width="1.2"/></g></g>`;
  s += p('M180,210 L180,160 Q200,140 220,160 L220,210Z', f.warden ? '#1a1c22' : '#3a2a1c');
  s += mist(195, 7, 55, '#e8ecf2', f.warden ? .2 : .5);
  if (!f.warden) s += `<g id="warden">${person(200, 222, { robe: true, tunic: '#4a4c55', cloak: '#33353d', hood: '#2a2c33', hidden: true, sword: true, s: 1.3 })}</g>`;
  s += p('M0,225 L80,215 L80,250 L0,250Z', '#5d5547');
  return s;
};

ART.towertop = (f) => {
  const lit = f.lit || f.nightLit;
  let s = f.lit ? sky('tts', '#ffb86a', '#fff2c8', '#ffd89a') : sky('tts', '#0e1430', '#4a3a6a') + stars(60, 77, 150);
  if (f.lit) s += c(70, 150, 40, '#fff2b0', 'opacity=".9"') + sunGlow(70, 150, 120, '#fff2b0');
  s += hills(150, f.lit ? '#7ca061' : '#2a3a3a', 10, 60) + hills(175, f.lit ? '#6c9150' : '#22302f', 8, 61);
  if (!f.lit) s += `<g opacity=".8">${r(30, 166, 3, 3, '#ffd36b')}${r(300, 172, 3, 3, '#ffd36b')}${r(312, 170, 2, 2, '#ffd36b')}</g>`;
  s += r(0, 190, W, 60, '#6f727b') + crenels(0, 198, W, '#6f727b', 20) + r(0, 198, W, 4, '#00000030');
  s += r(170, 175, 60, 22, '#55585f');
  s += lantern(200, 170, lit, 'lanternG');
  s += r(330, 196, 60, 54, '#3a3c42') + p('M340,250 L340,215 L380,215 L380,250Z', '#1a1b1f');
  return s;
};

// ---------------- Prologue, title, map ----------------
const PRO = {
  lantern: () => ART.towertop({ nightLit: 1 }) + mist(215, 6, 91, '#cfd6e8', .25),
  arrives: () => ART.towertop({ nightLit: 1 }) + `<g opacity="0">${once('opacity', 0, 1, 2.5, .3)}<g>${anT1('translate', '0 30;0 0', 2.8)}${person(280, 232, { robe: true, tunic: '#4a4c55', cloak: '#33353d', hood: '#2a2c33', hidden: true, s: 1.4, flip: true })}</g></g>` + mist(215, 8, 92, '#cfd6e8', .45),
  snuffed: () => ART.towertop({}) + person(262, 232, { robe: true, tunic: '#4a4c55', cloak: '#33353d', hood: '#2a2c33', hidden: true, s: 1.4, flip: true }) +
    `<g opacity="1">${once('opacity', 1, 0, 1.2, .4)}${lantern(200, 170, true)}</g>` + `<rect width="400" height="250" fill="#000" opacity="0">${once('opacity', 0, .55, 3, 1)}</rect>`,
  feast: () => {
    let s = hallBase(true);
    s += r(40, 165, 320, 10, '#6b4426') + r(48, 175, 6, 30, '#4a2e18') + r(346, 175, 6, 30, '#4a2e18') + r(40, 160, 320, 6, '#efe4c4');
    for (const fx of [80, 130, 270, 320]) s += el(fx, 158, 10, 4, '#c8a060') + c(fx - 3, 154, 3, '#d04030') + c(fx + 4, 155, 3, '#e0a020');
    for (const cx of [105, 295]) s += r(cx - 2, 138, 4, 20, '#eee5cc') + flame(cx, 138, .35) + glow(cx, 134, 24, '#ffd56b', .15, .25);
    s += r(184, 100, 32, 60, '#6b2a2a') + p('M184,100 L200,88 L216,100Z', '#6b2a2a');
    // The King sways, then topples sideways across the table; his crown tumbles to the floor; courtiers rush in.
    const KT = 'keyTimes="0;.3;.42;.62;.7;1"', SPL = 'calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.6 0 1 .5;.2 0 .4 1;.4 0 .6 1"';
    s += `<g>${anT1('rotate', '0 200 160;0 200 160;-7 200 160;86 200 160;80 200 160;80 200 160', 4.2, `${KT} ${SPL}`)}${person(200, 160, { robe: true, tunic: '#5a2a7a', beard: '#eee', hair: '#ddd', s: 1.05, still: true })}</g>`;
    // goblet knocked over as he falls
    s += `<g transform="translate(236 160)"><g>${anT1('rotate', '0 0 0;0 0 0;0 0 0;95 4 0;90 4 0;90 4 0', 4.2, KT)}${p('M-3,-12 L3,-12 L2,-5 L.6,-4 L.6,-1 L3,0 L-3,0 L-.6,-1 L-.6,-4 L-2,-5Z', '#d9b44a')}</g></g>`;
    // the crown: rides the fall, then drops and rolls along the floor
    s += `<g>${anT1('translate', '200 88;200 88;197 88;270 150;292 236;326 238', 4.2, 'keyTimes="0;.3;.42;.62;.78;1"')}<g>${anT1('rotate', '0;0;-6;86;200;420', 4.2, 'keyTimes="0;.3;.42;.62;.78;1"')}${p('M-7.4,4 L-6.3,-3.4 L-3.2,1.8 L0,-5.6 L3.2,1.8 L6.3,-3.4 L7.4,4Z', '#e8c040', 'stroke="#a8801a" stroke-width=".6"')}${c(0, 1, 1.2, '#c0392b')}</g></g>`;
    // courtiers rush toward him after he falls
    s += `<g>${anT1('translate', '0 0;0 0;0 0;0 0;34 -4;46 -6', 4.2, KT)}${person(90, 232, { robe: true, tunic: '#365b4a', scarf: '#efe8d8', s: 1.1 })}</g>`;
    s += `<g>${anT1('translate', '0 0;0 0;0 0;0 0;-26 -4;-38 -6', 4.2, KT)}${person(320, 232, { tunic: '#7a4a2a', hair: '#2b1d12', beard: '#2b1d12', s: 1.1, flip: true })}</g>`;
    s += `<rect width="400" height="250" fill="#000" opacity=".25"/>`;
    return s;
  },
  black: () => r(0, 0, W, H, '#000'),
  wren: () => {
    let s = hallBase(false) + r(0, 0, W, H, '#000', 'opacity=".35"');
    s += `<g transform="translate(200 236) scale(2.2)">${typeof knightSVG === 'function' ? knightSVG(0, false, false) : ''}</g>`;
    s += glow(200, 150, 120, '#fff3b0', .08, .14);
    return s;
  },
};
function titleArt() {
  let s = sky('tt', '#060a1c', '#3a2c55', '#1a1a3a') + stars(90, 123, 160);
  s += glow(300, 50, 50, '#f4f1dc', .12, .2) + c(300, 50, 14, '#f4f1dc');
  s += hills(150, '#151d2a', 14, 3, .8);
  s += r(92, 70, 18, 70, '#1d2230') + p('M88,72 L101,50 L114,72Z', '#141824') + c(101, 84, 3, '#3a3a4a');
  s += mist(110, 6, 7, '#9aa0c0', .25);
  s += hills(185, '#0e1420', 10, 8);
  s += r(300, 150, 40, 30, '#0b0f18') + r(296, 138, 10, 42, '#0b0f18') + r(334, 138, 10, 42, '#0b0f18') + crenels(296, 138, 48, '#0b0f18', 8) + r(316, 160, 3, 4, '#ffd36b', 'opacity=".8"');
  s += hills(215, '#080c14', 6, 9);
  s += fireflies(12, 33, 0, 150, 400, 90, '#ffe9a0');
  return s;
}
// Realm map: positions of places (also used by the map screen for taps)
const MAP_POS = { courtyard: [330, 120], crossroads: [215, 140], village: [300, 185], darkwood: [90, 150], moonpool: [55, 115], river: [210, 210], spinner: [150, 228], mountain: [230, 60], hermit: [275, 38], tower: [120, 55] };
function mapArt(visited, here) {
  let s = r(0, 0, W, H, '#e9d9b0') + r(6, 6, W - 12, H - 12, 'none', 'stroke="#8a6a3a" stroke-width="2"') + r(10, 10, W - 20, H - 20, 'none', 'stroke="#8a6a3a" stroke-width=".7"');
  const R = rng(77); for (let i = 0; i < 60; i++) s += c(R() * W, R() * H, R() * 8 + 2, '#c9b48a', `opacity="${(R() * .2).toFixed(2)}"`);
  s += p('M0,205 Q100,190 160,215 Q220,240 300,222 Q360,210 400,215', 'none', 'stroke="#6a9ac8" stroke-width="7" opacity=".8"');
  for (let i = 0; i < 14; i++) s += pine(30 + (i % 7) * 18, 140 + Math.floor(i / 7) * 26, .45, '#4a6a3a');
  for (const [mx, my] of [[200, 70], [240, 50], [280, 60], [320, 75]]) s += p(`M${mx - 22},${my + 18} L${mx},${my - 16} L${mx + 22},${my + 18}Z`, '#9a948a') + p(`M${mx},${my - 16} L${mx - 6},${my - 6} L${mx + 6},${my - 6}Z`, '#fff');
  s += p('M215,140 L330,120 M215,140 L300,185 M215,140 L90,150 M215,140 L210,210 M215,140 L230,70 M215,140 L120,62', 'none', 'stroke="#9a7a4a" stroke-width="2" stroke-dasharray="4 3"');
  s += `<text x="200" y="34" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#5a3a1a" font-variant="small-caps">The Realm of Wenlow</text>`;
  s += `<g transform="translate(360 220)">${c(0, 0, 12, 'none', 'stroke="#8a6a3a"')}${p('M0,-14 L3,0 L0,14 L-3,0Z', '#8a6a3a')}<text y="-16" font-size="7" text-anchor="middle" fill="#5a3a1a">N</text></g>`;
  const label = { courtyard: 'Castle Wenlow', crossroads: 'Crossroads', village: 'Ashby', darkwood: 'Darkwood', moonpool: 'Moon Pool', river: "Gethin's Ford", spinner: "Nan's Cottage", mountain: 'Crag Road', hermit: "Hermit's Cave", tower: 'Grey Tower' };
  for (const [k, [x, y]] of Object.entries(MAP_POS)) {
    const v = visited.includes(k);
    s += c(x, y, 6, v ? '#8a1f24' : '#b8a888', `stroke="#5a3a1a" stroke-width="1"`) + `<text x="${x}" y="${y + 16}" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="${v ? '#3a2410' : '#9a8a6a'}">${v ? label[k] : '?'}</text>`;
    if (k === here) s += `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#d9b44a" stroke-width="2">${an('r', '8;13;8', 1.5)}</circle>`;
  }
  return s;
}

// Duel backdrops and foes
const FOE_ART = {
  wolf: () => wolf(200, 205, 2.4),
  bandit: () => person(200, 230, { tunic: '#3f5a2a', hood: '#2f4a22', mask: '#222', sword: true, s: 2.6 }),
  warden: () => person(200, 235, { robe: true, tunic: '#4a4c55', cloak: '#33353d', hood: '#2a2c33', hidden: true, sword: true, s: 2.6 }),
};
function duelBackdrop(kind) {
  if (kind === 'wolf') return sky('db', '#121c1a', '#33463a') + r(0, 200, W, 50, '#1f2a1c') + fireflies(8, 3, 0, 60, 400, 120);
  if (kind === 'bandit') return sky('db', '#8ab4e0', '#eef2f6') + p('M0,150 L90,60 L170,120 L260,40 L400,130 L400,250 L0,250Z', '#8d8f98') + r(0, 210, W, 40, '#a5977b');
  return sky('db', '#2a3048', '#8a8fa0') + mist(200, 6, 5, '#cfd6e8', .4) + r(0, 210, W, 40, '#5d5547');
}

// Portraits: crop a character's head and shoulders
const PORTRAIT = {
  maud: { robe: true, tunic: '#365b4a', scarf: '#efe8d8' },
  brannoc: { tunic: '#7a4a2a', apron: '#4b3a2e', beard: '#2b1d12', hair: '#2b1d12' },
  hild: { robe: true, tunic: '#8a4a5a', hair: '#c9842e', longhair: true, apron: '#e8dcc0', cheeks: true },
  odo: { robe: true, tunic: '#6d6654', hood: '#5a5446', beard: '#bbb' },
  lady: { robe: true, tunic: '#cfe8ff', hair: '#e8f4ff', longhair: true, skin: '#e8f2ff' },
  wat: { tunic: '#3d5a7a', hair: '#888', beard: '#888' },
  nan: { robe: true, tunic: '#7a5a8a', scarf: '#d8d0c0', cheeks: true },
  jory: { tunic: '#3f5a2a', hood: '#2f4a22', mask: '#222' },
  joryFace: { tunic: '#3f5a2a', hood: '#2f4a22', skin: '#e8c09a' },
  ivo: { robe: true, tunic: '#6b5236', hood: '#5a4430', beard: '#f2f2f2' },
  warden: { robe: true, tunic: '#4a4c55', cloak: '#33353d', hood: '#2a2c33', hidden: true },
  king: { robe: true, tunic: '#5a2a7a', beard: '#eee', hair: '#ddd', crown: true },
  cat: 'cat', wolf: 'wolf', wren: 'wren',
};
function portraitSVG(key) {
  const o = PORTRAIT[key]; if (!o) return '';
  let inner, vb = '-16 -80 32 36';
  if (o === 'cat') { inner = cat(0, 0).replace(/<text[\s\S]*?<\/text>/, ''); vb = '-6 -24 24 24'; }
  else if (o === 'wolf') { inner = wolf(0, 0, 1); vb = '14 -48 36 36'; }
  else if (o === 'wren') { inner = typeof knightSVG === 'function' ? knightSVG(0, false, false) : ''; vb = '-15 -80 32 36'; }
  else inner = person(0, 0, Object.assign({}, o));
  return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${r(-60, -120, 160, 160, '#00000000')}${inner}</svg>`;
}

function iconSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#1b1410"/>${rgrad('ig', '#fff3a0', '#ff9a30')}<circle cx="256" cy="270" r="230" fill="url(#ig)" opacity=".55"/><g transform="translate(256 412) scale(3.4)">${lantern(0, 0, true).replace(/<defs>.*?<\/defs>/, '').replace(/<circle cx="0" cy="-40" r="70"[\s\S]*?<\/circle>/, '').replace(/<animate[^>]*\/>/g, '').replace(/<animateTransform[^>]*\/>/g, '')}</g></svg>`;
}
