/* बाहुनको खसी — the Bahun's goat. A scroll-driven film of the old tale: three thugs on a hill trail
   persuade a Bahun that the khasi on his shoulders is a dog, a dead calf, a donkey. No captions; two verses of the Gita. */
(() => {
'use strict';
const VERSE = {"4.40": "अज्ञश्चाश्रद्दधानश्च संशयात्मा विनश्यति ।\nनायं लोकोऽस्ति न परो न सुखं संशयात्मनः", "18.32": "अधर्मं धर्ममिति या मन्यते तमसावृता ।\nसर्वार्थान्विपरीतांश्च बुद्धिः सा पार्थ तामसी"};
const GITA = 'https://doctor69.github.io/geeta/verse/';
const DEV = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);

/* ---------- canvas + camera ---------- */
const cv = document.getElementById('stage'), c = cv.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let DPR = 1, W = 0, H = 0, S = 1, OX = 0, OY = 0, VX0 = 0, VX1 = 1600, VY0 = 0, VY1 = 900;
function resize(){
  DPR = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 1.75);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  // cover the screen, but always keep at least 900 virtual units of width in view (portrait phones)
  S = Math.min(Math.max(W / 1600, H / 900), W / 900);
  OX = (W - 1600 * S) / 2; OY = (H - 900 * S) / 2;
  VX0 = -OX / S; VX1 = (W - OX) / S; VY0 = -OY / S; VY1 = (H - OY) / S;
}
addEventListener('resize', resize); resize();
const base = () => c.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, DPR * OY);

/* ---------- small math ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2) / 2;
const seg = (k, a, b) => clamp((k - a) / (b - a));
const bell = (k, a, b, f = .15) => Math.min(seg(k, a, a + (b - a) * f), 1 - seg(k, b - (b - a) * f, b)); // 0→1→0 window
function rng(seed){ let a = Math.imul(seed + 1, 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
const TAU = Math.PI * 2;

/* ---------- painting helpers ---------- */
function fillAll(style){ c.fillStyle = style; c.fillRect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, VY1 - VY0 + 4); }
function vgrad(stops, y0 = VY0, y1 = VY1){ const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
const clear = col => col[0] === '#' ? col.slice(0, 7) + '00' : col.replace(/,[^,]*\)$/, ',0)'); // light must fade to itself, not to black
function glow(x, y, r, col, a = 1){ if(r <= 0 || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, clear(col)); c.save(); c.globalAlpha *= a; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }
function stars(t, n, seed, a = 1){ const r = rng(seed), g0 = c.globalAlpha; c.save(); for(let i=0;i<n;i++){ const x = lerp(VX0, VX1, r()), y = lerp(VY0, VY1, r()), s = r()*1.6 + .3, tw = .5 + .5*Math.sin(t*(1 + r()*2) + i); c.globalAlpha = g0 * a * (.3 + .7*tw) * (.4 + r()*.6); c.fillStyle = '#FFF4DE'; c.fillRect(x, y, s, s); } c.restore(); }
function mix(a, b, k){ const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; }
function rays(x, y, n, len, col, a, spin = 0){ const g0 = c.globalAlpha; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = col; for(let i=0;i<n;i++){ const ang = i/n*TAU + spin, w = .025 + (i%3)*.018; c.globalAlpha = g0*a*(.4 + .6*((i*7)%5)/4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang - w)*len, y + Math.sin(ang - w)*len); c.lineTo(x + Math.cos(ang + w)*len, y + Math.sin(ang + w)*len); c.closePath(); c.fill(); } c.restore(); }
function vignette(){ c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const w = cv.width, h = cv.height, g = c.createRadialGradient(w/2, h*.46, Math.min(w, h)*.32, w/2, h/2, Math.hypot(w, h)*.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,28,44,.16)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore(); }
/* rendered backdrops: eroded 3D terrain, drawn once offline (see /img) */
const PIC = {}; function pic(n){ if(!PIC[n]){ PIC[n] = new Image(); PIC[n].src = '../../img/' + n + '.webp'; } return PIC[n]; }
function range(name, base, tall, o = {}){ // standing on y = base; tall = height of the picture; the great peak stays near fx
  const im = pic(name); if(!im.complete || !im.naturalWidth) return; const ar = im.naturalWidth/im.naturalHeight, span = VX1 - VX0 + 40, w = Math.max(span, tall*ar), h = w/ar, pk = name === 'kailash' ? .487 : .68;
  const x = Math.min(VX0 - 20, Math.max(VX1 + 20 - w, (o.fx ?? 1000) - w*pk)); const g0 = c.globalAlpha; c.globalAlpha = g0*(o.a ?? 1); c.drawImage(im, x, base - h, w, h); c.globalAlpha = g0; }
const PUFF = []; function puffArt(v){ if(PUFF[v]) return PUFF[v]; const q = document.createElement('canvas'); q.width = 520; q.height = 240; const g = q.getContext('2d'), R = rng(97 + v*31);
  const blob = (x, y, r, col, a) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(${col},${a})`); k.addColorStop(.55, `rgba(${col},${a*.55})`); k.addColorStop(1, `rgba(${col},0)`); g.fillStyle = k; g.fillRect(x - r, y - r, r*2, r*2); };
  const P = Array.from({ length: 46 }, () => { const u = R()*2 - 1, up = R(); return [260 + u*185, 158 - up*(1 - u*u)*88, 22 + (1 - Math.abs(u))*30*R() + 10]; });
  P.forEach(([x, y, r]) => blob(x, y + 13, r*1.25, '190,196,224', .34)); P.forEach(([x, y, r]) => blob(x + 5, y - 7, r, '255,255,255', .6));
  g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, 150, 0, 208); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 150, 520, 90); return (PUFF[v] = q); }
function puff(x, y, w, v = 0, a = .9){ const g0 = c.globalAlpha; c.globalAlpha = g0*a; c.drawImage(puffArt(v % 4), x - w/2, y - w*.26, w, w*.46); c.globalAlpha = g0; }
function sky(t, n, y0, y1, a = .85){ const R = rng(n + 5); for(let i=0;i<n;i++){ const w = 220 + R()*320, x = VX0 - 300 + ((R()*(VX1 - VX0 + 600) + t*(5 + R()*7)) % (VX1 - VX0 + 600)); puff(x, lerp(y0, y1, R()), w, i, a); } }
function contact(x, y, w, a = .26){ c.save(); c.translate(x, y); c.scale(1, .16); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(40,24,30,${a})`); g.addColorStop(1, 'rgba(40,24,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); } // where feet meet ground
function turf(y0, y1, n, seed, dark, light, scroll = 0){ const R = rng(seed), L = VX1 - VX0 + 80; c.lineCap = 'round'; for(let i=0;i<n;i++){ const q = Math.pow(R(), .8), y = lerp(y0, y1, q), x = VX0 - 40 + (((R()*L - scroll) % L) + L) % L, s = .5 + q*1.1; c.strokeStyle = R() < .5 ? dark : light; c.lineWidth = 1.6*s; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 2*s, y - 8*s, x - 6*s, y - 13*s); c.moveTo(x, y); c.quadraticCurveTo(x + 1*s, y - 9*s, x + 1*s, y - 16*s); c.moveTo(x, y); c.quadraticCurveTo(x + 3*s, y - 7*s, x + 8*s, y - 11*s); c.stroke(); } }
/* a branching tree, built once: dir = growth angle; leaves on the outer twigs */
function makeTree(seed, x, y, dir, len, w, depth, spread, leafEvery){
  const r = rng(seed), segs = [], leaves = [];
  const grow = (x, y, a, len, w, d) => { const x2 = x + Math.cos(a)*len, y2 = y + Math.sin(a)*len; segs.push([x, y, x2, y2, w]);
    if(leafEvery && d <= (leafEvery > 3 ? 3 : 2)) for(let i=0;i<leafEvery;i++) leaves.push([x2 + (r() - .5)*40, y2 + (r() - .5)*40, r()*TAU, .7 + r()*.6, r()]);
    if(d === 0) return; const n = 2 + (r() < .35 ? 1 : 0);
    for(let i=0;i<n;i++) grow(x2, y2, a + (i - (n - 1)/2)*spread + (r() - .5)*.4, len*(.7 + r()*.12), Math.max(1, w*.68), d - 1); };
  grow(x, y, dir, len, w, depth); return { segs, leaves };
}
function leaf(){ c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-12, -4, -14, -20, -2, -24); c.lineTo(0, -34); c.lineTo(2, -24); c.bezierCurveTo(14, -20, 12, -4, 0, 0); c.fill(); } // peepal: heart with a drip tip
function drawTree(T, col, leafCols, t){ c.strokeStyle = col; c.lineCap = 'round'; for(const [x1, y1, x2, y2, w] of T.segs){ c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  if(leafCols) for(const [x, y, a, s, r] of T.leaves){ c.save(); c.translate(x, y); c.rotate(a + Math.sin(t*1.6 + r*20)*.22); c.scale(s*.8, s*.8); c.fillStyle = leafCols[(r*leafCols.length)|0]; leaf(); c.restore(); } }
function camera(x, y, z, fn){ { const hx = (VX1 - VX0)/2/z, hy = (VY1 - VY0)/2/z; x = Math.min(Math.max(x, VX0 + hx), VX1 - hx); y = Math.min(Math.max(y, VY0 + hy), VY1 - hy); } c.save(); c.translate(800, 450); c.scale(z, z); c.translate(-x, -y); fn(); c.restore(); }
const dust = Array.from({length: 90}, (_, i) => { const r = rng(i + 7); return { x: r()*1600, y: 300 + r()*560, s: .6 + r()*2.2, v: .2 + r()*.6, p: r()*TAU }; });
function drawDust(t, a = .5, frozen = false){ const g0 = c.globalAlpha; c.save(); c.fillStyle = '#F6D7A7'; for(const d of dust){ const x = ((d.x + (frozen ? 0 : t*30*d.v)) % 1800) - 100, y = d.y + Math.sin(d.p + (frozen ? 0 : t*.6))*8; c.globalAlpha = g0 * a * (.25 + d.s/4); c.beginPath(); c.arc(x, y, d.s, 0, TAU); c.fill(); } c.restore(); }

const SKIN = '#C98B5E', KRISHNA = '#3B5FB4', GOLD = '#E3B04B', MAROON = '#7C2333', PITAMBAR = '#F2B632';
function crown(x, y, s, feather){
  c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - 11*s, y); c.lineTo(x - 9*s, y - 16*s); c.lineTo(x - 4*s, y - 10*s); c.lineTo(x, y - 24*s); c.lineTo(x + 4*s, y - 10*s); c.lineTo(x + 9*s, y - 16*s); c.lineTo(x + 11*s, y); c.closePath(); c.fill();
  if(feather){ // peacock feather
    c.save(); c.translate(x + 6*s, y - 18*s); c.rotate(.5);
    c.fillStyle = '#2E8B6E'; c.beginPath(); c.ellipse(0, -14*s, 6*s, 15*s, 0, 0, TAU); c.fill();
    c.fillStyle = '#1F4FA8'; c.beginPath(); c.ellipse(0, -18*s, 3.4*s, 5*s, 0, 0, TAU); c.fill();
    c.fillStyle = '#E8C547'; c.beginPath(); c.arc(0, -18*s, 1.6*s, 0, TAU); c.fill();
    c.restore();
  }
}
/* Krishna, facing right, standing at the reins. y = the chariot floor. */
function krishna(x, y, s, o = {}){
  const t = o.t || 0;
  if(o.halo) glow(x, y - 80*s, 120*s*o.halo, 'rgba(255,214,120,.55)', 1);
  c.fillStyle = PITAMBAR; c.beginPath(); c.moveTo(x - 15*s, y - 58*s); c.lineTo(x + 15*s, y - 58*s); c.lineTo(x + 19*s, y); c.lineTo(x - 19*s, y); c.closePath(); c.fill();
  c.fillStyle = KRISHNA; c.beginPath(); c.moveTo(x - 13*s, y - 90*s); c.lineTo(x + 13*s, y - 90*s); c.lineTo(x + 15*s, y - 56*s); c.lineTo(x - 15*s, y - 56*s); c.closePath(); c.fill();
  c.fillStyle = '#E8862E'; for(let i=0;i<7;i++){ c.beginPath(); c.arc(x - 9*s + i*3*s, y - 84*s + Math.sin(i/6*Math.PI)*12*s, 2.2*s, 0, TAU); c.fill(); } // garland
  c.strokeStyle = KRISHNA; c.lineCap = 'round'; c.lineWidth = 7*s;
  const reach = o.reins === false ? 0 : 1;
  c.beginPath(); c.moveTo(x + 8*s, y - 84*s); c.lineTo(x + 26*s, y - 66*s); c.lineTo(x + (34 + 8*reach)*s, y - 70*s); c.stroke(); // rein arm
  c.beginPath(); c.moveTo(x - 6*s, y - 84*s); c.lineTo(x - 2*s, y - 62*s + Math.sin(t*2)*2*s); c.stroke();
  c.fillStyle = KRISHNA; c.beginPath(); c.arc(x + 2*s, y - 103*s, 13*s, 0, TAU); c.fill();
  c.fillStyle = '#1A1630'; c.beginPath(); c.arc(x - 6*s, y - 101*s, 9*s, Math.PI*.6, Math.PI*1.5); c.fill(); // hair
  c.fillStyle = '#F4F1EA'; c.beginPath(); c.ellipse(x + 9*s, y - 105*s, 2.6*s, 1.8*s, 0, 0, TAU); c.fill(); c.fillStyle = '#1A1218'; c.beginPath(); c.arc(x + 10*s, y - 105*s, 1.2*s, 0, TAU); c.fill(); // eye
  c.strokeStyle = '#F4F1EA'; c.lineWidth = 1.2*s; c.beginPath(); c.moveTo(x + 13*s, y - 115*s); c.lineTo(x + 13*s, y - 109*s); c.stroke(); // tilak
  c.fillStyle = GOLD; c.beginPath(); c.arc(x - 3*s, y - 95*s, 2.4*s, 0, TAU); c.fill(); // earring
  crown(x + 1*s, y - 113*s, s, true);
}
/* ---------- the animals: what he carries, and what he is told he carries ---------- */
/* drawn lying across a pair of shoulders, facing right, centred on the body; legs hang to the hands */
function beast(kind, t){
  c.lineCap = 'round'; c.lineJoin = 'round';
  if(kind === 'goat'){
    c.strokeStyle = '#5A3E28'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, 4); c.lineTo(18, 24); c.moveTo(26, 4); c.lineTo(24, 24); c.moveTo(-20, 4); c.lineTo(-6, 22); c.moveTo(-26, 4); c.lineTo(-10, 24); c.stroke(); // legs, held
    c.fillStyle = '#7A5A3C'; c.beginPath(); c.ellipse(0, 0, 34, 15, 0, 0, TAU); c.fill(); c.fillStyle = '#F2ECE0'; c.beginPath(); c.ellipse(-8, -4, 12, 8, .3, 0, TAU); c.fill();
    c.fillStyle = '#7A5A3C'; c.beginPath(); c.moveTo(-32, -6); c.lineTo(-40, -16 + Math.sin(t*6)*3); c.lineTo(-34, -2); c.fill(); // tail
    c.save(); c.translate(36, -6); c.rotate(.5 + Math.sin(t*2)*.08); c.fillStyle = '#6A4A30'; c.beginPath(); c.ellipse(8, 0, 13, 8, 0, 0, TAU); c.fill();
    c.strokeStyle = '#3A2A1A'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -6); c.quadraticCurveTo(-8, -18, -16, -12); c.stroke(); // horn
    c.fillStyle = '#5A3E28'; c.beginPath(); c.ellipse(0, 4, 4, 9, .4, 0, TAU); c.fill(); // ear
    c.fillStyle = '#E8E0D0'; c.beginPath(); c.moveTo(16, 6); c.lineTo(14, 16); c.lineTo(20, 6); c.fill(); // beard
    c.fillStyle = '#1A1210'; c.beginPath(); c.arc(8, -3, 1.6, 0, TAU); c.fill(); c.restore();
    c.fillStyle = '#C0392B'; c.beginPath(); c.arc(30, 2, 3, 0, TAU); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(30, 8, 3.2, 0, TAU); c.fill(); // red tika string and the little bell
  }
  if(kind === 'dog'){
    c.strokeStyle = '#8A6A3A'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, 4); c.lineTo(18, 24); c.moveTo(26, 4); c.lineTo(24, 24); c.moveTo(-20, 4); c.lineTo(-6, 22); c.moveTo(-26, 4); c.lineTo(-10, 24); c.stroke();
    c.fillStyle = '#B08850'; c.beginPath(); c.ellipse(0, 0, 32, 13, 0, 0, TAU); c.fill();
    c.strokeStyle = '#B08850'; c.lineWidth = 6; c.beginPath(); c.moveTo(-30, -4); c.quadraticCurveTo(-46, -26, -30, -28 + Math.sin(t*14)*4); c.stroke(); // curled tail, wagging
    c.save(); c.translate(34, -8); c.rotate(.2); c.fillStyle = '#B08850'; c.beginPath(); c.ellipse(6, 0, 12, 10, 0, 0, TAU); c.ellipse(18, 4, 9, 6, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-2, -6); c.lineTo(2, -20); c.lineTo(8, -8); c.fill(); // pricked ear
    c.fillStyle = '#1A1210'; c.beginPath(); c.arc(26, 3, 2.4, 0, TAU); c.fill(); c.beginPath(); c.arc(8, -2, 1.8, 0, TAU); c.fill();
    c.fillStyle = '#E86A7A'; c.beginPath(); c.ellipse(20, 12 + Math.sin(t*10)*1.5, 3, 6, 0, 0, TAU); c.fill(); c.restore(); // tongue
  }
  if(kind === 'calf'){
    c.strokeStyle = '#B8A890'; c.lineWidth = 6; c.beginPath(); c.moveTo(20, 4); c.lineTo(22, 28); c.moveTo(26, 4); c.lineTo(28, 28); c.moveTo(-20, 4); c.lineTo(-8, 26); c.moveTo(-26, 4); c.lineTo(-12, 28); c.stroke();
    c.fillStyle = '#D8C8B0'; c.beginPath(); c.ellipse(0, 0, 36, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#8A6A4A'; c.beginPath(); c.ellipse(10, -4, 10, 7, 0, 0, TAU); c.ellipse(-16, 2, 8, 6, 0, 0, TAU); c.fill();
    c.save(); c.translate(38, 0); c.rotate(1.2); c.fillStyle = '#D8C8B0'; c.beginPath(); c.ellipse(10, 0, 15, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#E8B0A0'; c.beginPath(); c.ellipse(22, 0, 6, 7, 0, 0, TAU); c.fill();
    c.strokeStyle = '#1A1210'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, -7); c.lineTo(11, -2); c.moveTo(11, -7); c.lineTo(6, -2); c.stroke(); // x for an eye: dead
    c.fillStyle = '#E86A7A'; c.beginPath(); c.ellipse(24, 8, 3, 6, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = 'rgba(60,80,40,.7)'; c.lineWidth = 1.2; for(let i=0;i<3;i++){ const a = t*8 + i*2; c.beginPath(); c.arc(Math.cos(a)*30, -26 + Math.sin(a*1.3)*8, 1.6, 0, TAU); c.stroke(); } // flies
  }
  if(kind === 'donkey'){
    c.strokeStyle = '#6A6A70'; c.lineWidth = 6; c.beginPath(); c.moveTo(20, 4); c.lineTo(18, 28); c.moveTo(26, 4); c.lineTo(24, 28); c.moveTo(-20, 4); c.lineTo(-6, 26); c.moveTo(-26, 4); c.lineTo(-10, 28); c.stroke();
    c.fillStyle = '#8A8A92'; c.beginPath(); c.ellipse(0, 0, 40, 18, 0, 0, TAU); c.fill(); c.fillStyle = '#D8D8DC'; c.beginPath(); c.ellipse(4, 8, 26, 7, 0, 0, TAU); c.fill();
    c.strokeStyle = '#4A4A52'; c.lineWidth = 3; c.beginPath(); c.moveTo(-38, -2); c.quadraticCurveTo(-50, 6, -48, 20); c.stroke();
    c.save(); c.translate(40, -10); c.rotate(-.1); c.fillStyle = '#8A8A92'; c.beginPath(); c.ellipse(14, 0, 20, 11, .3, 0, TAU); c.fill(); c.fillStyle = '#D8D8DC'; c.beginPath(); c.ellipse(30, 7, 8, 7, 0, 0, TAU); c.fill();
    const flap = Math.sin(t*5)*.15; c.fillStyle = '#8A8A92'; [[-.5, 0], [-.2, 6]].forEach(([a, dx]) => { c.save(); c.translate(dx, -6); c.rotate(a + flap); c.beginPath(); c.ellipse(0, -22, 6, 24, 0, 0, TAU); c.fill(); c.fillStyle = '#C8A8A8'; c.beginPath(); c.ellipse(0, -22, 3, 18, 0, 0, TAU); c.fill(); c.fillStyle = '#8A8A92'; c.restore(); }); // the ears
    c.fillStyle = '#1A1210'; c.beginPath(); c.arc(16, -4, 2, 0, TAU); c.fill(); c.fillStyle = '#F4F1EA'; c.fillRect(28, 12, 6, 4); c.restore(); // eye, teeth
    c.fillStyle = '#3A3A42'; for(let i=0;i<5;i++){ c.beginPath(); c.ellipse(30 - i*6, -22 + i*2, 3, 6, .4, 0, TAU); c.fill(); } // mane
  }
}
/* the goat shifting into what he is told: m = 0 (goat) .. 1 (the other), with a flicker as it begins */
function carried(kind, m, t){
  const fl = m > 0 && m < 1 ? (Math.sin(t*40) > 0 ? 1 : 0) : 0, g0 = c.globalAlpha;
  const mm = m > .02 && m < .5 ? (fl ? m*1.6 : m*.4) : m;
  if(mm < 1){ c.globalAlpha = g0*(1 - mm); beast('goat', t); }
  if(mm > 0){ c.globalAlpha = g0*mm; beast(kind, t); if(m > 0 && m < 1){ glow(0, 0, 70, 'rgba(255,240,200,.4)'); } }
  c.globalAlpha = g0;
}

/* ---------- people ---------- */
/* the Bahun: daura suruwal, Dhaka topi, tika, shikha; facing right. mood: 'proud' | 'unsure' | 'worried' | 'shock'
   o: ph, carry (kind, m) or null, jump, inspect (0..1 lifts the animal to his nose), bath */
function bahun(x, y, s, o = {}){ if(y < 860) contact(x, y + 2, 34*s);
  const t = o.t || 0, ph = o.ph || 0, mood = o.mood || 'proud', jump = o.jump || 0, inspect = o.inspect || 0;
  const skin = '#C89068', cloth = '#F2ECDC', shade = '#D8D0BC';
  c.save(); c.translate(x, y - jump*90); c.scale(s*(o.flip ? -1 : 1), s); c.lineCap = 'round'; c.lineJoin = 'round';
  const leg = (p, back) => { const lift = Math.max(0, Math.cos(p))*8, fx = Math.sin(p)*22 + (jump ? (back ? -14 : 18) : 0), kx = Math.sin(p)*12 + 6*Math.max(0, Math.cos(p)), ky = -42 - jump*10;
    c.strokeStyle = back ? shade : cloth; c.lineWidth = 10; c.beginPath(); c.moveTo(0, -82); c.lineTo(kx, ky); c.lineTo(fx, -lift); c.stroke();
    c.strokeStyle = '#3A2A1A'; c.lineWidth = 6; c.beginPath(); c.moveTo(fx - 2, -lift); c.lineTo(fx + 10, -lift); c.stroke(); };
  leg(ph + Math.PI, true); leg(ph, false);
  c.save(); c.translate(0, -100); c.rotate((o.lean || 0) + (mood === 'worried' ? .08 : 0) + inspect*.12);
  // daura: the long shirt, tied at the side, to the knee
  c.fillStyle = cloth; c.beginPath(); c.moveTo(-12, -46); c.lineTo(12, -46); c.lineTo(17, 34); c.lineTo(-15, 36); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, -44); c.lineTo(10, 32); c.moveTo(-4, -30); c.lineTo(6, -24); c.moveTo(-4, -18); c.lineTo(6, -12); c.stroke();
  c.fillStyle = '#3A3A44'; c.beginPath(); c.moveTo(-12, -44); c.lineTo(11, -44); c.lineTo(10, -8); c.lineTo(-12, -6); c.closePath(); c.fill(); // waistcoat
  // the carried animal, across his shoulders (or lifted to his nose)
  if(o.carry){ c.save(); c.translate(lerp(0, 30, inspect), lerp(-56, -60, inspect)); c.rotate(-inspect*.2); carried(o.carry[0], o.carry[1], t); c.restore(); }
  // arms
  c.strokeStyle = cloth; c.lineWidth = 8;
  if(o.carry){ c.beginPath(); c.moveTo(4, -40); c.lineTo(16, -26); c.lineTo(lerp(18, 50, inspect), lerp(-32, -40, inspect)); c.stroke(); c.strokeStyle = shade; c.beginPath(); c.moveTo(-4, -40); c.lineTo(2, -24); c.lineTo(lerp(4, 20, inspect), lerp(-34, -42, inspect)); c.stroke(); }
  else if(o.bath){ const sc = Math.sin(t*16)*8; c.beginPath(); c.moveTo(4, -40); c.lineTo(18, -54); c.lineTo(8 + sc, -66); c.stroke(); c.strokeStyle = shade; c.beginPath(); c.moveTo(-4, -40); c.lineTo(-14, -26); c.lineTo(-2 - sc, -16); c.stroke(); }
  else if(jump > 0 || mood === 'shock'){ c.beginPath(); c.moveTo(4, -40); c.lineTo(20, -60); c.lineTo(26, -82); c.stroke(); c.strokeStyle = shade; c.beginPath(); c.moveTo(-4, -40); c.lineTo(-18, -60); c.lineTo(-16, -84); c.stroke(); }
  else { c.beginPath(); c.moveTo(4, -40); c.lineTo(6 + Math.sin(ph + Math.PI)*8, -16); c.lineTo(8 + Math.sin(ph + Math.PI)*12, 2); c.stroke(); c.strokeStyle = shade; c.beginPath(); c.moveTo(-4, -40); c.lineTo(-4 + Math.sin(ph)*8, -16); c.lineTo(-2 + Math.sin(ph)*12, 2); c.stroke(); }
  c.fillStyle = skin; c.fillRect(-4, -52, 9, 8);
  // head
  c.save(); c.translate(2, -62); c.rotate(o.sniff ? Math.sin(t*12)*.08 : 0);
  c.fillStyle = skin; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(11, -3); c.lineTo(17, 3); c.lineTo(11, 5); c.fill(); // nose
  c.fillStyle = '#1A1210'; c.beginPath(); c.arc(-6, -9, 3, 0, TAU); c.fill(); // shikha
  c.fillStyle = '#3A2A1A'; c.beginPath(); c.moveTo(4, 7); c.quadraticCurveTo(10, 9, 13, 6); c.lineTo(12, 9); c.quadraticCurveTo(8, 11, 4, 9); c.fill(); // moustache
  // topi: the Dhaka cap, its pattern
  c.save(); c.rotate(-.12); c.fillStyle = '#7C2333'; c.beginPath(); c.moveTo(-12, -6); c.lineTo(10, -8); c.lineTo(8, -20); c.lineTo(-11, -17); c.closePath(); c.fill();
  c.fillStyle = '#E3B04B'; for(let i=0;i<4;i++) c.fillRect(-9 + i*5, -15, 2, 2); c.fillStyle = '#3A6A8A'; for(let i=0;i<4;i++) c.fillRect(-7 + i*5, -11, 2, 2); c.restore();
  c.fillStyle = '#C0392B'; c.fillRect(8, -6, 2.5, 6); // tika
  // eyes, by mood
  c.fillStyle = '#1A1210'; c.strokeStyle = '#1A1210'; c.lineWidth = 1.4;
  if(mood === 'shock'){ c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(7, -2, 4, 0, TAU); c.fill(); c.fillStyle = '#1A1210'; c.beginPath(); c.arc(8, -2, 1.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(9, 9, 2.6, 3.4, 0, 0, TAU); c.fill(); }
  else if(mood === 'bath'){ c.beginPath(); c.moveTo(5, -2); c.lineTo(10, -2); c.stroke(); }
  else { c.beginPath(); c.arc(8, -2, 1.6, 0, TAU); c.fill(); c.beginPath(); c.moveTo(4, mood === 'proud' ? -6 : -7); c.lineTo(11, mood === 'proud' ? -7 : -4); c.stroke(); }
  if(mood === 'worried' || mood === 'shock'){ c.fillStyle = 'rgba(160,210,240,.9)'; const d = (t*1.2) % 1; c.beginPath(); c.moveTo(-10, -10 + d*14); c.quadraticCurveTo(-14, -4 + d*14, -10, -2 + d*14); c.quadraticCurveTo(-6, -4 + d*14, -10, -10 + d*14); c.fill(); }
  c.restore();
  c.restore();
  c.restore();
}
/* a thug, facing left. pose: 'walk' | 'namaste' | 'point' | 'laugh' | 'nose' | 'ears' | 'huddle' | 'eat' */
const THUGS = [
  { skin: '#A87048', shirt: '#4A6A3A', pants: '#2E2E34', hat: '#1E1E24', tall: 1.08, belly: 0, stache: true },
  { skin: '#B07850', shirt: '#8A3A2A', pants: '#3A3028', hat: null, tall: .92, belly: 1, stache: false },
  { skin: '#9A6440', shirt: '#2E4A6A', pants: '#2A2A30', hat: '#6A4A2A', tall: 1, belly: 0, stache: true, beard: true },
  { skin: '#B88860', shirt: '#E8E0C8', pants: '#8A7A5A', hat: '#3A6A8A', tall: .96, belly: .6, stache: true }, // the goat seller, an honest man
];
function thug(x, y, s, who, o = {}){ contact(x, y + 2, 34*s);
  const T = THUGS[who], t = o.t || 0, pose = o.pose || 'walk', ph = o.ph || 0, laugh = pose === 'laugh' ? Math.abs(Math.sin(t*14))*4 : 0;
  c.save(); c.translate(x, y); c.scale(-s*(o.flip ? -1 : 1), s*T.tall); c.lineCap = 'round'; c.lineJoin = 'round';
  const leg = (p, back) => { const lift = pose === 'walk' ? Math.max(0, Math.cos(p))*8 : 0, a = pose === 'walk' ? Math.sin(p) : 0;
    c.strokeStyle = back ? mix(T.pants, '#000000', .3) : T.pants; c.lineWidth = 10; c.beginPath(); c.moveTo(0, -82); c.lineTo(a*12 + 4, -42); c.lineTo(a*22, -lift); c.stroke(); c.strokeStyle = '#1A1410'; c.lineWidth = 6; c.beginPath(); c.moveTo(a*22 - 2, -lift); c.lineTo(a*22 + 10, -lift); c.stroke(); };
  leg(ph + Math.PI, true); leg(ph, false);
  c.save(); c.translate(0, -100 - laugh); c.rotate(pose === 'laugh' ? -.18 : pose === 'huddle' ? .4 : 0);
  c.fillStyle = T.shirt; c.beginPath(); c.moveTo(-12, -46); c.lineTo(12, -46); c.lineTo(14 + T.belly*10, -10); c.lineTo(12, 18); c.lineTo(-13, 18); c.closePath(); c.fill();
  c.strokeStyle = T.skin; c.lineWidth = 7;
  const arm = (near) => { c.strokeStyle = near ? T.skin : mix(T.skin, '#000000', .25); c.beginPath(); c.moveTo(near ? 4 : -4, -40);
    if(pose === 'point' && near){ c.lineTo(22, -44); c.lineTo(44, -50); }
    else if(pose === 'namaste'){ c.lineTo(14, -26); c.lineTo(16, -42); }
    else if(pose === 'laugh'){ near ? (c.lineTo(16, -20), c.lineTo(10, -8)) : (c.lineTo(-10, -60), c.lineTo(0, -72)); }
    else if(pose === 'nose'){ near ? (c.lineTo(16, -50), c.lineTo(15, -64)) : (c.lineTo(-6, -18), c.lineTo(0, 0)); }
    else if(pose === 'ears'){ near ? (c.lineTo(14, -62), c.lineTo(6, -84)) : (c.lineTo(-12, -62), c.lineTo(-8, -86)); }
    else if(pose === 'eat'){ near ? (c.lineTo(18, -30), c.lineTo(16, -60)) : (c.lineTo(-4, -18), c.lineTo(4, -4)); }
    else if(pose === 'huddle'){ c.lineTo(18, -30); c.lineTo(32, -36); }
    else { const a = Math.sin(ph + (near ? Math.PI : 0)); c.lineTo(a*8, -16); c.lineTo(a*12, 2); }
    c.stroke(); };
  arm(false);
  // head
  c.fillStyle = T.skin; c.beginPath(); c.arc(2, -60, 12, 0, TAU); c.fill(); c.beginPath(); c.moveTo(12, -63); c.lineTo(17, -57); c.lineTo(12, -55); c.fill();
  if(T.hat){ c.fillStyle = T.hat; c.beginPath(); c.moveTo(-11, -66); c.lineTo(11, -68); c.lineTo(9, -78); c.lineTo(-10, -76); c.closePath(); c.fill(); }
  else { c.fillStyle = '#1A1210'; c.beginPath(); c.arc(0, -63, 12, Math.PI*.9, Math.PI*1.9); c.fill(); }
  if(T.stache){ c.fillStyle = '#1A1210'; c.beginPath(); c.moveTo(6, -54); c.quadraticCurveTo(12, -52, 16, -56); c.lineTo(14, -52); c.quadraticCurveTo(10, -50, 6, -51); c.fill(); }
  if(T.beard){ c.fillStyle = '#2A1A10'; c.beginPath(); c.moveTo(0, -52); c.quadraticCurveTo(8, -40, 14, -52); c.fill(); }
  c.fillStyle = '#1A1210';
  if(pose === 'laugh'){ c.strokeStyle = '#1A1210'; c.lineWidth = 1.4; c.beginPath(); c.arc(8, -62, 2.4, Math.PI*1.1, Math.PI*1.9); c.stroke(); c.beginPath(); c.ellipse(11, -51, 3, 2 + laugh*.4, 0, 0, TAU); c.fill(); }
  else { c.beginPath(); c.arc(8, -62, 1.6, 0, TAU); c.fill(); if(o.sly){ c.strokeStyle = '#1A1210'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(4, -66); c.lineTo(11, -64); c.stroke(); c.beginPath(); c.arc(11, -52, 3, .1, 1.2); c.stroke(); } }
  arm(true);
  c.restore();
  c.restore();
}

/* ---------- the hills ---------- */
function hills(t, o = {}){
  const eve = o.eve || 0;
  fillAll(vgrad([[0, mix('#74ACE2', '#7276B8', eve)], [.6, mix('#E4F0F8', '#FBC4A0', eve)], [1, '#8AA86A']]));
  glow(1250, 200, 120, 'rgba(255,240,210,.5)', 1 - eve);
  sky(t, 6, 50, 230, .85); range(eve > .5 ? 'himalaya-dusk' : 'himalaya-day', 690, 500, { fx: 900 });
  // terraced hills
  [[590, '#9CB870', 3], [640, '#86A85A', 7], [700, '#729848', 11]].forEach(([base, col, seed]) => { c.fillStyle = vgrad([[0, mix(col, '#A08868', eve*.45)], [1, mix(col === '#729848' ? '#4E7436' : '#6A8E48', '#6A6048', eve*.5)]], base - 90, base + 120); c.beginPath(); c.moveTo(VX0, VY1); for(let x2 = VX0; x2 <= VX1; x2 += 30) c.lineTo(x2, base - Math.sin(x2*.003 + seed)*60 - Math.sin(x2*.011 + seed)*12); c.lineTo(VX1, VY1); c.fill();
    c.strokeStyle = 'rgba(40,60,20,.25)'; c.lineWidth = 2; for(let j=1;j<5;j++){ c.beginPath(); for(let x2 = VX0; x2 <= VX1; x2 += 30) c.lineTo(x2, base - Math.sin(x2*.003 + seed)*60*(1 - j*.16) - Math.sin(x2*.011 + seed)*12 + j*16); c.stroke(); } });
  c.fillStyle = mix('#D8B882', '#A88C6E', eve); c.fillRect(VX0, 742, VX1 - VX0, 40); // the trail
  c.fillStyle = 'rgba(80,60,40,.3)'; const r3 = rng(30); for(let i=0;i<40;i++){ c.beginPath(); c.ellipse(lerp(VX0, VX1, r3()), 746 + r3()*32, 4 + r3()*6, 2 + r3()*2, 0, 0, TAU); c.fill(); }
  turf(722, 744, 90, 51, 'rgba(60,94,36,.55)', 'rgba(206,224,126,.6)'); c.fillStyle = vgrad([[0, mix('#7CA04C', '#6A7050', eve)], [1, mix('#527A34', '#4A5440', eve)]], 782, VY1); c.fillRect(VX0, 782, VX1 - VX0, VY1 - 782); turf(796, VY1, 150, 52, 'rgba(50,84,30,.55)', 'rgba(196,216,116,.55)');
}
const CHAUTARI_TREE = [makeTree(701, 1080, 640, -Math.PI/2, 120, 24, 6, .5, 2), makeTree(702, 1240, 640, -Math.PI/2, 110, 22, 6, .55, 2)];
function chautari(t){ // the stone resting platform under peepal and banyan
  CHAUTARI_TREE.forEach(T => drawTree(T, '#4A3420', ['#3E6E34', '#4E7A3A', '#2E5A2A', '#6E9A4A'], t));
  c.fillStyle = '#8A8478'; c.fillRect(980, 640, 360, 70); c.fillStyle = '#A09A8C'; c.fillRect(970, 630, 380, 14); c.fillRect(1000, 706, 320, 36);
  c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; c.beginPath(); for(let i=0;i<8;i++){ c.moveTo(980 + i*45, 644); c.lineTo(980 + i*45, 710); } c.moveTo(980, 676); c.lineTo(1340, 676); c.stroke();
}
function bridge(t){ // a suspension bridge over a gorge; deck at y 742
  fillAll(vgrad([[0, '#74ACE2'], [.55, '#E8F2F8'], [1, '#A8C89A']]));
  sky(t, 6, 50, 260, .85); range('himalaya-day', 700, 600, { fx: 760 });
  c.fillStyle = vgrad([[0, 'rgba(236,244,250,0)'], [1, 'rgba(226,240,246,.9)']], 520, 800); c.fillRect(VX0, 520, VX1 - VX0, 280); // mist in the gorge
  c.fillStyle = vgrad([[0, '#8CB05A'], [1, '#466A34']], 360, VY1); c.beginPath(); c.moveTo(VX0, 360); c.lineTo(330, 420); c.lineTo(380, VY1); c.lineTo(VX0, VY1); c.fill(); c.beginPath(); c.moveTo(VX1, 360); c.lineTo(1270, 420); c.lineTo(1220, VY1); c.lineTo(VX1, VY1); c.fill();
  { const R = rng(66); for(const [a, b] of [[VX0, 350], [1250, VX1]]) for(let i=0;i<60;i++){ const x = lerp(a, b, R()), y = 440 + R()*(VY1 - 440); if(x > 330 && x < 1270) continue; c.fillStyle = R() < .5 ? 'rgba(50,84,36,.4)' : 'rgba(176,204,110,.4)'; c.beginPath(); c.ellipse(x, y, 10 + R()*18, 6 + R()*9, 0, 0, TAU); c.fill(); } }
  c.fillStyle = vgrad([[0, '#7FC0C4'], [1, '#3E8C96']], 800, VY1); c.fillRect(330, 800, 940, VY1 - 800); c.strokeStyle = 'rgba(230,245,255,.6)'; c.lineWidth = 2; for(let i=0;i<6;i++){ c.beginPath(); for(let x = 380; x <= 1220; x += 20) c.lineTo(x, 820 + i*14 + Math.sin(x*.04 + t*5 + i)*3); c.stroke(); } // the river far below
  c.fillStyle = '#5A5A60'; c.fillRect(300, 560, 18, 190); c.fillRect(1282, 560, 18, 190); // towers
  c.strokeStyle = '#3A3A40'; c.lineWidth = 3; [0, 34].forEach(dy => { c.beginPath(); c.moveTo(309, 566 + dy); c.quadraticCurveTo(800, 800 + dy, 1291, 566 + dy); c.stroke(); }); // cables
  c.strokeStyle = 'rgba(58,58,64,.6)'; c.lineWidth = 1; c.beginPath(); for(let x = 330; x < 1280; x += 30){ const q = (x - 309)/982, yc = 566*(1 - q)*(1 - q) + 2*800*q*(1 - q) + 566*q*q, yd = 742 + Math.sin(q*Math.PI)*20; c.moveTo(x, yc); c.lineTo(x, yd); } c.stroke();
  c.strokeStyle = '#6A5A48'; c.lineWidth = 8; c.beginPath(); c.moveTo(309, 742); c.quadraticCurveTo(800, 782, 1291, 742); c.stroke();
  // prayer flags on the cable
  const cols = ['#2E6ACC', '#F4F1EA', '#C0392B', '#3A8A4A', '#E8B830']; for(let i=0;i<30;i++){ const q = .05 + i*.03, x = 309 + q*982, y = 566*(1 - q)*(1 - q) + 2*800*q*(1 - q) + 566*q*q; c.fillStyle = cols[i % 5]; c.save(); c.translate(x, y); c.rotate(Math.sin(t*3 + i)*.15); c.fillRect(-6, 0, 12, 14); c.restore(); }
}
const deckY = x => { const q = clamp((x - 309)/982); return 742 + Math.sin(q*Math.PI)*20; };
function maniWall(t){
  c.fillStyle = '#9A9488'; c.fillRect(1000, 650, 320, 92); c.fillStyle = '#B8B2A4'; c.fillRect(992, 640, 336, 14);
  c.fillStyle = '#6A6458'; c.font = '20px "Tiro Devanagari Sanskrit", serif'; c.textAlign = 'center'; for(let i=0;i<6;i++){ c.fillRect(1018 + i*50, 672, 36, 50); } c.fillStyle = '#E8E0C8'; for(let i=0;i<6;i++) c.fillText('ॐ', 1036 + i*50, 704);
  c.fillStyle = '#F4F1EA'; c.beginPath(); c.moveTo(1380, 742); c.lineTo(1380, 640); c.quadraticCurveTo(1420, 600, 1460, 640); c.lineTo(1460, 742); c.fill(); c.fillStyle = GOLD; c.fillRect(1414, 560, 12, 50); // a little chorten
  const cols = ['#2E6ACC', '#F4F1EA', '#C0392B', '#3A8A4A', '#E8B830']; for(let i=0;i<18;i++){ const q = i/17, x = lerp(900, 1420, q), y = lerp(420, 570, q) + Math.sin(q*Math.PI)*40; c.fillStyle = cols[i % 5]; c.save(); c.translate(x, y); c.rotate(Math.sin(t*3 + i)*.2); c.fillRect(-7, 0, 14, 16); c.restore(); }
  c.strokeStyle = 'rgba(80,60,40,.6)'; c.lineWidth = 1; c.beginPath(); for(let i=0;i<=20;i++){ const q = i/20; c.lineTo(lerp(900, 1420, q), lerp(420, 570, q) + Math.sin(q*Math.PI)*40); } c.stroke();
}

/* ---------- scenes ---------- */
const SCENES = [];
const add = (w, draw, o = {}) => SCENES.push({ w, draw, cont: !!o.cont, verses: o.verses || [] });

/* 0. the market: he buys a fine khasi, hoists it onto his shoulders, and sets off, very pleased */
add(3.6, (k, t) => {
  hills(t);
  // the stalls
  [[300, '#C0392B'], [620, '#2E6ACC'], [1300, '#3A8A4A']].forEach(([x, col], i) => { c.fillStyle = '#7A5A3A'; c.fillRect(x - 100, 620, 8, 122); c.fillRect(x + 92, 620, 8, 122); c.fillStyle = '#8A8A92'; c.beginPath(); c.moveTo(x - 120, 630); c.lineTo(x - 100, 590); c.lineTo(x + 100, 590); c.lineTo(x + 120, 630); c.fill(); c.fillStyle = col; c.fillRect(x - 96, 690, 192, 52);
    for(let j=0;j<5;j++){ c.fillStyle = ['#E8862E', '#F2C46B', '#8A3A2A', '#3A8A4A', '#E86A7A'][(i + j) % 5]; c.beginPath(); c.arc(x - 70 + j*35, 684, 12, 0, TAU); c.fill(); } });
  const buy = seg(k, .05, .3), lift = ease(seg(k, .3, .45)), walk = seg(k, .5, 1);
  // the goat seller and his goats, tied to a post
  thug(1000, 742, 1.6, 3, { t, pose: buy < 1 ? 'namaste' : 'walk', ph: 0 });
  c.strokeStyle = '#5A3E28'; c.lineWidth = 6; c.beginPath(); c.moveTo(1100, 742); c.lineTo(1100, 680); c.stroke();
  for(let i=0;i<2;i++){ c.save(); c.translate(1140 + i*70, 712); c.scale(1.3, 1.3); beast('goat', t + i); c.restore(); }
  if(buy > 0 && buy < 1){ const cx = lerp(860, 980, buy); c.fillStyle = GOLD; c.beginPath(); c.arc(cx, 600 - Math.sin(buy*Math.PI)*40, 7, 0, TAU); c.fill(); }
  const bx = lerp(820, 1700, walk);
  if(lift < .02){ bahun(820, 742, 1.8, { t, mood: 'proud' }); c.save(); c.translate(900, 712); c.scale(1.4, 1.4); beast('goat', t); c.restore(); }
  else bahun(bx, 742, 1.8, { t, ph: walk > 0 ? t*5 : 0, mood: 'proud', carry: ['goat', 0], lean: -.05 });
});
/* 1. on the ridge above, three thugs watch him come, put their heads together, and run ahead by the short cuts */
add(3.4, (k, t) => {
  hills(t);
  c.fillStyle = '#7A7468'; c.beginPath(); c.moveTo(560, 742); c.quadraticCurveTo(600, 560, 760, 580); c.quadraticCurveTo(900, 600, 930, 742); c.fill(); c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.moveTo(760, 580); c.quadraticCurveTo(900, 600, 930, 742); c.lineTo(820, 742); c.fill(); // a boulder
  const peek = ease(seg(k, 0, .2)), huddle = bell(k, .25, .6, .25), run = seg(k, .62, 1);
  if(run <= 0){ [0, 1, 2].forEach(i => { const hx = 640 + i*90, up = huddle > .5 ? 0 : lerp(120, 0, peek); c.save(); c.beginPath(); c.rect(VX0, VY0, VX1 - VX0, 700); c.clip(); thug(hx, 742 + up - (huddle > .5 ? 120 : 0) + 120, 1.5, i, { t, pose: huddle > .5 ? 'huddle' : 'walk', sly: true, flip: i === 0 && huddle > .5 }); c.restore(); }); }
  else [0, 1, 2].forEach(i => { const dir = 1, x = 740 + i*90 + dir*run*(900 + i*300); thug(x, 742, 1.5, i, { t, pose: 'walk', ph: t*9 + i, flip: dir > 0 }); });
  // far below, a small Bahun with a small goat comes up the trail
  c.save(); c.globalAlpha *= .9; bahun(lerp(200, 380, k), 742, .7, { t, ph: t*5, mood: 'proud', carry: ['goat', 0] }); c.restore();
});
/* 2. the first, at the chautari: namaste — then he points at the goat, pinches his nose. A dog? Nonsense. */
add(4, (k, t) => {
  const zc = bell(k, .3, .8, .2); camera(lerp(800, 880, zc), lerp(450, 600, zc), lerp(1, 1.75, zc), () => {
  hills(t); chautari(t);
  const walk = seg(k, 0, .3), stop = k > .3 && k < .78, m = bell(k, .44, .66, .3), on = seg(k, .78, 1);
  const pose = k < .38 ? 'namaste' : k < .52 ? 'point' : k < .7 ? 'nose' : 'laugh';
  const bx = k < .3 ? lerp(VX0 - 100, 700, walk) : k < .78 ? 700 : lerp(700, 1800, on);
  thug(1060, 742, 1.8, 0, { t, pose: k < .78 ? pose : 'laugh', sly: true });
  bahun(bx, 742, 1.8, { t, ph: stop ? 0 : t*5, mood: m > .3 ? 'unsure' : 'proud', carry: ['dog', m], lean: m > .3 ? .05 : -.05 });
  });
});
/* 3. the second, across the bridge, laughing: the goat goes limp, a dead calf with flies. He lifts it, sniffs. Walks on, slower. */
add(4.2, (k, t) => {
  const zc = bell(k, .3, .8, .2); camera(lerp(800, 1060, zc), lerp(450, 610, zc), lerp(1, 1.8, zc), () => {
  bridge(t);
  const walk = seg(k, 0, .3), m = bell(k, .4, .74, .25), insp = bell(k, .5, .7, .3), on = seg(k, .8, 1);
  const bx = k < .3 ? lerp(VX0 - 100, 900, walk) : k < .8 ? 900 : lerp(900, 1750, on);
  const sway = Math.sin(t*3)*4*(k < .3 || k > .8 ? 1 : .3);
  thug(1240, deckY(1240), 1.8, 1, { t, pose: k < .4 ? 'walk' : k < .55 ? 'point' : 'laugh' });
  bahun(bx, deckY(bx) + sway, 1.8, { t, ph: k < .3 || k > .8 ? t*4 : 0, mood: m > .2 ? 'worried' : 'unsure', carry: ['calf', m], inspect: insp, sniff: insp > .3 });
  });
});
/* 4. the third, by the mani wall, flaps his hands for ears and brays: a donkey! He shrieks, flings it down, runs. */
add(4, (k, t) => {
  const zc = bell(k, .3, .76, .2); camera(lerp(800, 900, zc), lerp(450, 590, zc), lerp(1, 1.7, zc), () => {
  hills(t); maniWall(t);
  const walk = seg(k, 0, .3), m = ease(seg(k, .38, .56)), jump = bell(k, .56, .7, .3), thrown = k > .62, run = seg(k, .7, 1);
  const bx = k < .3 ? lerp(VX0 - 100, 760, walk) : k < .7 ? 760 : lerp(760, VX0 - 300, run);
  thug(1040, 742, 1.8, 2, { t, pose: k < .38 ? 'walk' : k < .74 ? 'ears' : 'laugh', sly: true });
  if(!thrown) bahun(bx, 742, 1.8, { t, ph: k < .3 ? t*5 : 0, mood: m > .5 ? 'shock' : 'worried', carry: ['donkey', m], jump });
  else { const fly = seg(k, .62, .72); c.save(); c.translate(lerp(820, 900, fly), lerp(560, 726, fly)); c.rotate(fly*2.6); c.scale(1.4, 1.4); beast(fly < 1 ? 'donkey' : 'goat', t); c.restore();
    bahun(bx, 742, 1.8, { t, ph: t*9, mood: 'shock', flip: true, jump: run < 1 ? Math.abs(Math.sin(t*9))*.12 : 0 }); }
  });
}, { verses: [['4.40', .66, .98, 'sky']] });
/* 5. by the river he bathes and bathes, to wash off the donkey; up on the hill a fire, three thugs and a feast. The smoke drifts down; he sniffs */
add(4.6, (k, t) => {
  const eve = ease(seg(k, 0, .6)), zc = ease(seg(k, .6, .85));
  camera(lerp(800, 600, zc), lerp(450, 640, zc), lerp(1, 1.9, zc), () => {
  hills(t, { eve });
  // the river
  c.fillStyle = mix('#7CB8C8', '#6A7CAC', eve); c.fillRect(VX0, 770, VX1 - VX0, VY1 - 770); c.strokeStyle = 'rgba(230,240,255,.5)'; c.lineWidth = 2; for(let i=0;i<5;i++){ c.beginPath(); for(let x = VX0; x <= VX1; x += 20) c.lineTo(x, 790 + i*22 + Math.sin(x*.03 + t*3 + i)*3); c.stroke(); }
  // up the hill: the fire, the skewers, the feast
  const fx = 1180, fy = 600;
  glow(fx, fy - 20, 160, 'rgba(255,150,60,.5)', .5 + eve*.5);
  for(let i=0;i<7;i++){ const h = 30 + Math.sin(t*12 + i)*10; c.fillStyle = i % 2 ? '#E8862E' : '#F2C46B'; c.beginPath(); c.moveTo(fx - 24 + i*8, fy); c.quadraticCurveTo(fx - 20 + i*8, fy - h*.6, fx - 20 + i*8 + Math.sin(t*9 + i)*3, fy - h); c.quadraticCurveTo(fx - 16 + i*8, fy - h*.6, fx - 12 + i*8, fy); c.fill(); }
  c.strokeStyle = '#4A3A2A'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx - 50, fy - 20); c.lineTo(fx + 50, fy - 20); c.stroke(); for(let i=0;i<5;i++){ c.fillStyle = '#8A3A1A'; c.beginPath(); c.ellipse(fx - 36 + i*18, fy - 20, 6, 4, 0, 0, TAU); c.fill(); } // sekuwa
  thug(fx - 110, fy + 8, 1.2, 0, { t, pose: 'eat', flip: true }); thug(fx + 110, fy + 8, 1.2, 1, { t, pose: 'laugh' }); thug(fx + 10, fy - 10, 1.1, 2, { t, pose: 'eat' });
  c.fillStyle = GOLD; c.beginPath(); c.arc(fx + 60, fy - 2, 4, 0, TAU); c.fill(); // the little bell, by the fire
  const g0 = c.globalAlpha; for(let i=0;i<10;i++){ const q = ((t*.08 + i/10) % 1), x = lerp(fx, 560, q) + Math.sin(q*8 + i)*30, y = lerp(fy - 40, 640, q) - Math.sin(q*Math.PI)*120; c.globalAlpha = g0*.5*Math.sin(q*Math.PI); glow(x, y, 26 + q*56, 'rgba(250,244,240,.95)'); } c.globalAlpha = g0; // the smoke drifts down to the river
  // him, waist-deep, dunking and scrubbing; at last he stops, and sniffs the air
  const dunk = k < .55 ? Math.max(0, Math.sin(t*3)) : 0, sniff = k > .62;
  c.save(); c.beginPath(); c.rect(VX0, VY0, VX1 - VX0, 800 - VY0); c.clip();
  bahun(520, 900 + dunk*70, 1.8, { t, mood: sniff ? 'unsure' : 'bath', bath: !sniff, sniff, lean: sniff ? -.1 : 0 });
  c.restore();
  if(!sniff){ for(let i=0;i<8;i++){ const q = ((t*1.5 + i/8) % 1); c.fillStyle = `rgba(230,240,255,${1 - q})`; c.beginPath(); c.arc(520 + Math.cos(i)*q*60, 780 - Math.sin(q*Math.PI)*50, 3, 0, TAU); c.fill(); } } // splashes
  });
  fillAll(`rgba(248,238,221,${seg(k, .93, 1)*.9})`);
}, { verses: [['18.32', .6, .92, 'sky']] });

/* ---------- timeline ---------- */
let total = 0; for(const sc of SCENES){ sc.a = total; total += sc.w; sc.b = total; }
const track = document.getElementById('track');
const SCREEN = innerWidth < 700 ? 85 : 100;
track.style.height = (total*SCREEN + 100) + 'vh';

/* the words: Gita verses link to their pages; the one line from the interview does not */
const host = document.getElementById('verses');
SCENES.forEach(sc => sc.verses.forEach(v => {
  const [ref, , , place] = v;
  let el;
  if(ref === 'marley'){ el = document.createElement('p'); el.className = 'quote ' + place; el.lang = 'en'; el.textContent = 'My richness is life, forever.'; const s = document.createElement('span'); s.className = 'ref'; s.textContent = 'Bob Marley, 1979'; el.appendChild(s); }
  else { const [chN, vN] = ref.split('.'); el = document.createElement('a'); el.href = `${GITA}${chN}/${vN}/`; el.target = '_blank'; el.rel = 'noopener'; el.className = place; el.tabIndex = -1; el.lang = 'sa'; el.textContent = VERSE[ref];
    const s = document.createElement('span'); s.className = 'ref'; s.textContent = `॥ ${DEV(chN)}.${DEV(vN)} ॥`; el.appendChild(s); }
  host.appendChild(el); v.el = el;
}));
const cue = document.getElementById('cue'), again = document.getElementById('again');
again.onclick = () => scrollTo({ top: 0, behavior: 'auto' });

/* ---------- loop ---------- */
let shown = 0;
function progress(){ const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? clamp(scrollY/max)*total : 0; }
function frame(now){
  const t = reduce ? 0 : now/1000, target = progress();
  shown = reduce || Math.abs(target - shown) > 6 ? target : shown + (target - shown)*.12;
  let i = SCENES.findIndex(sc => shown >= sc.a && shown < sc.b); if(i < 0) i = SCENES.length - 1;
  const sc = SCENES[i], k = clamp((shown - sc.a)/sc.w);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#F8EEDD'; c.fillRect(0, 0, cv.width, cv.height);
  base();
  const next = SCENES[i + 1];
  const fin = sc.cont ? 1 : seg(k, 0, .05/sc.w*3), fout = next && next.cont ? 1 : 1 - seg(k, 1 - .05/sc.w*3, 1);
  c.save(); c.globalAlpha = Math.min(fin, fout); sc.draw(k, t); c.restore();
  vignette();
  SCENES.forEach(s2 => s2.verses.forEach(v => {
    const on = s2 === sc ? bell(k, v[1], v[2], .14) : 0;
    v.el.style.opacity = on.toFixed(3);
    const reveal = s2 === sc ? seg(k, v[1], v[1] + (v[2] - v[1])*.4) : 0;
    v.el.style.clipPath = `inset(0 ${(100 - reveal*100).toFixed(1)}% 0 0)`;
    const live = on > .5; v.el.classList.toggle('on', live); if(v.el.tagName === 'A') v.el.tabIndex = live ? 0 : -1;
  }));
  cue.style.opacity = shown < .4 ? 1 - shown/.4 : 0;
  again.classList.toggle('on', shown > total - .25);
  requestAnimationFrame(frame);
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(frame));
})();
