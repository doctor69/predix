/* Richness — a scroll-driven film. An interview in Kingston, 1979, and a story of Krishna, Lakshmi and Saraswati.
   No captions: one line from the interview, and verses of the Gita in Sanskrit. Everything is drawn in code on one canvas. */
(() => {
'use strict';
const VERSE = {"2.14": "मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः ।\nआगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत", "10.41": "यद्यद्विभूतिमत्सत्त्वं श्रीमदूर्जितमेव वा ।\nतत्तदेवावगच्छ त्वं मम तेजोंऽशसम्भवम्", "10.34": "मृत्युः सर्वहरश्चाहमुद्भवश्च भविष्यताम् ।\nकीर्तिः श्रीर्वाक्च नारीणां स्मृतिर्मेधा धृतिः क्षमा", "4.38": "न हि ज्ञानेन सदृशं पवित्रमिह विद्यते ।\nतत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति", "9.22": "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्", "2.20": "न जायते म्रियते वा कदाचिन्\nनायं भूत्वा भविता वा न भूयः ।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे", "4.39": "श्रद्धावाँल्लभते ज्ञानं तत्परः संयतेन्द्रियः ।\nज्ञानं लब्ध्वा परां शान्तिमचिरेणाधिगच्छति"};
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
function camera(x, y, z, fn){ z = Math.max(1, z); { const hx = (VX1 - VX0)/2/z, hy = (VY1 - VY0)/2/z; x = Math.min(Math.max(x, VX0 + hx), VX1 - hx); y = Math.min(Math.max(y, VY0 + hy), VY1 - hy); } c.save(); c.translate(800, 450); c.scale(z, z); c.translate(-x, -y); fn(); c.restore(); }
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
/* ---------- the room, Kingston, 1979 ---------- */
const BROWN = '#7A4A30';
function outside(t, o = {}){
  const life = o.life || 0, sunY = o.sunY ?? 230;
  c.fillStyle = vgrad([[0, mix('#5E8FC0', '#7FB4E0', life)], [1, mix('#CFE0EA', '#F8E8C0', life)]], 130, 400); c.fillRect(600, 120, 400, 290);
  glow(900, sunY, 140 + life*80, 'rgba(255,236,180,.8)'); c.fillStyle = '#FFF6DA'; c.beginPath(); c.arc(900, sunY, 26, 0, TAU); c.fill();
  c.fillStyle = vgrad([[0, '#2E8AA8'], [1, '#1E5A70']], 400, 500); c.fillRect(600, 400, 400, 100);
  const g0 = c.globalAlpha; c.fillStyle = '#FFF6DA'; for(let i=0;i<26;i++){ const r = rng(i + 9), y = 404 + r()*90, x = 900 + (r() - .5)*(y - 390)*1.2; c.globalAlpha = g0*(.3 + .5*Math.max(0, Math.sin(t*3 + i)))*(.5 + life*.5); c.fillRect(x - 6, y, 12, 1.6); } c.globalAlpha = g0;
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); for(let x = 600; x <= 1000; x += 10) c.lineTo(x, 494 + Math.sin(x*.05 + t*2)*3); c.stroke();
  c.fillStyle = '#E8D2A0'; c.fillRect(600, 496, 400, 70);
  // palm, leaning over the beach
  const sw = Math.sin(t*.9)*.05;
  c.strokeStyle = '#2E2418'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(960, 566); c.quadraticCurveTo(950, 400, 880 + sw*40, 250); c.stroke();
  c.save(); c.translate(880 + sw*40, 250); for(let i=0;i<8;i++){ const a = -Math.PI/2 + (i - 3.5)*.42 + sw; c.strokeStyle = '#24341E'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a)*50, Math.sin(a)*50 - 10, Math.cos(a)*96, Math.sin(a)*96 + 30); c.stroke(); } c.restore();
  if(life > 0){ c.save(); c.globalAlpha = g0*life; c.fillStyle = '#2A2018';
    for(let i=0;i<2;i++){ const x = 600 + ((t*60 + i*170) % 480) - 40, y = 540, ph = t*10 + i; c.beginPath(); c.arc(x, y - 34, 6, 0, TAU); c.fill(); c.fillRect(x - 4, y - 28, 8, 18); c.lineWidth = 4; c.strokeStyle = '#2A2018'; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + Math.sin(ph)*8, y); c.moveTo(x, y - 10); c.lineTo(x - Math.sin(ph)*8, y); c.moveTo(x, y - 24); c.lineTo(x + Math.cos(ph)*9, y - 14); c.stroke(); } // children running
    c.strokeStyle = '#2A2018'; c.lineWidth = 2; for(let i=0;i<5;i++){ const x = 620 + ((t*30 + i*90) % 420), y = 200 + i*22 + Math.sin(t + i)*6, f = Math.sin(t*8 + i)*6; c.beginPath(); c.moveTo(x - 8, y + f); c.lineTo(x, y); c.lineTo(x + 8, y + f); c.stroke(); } // birds
    c.restore(); }
}
function room(t, o = {}){
  fillAll(vgrad([[0, '#F6EACB'], [.84, '#E6D0A2']]));
  c.save(); c.beginPath(); c.rect(600, 120, 400, 446); c.clip(); outside(t, o); c.restore();
  { const R = rng(4); for(let i=0;i<60;i++){ c.fillStyle = `rgba(${R() < .5 ? '255,240,214' : '150,96,66'},.07)`; c.beginPath(); c.ellipse(lerp(VX0, VX1, R()), lerp(VY0, 760, R()), 30 + R()*120, 14 + R()*50, R(), 0, TAU); c.fill(); } } // limewash
  c.fillStyle = '#C9A878'; c.fillRect(VX0, 742, VX1 - VX0, 18);
  // jalousie shutters and frame
  [[540, 600], [1000, 1060]].forEach(([a, b]) => { c.fillStyle = '#3F8C86'; c.fillRect(a, 116, b - a, 456); c.strokeStyle = 'rgba(10,50,52,.45)'; c.lineWidth = 3; c.beginPath(); for(let y = 130; y < 566; y += 14){ c.moveTo(a + 6, y); c.lineTo(b - 6, y + 6); } c.stroke(); });
  c.strokeStyle = '#F4E8D2'; c.lineWidth = 16; c.strokeRect(600, 120, 400, 446); c.lineWidth = 8; c.beginPath(); c.moveTo(800, 120); c.lineTo(800, 566); c.stroke();
  // floor and rug
  c.fillStyle = vgrad([[0, '#A8744C'], [1, '#7A4C30']], 760, VY1); c.fillRect(VX0, 760, VX1 - VX0, VY1 - 760);
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; c.beginPath(); for(let i=-20;i<=20;i++){ c.moveTo(800 + i*40, 760); c.lineTo(800 + i*140, VY1 + 300); } c.stroke();
  contact(470, 832, 130); contact(1130, 832, 130); c.fillStyle = '#B0483A'; c.beginPath(); c.ellipse(800, 830, 380, 54, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(232,180,90,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(800, 830, 340, 44, 0, 0, TAU); c.stroke();
  // the light shaft from the window
  const sh = o.shaft ?? 1, g0 = c.globalAlpha;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = g0*.2*sh; c.fillStyle = '#FFE0A0'; c.beginPath(); c.moveTo(600, 566); c.lineTo(1000, 566); c.lineTo(lerp(860, 1200, o.late || 0), VY1); c.lineTo(lerp(380, 720, o.late || 0), VY1); c.closePath(); c.fill(); c.restore();
  c.save(); c.fillStyle = '#FFF0C8'; for(const d of dust){ const x = 600 + ((d.x*.25 + t*6*d.v) % 420), y = 566 + (d.y - 300)*.5 + Math.sin(t + d.p)*6; c.globalAlpha = g0*.35*sh*(.3 + d.s/3); c.beginPath(); c.arc(x - (y - 566)*.4, y, d.s*.8, 0, TAU); c.fill(); } c.restore();
}
function woodChair(dir){ // drawn in the sitter's local frame; dir = side the back is on
  c.strokeStyle = '#3A2216'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-dir*46, -172); c.lineTo(-dir*50, 0); c.moveTo(dir*56, -172); c.lineTo(dir*58, 0); c.moveTo(dir*56, -172); c.lineTo(dir*68, -350); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(dir*60, -240); c.lineTo(dir*66, -320); c.stroke();
}
function seatBoard(dir){ c.fillStyle = '#4A2C1C'; c.fillRect(-dir*52 - (dir < 0 ? 108 : 0), -180, 114, 14); }
/* Marley, seated, facing left. (x, y) = the floor under his hip. */
function marley(x, y, s, o = {}){
  const t = o.t || 0, point = o.point || 0, strum = o.strum ? Math.sin(t*12)*8 : 0, shake = (o.shake || 0)*Math.sin(t*6)*.14;
  c.save(); c.translate(x, y); c.scale(s, s);
  woodChair(1);
  // locs behind the head
  const sway = Math.sin(t*1.4)*3;
  c.lineCap = 'round';
  for(let i=0;i<16;i++){ const r = rng(i + 500), hx = -6 + r()*34, len = 90 + r()*60; c.strokeStyle = i % 3 ? '#1E1410' : '#2E2018'; c.lineWidth = 7 + r()*3; c.beginPath(); c.moveTo(hx, -424 + r()*20); c.quadraticCurveTo(hx + 26 + sway, -380, hx + 18 + r()*30 + sway*1.5, -424 + len); c.stroke(); }
  // far leg
  c.strokeStyle = '#26262C'; c.lineWidth = 30; c.beginPath(); c.moveTo(10, -188); c.lineTo(-70, -192); c.lineTo(-66, -12); c.stroke();
  c.fillStyle = '#1A1410'; c.beginPath(); c.ellipse(-76, -8, 20, 8, 0, 0, TAU); c.fill();
  seatBoard(1);
  // near leg
  c.strokeStyle = '#2E2E36'; c.lineWidth = 34; c.beginPath(); c.moveTo(24, -196); c.lineTo(-82, -202); c.lineTo(-92, -16); c.stroke();
  c.fillStyle = '#1A1410'; c.beginPath(); c.ellipse(-104, -9, 24, 9, 0, 0, TAU); c.fill();
  // torso: denim shirt, open collar
  c.fillStyle = '#3E5C80'; c.beginPath(); c.moveTo(-4, -186); c.lineTo(44, -192); c.lineTo(38, -362); c.lineTo(-16, -366); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(12, -360); c.lineTo(14, -190); c.stroke();
  c.fillStyle = BROWN; c.beginPath(); c.moveTo(-4, -366); c.lineTo(18, -366); c.lineTo(8, -330); c.closePath(); c.fill(); c.fillRect(-2, -386, 16, 22);
  // the guitar, when it is played
  const gA = 1 - point;
  if(gA > 0){ c.save(); c.globalAlpha *= gA; c.translate(-30, -228); c.rotate(.32);
    c.fillStyle = '#4A2812'; c.fillRect(-240, -7, 150, 14); c.fillRect(-266, -11, 30, 22);
    c.fillStyle = '#C8823A'; c.beginPath(); c.ellipse(0, 0, 50, 44, 0, 0, TAU); c.ellipse(-62, 0, 38, 33, 0, 0, TAU); c.fill(); c.strokeStyle = '#6A3A1A'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 50, 44, 0, 0, TAU); c.stroke();
    c.fillStyle = '#2A160A'; c.beginPath(); c.arc(-30, 0, 13, 0, TAU); c.fill(); c.fillRect(22, -10, 6, 20);
    c.strokeStyle = 'rgba(255,240,210,.6)'; c.lineWidth = .8; c.beginPath(); for(let i=0;i<6;i++){ const yy = -5 + i*2 + (o.strum ? Math.sin(t*60 + i)*.6 : 0); c.moveTo(25, yy); c.lineTo(-260, yy*.8); } c.stroke();
    c.restore(); }
  // far arm: frets the neck, or rises toward the window
  const ex = lerp(-80, -56, point), ey = lerp(-300, -420, point), hx = lerp(-168, -128, point), hy = lerp(-282, -498, point);
  c.strokeStyle = '#36547A'; c.lineWidth = 22; c.beginPath(); c.moveTo(-6, -348); c.lineTo(ex, ey); c.stroke();
  c.strokeStyle = BROWN; c.lineWidth = 15; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy); c.stroke();
  c.fillStyle = BROWN; c.beginPath(); c.ellipse(hx, hy, 11, 14, point*.6, 0, TAU); c.fill();
  // near arm: strums
  c.strokeStyle = '#3E5C80'; c.lineWidth = 24; c.beginPath(); c.moveTo(18, -346); c.lineTo(42, -272); c.stroke();
  c.strokeStyle = BROWN; c.lineWidth = 16; c.beginPath(); c.moveTo(42, -272); c.lineTo(-8 + strum*gA, -236 - strum*.4*gA); c.stroke();
  // head
  c.save(); c.translate(4, -384); c.rotate(shake);
  c.fillStyle = BROWN; c.beginPath(); c.arc(-2, -22, 30, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-30, -26); c.lineTo(-38, -16); c.lineTo(-29, -12); c.fill(); // nose
  c.fillStyle = '#1A1210'; c.beginPath(); c.arc(8, -36, 28, Math.PI*1.2, Math.PI*2.2); c.fill(); // hair over the crown
  c.beginPath(); c.moveTo(-28, -6); c.quadraticCurveTo(-24, 14, -6, 12); c.quadraticCurveTo(8, 6, 12, -4); c.lineTo(4, -2); c.quadraticCurveTo(-10, 2, -22, -6); c.closePath(); c.fill(); // beard
  c.fillRect(-34, -10, 14, 3); // moustache
  c.fillStyle = '#F4EEE0'; c.beginPath(); c.ellipse(-16, -28, 4, 2.6, 0, 0, TAU); c.fill(); c.fillStyle = '#1A1210'; c.beginPath(); c.arc(-17, -28, 1.8, 0, TAU); c.fill();
  for(let i=0;i<4;i++){ c.strokeStyle = '#1E1410'; c.lineWidth = 7; c.beginPath(); c.moveTo(4 + i*7, -50); c.quadraticCurveTo(0 + i*7, -26, 4 + i*8 + sway, 6 + i*5); c.stroke(); } // locs falling past the ear
  if(o.light) glow(-22, -34, 46*o.light, 'rgba(255,230,160,.45)');
  c.restore();
  c.restore();
}
/* the interviewer, seated, facing right; notes on his knee */
function interviewer(x, y, s, o = {}){
  const g = o.gesture || 0, SK = '#CF8F6C';
  c.save(); c.translate(x, y); c.scale(s, s);
  woodChair(-1);
  c.strokeStyle = '#3E342C'; c.lineWidth = 30; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -188); c.lineTo(70, -194); c.lineTo(66, -12); c.stroke();
  c.fillStyle = '#1A1410'; c.beginPath(); c.ellipse(78, -8, 20, 8, 0, 0, TAU); c.fill();
  seatBoard(-1);
  c.strokeStyle = '#4A3E36'; c.lineWidth = 34; c.beginPath(); c.moveTo(-26, -196); c.lineTo(82, -204); c.lineTo(92, -16); c.stroke();
  c.fillStyle = '#1A1410'; c.beginPath(); c.ellipse(104, -9, 24, 9, 0, 0, TAU); c.fill();
  c.fillStyle = '#6A5A48'; c.beginPath(); c.moveTo(-44, -186); c.lineTo(6, -190); c.lineTo(14, -362); c.lineTo(-38, -366); c.closePath(); c.fill();
  c.fillStyle = '#EDE6D8'; c.beginPath(); c.moveTo(-6, -364); c.lineTo(12, -362); c.lineTo(6, -300); c.closePath(); c.fill(); c.strokeStyle = '#8A2A2A'; c.lineWidth = 7; c.beginPath(); c.moveTo(4, -356); c.lineTo(5, -270); c.stroke();
  c.fillStyle = SK; c.fillRect(-12, -386, 16, 22);
  // arm: on the notes, or opening toward his guest
  const ex = lerp(24, 40, g), ey = lerp(-268, -300, g), hx = lerp(66, 128, g), hy = lerp(-222, -322, g);
  c.strokeStyle = '#5E4E3E'; c.lineWidth = 24; c.beginPath(); c.moveTo(-6, -346); c.lineTo(ex, ey); c.stroke(); c.beginPath(); c.moveTo(ex, ey); c.lineTo(lerp(hx, hx, 0) - 10, hy + 6); c.stroke();
  c.fillStyle = SK; c.beginPath(); c.ellipse(hx, hy, 12, 9, -g*.6, 0, TAU); c.fill();
  c.save(); c.globalAlpha *= 1 - g; c.fillStyle = '#F4EEE0'; c.save(); c.translate(70, -214); c.rotate(-.1); c.fillRect(-28, -6, 56, 12); c.restore(); c.restore();
  // head: 1970s hair, sideburns
  c.fillStyle = SK; c.beginPath(); c.arc(-6, -406, 28, 0, TAU); c.fill(); c.beginPath(); c.moveTo(20, -410); c.lineTo(30, -400); c.lineTo(20, -396); c.fill();
  c.fillStyle = '#3A2418'; c.beginPath(); c.arc(-10, -414, 30, Math.PI*.78, Math.PI*1.95); c.fill(); c.fillRect(-14, -410, 8, 26);
  c.fillStyle = '#1A1210'; c.beginPath(); c.arc(10, -410, 2, 0, TAU); c.fill();
  c.restore();
}
/* the film camera on its tripod, lens toward the interview; (x, y) = floor */
function filmCamera(x, y, s, o = {}){
  const t = o.t || 0, tally = o.tally ?? 1;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#1A1A1E'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -300); c.lineTo(-70, 0); c.moveTo(0, -300); c.lineTo(60, 0); c.moveTo(0, -300); c.lineTo(6, 14); c.stroke();
  c.fillStyle = '#2A2A30'; c.fillRect(-100, -390, 190, 90); c.fillStyle = '#34343C'; c.fillRect(-100, -390, 190, 12);
  [[-44, -430], [36, -430]].forEach(([rx, ry], i) => { c.fillStyle = '#1E1E24'; c.beginPath(); c.arc(rx, ry, 34, 0, TAU); c.fill(); c.strokeStyle = '#4A4A54'; c.lineWidth = 3; c.beginPath(); for(let j=0;j<3;j++){ const a = (o.roll ?? t)*(i ? -2 : 2) + j*TAU/3; c.moveTo(rx, ry); c.lineTo(rx + Math.cos(a)*28, ry + Math.sin(a)*28); } c.stroke(); });
  c.fillStyle = '#1E1E24'; c.beginPath(); c.moveTo(90, -372); c.lineTo(150, -380); c.lineTo(150, -310); c.lineTo(90, -318); c.closePath(); c.fill();
  c.fillStyle = '#0C0C12'; c.beginPath(); c.ellipse(150, -345, 12, 34, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(160,200,255,.35)'; c.beginPath(); c.ellipse(152, -352, 5, 14, 0, 0, TAU); c.fill(); // glass catching the window
  glow(-80, -398, 26*tally, 'rgba(255,40,30,.9)'); c.fillStyle = tally > .5 ? '#FF3A2A' : '#4A1A18'; c.beginPath(); c.arc(-80, -398, 5, 0, TAU); c.fill();
  c.restore();
}
function note(x, y, s, col){ c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 2.5*s; c.beginPath(); c.ellipse(x, y, 7*s, 5*s, -.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + 6*s, y - 2*s); c.lineTo(x + 6*s, y - 30*s); c.quadraticCurveTo(x + 18*s, y - 22*s, x + 16*s, y - 12*s); c.stroke(); }

/* the "rich" the question imagines: cold gold, rising in the middle of the room */
function riches(a, t){
  if(a <= 0) return; const g0 = c.globalAlpha; c.save(); c.globalAlpha = g0*a;
  c.strokeStyle = '#A8691A'; c.fillStyle = 'rgba(255,206,92,.6)'; c.lineWidth = 2.5; glow(800, 600, 380, 'rgba(255,226,140,.55)');
  for(let i=0;i<5;i++){ const x = 650 + i*75, n = Math.round(lerp(0, 6 + (i*3)%5, a)); for(let j=0;j<n;j++){ const y = 770 - j*12; c.beginPath(); c.ellipse(x, y, 30, 8, 0, 0, TAU); c.fill(); c.stroke(); } }
  c.save(); c.translate(800, 470); c.scale(.9, .9); c.beginPath(); c.moveTo(-160, 0); c.lineTo(0, -90); c.lineTo(160, 0); c.closePath(); for(let i=0;i<6;i++){ c.rect(-140 + i*54, 0, 14, 150); } c.rect(-170, 150, 340, 16); c.fill(); c.stroke(); c.restore(); // a mansion
  c.beginPath(); c.moveTo(560, 760); c.lineTo(580, 730); c.lineTo(640, 722); c.lineTo(670, 700); c.lineTo(740, 700); c.lineTo(770, 724); c.lineTo(800, 730); c.lineTo(804, 760); c.closePath(); c.stroke(); c.beginPath(); c.arc(600, 762, 14, 0, TAU); c.arc(760, 762, 14, 0, TAU); c.stroke(); // a car
  for(let i=0;i<10;i++){ const r = rng(i + 70), x = 600 + r()*400, y = 300 + r()*460, tw = Math.max(0, Math.sin(t*3 + i*2)); c.fillStyle = `rgba(255,250,220,${tw})`; c.beginPath(); c.moveTo(x, y - 8*tw); c.lineTo(x + 2, y); c.lineTo(x, y + 8*tw); c.lineTo(x - 2, y); c.fill(); c.beginPath(); c.moveTo(x - 8*tw, y); c.lineTo(x, y - 2); c.lineTo(x + 8*tw, y); c.lineTo(x, y + 2); c.fill(); }
  c.restore();
}

/* ---------- the celestial court ---------- */
function heaven(t){
  fillAll(vgrad([[0, '#86A4E0'], [.4, '#CDBCE8'], [.66, '#FCDDDA'], [1, '#DCE6F4']])); stars(t, 120, 91, .6);
  rays(640, 300, 24, 1300, '#FFE9C0', .09, t*.01); sky(t, 9, 110, 560, .8);
  c.fillStyle = vgrad([[0, '#F2F4FA'], [1, '#AFBCD6']], 640, VY1); c.fillRect(VX0, 640, VX1 - VX0, VY1 - 640); // the ocean of milk
  c.strokeStyle = 'rgba(150,165,200,.45)'; c.lineWidth = 2; for(let i=0;i<7;i++){ c.beginPath(); for(let x = VX0; x <= VX1; x += 20) c.lineTo(x, 656 + i*34 + Math.sin(x*.012 + t*1.2 + i)*(3 + i)); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; for(let i=0;i<40;i++){ const R = rng(i + 300), y = 660 + R()*(VY1 - 660), x = VX0 + R()*(VX1 - VX0); c.fillRect(x + Math.sin(t + i)*8, y, 14 + R()*40, 1.8); }
}
function lotusSeat(x, y, s, cols){ for(let ring=0; ring<3; ring++) for(let i=0;i<9;i++){ const a = -Math.PI/2 + (i - 4)*[.36, .27, .18][ring]; c.save(); c.translate(x, y + 20*s); c.rotate(a); c.fillStyle = cols[ring]; c.beginPath(); c.ellipse(0, -(36 - ring*6)*s, (12 - ring)*s, (36 - ring*6)*s, 0, 0, TAU); c.fill(); c.restore(); } }
const KH = s => [42*s, -70*s]; // Krishna's granting hand, relative to his feet
/* a goddess, standing, facing left (flip: facing right). (x, y) = feet */
function devi(x, y, s, o = {}){
  const sari = o.sari, blouse = o.blouse, skin = o.skin || '#E2AC80', t = o.t || 0, bow = o.bow || 0, offer = o.offer || 0;
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s);
  c.fillStyle = o.pallu || sari; c.beginPath(); c.moveTo(6, -100); c.quadraticCurveTo(40, -70 + Math.sin(t*1.5)*4, 52, -18 + Math.sin(t*1.5 + 1)*6); c.lineTo(34, -14); c.quadraticCurveTo(28, -60, 2, -86); c.closePath(); c.fill(); // pallu streaming back
  c.fillStyle = sari; c.beginPath(); c.moveTo(-15, -62); c.lineTo(15, -62); c.lineTo(30, 0); c.lineTo(-30, 0); c.closePath(); c.fill();
  c.fillStyle = GOLD; c.fillRect(-30, -5, 60, 5); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1; c.beginPath(); for(let i=0;i<5;i++){ c.moveTo(-8 + i*4, -60); c.lineTo(-16 + i*6, -4); } c.stroke(); // border and pleats
  c.save(); c.translate(0, -62); c.rotate(-bow*.35);
  c.fillStyle = blouse; c.beginPath(); c.moveTo(-11, -38); c.lineTo(11, -38); c.lineTo(13, 0); c.lineTo(-13, 0); c.closePath(); c.fill();
  c.fillStyle = sari; c.beginPath(); c.moveTo(8, -40); c.lineTo(14, -34); c.lineTo(-10, 2); c.lineTo(-14, -6); c.closePath(); c.fill(); // drape across
  c.fillStyle = skin; c.fillRect(-4, -46, 8, 9);
  c.strokeStyle = GOLD; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -42, 7, .3, Math.PI - .3); c.stroke();
  // arms
  c.strokeStyle = skin; c.lineWidth = 5; c.lineCap = 'round';
  if(bow > .5){ c.beginPath(); c.moveTo(-6, -34); c.lineTo(-14, -22); c.lineTo(-12, -34); c.stroke(); c.beginPath(); c.moveTo(6, -34); c.lineTo(-8, -20); c.lineTo(-12, -34); c.stroke(); }
  else { c.beginPath(); c.moveTo(-6, -34); c.lineTo(lerp(-10, -20, offer), lerp(-14, -24, offer)); c.lineTo(lerp(-12, -34, offer), lerp(-2, -28, offer)); c.stroke(); c.beginPath(); c.moveTo(6, -34); c.lineTo(10, -14); c.lineTo(8, 2); c.stroke(); }
  if(o.hold) o.hold();
  // head
  c.fillStyle = '#1A1218'; c.beginPath(); c.arc(9, -54, 7, 0, TAU); c.fill(); c.beginPath(); c.moveTo(6, -50); c.quadraticCurveTo(16, -30, 10, -12); c.lineTo(4, -14); c.quadraticCurveTo(8, -30, 2, -48); c.fill(); // bun and braid
  c.fillStyle = skin; c.beginPath(); c.arc(-1, -54, 11, 0, TAU); c.fill();
  c.fillStyle = '#1A1218'; c.beginPath(); c.arc(1, -57, 11, Math.PI*1.2, Math.PI*2.1); c.fill();
  c.fillStyle = '#1A1218'; c.beginPath(); c.arc(-7, -54, 1.3, 0, TAU); c.fill(); c.fillStyle = '#C0283A'; c.beginPath(); c.arc(-9, -59, 1.2, 0, TAU); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.arc(1, -44, 1.8, 0, TAU); c.fill();
  crown(0, -64, .55, false);
  c.restore();
  c.restore();
}
function coin(x, y, r, spin){ const w = Math.max(.15, Math.abs(Math.cos(spin))); c.fillStyle = '#C8913A'; c.beginPath(); c.ellipse(x, y, r*w, r, 0, 0, TAU); c.fill(); c.fillStyle = '#F2C46B'; c.beginPath(); c.ellipse(x - r*.08*w, y - r*.08, r*.78*w, r*.78, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,220,.8)'; c.beginPath(); c.ellipse(x - r*.3*w, y - r*.35, r*.18*w, r*.22, 0, 0, TAU); c.fill(); }
function veena(){ c.save(); c.translate(-6, -20); c.rotate(-1.05); c.strokeStyle = '#6A3A1A'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-44, 0); c.lineTo(42, 0); c.stroke(); c.fillStyle = '#A0602A'; c.beginPath(); c.arc(40, 3, 10, 0, TAU); c.fill(); c.beginPath(); c.arc(-34, 6, 7, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,240,210,.7)'; c.lineWidth = .5; c.beginPath(); c.moveTo(-44, -1.5); c.lineTo(46, -1.5); c.stroke(); c.restore(); }
function swan(x, y, s, t){ c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#FBFBF6'; c.beginPath(); c.ellipse(0, 0, 46, 18, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(30, -6); c.quadraticCurveTo(60, -14, 34, -40); c.quadraticCurveTo(10, -66, 26, -78); c.lineTo(32, -72); c.quadraticCurveTo(22, -60, 44, -40); c.quadraticCurveTo(70, -10, 34, 6); c.fill(); c.fillStyle = '#E8862E'; c.beginPath(); c.moveTo(24, -78); c.lineTo(12, -74); c.lineTo(26, -72); c.fill(); c.beginPath(); c.moveTo(-40, -4); c.quadraticCurveTo(-10, -30 + Math.sin(t*2)*4, 20, -8); c.fillStyle = '#ECECE4'; c.fill(); c.restore(); }
function swanL(x, y, s, t){ c.save(); c.translate(x, y); c.scale(-1, 1); swan(0, 0, s, t); c.restore(); }

/* ---------- the earth below ---------- */
const HOUSES = [150, 380, 520, 660, 800, 940, 1080, 1220, 1450];
function house(x, gy, w, t){
  const bw = 80 + w*80, bh = 52 + w*190;
  if(w > .02) glow(x, gy - bh*.6, bh*1.1, 'rgba(255,200,100,.25)', w);
  c.fillStyle = mix('#7A4E32', '#EADBB8', ease(clamp(w*1.4))); c.fillRect(x - bw/2, gy - bh, bw, bh);
  if(w > .3){ const tiers = w > .65 ? 2 : 1; for(let i=0;i<tiers;i++){ c.fillStyle = mix('#EADBB8', '#F4E6C4', i*.5); c.fillRect(x - bw*(.38 - i*.12), gy - bh - 30 - i*34, bw*(.76 - i*.24), 32); } }
  if(w > .55){ const dh = (w - .55)/.45; c.fillStyle = GOLD; c.beginPath(); c.moveTo(x - 26*dh, gy - bh - 30 - (w > .65 ? 34 : 0)); c.quadraticCurveTo(x - 30*dh, gy - bh - 74*dh - 40, x, gy - bh - 100*dh - 40); c.quadraticCurveTo(x + 30*dh, gy - bh - 74*dh - 40, x + 26*dh, gy - bh - 30 - (w > .65 ? 34 : 0)); c.fill();
    c.strokeStyle = '#4A2A14'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, gy - bh - 100*dh - 40); c.lineTo(x, gy - bh - 130*dh - 40); c.stroke(); c.fillStyle = '#C0392B'; c.beginPath(); c.moveTo(x, gy - bh - 130*dh - 40); c.lineTo(x + 18*dh + Math.sin(t*4)*3, gy - bh - 124*dh - 40); c.lineTo(x, gy - bh - 118*dh - 40); c.fill(); }
  if(w < .5){ c.fillStyle = `rgba(176,138,74,${1 - w*2})`; c.beginPath(); c.moveTo(x - bw/2 - 12, gy - bh); c.lineTo(x, gy - bh - 46); c.lineTo(x + bw/2 + 12, gy - bh); c.fill(); }
  c.fillStyle = w > .3 ? 'rgba(255,200,110,.85)' : '#2A1A10'; const rows = Math.max(1, Math.round(bh/60)); for(let r=0;r<rows;r++) for(let j=-1;j<=1;j++) if(w > .3 || (r === 0 && j === 0)) c.fillRect(x + j*bw*.28 - 6, gy - 30 - r*56, 12, 18);
}
function earth(t, o = {}){
  fillAll(vgrad([[0, '#7E94D0'], [.45, '#F0B8A8'], [.76, '#FDE0AE'], [1, '#C89A6A']]));
  glow(800, 700, 500, 'rgba(255,190,110,.35)'); stars(t, 60, 13, .35);
  sky(t, 5, 80, 300, .7); range('himalaya-dusk', 690, 300, { a: .55, fx: 1050 });
  c.fillStyle = '#A88A8A'; c.beginPath(); c.moveTo(VX0, 720); for(let x = VX0; x <= VX1; x += 40) c.lineTo(x, 640 - Math.sin(x*.004 + 2)*40); c.lineTo(VX1, 720); c.fill();
  c.fillStyle = vgrad([[0, '#B08A58'], [1, '#7C5636']], 720, VY1); c.fillRect(VX0, 720, VX1 - VX0, VY1 - 720);
}
/* Krishna's hand reaching down from above; open = 0 (holding threads) → 1 (palm open, letting go) */
function bigHand(x, y, s, o = {}){
  const curl = o.curl || 0, open = o.open || 0;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  c.strokeStyle = KRISHNA; c.lineCap = 'round'; c.lineWidth = 80; c.beginPath(); c.moveTo(0, -900); c.lineTo(0, -60); c.stroke();
  c.strokeStyle = GOLD; c.lineWidth = 14; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-42, -80); c.lineTo(42, -80); c.stroke(); c.lineCap = 'round';
  c.fillStyle = KRISHNA; c.beginPath(); c.ellipse(0, 0, 58, 62, 0, 0, TAU); c.fill();
  const tips = [];
  for(let i=0;i<4;i++){ const fx = -36 + i*24, len = [70, 82, 78, 62][i]*(1 - curl*.4), spread = (i - 1.5)*.14*(1 + open); c.strokeStyle = i % 2 ? '#3657A6' : KRISHNA; c.lineWidth = 22; c.beginPath(); c.moveTo(fx, 30); const tx = fx + Math.sin(spread)*len, ty = 30 + Math.cos(spread)*len; c.quadraticCurveTo(fx + Math.sin(spread)*len*.6, 30 + len*.7, tx - curl*10, ty - curl*20); c.stroke(); tips.push([tx - curl*10, ty - curl*20]); }
  c.strokeStyle = '#3657A6'; c.lineWidth = 24; c.beginPath(); c.moveTo(-50, -10); c.quadraticCurveTo(-84, 30, lerp(-60, -96, open), lerp(70, 60, open)); c.stroke();
  c.fillStyle = 'rgba(255,214,120,.8)'; c.beginPath(); c.arc(0, 10, 7, 0, TAU); c.fill(); // a mark of the lotus in the palm
  c.restore();
  return tips.map(([tx, ty]) => { const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0); return [x + (tx*ca - ty*sa)*s, y + (tx*sa + ty*ca)*s]; });
}
function thread(x1, y1, x2, y2, a = .7, sag = 40){ c.strokeStyle = `rgba(178,110,16,${Math.min(1, a*1.35)})`; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2)/2, (y1 + y2)/2 + sag, x2, y2); c.stroke(); }
/* a figure seated cross-legged, facing us; light = the lamp of knowledge at the brow */
function sitter(x, y, s, o = {}){
  const col = o.col || '#3A2A30', light = o.light || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col; c.beginPath(); c.ellipse(0, -10, 46, 14, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-24, -12); c.lineTo(-18, -72); c.quadraticCurveTo(0, -80, 18, -72); c.lineTo(24, -12); c.closePath(); c.fill();
  c.beginPath(); c.arc(0, -94, 16, 0, TAU); c.fill();
  if(o.book){ c.fillStyle = '#C8A060'; c.fillRect(-26, -26, 52, 7); c.strokeStyle = 'rgba(80,50,20,.5)'; c.lineWidth = 1; c.beginPath(); for(let i=0;i<5;i++){ c.moveTo(-22 + i*10, -25); c.lineTo(-22 + i*10, -20); } c.stroke(); }
  if(light > 0){ glow(0, -100, 60*light, 'rgba(255,236,170,.9)'); c.fillStyle = `rgba(255,248,220,${light})`; c.beginPath(); c.ellipse(0, -100, 2.6, 4, 0, 0, TAU); c.fill(); }
  c.restore();
}
const BANYAN = makeTree(301, 800, 730, -Math.PI/2, 150, 30, 6, .55, 2);
const AKSHARA = ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ओ', 'क', 'ख', 'ग', 'घ', 'ज्ञ', 'ॐ'];
function dawnEarth(t, bright){
  fillAll(vgrad([[0, mix('#5E74B0', '#86B6E2', bright)], [.7, mix('#F0B49E', '#FBE8C4', bright)], [1, '#8A7450']]));
  sky(t, 6, 70, 300, .5 + .35*bright); range('himalaya-day', 700, 380, { a: .35 + .6*bright, fx: 1150 });
  glow(1250, 640, 300, 'rgba(255,214,150,.4)', bright);
  c.fillStyle = mix('#7E8478', '#8CA670', bright); c.beginPath(); c.moveTo(VX0, 730); for(let x = VX0; x <= VX1; x += 40) c.lineTo(x, 660 - Math.sin(x*.003 + 1)*40); c.lineTo(VX1, 730); c.fill();
  c.fillStyle = vgrad([[0, mix('#6E7450', '#8FA85A', bright)], [1, mix('#4E5438', '#64803E', bright)]], 730, VY1); c.fillRect(VX0, 730, VX1 - VX0, VY1 - 730); turf(745, VY1, 220, 21, 'rgba(50,76,34,.45)', 'rgba(206,222,130,.5)');
}

/* ---------- scenes ---------- */
const SCENES = [];
const add = (w, draw, o = {}) => SCENES.push({ w, draw, cont: !!o.cont, verses: o.verses || [] });
const ROOM = (t, o = {}) => { room(t, o); filmCamera(210, 900, 1.1, { t, tally: o.tally ?? 1, roll: o.roll }); interviewer(470, 830, .98, { gesture: o.gesture || 0 }); marley(1130, 830, .98, { t, point: o.point || 0, strum: o.strum, shake: o.shake || 0, light: o.light || 0 }); };

/* 0. a lens; the red light; pull back to the room */
add(3, (k, t) => {
  const z = lerp(9, 1, ease(seg(k, .15, .9)));
  const fx = lerp(375, 800, ease(seg(k, .15, .9))), fy = lerp(520, 470, ease(seg(k, .15, .9)));
  camera(fx, fy, z, () => ROOM(t, { tally: seg(k, .05, .12) > 0 ? 1 : 0 }));
});
/* 1. the question: are you a rich man? gold rises between them */
add(3.4, (k, t) => {
  const g = bell(k, .08, .7, .3), rich = ease(seg(k, .25, .75));
  camera(lerp(800, 700, ease(seg(k, 0, .5))), lerp(470, 480, ease(k)), lerp(1, 1.12, ease(seg(k, 0, .5))), () => { ROOM(t, { gesture: g }); riches(rich, t); });
}, { cont: true });
/* 2. he shakes his head, points to the window: life */
add(3.8, (k, t) => {
  const shake = bell(k, .05, .3, .3), point = ease(seg(k, .28, .45)) * (1 - ease(seg(k, .9, 1))), life = ease(seg(k, .35, .7)), fade = 1 - ease(seg(k, .2, .55));
  camera(lerp(700, 860, ease(seg(k, .1, .6))), lerp(480, 440, ease(seg(k, .1, .6))), lerp(1.12, 1.18, k), () => {
    ROOM(t, { shake, point, life, light: life*.6 });
    riches(fade, t);
    if(fade < 1 && fade > 0){ const g0 = c.globalAlpha; for(let i=0;i<60;i++){ const r = rng(i + 900), q = clamp((1 - fade)*1.3 - r()*.3), sx = 600 + r()*400, sy = 320 + r()*440, x = lerp(sx, 700 + r()*260, ease(q)), y = lerp(sy, 140 + r()*300, ease(q)); c.globalAlpha = g0*Math.sin(q*Math.PI); c.strokeStyle = q > .5 ? '#F4EEE0' : '#F2C46B'; c.lineWidth = 2; const f = Math.sin(t*10 + i)*4*q; c.beginPath(); c.moveTo(x - 6, y + f); c.lineTo(x, y); c.lineTo(x + 6, y + f); c.stroke(); } c.globalAlpha = g0; }
  });
}, { cont: true, verses: [['marley', .42, .96, 'high']] });
/* 3. into the light of the window, up through the clouds */
add(2.8, (k, t) => {
  const z = lerp(1.18, 7, ease(seg(k, 0, .5))), white = bell(k, .35, .8, .4);
  if(k < .55) camera(lerp(860, 900, seg(k, 0, .5)), lerp(440, 260, seg(k, 0, .5)), z, () => ROOM(t, { life: 1, point: 1, light: .6 }));
  else { heaven(t); const g0 = c.globalAlpha, part = ease(seg(k, .55, 1)); for(let i=0;i<18;i++){ const r = rng(i + 40), side = i % 2 ? 1 : -1; puff(800 + side*(r()*320 + part*900), r()*900, 700 + r()*300, i, .9*(1 - part*.6)); } c.globalAlpha = g0;
    c.save(); c.globalAlpha = g0*part; lotusSeat(640, 600, 2.2, ['#E98AA4', '#F2B2C4', '#FBDDE4']); krishna(640, 600, 2.2, { t, halo: 1 }); c.restore(); }
  fillAll(`rgba(255,250,236,${white})`);
});
/* 4. Lakshmi rises from the ocean of milk and asks to give to anyone; he grants it, on a golden thread */
const L = { sari: '#C0283A', blouse: '#E3B04B', pallu: '#D8414E' };
add(4.2, (k, t) => {
  const rise = ease(seg(k, 0, .28)), bowK = bell(k, .28, .48, .3), offer = ease(seg(k, .46, .58)), spin = ease(seg(k, .6, .78)), pour = seg(k, .8, 1);
  heaven(t); lotusSeat(640, 600, 2.2, ['#E98AA4', '#F2B2C4', '#FBDDE4']); krishna(640, 600, 2.2, { t, halo: 1 });
  const ly = lerp(800, 640, rise); c.save(); c.beginPath(); c.rect(VX0, VY0, VX1 - VX0, 700 - VY0 + rise*200); c.clip();
  lotusSeat(1060, ly + 10, 1.6, ['#C0283A', '#E06A7A', '#F4B0B8']);
  devi(1060, ly, 2.3, { ...L, t, bow: bowK, offer: offer*(1 - bowK), hold: () => { c.fillStyle = '#F2A2B6'; c.beginPath(); c.arc(9, -6, 5, 0, TAU); c.fill(); } });
  c.restore();
  const [hx, hy] = KH(2.2), HX = 640 + hx, HY = 600 + hy, px = 1060 - 34*2.3, py = ly - 90*2.3;
  if(spin > 0){ glow(HX, HY, 80*spin, 'rgba(255,214,120,.7)'); }
  const n = Math.round(lerp(3, 14, spin));
  for(let i=0;i<n;i++){ const r = rng(i + 60), a = t*1.5 + i/n*TAU, fall = clamp(pour*1.6 - r()*.6), x = px + Math.cos(a)*30*(1 - fall) + (r() - .5)*400*fall, y = py - 26 + Math.sin(a)*10*(1 - fall) + fall*fall*700;
    if(offer > 0){ if(spin > 0) thread(HX, HY, x, y, .55*spin, 30); coin(x, y, 8, t*4 + i); } }
}, { verses: [['10.41', .52, .97, 'sky']] });
/* 5. the coins rain on the earth: palace and hut alike, each on its thread */
const W5 = HOUSES.map((_, i) => { const r = rng(i + 33); return { at: .1 + r()*.6, to: r() < .25 ? 0 : .45 + r()*.55 }; });
add(3.6, (k, t) => {
  earth(t);
  const TOP = [800, VY0 - 200];
  W5.forEach((h, i) => { const x = HOUSES[i], land = seg(k, h.at, h.at + .1), w = h.to*ease(seg(k, h.at + .08, h.at + .3));
    house(x, 720, w, t);
    if(h.to > 0){ for(let j=0;j<5;j++){ const q = clamp(land*1.4 - j*.1); if(q <= 0) continue; const x2 = x + (j - 2)*14, y2 = lerp(VY0 - 40, 690 - w*240, ease(q)); thread(TOP[0], TOP[1], x2, y2, .35, 0); if(q < 1) coin(x2, y2, 9, t*6 + j); } }
  });
});
/* 6. he draws the threads back: palaces fall to huts, huts rise; it comes and goes */
const W6 = HOUSES.map((_, i) => { const r = rng(i + 77); return { ph: r()*TAU, sp: .8 + r()*1.4 }; });
add(4.4, (k, t) => {
  earth(t);
  const down = ease(seg(k, 0, .2)), pull = Math.max(0, Math.sin(k*TAU*1.5 - .4));
  const tips = bigHand(800, lerp(VY0 - 300, 120, down) - pull*30, 1, { curl: pull*.8 });
  W5.forEach((h, i) => { const x = HOUSES[i], tide = (Math.sin(k*TAU*W6[i].sp + W6[i].ph) + 1)/2, w = lerp(h.to, tide*.9, ease(seg(k, .15, .4)));
    house(x, 720, w, t);
    const tip = tips[i % 4]; for(let j=0;j<Math.round(w*5);j++){ const x2 = x + (j - 2)*14, y2 = 690 - w*240; thread(tip[0], tip[1], x2, y2, .3, 20); }
    const lift = clamp(-Math.cos(k*TAU*W6[i].sp + W6[i].ph)); if(lift > .6){ for(let j=0;j<3;j++){ const q = ((t*.5 + j*.33 + i*.1) % 1); coin(lerp(x, tip[0], q), lerp(680 - w*240, tip[1], q), 7, t*5 + j); } } });
}, { verses: [['2.14', .3, .94, 'low']] });
/* 7. Saraswati comes on her swan and asks for more; the thread begins, and dissolves into light */
const SV = { sari: '#F4F1EA', blouse: '#E3D7B8', pallu: '#FBF8EE', skin: '#E8B890' };
add(4.2, (k, t) => {
  const glide = ease(seg(k, 0, .32)), bowK = bell(k, .32, .5, .3), offer = ease(seg(k, .5, .6)), th = seg(k, .6, .72), dis = ease(seg(k, .72, .82)), beam = ease(seg(k, .8, 1));
  heaven(t); lotusSeat(640, 600, 2.2, ['#E98AA4', '#F2B2C4', '#FBDDE4']);
  devi(380, 610, 1.9, { ...L, t, flip: true, hold: () => { c.fillStyle = '#F2A2B6'; c.beginPath(); c.arc(9, -6, 5, 0, TAU); c.fill(); } }); // Lakshmi now beside him
  krishna(640, 600, 2.2, { t, halo: 1 });
  const sx = lerp(1700, 1080, glide), sy = 660 + Math.sin(t*1.4)*3;
  swanL(sx + 40, sy + 20, 1.3, t);
  lotusSeat(1060, 650, 1.5, ['#E8E4D8', '#F4F1EA', '#FFFFFF']);
  if(glide >= 1) devi(1060, 640, 2.3, { ...SV, t, bow: bowK, offer: offer*(1 - bowK), hold: veena });
  else devi(sx, sy - 30, 2.3*.95, { ...SV, t, hold: veena });
  const [hx, hy] = KH(2.2), HX = 640 + hx, HY = 600 + hy, VXp = 1060 - 20*2.3, VYp = 640 - 100*2.3;
  if(th > 0 && dis < 1){ const ex = lerp(HX, VXp, th*.6), ey = lerp(HY, VYp, th*.6); c.save(); c.globalAlpha *= 1 - dis; thread(HX, HY, ex, ey, .9, 10); glow(ex, ey, 20, 'rgba(255,214,120,.8)'); c.restore(); }
  if(dis > 0 && dis < 1){ const g0 = c.globalAlpha; for(let i=0;i<20;i++){ const r = rng(i + 3), q = r(), x = lerp(HX, VXp, q*.6), y = lerp(HY, VYp, q*.6) - dis*40*r(); c.globalAlpha = g0*(1 - dis); c.fillStyle = '#FFF6DC'; c.fillRect(x, y, 2, 2); } c.globalAlpha = g0; }
  if(beam > 0){ c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(HX, HY, VXp, VYp); g.addColorStop(0, `rgba(255,255,255,${.5*beam})`); g.addColorStop(1, `rgba(255,250,235,${.25*beam})`); c.strokeStyle = g; c.lineWidth = 14*beam; c.beginPath(); c.moveTo(HX, HY); c.lineTo(VXp, VYp); c.stroke(); c.restore(); glow(VXp, VYp, 140*beam, 'rgba(255,255,240,.7)'); glow(HX, HY, 70*beam, 'rgba(255,255,240,.7)'); }
}, { verses: [['10.34', .3, .78, 'sky']] });
/* 8. a child under the banyan; the letters come down like music; the hand searches for a thread and finds none */
add(4.4, (k, t) => {
  const bright = ease(seg(k, 0, .5)), learn = seg(k, .08, .55), search = bell(k, .52, .9, .25), open = ease(seg(k, .78, .95));
  dawnEarth(t, bright);
  drawTree(BANYAN, '#3A2A1A', ['#2E5A2A', '#3E6E34', '#4E7A3A'], t);
  for(let i=0;i<4;i++){ c.strokeStyle = 'rgba(58,42,26,.8)'; c.lineWidth = 2; c.beginPath(); const x = 640 + i*90 + (i > 1 ? 60 : 0); c.moveTo(x, 470 + i*20); c.lineTo(x + Math.sin(t*.7 + i)*3, 730); c.stroke(); } // aerial roots
  const light = clamp(learn*1.2);
  sitter(800, 776, 1.9, { book: true, light, col: '#3A2430' });
  const g0 = c.globalAlpha; c.font = '34px "Tiro Devanagari Sanskrit", serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  AKSHARA.forEach((ch, i) => { const at = i/AKSHARA.length*.8, q = clamp((learn - at*.55)/.35); if(q <= 0 || q >= 1) return; const a = q*TAU*1.2 + i, x = lerp(1350 - i*20, 800, ease(q)) + Math.cos(a)*60*(1 - q), y = lerp(80 + i*10, 620, ease(q)) + Math.sin(a)*30*(1 - q); c.globalAlpha = g0*Math.sin(q*Math.PI); glow(x, y, 34, 'rgba(255,240,200,.6)'); c.fillStyle = '#8A2E3A'; c.fillText(ch, x, y); });
  c.globalAlpha = g0;
  if(search > 0 || open > 0){ const hy = lerp(VY0 - 400, 330, ease(Math.max(search, open > 0 ? 1 : 0))) - open*40, hx = 800 + Math.sin(t*1.3)*40*search*(1 - open);
    bigHand(hx, hy, .9, { open, rot: open*Math.PI*.0 });
    if(open > 0){ for(let i=0;i<14;i++){ const r = rng(i + 210), q = ((open*1.2 + r()) % 1), x = hx + (r() - .5)*160 + Math.sin(t + i)*20, y = hy + 80 + q*400; c.globalAlpha = g0*open*(1 - q); c.fillStyle = r() < .5 ? '#F8D0DC' : '#FFF6DC'; c.beginPath(); c.ellipse(x, y, 4, 8, t + i, 0, TAU); c.fill(); } c.globalAlpha = g0; } }
}, { verses: [['4.38', .5, .97, 'left']] });
/* 9. thieves, fire, flood — and the lamp stays lit; he passes it on, and it grows */
const STU = [[560, 790], [660, 830], [940, 830], [1040, 790], [470, 840], [1130, 840]];
add(4.6, (k, t) => {
  const thieves = seg(k, .02, .26), fire = bell(k, .2, .46, .3), burnt = seg(k, .3, .46), rain = bell(k, .42, .62, .3), teach = seg(k, .62, .98), dawn = ease(seg(k, .6, .9));
  dawnEarth(t, lerp(.35, 1, dawn) * (1 - rain*.6));
  // his hut, which burns
  c.fillStyle = mix('#7A4E32', '#1E1612', burnt); c.fillRect(1020, 620, 160, 110); if(burnt < .8){ c.fillStyle = `rgba(176,138,74,${1 - burnt})`; c.beginPath(); c.moveTo(1004, 620); c.lineTo(1100, 560); c.lineTo(1196, 620); c.fill(); }
  if(fire > 0){ const g0 = c.globalAlpha; for(let i=0;i<14;i++){ const r = rng(i + 400), x = 1030 + r()*140, h = (60 + r()*90)*fire*(.7 + .3*Math.sin(t*12 + i)); c.globalAlpha = g0*.85; c.fillStyle = i % 2 ? '#E8862E' : '#C0392B'; c.beginPath(); c.moveTo(x - 14, 650); c.quadraticCurveTo(x - 10, 650 - h*.6, x + Math.sin(t*9 + i)*6, 650 - h); c.quadraticCurveTo(x + 10, 650 - h*.6, x + 14, 650); c.fill(); } glow(1100, 600, 260*fire, 'rgba(255,140,60,.4)'); c.globalAlpha = g0; }
  // thieves run off with the chest
  if(thieves > 0 && thieves < 1){ const tx = lerp(900, 1800, ease(thieves)); c.fillStyle = '#120C10'; for(let i=0;i<2;i++){ const x = tx + i*70, ph = t*14 + i*2; c.beginPath(); c.arc(x, 650, 12, 0, TAU); c.fill(); c.fillRect(x - 10, 662, 20, 44); c.strokeStyle = '#120C10'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, 704); c.lineTo(x + Math.sin(ph)*16, 736); c.moveTo(x, 704); c.lineTo(x - Math.sin(ph)*16, 736); c.stroke(); } c.fillStyle = '#6A3A1A'; c.fillRect(tx + 10, 664, 52, 30); c.fillStyle = GOLD; c.fillRect(tx + 10, 676, 52, 4); }
  else if(thieves <= 0){ c.fillStyle = '#6A3A1A'; c.fillRect(900, 700, 52, 30); c.fillStyle = GOLD; c.fillRect(900, 712, 52, 4); }
  // the teacher, grown, steady
  sitter(800, 770, 2, { light: 1, col: '#3A2430' });
  // students, each lamp lit from his
  STU.forEach(([x, y], i) => { const at = i/STU.length*.8, q = seg(teach, at, at + .2); if(q <= 0) return; const g0 = c.globalAlpha; c.globalAlpha = g0*ease(seg(q, 0, .4)); sitter(x, y, 1.1, { book: true, light: ease(seg(q, .5, 1)), col: '#2E2430' }); c.globalAlpha = g0;
    const sp = seg(q, .2, .6); if(sp > 0 && sp < 1){ const sx = lerp(800, x, ease(sp)), sy = lerp(570, y - 110, ease(sp)) - Math.sin(sp*Math.PI)*60; glow(sx, sy, 30, 'rgba(255,236,170,.9)'); } });
  if(rain > 0){ c.save(); c.strokeStyle = `rgba(190,210,230,${.5*rain})`; c.lineWidth = 1.5; c.beginPath(); for(let i=0;i<160;i++){ const x = (i*67 + t*60) % (VX1 - VX0 + 100) + VX0 - 50, y = ((i*131 + t*900) % 1000) - 60; c.moveTo(x, y); c.lineTo(x - 6, y + 22); } c.stroke(); c.restore(); }
}, { verses: [['9.22', .6, .97, 'sky']] });
/* 10. back in the room: he plays; the notes leave by the window, over the sea */
add(3.8, (k, t) => {
  const g0 = c.globalAlpha;
  camera(lerp(900, 820, ease(seg(k, 0, .4))), lerp(300, 460, ease(seg(k, 0, .4))), lerp(4, 1.05, ease(seg(k, 0, .4))), () => {
    ROOM(t, { life: 1, strum: true, light: .7, gesture: 0 });
    for(let i=0;i<16;i++){ const r = rng(i + 777), q = ((t*.12 + r()) % 1), x = lerp(1060, 700 + r()*260, q) + Math.sin(t + i)*20, y = lerp(600, 180 + r()*220, q); c.globalAlpha = g0*Math.sin(q*Math.PI)*seg(k, .3, .5); glow(x, y, 20, 'rgba(255,236,170,.6)'); note(x, y, 1, '#7E2A3E'); }
    c.globalAlpha = g0;
  });
}, { verses: [['2.20', .4, .95, 'low']] });
/* 11. the empty chair; the guitar; the red light goes out; the notes keep rising over the sea */
add(3.4, (k, t) => {
  const off = seg(k, .2, .24), late = ease(seg(k, 0, 1)), z = lerp(1.05, 3.4, ease(seg(k, .45, .95))), g0 = c.globalAlpha;
  camera(lerp(820, 800, late), lerp(460, 330, ease(seg(k, .45, .95))), z, () => {
    room(t, { life: lerp(1, .4, late), late, shaft: lerp(1, .6, late), sunY: lerp(230, 380, late) });
    filmCamera(210, 900, 1.1, { t, tally: 1 - off, roll: off > 0 ? 0 : t });
    c.save(); c.translate(470, 830); c.scale(.98, .98); woodChair(-1); seatBoard(-1); c.restore();
    c.save(); c.translate(1130, 830); c.scale(.98, .98); woodChair(1); seatBoard(1);
    c.translate(-20, -50); c.rotate(Math.PI - 1.3); c.fillStyle = '#4A2812'; c.fillRect(-300, -7, 210, 14); c.fillStyle = '#C8823A'; c.beginPath(); c.ellipse(0, 0, 50, 44, 0, 0, TAU); c.ellipse(-62, 0, 38, 33, 0, 0, TAU); c.fill(); c.fillStyle = '#2A160A'; c.beginPath(); c.arc(-30, 0, 13, 0, TAU); c.fill(); c.restore(); // the guitar, leaning on the chair
    for(let i=0;i<10;i++){ const r = rng(i + 1777), q = ((t*.1 + r()) % 1), x = lerp(1060, 700 + r()*260, q), y = lerp(600, 160 + r()*200, q); c.globalAlpha = g0*Math.sin(q*Math.PI)*.8; glow(x, y, 20, 'rgba(255,236,170,.6)'); note(x, y, .9, '#7E2A3E'); }
    c.globalAlpha = g0;
  });
  fillAll(`rgba(248,238,221,${seg(k, .9, 1)*.9})`);
});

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
