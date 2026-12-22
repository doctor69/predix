/* Dust — a scroll-driven film. Two stories of gold that is offered and not taken: a poor man who walks past it with his
   eyes shut, and the potter Raka and his wife Banka, who cover it with dust. No captions: an old saying, and verses of the Gita. */
(() => {
'use strict';
const VERSE = {"18.14": "अधिष्ठानं तथा कर्ता करणं च पृथग्विधम् ।\nविविधाश्च पृथक्चेष्टा दैवं चैवात्र पञ्चमम्", "6.8": "ज्ञानविज्ञानतृप्तात्मा कूटस्थो विजितेन्द्रियः ।\nयुक्त इत्युच्यते योगी समलोष्टाश्मकाञ्चनः", "14.24": "समदुःखसुखः स्वस्थः समलोष्टाश्मकाञ्चनः ।\nतुल्यप्रियाप्रियो धीरस्तुल्यनिन्दात्मसंस्तुतिः", "12.19": "तुल्यनिन्दास्तुतिर्मौनी सन्तुष्टो येन केनचित् ।\nअनिकेतः स्थिरमतिर्भक्तिमान्मे प्रियो नरः", "2.71": "विहाय कामान्यः सर्वान्पुमांश्चरति निःस्पृहः ।\nनिर्ममो निरहङ्कारः स शान्तिमधिगच्छति", "18.61": "ईश्वरः सर्वभूतानां हृद्देशेऽर्जुन तिष्ठति ।\nभ्रामयन्सर्वभूतानि यन्त्रारूढानि मायया"};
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
/* ---------- people ---------- */
const ASH = '#8296B4', DUSTC = '#C9A878';
/* a man walking, facing right. (x, y) = the ground between his feet.
   o: ph (stride), eyes ('open' | 'shut' | 'band'), feel (arms out, 0..1), crouch (0..1, scooping dust), stick, load (firewood on head), cloth */
function walker(x, y, s, o = {}){ contact(x, y + 2, 34*s);
  const ph = o.ph || 0, crouch = o.crouch || 0, feel = o.feel || 0, skin = o.skin || '#B07850', dhoti = o.cloth || '#E6DCC4';
  c.save(); c.translate(x, y); c.scale(s*(o.flip ? -1 : 1), s); c.lineCap = 'round'; c.lineJoin = 'round';
  const hipY = -82 + crouch*34;
  const leg = (p, shade) => { const lift = Math.max(0, Math.cos(p))*8*(1 - crouch), fx = Math.sin(p)*22*(1 - crouch) + crouch*(shade ? -10 : 20), kx = Math.sin(p)*12*(1 - crouch) + 6*Math.max(0, Math.cos(p))*(1 - crouch) + crouch*(shade ? 18 : 34), ky = hipY + 40 - crouch*20;
    c.strokeStyle = shade ? mix(skin, '#000000', .25) : skin; c.lineWidth = 7; c.beginPath(); c.moveTo(0, hipY); c.lineTo(kx, ky); c.lineTo(fx, -lift); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(fx, -lift); c.lineTo(fx + 9, -lift); c.stroke(); };
  leg(ph + Math.PI, true);
  if(o.stick){ const sx = o.tap ? 30 + Math.sin(ph*2)*6 : 22; c.strokeStyle = '#6A4A2A'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(14, hipY - 46); c.lineTo(sx + (o.tap ? 26 : 4), o.tap ? -Math.max(0, Math.sin(ph*2))*6 : 0); c.stroke(); }
  leg(ph, false);
  c.fillStyle = dhoti; c.beginPath(); c.moveTo(-13, hipY - 22); c.lineTo(13, hipY - 22); c.lineTo(16 + crouch*14, hipY + 22); c.lineTo(-12, hipY + 26); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(2, hipY - 20); c.lineTo(6, hipY + 22); c.stroke();
  if(o.patch){ c.fillStyle = 'rgba(140,110,70,.6)'; c.fillRect(-8, hipY - 6, 8, 8); }
  c.save(); c.translate(0, hipY - 22); c.rotate(crouch*.9 + (o.lean || 0));
  c.fillStyle = skin; c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.lineTo(9, -42); c.lineTo(-9, -42); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,248,225,.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(7, -40); c.lineTo(-8, -6); c.stroke(); // sacred thread
  if(o.shawl){ c.fillStyle = o.shawl; c.beginPath(); c.moveTo(-10, -42); c.lineTo(4, -42); c.lineTo(-6, -10); c.lineTo(-12, -14); c.closePath(); c.fill(); }
  // arms
  c.strokeStyle = skin; c.lineWidth = 6;
  const reach = Math.max(feel, crouch);
  const hx = lerp(o.stick ? 16 : 6 + Math.sin(ph + Math.PI)*8, lerp(32, 26, crouch), reach), hy = lerp(-2, lerp(-34, 20, crouch), reach);
  c.beginPath(); c.moveTo(4, -38); c.lineTo(lerp(8, 18, reach), lerp(-20, -36 + crouch*30, reach)); c.lineTo(hx, hy); c.stroke();
  if(o.load){ c.beginPath(); c.moveTo(-2, -38); c.lineTo(-8, -54); c.lineTo(-2, -62); c.stroke(); }
  else { c.strokeStyle = mix(skin, '#000000', .25); c.beginPath(); c.moveTo(-4, -38); c.lineTo(lerp(-6 + Math.sin(ph)*8, 14, reach), lerp(-18, -30 + crouch*30, reach)); c.lineTo(lerp(-4 + Math.sin(ph)*10, 34, reach), lerp(-2, -28 + crouch*46, reach)); c.stroke(); }
  // head
  c.fillStyle = skin; c.beginPath(); c.arc(2, -54, 11, 0, TAU); c.fill(); c.beginPath(); c.moveTo(12, -57); c.lineTo(16, -52); c.lineTo(12, -50); c.fill();
  c.fillStyle = '#1A1210'; c.beginPath(); c.arc(-1, -57, 11, Math.PI*.95, Math.PI*1.75); c.fill(); c.beginPath(); c.arc(-6, -64, 3, 0, TAU); c.fill(); // hair and shikha
  if(o.beard){ c.fillStyle = o.beard; c.beginPath(); c.moveTo(0, -48); c.quadraticCurveTo(8, -36, 13, -48); c.fill(); }
  if(o.eyes === 'band'){ c.fillStyle = '#4A3A2A'; c.fillRect(-9, -59, 22, 5); }
  else if(o.eyes === 'shut'){ c.strokeStyle = '#1A1210'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(5, -56); c.lineTo(10, -55); c.stroke(); }
  else { c.fillStyle = '#1A1210'; c.beginPath(); c.arc(8, -56, 1.5, 0, TAU); c.fill(); }
  if(o.load){ c.fillStyle = '#6A4A2A'; for(let i=0;i<5;i++){ c.save(); c.translate(-4, -70 - i*3); c.rotate(.05*(i - 2)); c.fillRect(-26, -2, 52, 4); c.restore(); } c.strokeStyle = '#3A2A1A'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, -66); c.lineTo(-14, -86); c.moveTo(8, -66); c.lineTo(8, -86); c.stroke(); }
  c.restore();
  c.restore();
}
/* a woman walking in a plain sari, facing right */
function woman(x, y, s, o = {}){ contact(x, y + 2, 36*s);
  const t = o.t || 0, ph = o.ph || 0, bob = Math.abs(Math.sin(ph))*2, sari = o.sari || '#5A7A4A', skin = o.skin || '#B07850', sprinkle = o.sprinkle || 0;
  c.save(); c.translate(x, y - bob); c.scale(s, s);
  c.fillStyle = mix(sari, '#FFFFFF', .15); c.beginPath(); c.moveTo(-6, -100); c.quadraticCurveTo(-34, -70 + Math.sin(t*1.5)*3, -40, -24); c.lineTo(-26, -20); c.quadraticCurveTo(-22, -60, -2, -86); c.closePath(); c.fill();
  c.fillStyle = sari; c.beginPath(); c.moveTo(-14, -62); c.lineTo(14, -62); c.lineTo(26 + Math.sin(ph)*3, 0); c.lineTo(-26 - Math.sin(ph)*3, 0); c.closePath(); c.fill();
  c.fillStyle = '#C0392B'; c.fillRect(-26, -5, 52, 4);
  c.fillStyle = skin; c.beginPath(); c.moveTo(-10, -98); c.lineTo(10, -98); c.lineTo(12, -62); c.lineTo(-12, -62); c.closePath(); c.fill();
  c.fillStyle = sari; c.beginPath(); c.moveTo(-8, -100); c.lineTo(-2, -100); c.lineTo(14, -64); c.lineTo(4, -62); c.closePath(); c.fill(); c.beginPath(); c.arc(-3, -110, 14, Math.PI*.9, Math.PI*2.05); c.fill(); // sari over the head
  c.strokeStyle = skin; c.lineWidth = 5; c.lineCap = 'round';
  const ux = lerp(10, 22, sprinkle), uy = lerp(-74, -96, sprinkle), hx = lerp(8 + Math.sin(ph)*6, 36, sprinkle), hy = lerp(-58, -82, sprinkle);
  c.beginPath(); c.moveTo(4, -94); c.lineTo(ux, uy); c.lineTo(hx, hy); c.stroke();
  c.fillStyle = skin; c.beginPath(); c.arc(0, -110, 10, 0, TAU); c.fill(); c.beginPath(); c.moveTo(9, -112); c.lineTo(13, -107); c.lineTo(9, -105); c.fill();
  c.fillStyle = '#1A1210'; c.beginPath(); c.arc(6, -112, 1.4, 0, TAU); c.fill(); c.fillStyle = '#C0392B'; c.beginPath(); c.arc(9, -117, 1.3, 0, TAU); c.fill();
  if(o.smile){ c.strokeStyle = '#5A2A1A'; c.lineWidth = 1; c.beginPath(); c.arc(8, -106, 3, .2, 1.4); c.stroke(); }
  if(o.load){ c.fillStyle = '#6A4A2A'; for(let i=0;i<4;i++){ c.save(); c.translate(-2, -124 - i*3); c.rotate(.06*(i - 1.5)); c.fillRect(-22, -2, 44, 4); c.restore(); } }
  c.restore();
  return [x + hx*s, y - bob + hy*s];
}
/* Shiva in meditation on Kailash, facing us */
function shiva(x, y, s, o = {}){ contact(x, y + 6*s, 90*s, .2);
  const t = o.t || 0, open = o.open || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  // trishul and damaru
  c.strokeStyle = '#B9B2A6'; c.lineWidth = 3; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, -190); c.moveTo(58, -190); c.quadraticCurveTo(58, -172, 70, -170); c.quadraticCurveTo(82, -172, 82, -190); c.moveTo(70, -170); c.lineTo(70, -200); c.stroke();
  c.fillStyle = '#A0602A'; c.beginPath(); c.moveTo(64, -150); c.lineTo(76, -150); c.lineTo(70, -142); c.closePath(); c.moveTo(64, -134); c.lineTo(76, -134); c.lineTo(70, -142); c.closePath(); c.fill();
  c.fillStyle = '#D9822E'; c.beginPath(); c.ellipse(0, -4, 70, 14, 0, 0, TAU); c.fill(); c.strokeStyle = '#2A1A10'; c.lineWidth = 3; c.beginPath(); for(let i=-3;i<=3;i++){ c.moveTo(i*18, -14); c.quadraticCurveTo(i*18 + 4, -4, i*18 - 2, 6); } c.stroke(); // tiger skin
  c.fillStyle = ASH; c.beginPath(); c.ellipse(0, -18, 52, 16, 0, 0, TAU); c.fill();
  c.fillStyle = '#D9822E'; c.fillRect(-26, -34, 52, 16);
  c.fillStyle = ASH; c.beginPath(); c.moveTo(-24, -34); c.lineTo(-20, -90); c.quadraticCurveTo(0, -98, 20, -90); c.lineTo(24, -34); c.closePath(); c.fill();
  c.strokeStyle = ASH; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -86); c.lineTo(-34, -50); c.lineTo(-38, -24); c.moveTo(20, -86); c.lineTo(34, -50); c.lineTo(38, -24); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(-10, -80 + i*5); c.lineTo(10, -80 + i*5); c.stroke(); } // ash lines
  c.strokeStyle = '#4E7A5A'; c.lineWidth = 4; c.beginPath(); c.arc(0, -96, 14, .2, Math.PI - .2); c.stroke(); c.fillStyle = '#4E7A5A'; c.beginPath(); c.ellipse(14, -102, 4, 3, .5, 0, TAU); c.fill(); // the snake
  c.fillStyle = ASH; c.beginPath(); c.arc(0, -116, 16, 0, TAU); c.fill();
  c.fillStyle = '#3A2A20'; c.beginPath(); c.ellipse(0, -140, 13, 18, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -128, 18, 8, 0, 0, TAU); c.fill(); // matted locks
  c.fillStyle = '#F4F1EA'; c.beginPath(); c.arc(-10, -146, 6, Math.PI*.3, Math.PI*1.5); c.arc(-8, -148, 5, Math.PI*1.4, Math.PI*.4, true); c.fill(); // crescent moon
  c.strokeStyle = 'rgba(200,225,245,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(4, -154); c.quadraticCurveTo(20 + Math.sin(t*2)*3, -170, 26, -190); c.stroke(); // Ganga
  c.strokeStyle = '#2A1A10'; c.lineWidth = 1.5; c.beginPath(); for(const ex of [-6, 6]){ if(open > .5){ c.moveTo(ex - 3, -116); c.quadraticCurveTo(ex, -119, ex + 3, -116); } else { c.moveTo(ex - 3, -115); c.quadraticCurveTo(ex, -113, ex + 3, -115); } } c.stroke();
  if(open > .5){ c.fillStyle = '#1A1210'; c.beginPath(); c.arc(-6, -116, 1.4, 0, TAU); c.arc(6, -116, 1.4, 0, TAU); c.fill(); }
  c.strokeStyle = '#C0392B'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -126); c.lineTo(0, -121); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(-6, -126); c.lineTo(6, -126); c.stroke();
  if(open > 0) glow(0, -116, 50*open, 'rgba(200,225,255,.5)');
  c.restore();
}
function parvati(x, y, s, o = {}){ contact(x, y, 58*s, .2);
  const reach = o.reach || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#B0283A'; c.beginPath(); c.ellipse(0, -14, 44, 14, 0, 0, TAU); c.fill(); c.fillStyle = GOLD; c.fillRect(-44, -6, 88, 3);
  c.fillStyle = '#2E7A4A'; c.beginPath(); c.moveTo(-20, -24); c.lineTo(-16, -80); c.quadraticCurveTo(0, -86, 16, -80); c.lineTo(20, -24); c.closePath(); c.fill();
  c.fillStyle = '#B0283A'; c.beginPath(); c.moveTo(10, -82); c.lineTo(18, -76); c.lineTo(-14, -26); c.lineTo(-20, -32); c.closePath(); c.fill();
  c.strokeStyle = '#E2AC80'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, -74); c.lineTo(lerp(-30, -46, reach), lerp(-44, -66, reach)); c.lineTo(lerp(-30, -72, reach), lerp(-22, -70, reach)); c.moveTo(16, -74); c.lineTo(30, -44); c.lineTo(26, -24); c.stroke();
  c.fillStyle = '#1A1218'; c.beginPath(); c.arc(0, -98, 17, 0, TAU); c.fill(); c.fillStyle = '#E2AC80'; c.beginPath(); c.arc(0, -98, 14, 0, TAU); c.fill(); c.fillStyle = '#1A1218'; c.beginPath(); c.arc(0, -103, 14, Math.PI, 0); c.fill();
  c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -104, 1.8, 0, TAU); c.fill(); c.fillStyle = '#1A1218'; c.beginPath(); c.arc(-5 - reach*2, -98, 1.4, 0, TAU); c.arc(5 - reach*2, -98, 1.4, 0, TAU); c.fill();
  crown(0, -112, .7, false);
  c.restore();
}
/* Vitthal on his brick, hands on hips, and Rukmini, facing us */
function vitthal(x, y, s, o = {}){ contact(x, y + 2, 56*s);
  const smile = o.smile || 0, dark = '#2C2C3E';
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#9A4A30'; c.fillRect(-36, -14, 72, 14); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.strokeRect(-36, -14, 72, 14); // the brick
  c.fillStyle = PITAMBAR; c.beginPath(); c.moveTo(-20, -96); c.lineTo(20, -96); c.lineTo(24, -14); c.lineTo(-24, -14); c.closePath(); c.fill();
  c.fillStyle = dark; c.fillRect(-8, -14, 6, 0.1); c.beginPath(); c.moveTo(-18, -150); c.lineTo(18, -150); c.lineTo(20, -96); c.lineTo(-20, -96); c.closePath(); c.fill();
  c.strokeStyle = dark; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(-16, -146); c.lineTo(-40, -120); c.lineTo(-20, -98); c.moveTo(16, -146); c.lineTo(40, -120); c.lineTo(20, -98); c.stroke(); // hands on hips
  c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(0, -150, 12, .2, Math.PI - .2); c.stroke(); c.fillStyle = '#F4E6C0'; for(let i=0;i<9;i++){ const a = .3 + i/8*(Math.PI - .6); c.beginPath(); c.arc(Math.cos(a)*16, -146 + Math.sin(a)*22, 2.4, 0, TAU); c.fill(); } // tulsi beads
  c.fillStyle = dark; c.beginPath(); c.arc(0, -166, 15, 0, TAU); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.moveTo(-13, -176); c.lineTo(-10, -212); c.quadraticCurveTo(0, -222, 10, -212); c.lineTo(13, -176); c.closePath(); c.fill(); c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -196, 3, 0, TAU); c.fill(); // tall crown
  c.fillStyle = GOLD; c.beginPath(); c.ellipse(-15, -162, 3, 6, 0, 0, TAU); c.ellipse(15, -162, 3, 6, 0, 0, TAU); c.fill(); // fish earrings
  c.fillStyle = '#F4F1EA'; c.beginPath(); c.arc(-5, -168, 2, 0, TAU); c.arc(5, -168, 2, 0, TAU); c.fill();
  c.strokeStyle = '#E8862E'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3, -178); c.lineTo(0, -172); c.lineTo(3, -178); c.stroke();
  c.strokeStyle = '#E9C9A0'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -160, 4 + smile*1.5, .3, Math.PI - .3); c.stroke();
  c.restore();
}
function rukmini(x, y, s, o = {}){
  const ask = o.ask || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2E7A4A'; c.beginPath(); c.moveTo(-14, -90); c.lineTo(14, -90); c.lineTo(24, 0); c.lineTo(-24, 0); c.closePath(); c.fill(); c.fillStyle = GOLD; c.fillRect(-24, -5, 48, 4);
  c.fillStyle = '#C0392B'; c.beginPath(); c.moveTo(-12, -130); c.lineTo(12, -130); c.lineTo(14, -90); c.lineTo(-14, -90); c.closePath(); c.fill();
  c.fillStyle = '#2E7A4A'; c.beginPath(); c.moveTo(4, -132); c.lineTo(14, -126); c.lineTo(-12, -88); c.lineTo(-16, -96); c.closePath(); c.fill();
  c.strokeStyle = '#D9A070'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -126); c.lineTo(lerp(-22, -36, ask), lerp(-100, -116, ask)); c.lineTo(lerp(-18, -50, ask), lerp(-80, -124, ask)); c.moveTo(12, -126); c.lineTo(22, -100); c.lineTo(18, -80); c.stroke();
  c.fillStyle = '#1A1218'; c.beginPath(); c.arc(0, -144, 14, 0, TAU); c.fill(); c.fillStyle = '#D9A070'; c.beginPath(); c.arc(0, -144, 11, 0, TAU); c.fill(); c.fillStyle = '#1A1218'; c.beginPath(); c.arc(0, -148, 11, Math.PI, 0); c.fill();
  c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -150, 1.6, 0, TAU); c.fill(); c.fillStyle = '#1A1218'; c.beginPath(); c.arc(-4 - ask*2, -144, 1.3, 0, TAU); c.arc(4 - ask*2, -144, 1.3, 0, TAU); c.fill();
  crown(0, -156, .6, false);
  c.restore();
}
/* the gold: a tied pouch spilling coins, or a bracelet; a = how much it shines */
function gold(x, y, s, a, t, kind = 'pouch'){
  glow(x, y - 8*s, 90*s*a, 'rgba(255,214,120,.55)');
  c.save(); c.translate(x, y); c.scale(s, s);
  if(kind === 'pouch'){ c.fillStyle = '#8E2B2B'; c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-24, -24, -6, -30); c.lineTo(6, -30); c.quadraticCurveTo(24, -24, 18, 0); c.closePath(); c.fill(); c.fillStyle = GOLD; c.fillRect(-7, -32, 14, 3);
    [[22, -3], [30, -2], [26, -8], [36, -3]].forEach(([cx, cy], i) => { c.fillStyle = '#C8913A'; c.beginPath(); c.ellipse(cx, cy, 6, 2.6, 0, 0, TAU); c.fill(); c.fillStyle = '#F2C46B'; c.beginPath(); c.ellipse(cx, cy - .6, 5, 2, 0, 0, TAU); c.fill(); }); }
  else { c.strokeStyle = '#C8913A'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -4, 18, 6, 0, 0, TAU); c.stroke(); c.strokeStyle = '#F2C46B'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, -5, 18, 6, 0, Math.PI, TAU); c.stroke(); c.fillStyle = '#C0392B'; c.beginPath(); c.arc(0, -10, 2.5, 0, TAU); c.fill(); }
  const tw = Math.max(0, Math.sin(t*2.4)); c.fillStyle = `rgba(255,250,220,${tw*a})`; c.beginPath(); c.moveTo(8, -20 - 8*tw); c.lineTo(10, -20); c.lineTo(8, -20 + 8*tw); c.lineTo(6, -20); c.fill(); c.beginPath(); c.moveTo(8 - 8*tw, -20); c.lineTo(8, -22); c.lineTo(8 + 8*tw, -20); c.lineTo(8, -18); c.fill();
  c.restore();
}

/* ---------- places ---------- */
function kailash(t, dusk = 0){
  fillAll(vgrad([[0, mix('#7FAEE2', '#8E86C4', dusk)], [.5, mix('#D6E6F6', '#F2C4BC', dusk)], [1, '#F4F6FB']]));
  sky(t, 6, 70, 330, .75); glow(780, 230, 420, mix('#FFF4DC', '#FFD9C4', dusk) .replace('rgb', 'rgba').replace(')', ',.55)'));
  range('kailash', 668, 560, { fx: 780 });
  if(dusk > .4){ const g0 = c.globalAlpha; c.globalAlpha = g0*(dusk - .4)*.5; c.globalCompositeOperation = 'soft-light'; fillAll('#FF9A86'); c.globalCompositeOperation = 'source-over'; c.globalAlpha = g0; }
  c.fillStyle = vgrad([[0, 'rgba(236,242,250,0)'], [.35, '#EEF3FA'], [1, '#C4D2E8']], 600, VY1); c.fillRect(VX0, 600, VX1 - VX0, VY1 - 600);
  const R = rng(14); c.strokeStyle = 'rgba(140,164,204,.3)'; c.lineWidth = 2; for(let i=0;i<26;i++){ const x = lerp(VX0, VX1, R()), y = 690 + R()*(VY1 - 690), w = 60 + R()*160; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w/2, y - 9, x + w, y + 3); c.stroke(); } // wind-shaped snow
  const g0 = c.globalAlpha; c.fillStyle = '#FFFFFF'; for(let i=0;i<70;i++){ const q = rng(i + 640), y = VY0 + ((q()*1000 + t*(18 + q()*26)) % (VY1 - VY0)), x = VX0 + ((q()*2000 + t*14 + Math.sin(t + i)*14) % (VX1 - VX0)); c.globalAlpha = g0*(.4 + q()*.5); c.beginPath(); c.arc(x, y, 1 + q()*2.2, 0, TAU); c.fill(); } c.globalAlpha = g0;
}
function road(t, scroll = 0, o = {}){
  const dusk = o.dusk || 0;
  fillAll(vgrad([[0, mix('#84B4E0', '#7A78B4', dusk)], [.62, mix('#FBEBCB', '#F6BE98', dusk)], [1, '#8A6A48']]));
  glow(1200, 420, 300, 'rgba(255,230,170,.4)');
  sky(t, 6, 70, 300, .8); range(dusk > .35 ? 'himalaya-dusk' : 'himalaya-day', 604, 330, { a: .7, fx: 980 - scroll*.05 });
  c.save(); c.translate(-scroll*.2, 0); c.fillStyle = mix('#9AAC82', '#6A5A6A', dusk); c.beginPath(); c.moveTo(VX0 - 400, 620); for(let x = VX0 - 400; x <= VX1 + 1600; x += 40) c.lineTo(x, 560 - Math.sin(x*.004)*40 - Math.sin(x*.013)*10); c.lineTo(VX1 + 1600, 640); c.lineTo(VX0 - 400, 640); c.fill(); c.restore();
  c.fillStyle = vgrad([[0, mix('#A8A868', '#9A8462', dusk)], [1, mix('#8A9648', '#7A6448', dusk)]], 620, VY1); c.fillRect(VX0, 620, VX1 - VX0, VY1 - 620); turf(640, 700, 150, 31, 'rgba(84,100,40,.5)', 'rgba(226,218,140,.6)', scroll); turf(800, VY1, 130, 32, 'rgba(84,100,40,.5)', 'rgba(226,218,140,.6)', scroll);
  c.fillStyle = DUSTC; c.beginPath(); c.moveTo(VX0, 700); c.lineTo(VX1, 700); c.lineTo(VX1, 780); c.lineTo(VX0, 780); c.fill(); // the dusty road
  const r = rng(12); c.fillStyle = 'rgba(110,80,50,.35)'; for(let i=0;i<80;i++){ const x = ((r()*2600 - scroll) % 2600 + 2600) % 2600 - 500, y = 704 + r()*72; c.beginPath(); c.ellipse(x, y, 2 + r()*4, 1 + r()*1.5, 0, 0, TAU); c.fill(); }
  c.strokeStyle = 'rgba(70,90,40,.6)'; c.lineWidth = 2; c.beginPath(); for(let i=0;i<60;i++){ const x = ((r()*2600 - scroll) % 2600 + 2600) % 2600 - 500, y = 640 + r()*50 + (r() < .5 ? 0 : 150); c.moveTo(x, y); c.lineTo(x - 4, y - 12); c.moveTo(x, y); c.lineTo(x + 5, y - 10); } c.stroke();
}
function pandharpur(t, dawn = 1){
  fillAll(vgrad([[0, mix('#6E78B8', '#8FBBE4', dawn)], [.62, mix('#F0B4A0', '#FDE8C4', dawn)], [1, '#5A4A3A']]));
  sky(t, 6, 70, 320, .8); glow(1100, 560, 360, 'rgba(255,214,150,.45)', dawn);
  c.fillStyle = mix('#7E8478', '#A6BE88', dawn); c.beginPath(); c.moveTo(VX0, 660); for(let x = VX0; x <= VX1; x += 40) c.lineTo(x, 594 - Math.sin(x*.005 + 1)*10); c.lineTo(VX1, 660); c.fill();
  c.fillStyle = mix('#8A6E80', '#C8A184', dawn); // the temple's spire, far off
  c.beginPath(); c.moveTo(1150, 600); c.lineTo(1150, 470); c.quadraticCurveTo(1150, 380, 1200, 330); c.quadraticCurveTo(1250, 380, 1250, 470); c.lineTo(1250, 600); c.fill(); c.fillRect(1196, 300, 8, 32); c.fillStyle = '#E8862E'; c.beginPath(); c.moveTo(1204, 300); c.lineTo(1228, 306 + Math.sin(t*3)*2); c.lineTo(1204, 314); c.fill();
  { c.strokeStyle = 'rgba(110,70,50,.35)'; c.lineWidth = 2; c.beginPath(); for(let i=0;i<8;i++){ const y = 600 - i*30, w = 50*Math.min(1, Math.pow(1 - Math.max(0, i - 3)/6.2, .8)); c.moveTo(1200 - w, y); c.lineTo(1200 + w, y); } for(let i=-1;i<2;i++){ c.moveTo(1200 + i*24, 600); c.lineTo(1200 + i*14, 400); } c.stroke(); } // carved courses
  c.fillStyle = mix('#7E8CB4', '#9CC4D8', dawn); c.beginPath(); c.moveTo(VX0, 640); c.quadraticCurveTo(800, 580, VX1, 650); c.lineTo(VX1, 700); c.quadraticCurveTo(800, 640, VX0, 700); c.fill(); // the Chandrabhaga
  c.fillStyle = mix('#8A6A54', '#C89C68', dawn); c.beginPath(); c.moveTo(VX0, 700); c.quadraticCurveTo(800, 640, VX1, 700); c.lineTo(VX1, VY1); c.lineTo(VX0, VY1); c.fill();
}
const FOREST = [[260, 0], [430, 1], [1180, 2], [1360, 3], [90, 4], [1520, 5]].map(([x, i]) => makeTree(400 + i, x, 700, -Math.PI/2, 110 + (i%3)*20, 16, 5, .5, 2));
function forest(t, light = 1){
  fillAll(vgrad([[0, mix('#4E7A6A', '#B4DCD0', light)], [.7, mix('#8AA070', '#F8F0C4', light)], [1, '#3A3020']]));
  for(let i=0;i<5;i++){ c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= .07*light; c.fillStyle = '#FFF0C0'; c.beginPath(); const x = 500 + i*160; c.moveTo(x, VY0); c.lineTo(x + 60, VY0); c.lineTo(x + 260, 760); c.lineTo(x + 140, 760); c.fill(); c.restore(); } // light through the trees
  { const R = rng(88); for(let L=0; L<2; L++){ c.fillStyle = c.strokeStyle = L ? mix('#7E9E70', '#A6CE98', light) : mix('#8CB09A', '#C6E2C8', light); for(let i=0;i<15;i++){ const x = lerp(VX0, VX1, (i + R())/15), h = 240 + R()*170 + L*40; c.lineWidth = 7 + L*5; c.beginPath(); c.moveTo(x, 700); c.lineTo(x + R()*16 - 8, 700 - h*.7); c.stroke(); for(let b=0;b<7;b++){ c.beginPath(); c.arc(x + (R() - .5)*130, 700 - h*(.62 + R()*.42), 26 + R()*38, 0, TAU); c.fill(); } } } } // the forest going back into mist
  c.fillStyle = vgrad([[0, mix('#5A7A4A', '#94B060', light)], [1, mix('#3E5A34', '#66883C', light)]], 690, VY1); c.fillRect(VX0, 690, VX1 - VX0, VY1 - 690); turf(706, 740, 90, 41, 'rgba(56,90,36,.5)', 'rgba(210,226,136,.55)'); turf(826, VY1, 130, 42, 'rgba(56,90,36,.5)', 'rgba(210,226,136,.55)');
  c.fillStyle = DUSTC; c.beginPath(); c.moveTo(VX0, 760); c.quadraticCurveTo(800, 700, VX1, 740); c.lineTo(VX1, 800); c.quadraticCurveTo(800, 780, VX0, 830); c.fill(); // the path
  FOREST.forEach(T => drawTree(T, '#3A2A1A', ['#2E5A2A', '#3E6E34', '#4E7A3A'], t));
}

/* ---------- scenes ---------- */
const SCENES = [];
const add = (w, draw, o = {}) => SCENES.push({ w, draw, cont: !!o.cont, verses: o.verses || [] });
const BRAHMIN = { skin: '#A87048', cloth: '#D8CCB0', patch: true, stick: true, beard: '#8A8070' };

/* 0. Kailash: Shiva in meditation, Parvati beside him */
add(3, (k, t) => {
  camera(800, lerp(400, 450, ease(k)), lerp(1.3, 1, ease(k)), () => { kailash(t, .3); shiva(760, 690, 2.2, { t }); parvati(1000, 700, 1.9, {}); });
});
/* 1. far below, a poor man trudges a dusty road; Parvati sees him and touches Shiva's arm */
add(3.4, (k, t) => {
  const cut = k > .5, reach = ease(seg(k, .62, .85));
  if(!cut){ road(t, k*900, { dusk: 0 }); walker(lerp(380, 820, k*2), 740, 1.8, { ...BRAHMIN, ph: t*5, eyes: 'open' });
    c.fillStyle = '#6A4A2A'; c.beginPath(); c.ellipse(lerp(380, 820, k*2) + 44, 740 - 120, 10, 5, 0, 0, Math.PI); c.fill(); } // his empty bowl
  else camera(880, 520, 1.25, () => { kailash(t, .35); shiva(760, 690, 2.2, { t }); parvati(1000, 700, 1.9, { reach }); });
}, { cont: true });
/* 2. Shiva opens his eyes; a pouch of gold falls onto the road ahead of the man */
add(3, (k, t) => {
  const open = ease(seg(k, 0, .2)), fall = seg(k, .35, .6), land = seg(k, .58, .7);
  if(k < .3) camera(760, 430, 2.6, () => { kailash(t, .35); shiva(760, 690, 2.2, { t, open }); });
  else { road(t, 900, {}); const gy = lerp(VY0 - 60, 740, ease(fall)); if(fall > 0) gold(1060, gy, 1.6, 1, t);
    if(land > 0 && land < 1){ const g0 = c.globalAlpha; c.fillStyle = DUSTC; for(let i=0;i<14;i++){ const a = Math.PI + i/13*Math.PI; c.globalAlpha = g0*(1 - land); c.beginPath(); c.arc(1060 + Math.cos(a)*land*90, 740 + Math.sin(a)*land*30, 8*(1 - land) + 3, 0, TAU); c.fill(); } c.globalAlpha = g0; }
    walker(lerp(200, 330, seg(k, .3, 1)), 740, 1.8, { ...BRAHMIN, ph: t*5, eyes: 'open' }); }
});
/* 3. a blind man taps past; the poor man wonders how it feels, shuts his eyes — and walks right past the gold */
add(4.8, (k, t) => {
  const blind = seg(k, 0, .34), think = seg(k, .3, .38), walk = seg(k, .38, .92);
  const zoom = 1 + .9*bell(k, .52, .78, .3);
  const mx = k < .38 ? 330 : lerp(330, 1500, walk), shut = k > .34;
  const ph = k < .28 ? t*5 : k < .38 ? 0 : t*3.4;
  camera(lerp(800, Math.min(1060, Math.max(700, mx)), bell(k, .45, .85, .3)), lerp(450, 650, bell(k, .45, .85, .3)), zoom, () => {
    road(t, 900, {});
    gold(1060, 740, 1.6, 1, t);
    if(blind < 1){ walker(lerp(1500, 60, blind), 744, 1.75, { skin: '#9A6A48', cloth: '#C8BCA0', stick: true, tap: true, eyes: 'band', ph: t*4, flip: true, beard: '#E0DCD0' }); }
    walker(mx, 740, 1.8, { ...BRAHMIN, stick: !shut, ph, eyes: shut ? 'shut' : 'open', feel: shut ? 1 : 0 });
  });
}, { verses: [['18.61', .5, .97, 'sky']] });
/* 4. he opens his eyes far down the road and goes on; the gold lies behind him. Not before its time */
add(3.6, (k, t) => {
  const close = ease(seg(k, .55, .8));
  if(k < .55){ road(t, 900 + k*600, { dusk: k*.6 }); gold(1060 - k*600*.0, 740, 1.6, 1, t); walker(lerp(1300, 1480, k), 740, 1.8, { ...BRAHMIN, ph: t*5, eyes: 'open' }); }
  else camera(800, lerp(430, 470, close), lerp(1.6, 1.2, close), () => { kailash(t, .7); shiva(760, 690, 2.2, { t, open: 1 - close }); parvati(1000, 700, 1.9, {}); });
}, { verses: [['saying', .1, .52, 'sky'], ['18.14', .58, .96, 'sky']] });
/* 5. Pandharpur at dawn: Vitthal on his brick; Rukmini asks him to help a poor potter and his wife */
add(3.8, (k, t) => {
  const dawn = ease(seg(k, 0, .4)), ask = ease(seg(k, .45, .6));
  pandharpur(t, dawn);
  // the potter's hut, the kiln, the pots
  c.fillStyle = '#7A4E32'; c.fillRect(250, 640, 150, 90); c.fillStyle = '#9A7A4A'; c.beginPath(); c.moveTo(236, 640); c.lineTo(325, 590); c.lineTo(414, 640); c.fill();
  c.fillStyle = '#8A4A30'; c.beginPath(); c.arc(480, 730, 50, Math.PI, 0); c.fill(); const g0 = c.globalAlpha; c.fillStyle = 'rgba(200,200,210,.4)'; for(let i=0;i<4;i++){ c.globalAlpha = g0*(1 - i/4)*.6; c.beginPath(); c.arc(480 + Math.sin(t + i)*8, 660 - i*30 - (t*10 % 30), 12 + i*5, 0, TAU); c.fill(); } c.globalAlpha = g0;
  [[560, 732], [590, 734], [575, 712]].forEach(([x, y]) => { c.fillStyle = '#A0603A'; c.beginPath(); c.ellipse(x, y - 10, 13, 12, 0, 0, TAU); c.fill(); c.fillRect(x - 6, y - 26, 12, 6); });
  vitthal(820, 760, 2.4, { smile: 0 }); rukmini(1000, 760, 2.2, { ask });
}, { });
/* 6. on the forest path, Vitthal leaves gold where Raka will walk */
add(3.4, (k, t) => {
  const place = seg(k, .1, .45), walk = seg(k, .45, 1);
  forest(t, .9);
  const gx = 860, gy = 744;
  if(place > 0){ const hand = ease(place); c.save(); c.globalAlpha *= 1 - seg(place, .8, 1); c.strokeStyle = '#2C2C3E'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx + 40, VY0 - 40); c.lineTo(gx + 10, lerp(VY0, gy - 60, hand)); c.stroke(); { const py = lerp(VY0, gy - 60, hand); c.lineWidth = 11; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(gx - 2 + i*8, py); c.lineTo(gx - 10 + i*11, py + 30 + (i % 3 ? 6 : 0)); c.stroke(); } } c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.moveTo(gx + 20, lerp(VY0, gy - 60, hand) - 46); c.lineTo(gx + 40, lerp(VY0, gy - 60, hand) - 40); c.stroke(); c.restore(); }
  if(place > .5) gold(gx, gy, 1.5, 1, t, 'pouch');
  walker(lerp(VX0 - 80, 480, walk), 778 - walk*10, 1.8, { skin: '#9A6440', cloth: '#C8B490', ph: t*5, eyes: 'open', load: false });
  woman(lerp(VX0 - 300, 260, walk), 790 - walk*10, 1.7, { t, ph: t*5, sari: '#5A7A4A' });
});
/* 7. Raka sees it, looks back at Banka, kneels — and covers the gold with dust */
add(3.8, (k, t) => {
  const reach = seg(k, 0, .2), look = bell(k, .2, .4, .3), crouch = ease(seg(k, .38, .5)), cover = seg(k, .48, .9);
  forest(t, .9);
  const gx = 860, gy = 744;
  const rx = lerp(480, 790, ease(reach));
  // the mound grows over the gold
  if(cover < 1) gold(gx, gy, 1.5, 1 - cover*.8, t, 'pouch');
  if(cover > 0){ c.fillStyle = DUSTC; c.beginPath(); c.ellipse(gx + 8, gy - 2, 46*Math.min(1, cover*1.4), 28*cover, 0, Math.PI, TAU); c.fill(); c.fillStyle = 'rgba(110,80,50,.3)'; c.beginPath(); c.ellipse(gx + 8, gy - 2, 46*Math.min(1, cover*1.4), 6, 0, Math.PI, TAU); c.fill();
    if(cover < 1){ const g0 = c.globalAlpha; c.fillStyle = DUSTC; for(let i=0;i<10;i++){ const q = (t*2 + i/10) % 1; c.globalAlpha = g0*(1 - q); c.beginPath(); c.arc(gx - 20 + i*6, gy - 30 + q*24, 2.5, 0, TAU); c.fill(); } c.globalAlpha = g0; } }
  walker(rx, 768, 1.8, { skin: '#9A6440', cloth: '#C8B490', ph: reach < 1 ? t*5 : 0, crouch: crouch*(cover < 1 ? 1 : 1 - seg(k, .9, 1)), lean: -look*.15, eyes: 'open' });
  woman(lerp(260, 380, reach), 780, 1.7, { t, ph: reach < 1 ? t*5 : 0, sari: '#5A7A4A' });
}, { verses: [['6.8', .5, .97, 'sky']] });
/* 8. Banka sees, and smiles: she scatters a pinch of dust on the dust */
add(3.8, (k, t) => {
  const walk = seg(k, 0, .3), sprinkle = ease(seg(k, .32, .5)) * (1 - ease(seg(k, .8, .95))), fall = seg(k, .45, .8), bow = bell(k, .7, 1, .3);
  camera(lerp(800, 780, walk), lerp(450, 560, ease(seg(k, .3, .6))), lerp(1, 1.45, ease(seg(k, .3, .6))), () => {
    forest(t, .9);
    const gx = 860, gy = 744;
    c.fillStyle = DUSTC; c.beginPath(); c.ellipse(gx + 8, gy - 2, 46, 28, 0, Math.PI, TAU); c.fill();
    if(fall > 0){ const g0 = c.globalAlpha; for(let i=0;i<30;i++){ const r = rng(i + 50), q = clamp(fall*1.5 - r()*.5); if(q <= 0 || q >= 1) continue; c.globalAlpha = g0*(1 - q*.5); c.fillStyle = r() < .3 ? '#F2D49A' : DUSTC; c.beginPath(); c.arc(gx - 30 + r()*40 + q*30, lerp(gy - 140, gy - 26, q), 2 + r()*2, 0, TAU); c.fill(); } c.globalAlpha = g0;
      glow(gx + 8, gy - 14, 80*seg(fall, .5, 1), 'rgba(255,224,160,.35)'); }
    walker(780, 768, 1.8, { skin: '#9A6440', cloth: '#C8B490', ph: 0, crouch: 0, flip: bow > .05, lean: bow*.5, eyes: bow > .3 ? 'shut' : 'open' });
    woman(lerp(380, 700, ease(walk)), 780, 1.7, { t, ph: walk < 1 ? t*5 : 0, sari: '#5A7A4A', sprinkle, smile: walk >= 1 });
  });
}, { verses: [['14.24', .5, .97, 'sky']] });
/* 9. they walk on with their firewood; Vitthal smiles; the little mound of dust shines like gold */
add(3.8, (k, t) => {
  const walk = seg(k, 0, .6), back = ease(seg(k, .55, .75)), shine = seg(k, .7, 1);
  if(k < .62){ forest(t, 1); const gx = 860, gy = 744; c.fillStyle = DUSTC; c.beginPath(); c.ellipse(gx + 8, gy - 2, 46, 28, 0, Math.PI, TAU); c.fill(); glow(gx + 8, gy - 14, 60, 'rgba(255,224,160,.3)');
    walker(lerp(780, 1700, walk), 768 - walk*20, 1.8, { skin: '#9A6440', cloth: '#C8B490', ph: t*5, load: true, eyes: 'open' });
    woman(lerp(700, 1560, walk), 780 - walk*20, 1.7, { t, ph: t*5, sari: '#5A7A4A', load: true }); }
  else { pandharpur(t, 1); rukmini(1000, 760, 2.2, {}); vitthal(820, 760, 2.4, { smile: back });
    glow(820, 420, 260*shine, 'rgba(255,224,160,.35)'); }
  fillAll(`rgba(248,238,221,${seg(k, .92, 1)*.9})`);
}, { verses: [['12.19', .66, .94, 'sky']] });

/* ---------- timeline ---------- */
let total = 0; for(const sc of SCENES){ sc.a = total; total += sc.w; sc.b = total; }
const track = document.getElementById('track');
const SCREEN = innerWidth < 700 ? 85 : 100;
track.style.height = (total*SCREEN + 100) + 'vh';

/* the words: Gita verses link to their pages; the old saying does not */
const host = document.getElementById('verses');
SCENES.forEach(sc => sc.verses.forEach(v => {
  const [ref, , , place] = v;
  let el;
  if(ref === 'saying'){ el = document.createElement('p'); el.className = 'saying ' + place; el.lang = 'hi'; el.textContent = 'भाग्य से ज़्यादा और समय से पहले\nकिसी को कुछ नहीं मिलता'; }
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
