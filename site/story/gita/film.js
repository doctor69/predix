/* श्रीमद्भगवद्गीता — a scroll-driven film. No captions: only images, and the great verses in Sanskrit.
   Everything is drawn in code on one canvas, in a 1600 × 900 "virtual" frame that the camera fits to any screen. */
(() => {
'use strict';

/* ---------- verses (text from the Gita site; each links to its page there) ---------- */
const VERSE = {"1.1": "धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः ।\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय", "1.30": "गाण्डीवं स्रंसते हस्तात्त्वक्चैव परिदह्यते ।\nन च शक्नोम्यवस्थातुं भ्रमतीव च मे मनः", "2.7": "कार्पण्यदोषोपहतस्वभावः\nपृच्छामि त्वां धर्मसम्मूढचेताः ।\nयच्छ्रेयः स्यान्निश्चितं ब्रूहि तन्मे\nशिष्यस्तेऽहं शाधि मां त्वां प्रपन्नम्", "2.20": "न जायते म्रियते वा कदाचिन्\nनायं भूत्वा भविता वा न भूयः ।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे", "2.22": "वासांसि जीर्णानि यथा विहाय\nनवानि गृह्णाति नरोऽपराणि ।\nतथा शरीराणि विहाय जीर्णा-\nन्यन्यानि संयाति नवानि देही", "2.23": "नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः ।\nन चैनं क्लेदयन्त्यापो न शोषयति मारुतः", "2.47": "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि", "3.8": "नियतं कुरु कर्म त्वं कर्म ज्यायो ह्यकर्मणः ।\nशरीरयात्रापि च ते न प्रसिद्ध्येदकर्मणः", "4.7": "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्", "4.8": "परित्राणाय साधूनां विनाशाय च दुष्कृताम् ।\nधर्मसंस्थापनार्थाय सम्भवामि युगे युगे", "5.10": "ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः ।\nलिप्यते न स पापेन पद्मपत्रमिवाम्भसा", "6.5": "उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः", "6.19": "यथा दीपो निवातस्थो नेङ्गते सोपमा स्मृता ।\nयोगिनो यतचित्तस्य युञ्जतो योगमात्मनः", "7.7": "मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय ।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव", "8.7": "तस्मात्सर्वेषु कालेषु मामनुस्मर युध्य च ।\nमय्यर्पितमनोबुद्धिर्मामेवैष्यस्यसंशयः", "9.26": "पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति ।\nतदहं भक्त्युपहृतमश्नामि प्रयतात्मनः", "10.25": "महर्षीणां भृगुरहं गिरामस्म्येकमक्षरम् ।\nयज्ञानां जपयज्ञोऽस्मि स्थावराणां हिमालयः", "11.12": "दिवि सूर्यसहस्रस्य भवेद्युगपदुत्थिता ।\nयदि भाः सदृशी सा स्याद्भासस्तस्य महात्मनः", "11.32": "कालोऽस्मि लोकक्षयकृत्प्रवृद्धो\nलोकान्समाहर्तुमिह प्रवृत्तः ।\nऋतेऽपि त्वां न भविष्यन्ति सर्वे\nयेऽवस्थिताः प्रत्यनीकेषु योधाः", "12.13": "अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च ।\nनिर्ममो निरहङ्कारः समदुःखसुखः क्षमी", "13.2": "इदं शरीरं कौन्तेय क्षेत्रमित्यभिधीयते ।\nएतद्यो वेत्ति तं प्राहुः क्षेत्रज्ञ इति तद्विदः", "14.5": "सत्त्वं रजस्तम इति गुणाः प्रकृतिसम्भवाः ।\nनिबध्नन्ति महाबाहो देहे देहिनमव्ययम्", "15.1": "ऊर्ध्वमूलमधःशाखमश्वत्थं प्राहुरव्ययम् ।\nछन्दांसि यस्य पर्णानि यस्तं वेद स वेदवित्", "16.1": "अभयं सत्त्वसंशुद्धिर्ज्ञानयोगव्यवस्थितिः ।\nदानं दमश्च यज्ञश्च स्वाध्यायस्तप आर्जवम्", "17.23": "ॐतत्सदिति निर्देशो ब्रह्मणस्त्रिविधः स्मृतः ।\nब्राह्मणास्तेन वेदाश्च यज्ञाश्च विहिताः पुरा", "18.66": "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज ।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः", "18.73": "नष्टो मोहः स्मृतिर्लब्धा त्वत्प्रसादान्मयाच्युत ।\nस्थितोऽस्मि गतसन्देहः करिष्ये वचनं तव", "18.78": "यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः ।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम"};
const GITA = 'https://doctor69.github.io/geeta/verse/';
const DEV = n => String(n).replace(/\d/g, d => '०१२३४५६७८९'[d]);
const CHAPTERS = ['अर्जुनविषादयोगः','साङ्ख्ययोगः','कर्मयोगः','ज्ञानकर्मसंन्यासयोगः','कर्मसंन्यासयोगः','ध्यानयोगः','ज्ञानविज्ञानयोगः','अक्षरब्रह्मयोगः','राजविद्याराजगुह्ययोगः','विभूतियोगः','विश्वरूपदर्शनयोगः','भक्तियोगः','क्षेत्रक्षेत्रज्ञविभागयोगः','गुणत्रयविभागयोगः','पुरुषोत्तमयोगः','दैवासुरसम्पद्विभागयोगः','श्रद्धात्रयविभागयोगः','मोक्षसंन्यासयोगः'];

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

/* ---------- the people ---------- */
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
/* Arjuna, facing right. pose: stand | tremble | slump | kneel | rise. bow: hand | floor | up | none */
function arjuna(x, y, s, o = {}){
  const t = o.t || 0, pose = o.pose || 'stand';
  const jit = pose === 'tremble' ? Math.sin(t*40)*1.2*s : 0;
  x += jit;
  let hy = 0, lean = 0;
  if(pose === 'slump'){ hy = 38*s; lean = .45; }
  if(pose === 'kneel'){ hy = 30*s; lean = .25; }
  const ky = o.kneelK ?? 1; // blend for rising
  if(pose === 'rise'){ hy = 30*s*(1 - ky); lean = .25*(1 - ky); }
  c.save(); c.translate(x, y);
  // legs / lower cloth
  c.fillStyle = '#E9DCC2'; c.beginPath();
  if(pose === 'slump' || pose === 'kneel'){ c.moveTo(-16*s, -30*s); c.lineTo(20*s, -24*s); c.lineTo(24*s, 0); c.lineTo(-18*s, 0); }
  else { c.moveTo(-14*s, -58*s + hy); c.lineTo(14*s, -58*s + hy); c.lineTo(16*s, 0); c.lineTo(-16*s, 0); }
  c.closePath(); c.fill();
  c.translate(0, -58*s + hy); c.rotate(lean);
  // armour torso
  c.fillStyle = MAROON; c.beginPath(); c.moveTo(-15*s, -36*s); c.lineTo(15*s, -36*s); c.lineTo(13*s, 2*s); c.lineTo(-13*s, 2*s); c.closePath(); c.fill();
  c.fillStyle = GOLD; c.fillRect(-15*s, -36*s, 30*s, 4*s); c.fillRect(-13*s, -6*s, 26*s, 3*s);
  // arms
  c.strokeStyle = SKIN; c.lineCap = 'round'; c.lineWidth = 7*s;
  if(pose === 'kneel'){ c.beginPath(); c.moveTo(6*s, -30*s); c.lineTo(22*s, -22*s); c.lineTo(30*s, -34*s); c.stroke(); c.beginPath(); c.moveTo(-4*s, -30*s); c.lineTo(16*s, -18*s); c.lineTo(28*s, -32*s); c.stroke(); }
  else if(pose === 'slump'){ c.beginPath(); c.moveTo(6*s, -30*s); c.lineTo(18*s, -10*s); c.lineTo(26*s, 4*s); c.stroke(); c.beginPath(); c.moveTo(-6*s, -30*s); c.lineTo(4*s, -8*s); c.stroke(); }
  else { const up = o.bow === 'up' ? 1 : 0; c.beginPath(); c.moveTo(8*s, -30*s); c.lineTo(22*s, -18*s - up*30*s); c.lineTo(30*s, -26*s - up*46*s); c.stroke(); c.beginPath(); c.moveTo(-6*s, -30*s); c.lineTo(-10*s, -8*s); c.stroke(); }
  // head
  const bowHead = pose === 'slump' ? .35 : pose === 'kneel' ? .2 : 0;
  c.save(); c.translate(2*s, -44*s); c.rotate(bowHead);
  c.fillStyle = SKIN; c.beginPath(); c.arc(0, -8*s, 12*s, 0, TAU); c.fill();
  c.fillStyle = '#1A1218'; c.beginPath(); c.arc(-5*s, -7*s, 9*s, Math.PI*.55, Math.PI*1.5); c.fill();
  c.fillStyle = '#1A1218'; c.beginPath(); c.arc(6*s, -9*s, 1.4*s, 0, TAU); c.fill();
  crown(0, -18*s, .9*s, false);
  c.restore();
  // the Gandiva in hand
  if(o.bow === 'hand' || o.bow === 'up'){
    const bx = 32*s, by = o.bow === 'up' ? -74*s : -26*s;
    c.save(); c.translate(bx, by); c.rotate(o.bowRot || 0);
    c.strokeStyle = '#6B3B1E'; c.lineWidth = 5*s; c.beginPath(); c.moveTo(0, -70*s); c.quadraticCurveTo(26*s, 0, 0, 70*s); c.stroke();
    c.strokeStyle = GOLD; c.lineWidth = 2*s; c.beginPath(); c.moveTo(0, -70*s); c.quadraticCurveTo(26*s, 0, 0, 70*s); c.stroke();
    c.strokeStyle = 'rgba(255,244,222,.8)'; c.lineWidth = 1*s; c.beginPath(); c.moveTo(0, -70*s); c.lineTo(0, 70*s); c.stroke();
    c.restore();
  }
  c.restore();
}
/* one horse, facing right; (x,y) = hooves on the ground; ph = gallop phase */
function horse(x, y, s, ph, shade = '#F4F1EA', still = false){
  const b = still ? 0 : Math.sin(ph*2)*3*s;
  c.save(); c.translate(x, y - b);
  const leg = (lx, a1, a2, front) => { c.save(); c.translate(lx*s, -62*s); c.rotate(a1); c.strokeStyle = shade; c.lineWidth = 7*s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30*s); c.stroke(); c.translate(0, 30*s); c.rotate(a2); c.lineWidth = 5*s; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30*s); c.stroke(); c.fillStyle = '#3A2E2A'; c.fillRect(-3*s, 28*s, 6*s, 4*s); c.restore(); };
  const sw = still ? 0 : 1;
  leg(-38, Math.sin(ph)*.6*sw, Math.max(0, Math.sin(ph + 1))*.9*sw);
  leg(-28, Math.sin(ph + .6)*.6*sw, Math.max(0, Math.sin(ph + 1.6))*.9*sw);
  leg(30, Math.sin(ph + Math.PI)*.7*sw, -Math.max(0, Math.sin(ph + Math.PI + 1))*.9*sw);
  leg(40, Math.sin(ph + Math.PI + .6)*.7*sw, -Math.max(0, Math.sin(ph + Math.PI + 1.6))*.9*sw);
  c.fillStyle = shade;
  c.beginPath(); c.ellipse(0, -74*s, 52*s, 22*s, 0, 0, TAU); c.fill(); // body
  c.beginPath(); c.moveTo(30*s, -88*s); c.lineTo(58*s, -132*s); c.lineTo(74*s, -126*s); c.lineTo(52*s, -72*s); c.closePath(); c.fill(); // neck
  c.save(); c.translate(70*s, -128*s); c.rotate(.55); c.beginPath(); c.ellipse(10*s, 0, 22*s, 9*s, 0, 0, TAU); c.fill(); c.restore(); // head
  c.beginPath(); c.moveTo(60*s, -140*s); c.lineTo(62*s, -152*s); c.lineTo(67*s, -140*s); c.fill(); // ear
  c.strokeStyle = '#D9CFC0'; c.lineWidth = 3*s; c.beginPath(); for(let i=0;i<6;i++){ c.moveTo(34*s + i*5*s, -92*s - i*8*s); c.lineTo(28*s + i*5*s + Math.sin(ph + i)*3*s, -86*s - i*8*s); } c.stroke(); // mane
  c.strokeStyle = shade; c.lineWidth = 6*s; c.beginPath(); c.moveTo(-50*s, -78*s); c.quadraticCurveTo(-74*s, -70*s + Math.sin(ph)*6*s, -70*s, -46*s); c.stroke(); // tail
  c.fillStyle = 'rgba(60,40,30,.13)'; c.beginPath(); c.ellipse(-2*s, -62*s, 46*s, 9*s, 0, 0, TAU); c.fill(); // belly shade
  c.fillStyle = 'rgba(60,40,30,.18)'; c.save(); c.translate(70*s, -128*s); c.rotate(.55); c.beginPath(); c.ellipse(26*s, 0, 7*s, 7.5*s, 0, 0, TAU); c.fill(); c.restore(); // muzzle
  c.strokeStyle = shade; c.lineWidth = 4*s; c.beginPath(); c.moveTo(-50*s, -80*s); c.quadraticCurveTo(-80*s, -64*s + Math.sin(ph + .5)*7*s, -78*s, -40*s); c.stroke();
  c.fillStyle = '#9E2A2B'; c.beginPath(); c.moveTo(-26*s, -96*s); c.lineTo(10*s, -96*s); c.lineTo(14*s, -64*s); c.lineTo(-30*s, -64*s); c.closePath(); c.fill(); // saddle cloth
  c.fillStyle = GOLD; c.fillRect(-30*s, -67*s, 44*s, 3*s); c.fillRect(-26*s, -96*s, 36*s, 2.5*s);
  c.strokeStyle = '#7C2333'; c.lineWidth = 2*s; c.beginPath(); c.moveTo(62*s, -134*s); c.lineTo(88*s, -118*s); c.moveTo(62*s, -134*s); c.lineTo(66*s, -112*s); c.stroke(); // bridle
  c.save(); c.translate(63*s, -150*s); c.rotate(-.35 + Math.sin(ph*2)*.12*(still ? 0 : 1)); c.fillStyle = '#C0392B'; c.beginPath(); c.ellipse(0, -10*s, 4*s, 12*s, 0, 0, TAU); c.fill(); c.fillStyle = GOLD; c.beginPath(); c.arc(0, 1*s, 2.6*s, 0, TAU); c.fill(); c.restore(); // plume
  c.fillStyle = '#2A1E1A'; c.beginPath(); c.arc(80*s, -126*s, 2*s, 0, TAU); c.fill(); // eye
  c.restore();
}
/* the chariot with its four white horses; (x,y) = rear wheel on the ground */
function chariot(x, y, s, o = {}){
  const t = o.t || 0, ph = o.gallop ?? t*9, wa = o.wheel ?? 0, still = !!o.still;
  // horses (behind first)
  const hs = [['#E7E2D8', 300, -6], ['#F4F1EA', 330, 4], ['#DCD6CA', 360, -10], ['#FBF8F2', 390, 6]];
  if(o.horses !== false) hs.forEach(([col, hx, dy], i) => horse(x + hx*s, y + dy*s, .95*s, ph + i*.7, col, still));
  // pole + yoke
  c.strokeStyle = '#6B3B1E'; c.lineWidth = 6*s; c.beginPath(); c.moveTo(x + 40*s, y - 78*s); c.lineTo(x + 330*s, y - 120*s); c.stroke();
  // reins
  c.strokeStyle = 'rgba(70,40,20,.9)'; c.lineWidth = 1.5*s; c.beginPath(); for(let i=0;i<4;i++){ c.moveTo(x + 60*s, y - 172*s); c.quadraticCurveTo(x + 200*s, y - 150*s + Math.sin(t*3 + i)*3*s, x + (370 + i*30)*s, y - 132*s); } c.stroke();
  // flag of Hanuman
  c.strokeStyle = '#4A2A14'; c.lineWidth = 4*s; c.beginPath(); c.moveTo(x - 150*s, y - 96*s); c.lineTo(x - 150*s, y - 390*s); c.stroke();
  c.save(); c.translate(x - 150*s, y - 388*s);
  c.fillStyle = '#E8862E'; c.beginPath(); c.moveTo(0, 0);
  const fl = o.flagStill ? 0 : 1;
  for(let i=0;i<=10;i++){ const fx = i*9*s; c.lineTo(fx, Math.sin(t*5 - i*.7)*4*s*fl*(i/10)); }
  for(let i=10;i>=0;i--){ const fx = i*9*s; c.lineTo(fx, 54*s + Math.sin(t*5 - i*.7)*4*s*fl*(i/10)); }
  c.closePath(); c.fill();
  c.fillStyle = '#7C2333'; c.beginPath(); c.arc(44*s, 22*s, 8*s, 0, TAU); c.fill(); c.beginPath(); c.ellipse(44*s, 36*s, 10*s, 7*s, 0, 0, TAU); c.fill();
  c.strokeStyle = '#7C2333'; c.lineWidth = 3*s; c.beginPath(); c.moveTo(34*s, 36*s); c.quadraticCurveTo(20*s, 30*s, 26*s, 14*s); c.stroke(); // Hanuman: head, body, tail
  c.restore();
  // riders stand on the floor
  krishna(x + 22*s, y - 96*s, s, { t, halo: o.halo || 0 });
  arjuna(x - 92*s, y - 96*s, s, { t, pose: o.pose || 'stand', bow: o.bow ?? 'hand', kneelK: o.kneelK, bowRot: o.bowRot });
  // body
  c.fillStyle = '#B9832F'; c.beginPath(); c.moveTo(x - 170*s, y - 96*s); c.lineTo(x + 46*s, y - 96*s); c.quadraticCurveTo(x + 66*s, y - 120*s, x + 54*s, y - 158*s); c.lineTo(x + 40*s, y - 150*s); c.quadraticCurveTo(x + 44*s, y - 126*s, x + 30*s, y - 116*s); c.lineTo(x - 166*s, y - 120*s); c.closePath(); c.fill();
  c.fillStyle = GOLD; c.fillRect(x - 170*s, y - 104*s, 216*s, 6*s);
  c.fillStyle = '#8E2B2B'; for(let i=0;i<8;i++) c.fillRect(x - 160*s + i*26*s, y - 116*s, 12*s, 8*s);
  c.strokeStyle = 'rgba(90,52,24,.35)'; c.lineWidth = 1*s; c.beginPath(); for(let i=0;i<3;i++){ c.moveTo(x - 166*s, y - 100*s + i*3*s); c.lineTo(x + 40*s, y - 100*s + i*3*s); } c.stroke(); // grain
  c.fillStyle = GOLD; [-120, -20].forEach(dx => { c.beginPath(); for(let j=0;j<8;j++){ const a = j*TAU/8; c.ellipse(x + dx*s + Math.cos(a)*4*s, y - 112*s + Math.sin(a)*2*s, 3*s, 1.6*s, a, 0, TAU); } c.fill(); }); // lotus medallions
  c.beginPath(); c.arc(x + 54*s, y - 158*s, 5*s, 0, TAU); c.fill(); // prow finial
  if(o.bow === 'floor'){ c.save(); c.translate(x - 60*s, y - 104*s); c.rotate(Math.PI/2 + .04); c.strokeStyle = '#6B3B1E'; c.lineWidth = 5*s; c.beginPath(); c.moveTo(0, -70*s); c.quadraticCurveTo(20*s, 0, 0, 70*s); c.stroke(); c.restore(); }
  // wheel
  const wx = x - 70*s, wy = y - 56*s, R = 56*s;
  c.strokeStyle = '#5A3418'; c.lineWidth = 7*s; c.beginPath(); c.arc(wx, wy, R, 0, TAU); c.stroke();
  c.strokeStyle = GOLD; c.lineWidth = 2.5*s; c.beginPath(); c.arc(wx, wy, R - 5*s, 0, TAU); c.stroke();
  c.strokeStyle = '#6B3B1E'; c.lineWidth = 3*s; c.beginPath(); for(let i=0;i<12;i++){ const a = wa + i*TAU/12; c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a)*(R - 6*s), wy + Math.sin(a)*(R - 6*s)); } c.stroke();
  c.strokeStyle = '#3E2410'; c.lineWidth = 2*s; c.beginPath(); c.arc(wx, wy, R + 3*s, 0, TAU); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(wx, wy, 9*s, 0, TAU); c.fill(); c.fillStyle = '#8E2B2B'; c.beginPath(); c.arc(wx, wy, 4*s, 0, TAU); c.fill();
}

/* ---------- the two armies ---------- */
function army(side, t, o = {}){
  // side: -1 = left (Pandavas), 1 = right (Kauravas). Rows from far (small) to near (large).
  const r = rng(side > 0 ? 91 : 37), frozen = !!o.frozen, tt = frozen ? (o.freezeT || 0) : t;
  const x0 = side < 0 ? VX0 - 40 : (o.gap ? 800 + o.gap : 980), x1 = side < 0 ? (o.gap ? 800 - o.gap : 620) : VX1 + 40;
  const col = o.col || (side < 0 ? '#2B1C25' : '#251923'), rows = o.rows || 5;
  for(let row=0; row<rows; row++){
    const k = row/(rows - 1), y = lerp(o.top || 540, o.bottom || 690, k), s = lerp(.35, .95, k)*(o.scale || 1), step = 26*s, rc = mix(o.haze || '#7A4E56', col, .25 + .75*k);
    for(let x = x0 + r()*step; x < x1; x += step*(0.7 + r()*0.6)){
      const kind = r(), bob = frozen ? 0 : Math.sin(tt*2 + x*.05)*1.2*s;
      c.fillStyle = rc;
      if(kind < .08){ // elephant with howdah
        c.beginPath(); c.ellipse(x, y - 30*s, 34*s, 22*s, 0, 0, TAU); c.fill(); c.fillRect(x - 26*s, y - 18*s, 10*s, 18*s); c.fillRect(x + 16*s, y - 18*s, 10*s, 18*s);
        c.beginPath(); c.ellipse(x + side*-30*s, y - 32*s, 12*s, 14*s, 0, 0, TAU); c.fill(); c.fillRect(x - 14*s, y - 66*s, 28*s, 16*s);
        x += 30*s;
      } else if(kind < .16){ // chariot
        c.fillRect(x - 18*s, y - 34*s, 30*s, 16*s); c.beginPath(); c.arc(x - 6*s, y - 14*s, 14*s, 0, TAU); c.fill(); c.fillRect(x - 10*s, y - 58*s, 8*s, 26*s);
      } else { // foot soldier with spear and shield
        c.fillRect(x - 4*s, y - 34*s + bob, 8*s, 34*s); c.beginPath(); c.arc(x, y - 40*s + bob, 6*s, 0, TAU); c.fill();
        c.fillRect(x + 6*s, y - 70*s + bob, 2*s, 66*s); if(kind > .7){ c.beginPath(); c.arc(x - 6*s, y - 20*s + bob, 8*s, 0, TAU); c.fill(); }
      }
      if(kind > .93){ // banner
        const fc = ['#C0392B','#E8862E','#E3B04B','#2E6DA4','#ECE6D8'][Math.floor(r()*5)];
        c.fillStyle = '#3A2A20'; c.fillRect(x, y - 110*s, 2.5*s, 80*s);
        c.fillStyle = fc; c.beginPath(); c.moveTo(x + 2*s, y - 110*s);
        for(let i=0;i<=6;i++) c.lineTo(x + 2*s + side*-i*6*s, y - 110*s + Math.sin(tt*4 - i)*3*s*(frozen ? 0 : 1)*(i/6));
        c.lineTo(x + 2*s + side*-36*s, y - 96*s); c.lineTo(x + 2*s, y - 92*s); c.closePath(); c.fill();
      }
    }
  }
}
function battlefield(t, o = {}){
  const sun = o.sun ?? .6;
  fillAll(vgrad([[0, '#6E78B8'], [.36, '#D59AA6'], [.56, '#F8C48E'], [.66, '#FDE3B4'], [1, '#A87A50']]));
  const sy = lerp(720, 470, sun);
  c.save(); c.beginPath(); c.rect(VX0, VY0, VX1 - VX0, 560 - VY0); c.clip(); rays(800, sy, 30, 1500, '#FFD9A0', .07, o.frozen ? 0 : t*.01); c.restore();
  glow(800, sy, 320, 'rgba(255,200,120,.55)'); c.fillStyle = '#FFE2AE'; c.beginPath(); c.arc(800, sy, 46, 0, TAU); c.fill();
  sky(o.frozen ? 0 : t, 6, 90, 300, .55);
  c.fillStyle = '#C08A92'; c.beginPath(); c.moveTo(VX0, 560); for(let x = VX0; x <= VX1; x += 40) c.lineTo(x, 522 - Math.sin(x*.0027 + 1)*26 - Math.sin(x*.011)*8); c.lineTo(VX1, 600); c.lineTo(VX0, 600); c.fill();
  c.fillStyle = '#9A6A70'; c.beginPath(); c.moveTo(VX0, 560); for(let x = VX0; x <= VX1; x += 40) c.lineTo(x, 540 - Math.sin(x*.004)*30 - Math.sin(x*.013)*12); c.lineTo(VX1, 600); c.lineTo(VX0, 600); c.fill();
  c.fillStyle = vgrad([[0, '#D3A268'], [1, '#8E6238']], 540, VY1); c.fillRect(VX0, 540, VX1 - VX0, VY1 - 540);
  const rg = rng(77); c.strokeStyle = 'rgba(60,36,20,.45)'; c.lineWidth = 2; c.beginPath(); for(let i=0;i<160;i++){ const x = lerp(VX0, VX1, rg()), y = lerp(600, VY1, Math.pow(rg(), .7)), q = (y - 540)/300; c.moveTo(x, y); c.lineTo(x - 4*q, y - 11*q); c.moveTo(x, y); c.lineTo(x + 5*q, y - 9*q); c.moveTo(x + 2*q, y); c.lineTo(x + 1*q, y - 13*q); } c.stroke();
  c.fillStyle = 'rgba(40,24,16,.25)'; for(let i=0;i<40;i++){ const x = lerp(VX0, VX1, rg()), y = lerp(620, VY1, rg()), q = (y - 540)/300; c.beginPath(); c.ellipse(x, y, 7*q, 3*q, 0, 0, TAU); c.fill(); } // stones
  c.fillStyle = vgrad([[0, 'rgba(240,180,120,.4)'], [1, 'rgba(240,180,120,0)']], 540, 650); c.fillRect(VX0, 540, VX1 - VX0, 110); // haze on the far ground
  army(-1, t, o); army(1, t, o);
}

/* ---------- the palace of Hastinapur (frame story) ---------- */
function palace(t, o = {}){
  fillAll('#A8694F');
  // the night beyond the arches, and the far city
  c.fillStyle = vgrad([[0, '#5E70B4'], [1, '#F6C0A0']], 140, 760); c.fillRect(VX0, 140, VX1 - VX0, 620);
  stars(t, 70, 41, .6);
  glow(1180, 250, 110, 'rgba(230,230,255,.25)'); c.fillStyle = '#E8E4F4'; c.beginPath(); c.arc(1180, 250, 22, 0, TAU); c.fill();
  const rc = rng(61); c.fillStyle = '#8A6A92'; c.beginPath(); c.moveTo(VX0, 760); const lit = [];
  for(let x = VX0; x <= VX1; x += 34){ const h = rc(), top = 650 - h*80; c.lineTo(x, top); if(h > .72){ c.arc(x + 17, top, 17, Math.PI, 0); c.lineTo(x + 17, top - 30); c.lineTo(x + 17, top - 17); } c.lineTo(x + 34, top); if(rc() < .5) lit.push([x + 8 + rc()*18, top + 14 + rc()*30]); }
  c.lineTo(VX1, 760); c.fill(); c.fillStyle = 'rgba(255,190,100,.7)'; lit.forEach(([x, y]) => c.fillRect(x, y, 3, 4));
  // the wall, pierced by arches
  c.fillStyle = '#B87A5C'; c.beginPath(); c.rect(VX0 - 2, VY0 - 2, VX1 - VX0 + 4, 762 - VY0);
  for(let i=-4;i<=8;i++){ const x = 160 + i*260; c.moveTo(x + 22, 760); c.lineTo(x + 22, 260); c.arc(x + 130, 260, 108, Math.PI, 0); c.lineTo(x + 238, 760); c.closePath(); }
  c.fill('evenodd');
  c.fillStyle = '#9A5A44'; c.fillRect(VX0, 112, VX1 - VX0, 16); c.fillStyle = 'rgba(227,176,75,.55)'; for(let x = Math.floor(VX0/24)*24; x < VX1; x += 24){ c.beginPath(); c.arc(x, 120, 3, 0, TAU); c.fill(); }
  for(let i=-4;i<=8;i++){ const x = 160 + i*260;
    c.strokeStyle = '#E0AE82'; c.lineWidth = 10; c.beginPath(); c.arc(x + 130, 260, 108, Math.PI, 0); c.stroke();
    c.strokeStyle = 'rgba(227,176,75,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(x + 130, 260, 98, Math.PI, 0); c.stroke();
    const pg = c.createLinearGradient(x - 22, 0, x + 22, 0); pg.addColorStop(0, '#8E5240'); pg.addColorStop(.45, '#E2AC84'); pg.addColorStop(1, '#8E5240'); c.fillStyle = pg; c.fillRect(x - 22, 128, 44, 632);
    c.fillStyle = GOLD; c.fillRect(x - 28, 250, 56, 9); c.fillRect(x - 25, 238, 50, 5); c.fillRect(x - 30, 742, 60, 18);
    c.fillStyle = 'rgba(124,35,51,.9)'; c.beginPath(); c.moveTo(x + 26, 266); c.quadraticCurveTo(x + 130, 336, x + 234, 266); c.quadraticCurveTo(x + 130, 296, x + 26, 266); c.fill(); // silk swag
    c.fillStyle = 'rgba(227,176,75,.6)'; c.beginPath(); c.arc(x + 130, 308, 4, 0, TAU); c.fill(); }
  // polished floor
  c.fillStyle = vgrad([[0, '#C48E6A'], [1, '#7E4C3C']], 760, VY1); c.fillRect(VX0, 760, VX1 - VX0, VY1 - 760);
  c.save(); c.beginPath(); c.rect(VX0, 760, VX1 - VX0, VY1 - 760); c.clip(); c.strokeStyle = 'rgba(227,176,75,.1)'; c.lineWidth = 1.5; c.beginPath();
  for(let i=-24;i<=24;i++){ c.moveTo(800 + i*30, 760); c.lineTo(800 + i*300, VY1 + 600); } [784, 818, 870, 950].forEach(y => { c.moveTo(VX0, y); c.lineTo(VX1, y); }); c.stroke(); c.restore();
  // oil lamps
  const flick = o.dying ? 1 - o.dying : 1;
  [[300, 520], [1300, 520]].forEach(([lx, ly], i) => {
    c.fillStyle = '#6B3B1E'; c.fillRect(lx - 4, ly, 8, 240); c.fillStyle = '#A9512C'; c.beginPath(); c.ellipse(lx, ly, 22, 7, 0, 0, Math.PI); c.fill();
    const f = (reduce ? 1 : .85 + .15*Math.sin(t*9 + i*2)) * flick;
    c.save(); c.translate(lx, 830); c.scale(.5, 1); glow(0, 0, 140*f, 'rgba(255,170,70,.22)'); c.restore();
    glow(lx, ly - 18, 160*f, 'rgba(255,170,70,.35)'); c.fillStyle = '#FFC24A'; c.beginPath(); c.ellipse(lx, ly - 12, 6*f, 16*f, 0, 0, TAU); c.fill();
  });
  // Dhritarashtra on his throne (left), eyes closed
  const kx = 560, ky = 760;
  c.fillStyle = '#5A3A1E'; c.fillRect(kx - 90, ky - 300, 180, 300); c.fillStyle = GOLD; c.beginPath(); c.arc(kx, ky - 300, 90, Math.PI, 0); c.fill(); c.fillStyle = '#5A3A1E'; c.beginPath(); c.arc(kx, ky - 300, 76, Math.PI, 0); c.fill();
  c.fillStyle = GOLD; c.beginPath(); c.arc(kx - 90, ky - 300, 8, 0, TAU); c.arc(kx + 90, ky - 300, 8, 0, TAU); c.fill();
  c.fillStyle = '#7C2333'; c.fillRect(kx - 70, ky - 130, 140, 24); // cushion
  c.fillStyle = '#E9DCC2'; c.fillRect(kx - 50, ky - 120, 100, 120); c.fillStyle = '#4A1F3A'; c.fillRect(kx - 44, ky - 220, 88, 110);
  c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.moveTo(kx - 44, ky - 214); c.lineTo(kx, ky - 160); c.lineTo(kx + 44, ky - 214); c.stroke(); // shawl edge
  c.fillStyle = '#F4E9C8'; for(let i=0;i<11;i++){ const a = Math.PI*.15 + i/10*Math.PI*.7; c.beginPath(); c.arc(kx + Math.cos(a)*34, ky - 222 + Math.sin(a)*26, 3, 0, TAU); c.fill(); } // pearls
  c.fillStyle = '#4A2E16'; c.fillRect(kx - 92, ky - 150, 40, 14); c.fillRect(kx + 52, ky - 150, 40, 14); c.fillStyle = GOLD; c.fillRect(kx - 92, ky - 152, 40, 3); c.fillRect(kx + 52, ky - 152, 40, 3); // armrests
  c.strokeStyle = '#4A1F3A'; c.lineWidth = 18; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx - 40, ky - 210); c.lineTo(kx - 66, ky - 148); c.moveTo(kx + 40, ky - 210); c.lineTo(kx + 66, ky - 148); c.stroke();
  c.fillStyle = SKIN; c.beginPath(); c.arc(kx, ky - 250, 30, 0, TAU); c.fill(); crown(kx, ky - 278, 2, false);
  c.fillStyle = '#E8E2D6'; c.beginPath(); c.moveTo(kx - 24, ky - 240); c.quadraticCurveTo(kx, ky - 180, kx + 24, ky - 240); c.fill(); // beard
  c.strokeStyle = '#2A1A14'; c.lineWidth = 3; c.beginPath(); c.moveTo(kx - 16, ky - 256); c.lineTo(kx - 6, ky - 254); c.moveTo(kx + 6, ky - 254); c.lineTo(kx + 16, ky - 256); c.stroke(); // closed eyes
  const grip = o.grip || 0; // hands clench the throne at the end
  c.fillStyle = SKIN; [[-70, 1], [70, -1]].forEach(([dx]) => { c.beginPath(); c.ellipse(kx + dx, ky - 140 - grip*6, 13 - grip*3, 9 + grip*3, 0, 0, TAU); c.fill(); });
  // Sanjaya standing (right), his eyes alight with divine sight
  const sx = 1040, sy = 760, sight = o.sight || 0;
  c.fillStyle = '#E9DCC2'; c.fillRect(sx - 26, sy - 120, 52, 120); c.fillStyle = '#2C4A5A'; c.fillRect(sx - 30, sy - 230, 60, 116);
  c.strokeStyle = GOLD; c.lineWidth = 9; c.beginPath(); c.moveTo(sx + 26, sy - 226); c.lineTo(sx - 26, sy - 130); c.stroke(); // sash
  const lift = sight*18; c.strokeStyle = SKIN; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx - 26, sy - 216); c.lineTo(sx - 52, sy - 176); c.lineTo(sx - 74, sy - 190 - lift); c.stroke(); // hand that narrates
  c.strokeStyle = '#2C4A5A'; c.lineWidth = 14; c.beginPath(); c.moveTo(sx - 24, sy - 222); c.lineTo(sx - 46, sy - 186); c.stroke();
  c.fillStyle = SKIN; c.beginPath(); c.arc(sx, sy - 258, 26, 0, TAU); c.fill();
  c.fillStyle = '#F4F1EA'; c.beginPath(); c.ellipse(sx, sy - 284, 30, 17, 0, Math.PI, 0); c.fill(); c.fillRect(sx - 30, sy - 286, 60, 10); c.fillStyle = '#E3B04B'; c.fillRect(sx - 30, sy - 280, 60, 3); c.beginPath(); c.arc(sx, sy - 292, 4, 0, TAU); c.fill(); // turban
  c.fillStyle = '#2A1A14'; c.beginPath(); c.ellipse(sx - 7, sy - 246, 7, 2.5, .2, 0, TAU); c.ellipse(sx + 7, sy - 246, 7, 2.5, -.2, 0, TAU); c.fill(); // moustache
  glow(sx - 9, sy - 262, 40*sight, 'rgba(255,214,120,.9)'); glow(sx + 9, sy - 262, 40*sight, 'rgba(255,214,120,.9)');
  c.fillStyle = `rgba(255,236,180,${sight})`; c.beginPath(); c.arc(sx - 9, sy - 262, 3, 0, TAU); c.arc(sx + 9, sy - 262, 3, 0, TAU); c.fill();
}

/* ---------- scenes ---------- */
// Each scene: w = length (in screens), ch = chapter, cont = no fade from the previous scene, verses = [ref, from, to, place]
const SCENES = [];
const add = (w, draw, o = {}) => SCENES.push({ w, draw, ch: o.ch || 0, cont: !!o.cont, verses: o.verses || [] });

/* 0. Hastinapur: Sanjaya's divine sight opens onto the field */
add(3.2, (k, t) => {
  const open = ease(seg(k, .5, 1)), r = lerp(0, 1500, open);
  const zoom = lerp(1, 1.08, k);
  camera(800, 450, zoom, () => palace(t, { sight: seg(k, .12, .45) }));
  if(r > 0){
    c.save(); c.beginPath(); c.arc(1040, 498, r, 0, TAU); c.clip();
    camera(800, 470, lerp(1.3, 1.05, open), () => battlefield(t, { sun: .35 }));
    c.restore();
    c.save(); c.strokeStyle = `rgba(255,214,120,${.8*(1 - open)})`; c.lineWidth = 3; c.beginPath(); c.arc(1040, 498, r, 0, TAU); c.stroke(); c.restore();
  }
}, { verses: [['1.1', .14, .52, 'low']] });

/* 1. Kurukshetra at dawn, conches */
add(3, (k, t) => {
  camera(lerp(950, 650, ease(k)), 470, lerp(1.05, 1.18, k), () => {
    battlefield(t, { sun: lerp(.35, .75, k) });
    drawDust(t, .4);
    [[.35, 300], [.5, 1300], [.62, 420], [.74, 1180]].forEach(([at, cx]) => { const q = seg(k, at, at + .18); if(q > 0 && q < 1){ c.save(); c.strokeStyle = `rgba(255,240,210,${.7*(1 - q)})`; c.lineWidth = 4; for(let i=0;i<3;i++){ const rr = q*500 - i*40; if(rr > 0){ c.beginPath(); c.arc(cx, 560, rr, Math.PI*1.05, Math.PI*1.95); c.stroke(); } } c.restore(); } });
  });
});

/* 2. the chariot drives out between the armies */
add(3, (k, t) => {
  const run = 1 - ease(seg(k, .6, 1)), travel = k*2200 - ease(seg(k, .6, 1))*300;
  fillAll(vgrad([[0, '#6E78B8'], [.4, '#D59AA6'], [.6, '#FBCF98'], [1, '#A87A50']]));
  sky(t, 6, 80, 280, .6); c.save(); c.translate(-travel*.15, 0); c.fillStyle = '#A87880'; c.beginPath(); c.moveTo(VX0 - 400, 560); for(let x = VX0 - 400; x <= VX1 + 800; x += 40) c.lineTo(x, 540 - Math.sin(x*.004)*30); c.lineTo(VX1 + 800, 600); c.lineTo(VX0 - 400, 600); c.fill(); c.restore();
  c.fillStyle = vgrad([[0, '#D3A268'], [1, '#8E6238']], 540, VY1); c.fillRect(VX0, 540, VX1 - VX0, VY1 - 540);
  const v0 = VX0, v1 = VX1; VX0 = 0; VX1 = 1600; c.save(); c.translate(-(travel*.45 % 1600), 0); for(let rep=0; rep<3; rep++){ c.save(); c.translate(rep*1600, 0); army(-1, t, { top: 520, bottom: 600, rows: 3, scale: .8 }); army(1, t, { top: 520, bottom: 600, rows: 3, scale: .8 }); c.restore(); } c.restore(); VX0 = v0; VX1 = v1;
  c.strokeStyle = 'rgba(60,35,20,.35)'; c.lineWidth = 2; for(let i=0;i<10;i++){ const x = ((i*190 - travel) % 1900 + 1900) % 1900 - 150; c.beginPath(); c.moveTo(x, 760); c.lineTo(x + 60, 760); c.stroke(); }
  const cx = 560 + ease(seg(k, .6, 1))*120;
  chariot(cx, 760, 1.05, { t, gallop: t*10*run + k*40, wheel: travel/55, still: run < .05 });
  if(!reduce && run > .1){ c.save(); for(let i=0;i<14;i++){ const a = (t*2 + i/14) % 1; c.globalAlpha = (1 - a)*.35*run; c.fillStyle = '#D9B98A'; c.beginPath(); c.arc(cx - 80 - a*220 - i*6, 750 - a*40, 10 + a*30, 0, TAU); c.fill(); } c.restore(); }
});

/* 3. Chapter 1: Arjuna sees his elders; the Gandiva slips */
add(4.2, (k, t) => {
  const look = bell(k, .18, .48, .2);   // cut to what he sees
  const slip = seg(k, .52, .66), sink = seg(k, .72, .9);
  const zoom = lerp(1, 1.55, ease(seg(k, 0, .45)));
  c.save(); c.globalAlpha = 1 - look;
  camera(lerp(800, 700, ease(seg(k, 0, .45))), lerp(450, 560, ease(seg(k, 0, .45))), zoom, () => {
    battlefield(t, { sun: .78, gap: 260 });
    drawDust(t, .3);
    const pose = sink > .5 ? 'slump' : (k > .48 ? 'tremble' : 'stand');
    chariot(700, 760, 1.05, { t, still: true, pose, bow: slip >= 1 ? 'floor' : 'hand', bowRot: slip*1.2, gallop: 0 });
  });
  c.restore();
  if(look > 0){ // Bhishma and Drona across the field, calm, waiting
    c.save(); c.globalAlpha = look;
    fillAll(vgrad([[0, '#8C84B8'], [.6, '#F2B890'], [1, '#C08C62']]));
    sky(t, 5, 90, 280, .6); c.fillStyle = vgrad([[0, '#D3A268'], [1, '#8E6238']], 640, VY1); c.fillRect(VX0, 640, VX1 - VX0, VY1 - 640); contact(620, 702, 100); contact(980, 702, 100);
    army(1, t, { top: 640, bottom: 820, rows: 3, scale: 1.2, col: '#2A1C22' });
    const elder = (x, beard, cloth, trim, held) => {
      c.strokeStyle = '#5A3418'; c.lineWidth = 6; c.beginPath(); if(held === 'bow'){ c.moveTo(x - 96, 300); c.quadraticCurveTo(x - 50, 470, x - 96, 640); } else { c.moveTo(x + 90, 330); c.lineTo(x + 90, 700); } c.stroke();
      c.fillStyle = cloth; c.beginPath(); c.moveTo(x - 30, 420); c.quadraticCurveTo(x - 66, 424, x - 70, 470); c.lineTo(x - 64, 700); c.lineTo(x + 64, 700); c.lineTo(x + 70, 470); c.quadraticCurveTo(x + 66, 424, x + 30, 420); c.closePath(); c.fill();
      c.strokeStyle = trim; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 46, 426); c.lineTo(x + 40, 600); c.stroke(); // shawl
      c.strokeStyle = cloth; c.lineWidth = 22; c.lineCap = 'round'; const hx = held === 'bow' ? x - 84 : x + 88; c.beginPath(); c.moveTo(x + (held === 'bow' ? -56 : 56), 450); c.lineTo(hx, 500); c.stroke();
      c.fillStyle = SKIN; c.beginPath(); c.arc(hx, 504, 11, 0, TAU); c.fill(); c.beginPath(); c.arc(x, 380, 34, 0, TAU); c.fill();
      c.fillStyle = beard; c.beginPath(); c.moveTo(x - 32, 386); c.quadraticCurveTo(x - 8, 520, x + 32, 386); c.quadraticCurveTo(x, 410, x - 32, 386); c.fill(); c.fillRect(x - 33, 348, 66, 12);
      c.fillStyle = '#2A1A14'; c.fillRect(x - 17, 374, 10, 2.5); c.fillRect(x + 7, 374, 10, 2.5); // eyes, steady
      crown(x, 348, 2, false); };
    camera(800, 470, lerp(1, 1.1, look), () => { elder(620, '#F4F1EA', '#ECE6D8', GOLD, 'bow'); elder(980, '#B9B2A6', '#8E2B2B', '#E8862E', 'staff'); });
    c.restore();
  }
}, { ch: 1, cont: true, verses: [['1.30', .5, .86, 'low']] });

/* 4. Chapter 2 opens: time stills; Arjuna kneels and asks */
add(3.2, (k, t) => {
  const still = ease(seg(k, 0, .35)), kneel = seg(k, .3, .55);
  camera(720, 600, 1.45, () => {
    battlefield(t, { sun: .78, gap: 260, frozen: true, freezeT: 0 });
    drawDust(0, .3, true);
    fillAll(`rgba(78,76,140,${.5*still})`);
    glow(720, 640, 360*still, 'rgba(255,210,120,.28)');
    chariot(700, 760, 1.05, { t, still: true, pose: kneel > .5 ? 'kneel' : 'slump', bow: 'floor', halo: still, flagStill: still > .9 });
  });
}, { ch: 2, cont: true, verses: [['2.7', .4, .9, 'low']] });

/* 5. the self: bodies change like clothes; weapons, fire, water, wind cannot touch it */
add(4, (k, t) => {
  fillAll(vgrad([[0, '#3E3F80'], [.7, '#8F78B4'], [1, '#D7A2B4']])); stars(t, 160, 5, .7);
  const swap = seg(k, .12, .45), elem = seg(k, .5, 1);
  const body = (x, a, old) => { c.save(); c.globalAlpha = a; c.strokeStyle = old ? 'rgba(200,190,180,.8)' : 'rgba(255,230,190,.9)'; c.lineWidth = 3; c.beginPath(); c.arc(x + (old ? 6 : 0), 300 + (old ? 14 : 0), 40, 0, TAU); c.moveTo(x - 50, 360); c.quadraticCurveTo(x - 70 + (old ? 16 : 0), 520, x - 46, 700); c.lineTo(x + 46, 700); c.quadraticCurveTo(x + 70, 520, x + 50, 360); c.closePath(); c.stroke(); c.restore(); };
  body(800, 1 - swap, true); body(800, swap, false);
  if(swap > 0 && swap < 1){ c.save(); c.globalAlpha = 1 - swap; c.fillStyle = 'rgba(200,190,180,.5)'; for(let i=0;i<20;i++) c.fillRect(760 + (i%5)*16, 380 + swap*300 + i*12, 10, 4); c.restore(); }
  const f = reduce ? 1 : .92 + .08*Math.sin(t*3);
  glow(800, 470, 160*f, 'rgba(255,214,140,.55)'); c.fillStyle = '#FFE9B8'; c.beginPath(); c.ellipse(800, 470, 14*f, 34*f, 0, 0, TAU); c.fill();
  if(elem > 0){
    const ph = Math.floor(elem*4), q = (elem*4) % 1;
    c.save(); c.globalAlpha = Math.sin(q*Math.PI);
    if(ph === 0){ c.strokeStyle = '#D8D2C4'; c.lineWidth = 3; for(let i=0;i<5;i++){ const x = lerp(200, 1400, q) - i*70, y = 400 + i*30; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 80, y); c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 12, y - 6); c.lineTo(x - 12, y + 6); c.fill(); } }
    if(ph === 1){ for(let i=0;i<30;i++){ const a = i/30*TAU, rr = 120 + Math.sin(t*6 + i)*20; c.fillStyle = i%2 ? '#E8862E' : '#C0392B'; c.beginPath(); c.ellipse(800 + Math.cos(a)*rr, 470 + Math.sin(a)*rr*1.4, 10, 26, a, 0, TAU); c.fill(); } }
    if(ph === 2){ c.strokeStyle = 'rgba(120,180,230,.8)'; c.lineWidth = 6; for(let i=0;i<6;i++){ c.beginPath(); for(let x = 300; x <= 1300; x += 20) c.lineTo(x, 380 + i*36 + Math.sin(x*.02 + t*4 + i)*14 + (q - .5)*80); c.stroke(); } }
    if(ph === 3){ c.strokeStyle = 'rgba(230,230,240,.6)'; c.lineWidth = 2; for(let i=0;i<24;i++){ const y = 260 + i*20, x = lerp(100, 1500, (q + i*.07) % 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 140, y + Math.sin(i)*6); c.stroke(); } }
    c.restore();
  }
}, { ch: 2, verses: [['2.22', .08, .46, 'low'], ['2.23', .52, .96, 'low']] });

/* 6. the archer who lets go of the fruit */
add(3.2, (k, t) => {
  fillAll(vgrad([[0, '#7E86C2'], [.55, '#F6BE98'], [.75, '#FCE0B4'], [1, '#A87A50']]));
  c.fillStyle = vgrad([[0, '#B98A5C'], [1, '#7E5638']], 700, VY1); c.fillRect(VX0, 700, VX1 - VX0, VY1 - 700); turf(712, VY1, 120, 61, 'rgba(90,58,34,.5)', 'rgba(240,206,140,.5)');
  const draw = seg(k, .08, .32), loose = seg(k, .32, .36), fly = seg(k, .34, .8), turn = seg(k, .55, .8);
  const ax = 520, ay = 700;
  // archer silhouette
  c.fillStyle = '#140E14';
  c.fillRect(ax - 14, ay - 150, 28, 150); c.beginPath(); c.arc(ax, ay - 170, 18, 0, TAU); c.fill();
  c.save(); c.translate(ax + 10, ay - 120); c.globalAlpha = 1 - turn;
  c.strokeStyle = '#140E14'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(110, -6); c.stroke(); // bow arm
  c.lineWidth = 6; c.beginPath(); c.moveTo(110, -110); c.quadraticCurveTo(150, 0, 110, 104); c.stroke();
  const pull = draw*(1 - loose)*70; c.lineWidth = 1.5; c.strokeStyle = '#F2C46B'; c.beginPath(); c.moveTo(110, -110); c.lineTo(110 - pull, -6); c.lineTo(110, 104); c.stroke();
  c.lineWidth = 7; c.strokeStyle = '#140E14'; c.beginPath(); c.moveTo(0, 6); c.lineTo(110 - pull, -6); c.stroke();
  c.restore();
  if(turn > 0){ c.save(); c.globalAlpha = turn; c.fillStyle = '#140E14'; c.beginPath(); c.arc(ax - 4, ay - 170, 18, 0, TAU); c.fill(); c.strokeStyle = '#F2C46B'; c.lineWidth = 2; c.beginPath(); c.moveTo(ax - 14, ay - 172); c.lineTo(ax - 4, ay - 170); c.stroke(); c.restore(); } // eyes closed, at peace
  if(fly > 0 && fly < 1){ const x = lerp(ax + 120, VX1 + 200, ease(fly)), y = ay - 126 - Math.sin(fly*Math.PI)*120; c.strokeStyle = '#F2C46B'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 70, y + 6); c.stroke(); glow(x, y, 40, 'rgba(255,214,120,.5)'); }
  glow(1400, 300, 90, 'rgba(255,200,120,.35)'); // the fruit, far away, unwatched
  c.fillStyle = '#E8862E'; c.beginPath(); c.arc(1400, 300, 18, 0, TAU); c.fill();
}, { ch: 2, verses: [['2.47', .3, .95, 'high']] });

/* 7. Chapter 3: the turning wheel of action */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#5E70B0'], [.6, '#C9A4BC'], [1, '#F0C6A4']]));
  const a = k*TAU*1.25;
  c.save(); c.translate(800, 430);
  c.strokeStyle = GOLD; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 230, 0, TAU); c.stroke();
  c.lineWidth = 3; for(let i=0;i<24;i++){ const b = a + i*TAU/24; c.beginPath(); c.moveTo(Math.cos(b)*30, Math.sin(b)*30); c.lineTo(Math.cos(b)*226, Math.sin(b)*226); c.stroke(); }
  // sun, rain, grain, fire travel round the rim: the cycle of yajna
  const icons = [(x, y) => { glow(x, y, 50, 'rgba(255,200,100,.6)'); c.fillStyle = '#FFD27A'; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); },
    (x, y) => { c.fillStyle = '#B8C6D8'; c.beginPath(); c.arc(x - 12, y, 16, 0, TAU); c.arc(x + 10, y - 6, 18, 0, TAU); c.fill(); c.strokeStyle = '#8FB6E0'; c.lineWidth = 2; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(x - 14 + i*9, y + 18); c.lineTo(x - 18 + i*9, y + 32); c.stroke(); } },
    (x, y) => { c.strokeStyle = '#D9B04B'; c.lineWidth = 3; for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(x + i*8, y + 24); c.quadraticCurveTo(x + i*8 + 6, y, x + i*10, y - 22); c.stroke(); } },
    (x, y) => { glow(x, y, 46, 'rgba(255,140,60,.5)'); c.fillStyle = '#E8862E'; c.beginPath(); c.moveTo(x - 14, y + 16); c.quadraticCurveTo(x - 10, y - 12, x, y - 26); c.quadraticCurveTo(x + 10, y - 12, x + 14, y + 16); c.fill(); }];
  icons.forEach((f, i) => { const b = a + i*TAU/4; f(Math.cos(b)*230, Math.sin(b)*230); });
  c.restore();
  // a worker below, keeping time with the wheel
  const sw = Math.sin(a*4);
  c.fillStyle = '#120C16'; c.fillRect(780, 740, 20, 90); c.beginPath(); c.arc(790, 726, 14, 0, TAU); c.fill();
  c.strokeStyle = '#120C16'; c.lineWidth = 6; c.beginPath(); c.moveTo(792, 760); c.lineTo(830 + sw*14, 800 - sw*20); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(830 + sw*14, 800 - sw*20); c.lineTo(850 + sw*20, 840); c.stroke();
  c.fillStyle = vgrad([[0, '#A88456'], [1, '#7A5638']], 840, VY1); c.fillRect(VX0, 840, VX1 - VX0, VY1 - 840);
}, { ch: 3, verses: [['3.8', .3, .92, 'low']] });

/* 8. Chapter 4: whenever darkness rises out of the world, light descends, age after age */
function emblem(i, x, y, a){
  if(a <= 0) return; const g0 = c.globalAlpha; c.save(); c.globalAlpha = g0*a;
  glow(x, y, 200, 'rgba(255,214,140,.3)'); c.translate(x, y);
  c.strokeStyle = '#FFE1A0'; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round'; c.shadowColor = 'rgba(255,200,110,.9)'; c.shadowBlur = 16;
  c.beginPath();
  if(i === 0){ // the fish
    c.moveTo(-70, 0); c.quadraticCurveTo(-10, -50, 50, 0); c.quadraticCurveTo(-10, 50, -70, 0); c.moveTo(50, 0); c.lineTo(86, -28); c.lineTo(76, 0); c.lineTo(86, 28); c.closePath();
    c.moveTo(-10, -30); c.quadraticCurveTo(0, -4, -10, 30); c.moveTo(-42, -4); c.arc(-46, -4, 4, 0, TAU);
    for(let j=0;j<2;j++){ c.moveTo(-110, 74 + j*22); for(let wx = -110; wx <= 110; wx += 10) c.lineTo(wx, 74 + j*22 + Math.sin(wx*.06 + j)*6); }
  }
  if(i === 1){ // the tortoise, bearing the mountain
    c.moveTo(-72, 20); c.quadraticCurveTo(0, -70, 72, 20); c.closePath();
    c.moveTo(-30, 20); c.lineTo(-20, -14); c.lineTo(20, -14); c.lineTo(30, 20); c.moveTo(-20, -14); c.lineTo(-44, 0); c.moveTo(20, -14); c.lineTo(44, 0);
    c.moveTo(98, 14); c.ellipse(86, 14, 14, 10, 0, 0, TAU); [-52, -20, 20, 52].forEach(lx => { c.moveTo(lx, 20); c.lineTo(lx*1.1, 40); });
    c.moveTo(-34, -30); c.lineTo(0, -110); c.lineTo(34, -30);
  }
  if(i === 2){ // the bow of Rama
    c.moveTo(-10, -100); c.quadraticCurveTo(80, 0, -10, 100); c.moveTo(-10, -100); c.lineTo(-10, 100);
    c.moveTo(-96, 0); c.lineTo(90, 0); c.moveTo(90, 0); c.lineTo(74, -10); c.moveTo(90, 0); c.lineTo(74, 10); c.moveTo(-96, 0); c.lineTo(-108, -12); c.moveTo(-88, 0); c.lineTo(-100, -12);
  }
  if(i === 3){ // the flute and the peacock feather
    c.moveTo(-100, 50); c.lineTo(100, -20); for(let j=0;j<6;j++){ const fx = -40 + j*18, fy = 50 - (fx + 100)*.35; c.moveTo(fx + 3, fy); c.arc(fx, fy, 3, 0, TAU); }
    c.moveTo(20, 10); c.quadraticCurveTo(30, -60, 40, -96); c.ellipse(40, -96, 20, 34, .25, 0, TAU); c.moveTo(48, -96); c.ellipse(41, -96, 8, 12, .25, 0, TAU);
  }
  c.stroke(); c.restore();
}
add(4, (k, t) => {
  const lands = [['#1F4A5A', '#123040'], ['#4E5A3E', '#2A3222'], ['#6A4A30', '#3A2818'], ['#4E3A48', '#2A1E28']]; // flood, earth, forest, the field of the war
  const i = Math.min(3, Math.floor(k*4)), q = (k*4) % 1, [l1, l2] = lands[i], x = [800, 640, 960, 800][i];
  fillAll(vgrad([[0, '#4C5096'], [.6, '#A588B4'], [1, '#E8B4A4']])); stars(t, 120, 11 + i, .6);
  c.fillStyle = l1; c.beginPath(); c.moveTo(VX0, VY1); for(let gx = VX0; gx <= VX1; gx += 40) c.lineTo(gx, 690 - Math.sin(gx*.004 + i)*50 - Math.sin(gx*.016 + i*2)*14); c.lineTo(VX1, VY1); c.fill();
  c.fillStyle = l2; c.beginPath(); c.moveTo(VX0, VY1); for(let gx = VX0; gx <= VX1; gx += 40) c.lineTo(gx, 770 - Math.sin(gx*.006 + i*3)*30); c.lineTo(VX1, VY1); c.fill();
  // darkness rises out of the ground like smoke
  const dark = q < .45 ? ease(q/.45) : 1 - ease(seg(q, .45, .75));
  if(dark > 0){ const g0 = c.globalAlpha; c.save(); c.fillStyle = '#06030A'; for(let j=0;j<40;j++){ const r = rng(j + i*50), sx = lerp(VX0, VX1, r()), h = dark*(260 + r()*380), ph = r()*TAU; for(let m=0;m<6;m++){ c.globalAlpha = g0*dark*.4*(1 - m/7); glow(sx + Math.sin(t*.8 + ph + m*.7)*24*m/5, 780 - h*m/5, 70 + m*30 + r()*40, 'rgba(24,14,40,1)'); } } c.restore(); }
  c.save(); const g = c.createRadialGradient(x, 600, 60, x, 600, 900); g.addColorStop(0, `rgba(24,14,40,${dark*.1})`); g.addColorStop(1, `rgba(24,14,40,${dark*.72})`); c.fillStyle = g; c.fillRect(VX0, VY0, VX1 - VX0, VY1 - VY0); c.restore();
  const fall = seg(q, .35, .55), bloom = seg(q, .55, .9);
  if(fall > 0 && fall < 1){ const y = lerp(VY0, 580, ease(fall)); c.strokeStyle = 'rgba(255,230,170,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 160); c.lineTo(x, y); c.stroke(); glow(x, y, 50, 'rgba(255,230,170,.9)'); }
  if(bloom > 0){ glow(x, 580, 900*ease(bloom), 'rgba(255,214,140,.3)', 1 - bloom*.6); c.strokeStyle = `rgba(255,230,170,${1 - bloom})`; c.lineWidth = 3; c.beginPath(); c.arc(x, 580, 700*bloom, 0, TAU); c.stroke(); }
  emblem(i, x, 500, seg(q, .55, .7)*(1 - seg(q, .93, 1)));
}, { ch: 4, verses: [['4.7', .04, .44, 'low'], ['4.8', .52, .96, 'low']] });

/* 9. Chapter 5: the lotus leaf that water cannot wet */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#A9D3DC'], [.5, '#6DB0BC'], [1, '#3A8692']]));
  c.save(); c.strokeStyle = 'rgba(170,200,230,.25)'; c.lineWidth = 1.5; for(let i=0;i<70;i++){ const x = (i*97 + t*40) % 1700 - 50, y = ((i*53 + t*420) % 1000) - 50; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 18); c.stroke(); } c.restore();
  for(let i=0;i<5;i++){ c.strokeStyle = `rgba(170,210,230,${.25 - i*.04})`; c.lineWidth = 2; c.beginPath(); c.ellipse(800, 600, 380 + i*60 + (t*20 % 60), 70 + i*14, 0, 0, TAU); c.stroke(); }
  c.fillStyle = '#2F7A4A'; c.beginPath(); c.ellipse(800, 590, 300, 70, 0, .15, TAU - .1); c.lineTo(800, 590); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(160,220,170,.5)'; c.lineWidth = 2; for(let i=0;i<14;i++){ const a = i/14*TAU; c.beginPath(); c.moveTo(800, 590); c.lineTo(800 + Math.cos(a)*290, 590 + Math.sin(a)*66); c.stroke(); }
  // drops land, bead up, and roll off the edge
  for(let i=0;i<7;i++){ const q = ((k*3 + i*.37) % 1), sx = 620 + i*55; let x, y;
    if(q < .3){ x = sx; y = lerp(80, 590 - 20 + Math.sin(i)*20, q/.3); } else { const r = (q - .3)/.7; x = lerp(sx, sx < 800 ? 470 : 1130, ease(r)); y = 572 + Math.sin(i)*20 + (r > .9 ? (r - .9)*600 : 0); }
    glow(x, y, 16, 'rgba(220,240,255,.5)'); c.fillStyle = 'rgba(225,240,255,.95)'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 2, y - 2, 2, 0, TAU); c.fill(); }
  c.fillStyle = '#F2B8C6'; for(let i=0;i<7;i++){ const a = -Math.PI/2 + (i - 3)*.35; c.save(); c.translate(1180, 560); c.rotate(a + Math.PI/2); c.beginPath(); c.ellipse(0, -30, 13, 32, 0, 0, TAU); c.fill(); c.restore(); }
}, { ch: 5, verses: [['5.10', .2, .92, 'low']] });

/* 10. Chapter 6: the lamp in a windless place */
add(3.2, (k, t) => {
  fillAll(vgrad([[0, '#5A5490'], [.6, '#9A78A0'], [1, '#C99A92']]));
  const out = seg(k, .25, .4); // the lamp outside is blown out
  c.save(); c.strokeStyle = 'rgba(200,190,220,.25)'; c.lineWidth = 2; for(let i=0;i<40;i++){ const y = (i*31) % 900, x = (i*211 + t*900) % 2000 - 200; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 60, y - 10, x + 140, y + 4); c.stroke(); } c.restore();
  c.fillStyle = '#C0892E'; for(let i=0;i<10;i++){ const x = (i*173 + t*700) % 2000 - 200, y = 200 + (i*97) % 600 + Math.sin(t*3 + i)*30; c.save(); c.translate(x, y); c.rotate(t*4 + i); c.beginPath(); c.ellipse(0, 0, 10, 4, 0, 0, TAU); c.fill(); c.restore(); }
  // the shelter
  c.fillStyle = '#8A5A5E'; c.fillRect(560, 260, 480, 560); c.strokeStyle = 'rgba(60,30,44,.25)'; c.lineWidth = 2; c.beginPath(); for(let y = 290; y < 820; y += 34){ c.moveTo(560, y); c.lineTo(1040, y); for(let x = 560 + (y/34 % 2 < 1 ? 0 : 40); x < 1040; x += 80){ c.moveTo(x, y); c.lineTo(x, y + 34); } } c.stroke(); c.fillStyle = '#3A2440'; c.beginPath(); c.moveTo(600, 820); c.lineTo(600, 420); c.quadraticCurveTo(800, 270, 1000, 420); c.lineTo(1000, 820); c.fill();
  // the meditator
  c.fillStyle = '#241428'; c.beginPath(); c.ellipse(800, 760, 110, 34, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(752, 760); c.lineTo(770, 600); c.lineTo(830, 600); c.lineTo(848, 760); c.fill(); c.beginPath(); c.arc(800, 572, 30, 0, TAU); c.fill();
  // the still flame: no flicker at all
  glow(800, 690, 260, 'rgba(255,190,90,.38)'); c.fillStyle = '#A9512C'; c.beginPath(); c.ellipse(800, 712, 34, 10, 0, 0, Math.PI); c.fill();
  c.fillStyle = '#FFC24A'; c.beginPath(); c.moveTo(800, 708); c.quadraticCurveTo(786, 690, 800, 650); c.quadraticCurveTo(814, 690, 800, 708); c.fill(); c.fillStyle = '#FFF4C8'; c.beginPath(); c.ellipse(800, 696, 4, 8, 0, 0, TAU); c.fill();
  // the lamp in the open, struggling
  const fx = 300, fy = 760, wob = reduce ? 0 : Math.sin(t*20)*8;
  c.fillStyle = '#A9512C'; c.beginPath(); c.ellipse(fx, fy, 26, 8, 0, 0, Math.PI); c.fill();
  if(out < 1){ c.save(); c.globalAlpha = 1 - out; glow(fx + 10, fy - 20, 90, 'rgba(255,170,70,.4)'); c.fillStyle = '#FFB13C'; c.beginPath(); c.moveTo(fx, fy - 2); c.quadraticCurveTo(fx + 14 + wob, fy - 16, fx + 34 + wob*2, fy - 26); c.quadraticCurveTo(fx + 16, fy - 8, fx, fy - 2); c.fill(); c.restore(); }
  if(out > 0 && out < 1){ c.save(); c.globalAlpha = out*(1 - out)*2; c.fillStyle = 'rgba(200,200,210,.5)'; for(let i=0;i<5;i++){ c.beginPath(); c.arc(fx + 20 + i*24, fy - 30 - i*14, 8 + i*4, 0, TAU); c.fill(); } c.restore(); }
}, { ch: 6, verses: [['6.19', .42, .95, 'low']] });

/* 11. Chapter 7: all of this is strung on me, like pearls on a thread */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#3E468E'], [.65, '#9C82B8'], [1, '#EDB9AE']])); stars(t, 90, 17, .6);
  const draw = ease(seg(k, 0, .25));
  const thread = x => 450 + Math.sin(x*.006 + t*.6)*24;
  c.strokeStyle = '#F2C46B'; c.lineWidth = 2.5; c.beginPath(); for(let x = VX0; x <= lerp(VX0, VX1, draw); x += 8) c.lineTo(x, thread(x)); c.stroke();
  glow(lerp(VX0, VX1, draw), thread(lerp(VX0, VX1, draw)), 30, 'rgba(255,214,120,.8)');
  const gems = ['#F4F1EA', '#3B5FB4', '#E8862E', '#2E8B6E', '#C0392B', '#E3B04B', '#B07CC6', '#8FD3F4'];
  const n = 22;
  for(let i=0;i<n;i++){
    const at = .22 + i/n*.55, q = ease(seg(k, at, at + .12));
    if(q <= 0) continue;
    const r = rng(i*13 + 1), tx = 120 + i*(1360/(n - 1)), ty = thread(tx);
    const from = [lerp(VX0, VX1, r()), r() < .5 ? VY0 - 40 : VY1 + 40];
    const x = lerp(from[0], tx, q), y = lerp(from[1], ty, q);
    glow(x, y, 26, 'rgba(255,240,210,.25)'); c.fillStyle = gems[i % gems.length]; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - 3, y - 4, 3, 0, TAU); c.fill();
  }
  if(k > .85){ c.save(); c.globalAlpha = seg(k, .85, 1); c.strokeStyle = KRISHNA; c.lineWidth = 4; c.beginPath(); for(let x = VX0; x <= VX1; x += 8) c.lineTo(x, thread(x)); c.stroke(); c.restore(); }
}, { ch: 7, verses: [['7.7', .3, .95, 'low']] });

/* 12. Chapter 8: ॐ, the imperishable syllable — remember, and fight */
let omPts = null;
function buildOm(){ const o = document.createElement('canvas'); o.width = 400; o.height = 400; const g = o.getContext('2d'); g.fillStyle = '#fff'; g.font = '320px "Tiro Devanagari Sanskrit", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ॐ', 200, 230); const d = g.getImageData(0, 0, 400, 400).data, pts = []; for(let y=0;y<400;y+=5) for(let x=0;x<400;x+=5) if(d[(y*400 + x)*4 + 3] > 128) pts.push([x - 200, y - 200]); return pts.length > 50 ? pts : null; }
add(3, (k, t) => {
  fillAll(vgrad([[0, '#3C3A7C'], [.6, '#8E6E9E'], [1, '#D99A92']]));
  if(!omPts) omPts = buildOm();
  const form = ease(seg(k, .05, .45));
  if(omPts){ const r = rng(3), g1 = c.globalAlpha; c.fillStyle = '#F2C46B'; for(const [px, py] of omPts){ const sx = lerp(VX0, VX1, r()), sy = lerp(VY0, VY1, r()); const x = lerp(sx, 800 + px*1.2, form), y = lerp(sy, 380 + py*1.2, form); c.globalAlpha = g1*(.4 + .6*form); c.fillRect(x - 1.6, y - 1.6, 3.2, 3.2); } c.globalAlpha = g1; }
  glow(800, 380, 420*form, 'rgba(255,214,120,.22)');
  // Arjuna's hand closes on the bow
  const grip = ease(seg(k, .55, .8));
  const g0 = c.globalAlpha; c.save(); c.globalAlpha = g0*seg(k, .45, .6); c.lineCap = 'round';
  c.strokeStyle = SKIN; c.lineWidth = 46; c.beginPath(); c.moveTo(VX0 - 60, 900); c.quadraticCurveTo(600, 800, 812, 752); c.stroke(); // forearm
  c.strokeStyle = GOLD; c.lineWidth = 10; c.lineCap = 'butt'; c.beginPath(); c.moveTo(728, 790); c.lineTo(744, 742); c.stroke(); c.lineCap = 'round'; // bracer
  c.fillStyle = SKIN; c.beginPath(); c.ellipse(842, 744, 42, 38, -.15, 0, TAU); c.fill(); // palm
  c.strokeStyle = '#6B3B1E'; c.lineWidth = 12; c.beginPath(); c.moveTo(820, 500); c.quadraticCurveTo(930, 720, 820, VY1 + 40); c.stroke();
  c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.moveTo(820, 500); c.quadraticCurveTo(930, 720, 820, VY1 + 40); c.stroke();
  for(let i=0;i<4;i++){ const fy = 718 + i*17; // four fingers curl round the grip
    c.strokeStyle = i % 2 ? '#C2845A' : SKIN; c.lineWidth = 17; c.beginPath(); c.moveTo(842, fy); c.quadraticCurveTo(lerp(930, 900, grip), fy - 2, lerp(950, 886, grip), fy + lerp(-4, 16, grip)); c.stroke();
    c.strokeStyle = 'rgba(90,50,30,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(lerp(900, 878, grip), fy - 7); c.lineTo(lerp(904, 882, grip), fy + 6); c.stroke(); }
  c.strokeStyle = '#B97A50'; c.lineWidth = 18; c.beginPath(); c.moveTo(826, 724); c.quadraticCurveTo(850, lerp(690, 704, grip), lerp(884, 872, grip), lerp(694, 712, grip)); c.stroke(); // thumb
  c.restore();
}, { ch: 8, verses: [['8.7', .5, .95, 'low']] });

/* 13. Chapter 9: a leaf, a flower, a fruit, a little water */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#6E5E9E'], [.6, '#B87A98'], [1, '#E8AA90']]));
  glow(800, 220, 380, 'rgba(255,214,140,.4)');
  const cup = (x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 120*s, y); c.quadraticCurveTo(x, y + 110*s, x + 120*s, y); c.quadraticCurveTo(x, y + 40*s, x - 120*s, y); c.fill(); };
  cup(800, 260, 1, 'rgba(120,150,230,.55)');
  cup(800, 800, 1.1, SKIN);
  const gifts = [(x, y) => { c.fillStyle = '#4E9A4E'; c.beginPath(); c.ellipse(x, y, 30, 12, -.4, 0, TAU); c.fill(); },
    (x, y) => { c.fillStyle = '#F2B8C6'; for(let i=0;i<5;i++){ c.save(); c.translate(x, y); c.rotate(i*TAU/5); c.beginPath(); c.ellipse(0, -12, 7, 14, 0, 0, TAU); c.fill(); c.restore(); } c.fillStyle = '#F2C46B'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); },
    (x, y) => { c.fillStyle = '#E8862E'; c.beginPath(); c.ellipse(x, y, 18, 22, .3, 0, TAU); c.fill(); c.fillStyle = '#4E9A4E'; c.beginPath(); c.ellipse(x + 6, y - 22, 8, 4, .6, 0, TAU); c.fill(); },
    (x, y) => { c.fillStyle = 'rgba(190,225,255,.95)'; c.beginPath(); c.moveTo(x, y - 18); c.quadraticCurveTo(x + 14, y + 4, x, y + 12); c.quadraticCurveTo(x - 14, y + 4, x, y - 18); c.fill(); }];
  gifts.forEach((f, i) => { const at = .08 + i*.2, q = ease(seg(k, at, at + .18)); if(q <= 0) return; const x = 800 + (i - 1.5)*36*(1 - q), y = lerp(780, 290, q); f(x, y); if(q >= 1) glow(800, 290, 80, 'rgba(255,230,170,.35)'); });
}, { ch: 9, verses: [['9.26', .3, .95, 'low']] });

/* 14. Chapter 10: among mountains, the Himalaya — his glory in everything */
function ridge(seed, base, amp, col, snow){ const r = rng(seed), pts = []; let pk = [800, 9999];
  for(let x = Math.floor(VX0/50)*50 - 50; x <= VX1 + 50; x += 50){ const y = base - amp*(.35 + .65*Math.pow(Math.abs(Math.sin(x*.0028 + seed)), 1.6)) - r()*amp*.22; pts.push([x, y]); if(y < pk[1]) pk = [x, y]; }
  c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], VY1); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(pts[pts.length - 1][0], VY1); c.fill();
  if(snow){ const line = base - amp*.55, low = pts.map(([x, y]) => [x, y < line ? Math.min(line + 14, y + (line - y)*.9 + r()*16) : y]); c.fillStyle = snow; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); for(let i = low.length - 1; i >= 0; i--) c.lineTo(low[i][0], low[i][1]); c.closePath(); c.fill(); }
  return pk; }
const PEEPAL = makeTree(88, 800, 900, -Math.PI/2, 170, 34, 6, .5, 2);
add(4, (k, t) => {
  const views = [
    () => { fillAll(vgrad([[0, '#7FB0E0'], [.45, '#DCE4F2'], [.7, '#F8DCD0'], [1, '#F4D4B0']])); sky(t, 5, 90, 260, .8); range('himalaya-day', VY1, 640, { fx: 860 }); return [860, 420]; },
    () => { fillAll(vgrad([[0, '#22306E'], [.52, '#6E86B8']])); stars(t, 120, 71, .7); c.fillStyle = vgrad([[0, '#4C78A4'], [1, '#1E4068']], 470, VY1); c.fillRect(VX0, 470, VX1 - VX0, VY1 - 470);
      glow(800, 250, 160, 'rgba(220,230,255,.35)'); c.fillStyle = '#F2F0E6'; c.beginPath(); c.arc(800, 250, 46, 0, TAU); c.fill();
      const r = rng(5), g0 = c.globalAlpha; c.fillStyle = '#E8F0FF'; for(let i=0;i<160;i++){ const y = 476 + Math.pow(r(), 1.4)*440, x = 800 + (r() - .5)*(y - 450)*.9, w = 6 + r()*30*(y - 450)/400; c.globalAlpha = g0*(.25 + .5*Math.max(0, Math.sin(t*3 + i)))*(1 - Math.abs(x - 800)/((y - 440)*.5 + 1)); c.fillRect(x - w/2, y, w, 2); } c.globalAlpha = g0;
      c.strokeStyle = 'rgba(150,190,220,.18)'; c.lineWidth = 2; for(let i=0;i<9;i++){ c.beginPath(); for(let x = VX0; x <= VX1; x += 24) c.lineTo(x, 500 + i*46 + Math.sin(x*.01 + t*1.4 + i)*(4 + i*2)); c.stroke(); } return [800, 250]; },
    () => { fillAll(vgrad([[0, '#B8506A'], [.55, '#F2905E'], [1, '#FBCB80']])); rays(800, 430, 36, 1600, '#FFE0A0', .1, t*.03); glow(800, 430, 520, 'rgba(255,190,90,.6)');
      const sg = c.createRadialGradient(800, 430, 10, 800, 430, 110); sg.addColorStop(0, '#FFFBE6'); sg.addColorStop(.7, '#FFE2A0'); sg.addColorStop(1, '#FFC46A'); c.fillStyle = sg; c.beginPath(); c.arc(800, 430, 110, 0, TAU); c.fill();
      for(let i=0;i<4;i++){ c.fillStyle = `rgba(70,20,40,${.5 + i*.12})`; c.beginPath(); const y = 560 + i*70, off = (t*14*(i + 1)) % 600; for(let x = VX0 - 600; x <= VX1 + 600; x += 300){ c.ellipse(x + off, y, 260, 26 + i*6, 0, 0, TAU); } c.fill(); } return [800, 430]; },
    () => { fillAll(vgrad([[0, '#BFDDE8'], [.6, '#F6E4B4'], [1, '#8EA45E']])); drawTree(PEEPAL, '#3A2A1A', ['#3E6E34', '#4E7A3A', '#6E9A4A', '#2E5A2A'], t); return [800, 330]; },
    () => { fillAll(vgrad([[0, '#F2C688'], [1, '#9EB8C8']])); range('himalaya-day', 428, 330, { fx: 800 }); c.fillStyle = vgrad([[0, '#6E8A5E'], [1, '#8FB060']], 420, VY1); c.fillRect(VX0, 420, VX1 - VX0, VY1 - 420); turf(450, VY1, 260, 9, 'rgba(60,90,40,.45)', 'rgba(200,220,130,.5)');
      const L = [], R = []; for(let i=0;i<=40;i++){ const q = i/40, y = lerp(420, VY1 + 20, q), cxr = 800 + Math.sin(q*5 + 1)*260*q, w = 8 + q*280; L.push([cxr - w/2, y]); R.push([cxr + w/2, y]); }
      c.fillStyle = vgrad([[0, '#DDEFF6'], [1, '#7FB2CC']], 420, VY1); c.beginPath(); L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); R.reverse().forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for(let i=0;i<14;i++){ const q = ((i/14 + t*.05) % 1), y = lerp(420, VY1, q), cxr = 800 + Math.sin(q*5 + 1)*260*q, w = (8 + q*280)*.3; c.beginPath(); c.moveTo(cxr - w/2, y); c.lineTo(cxr + w/2, y); c.stroke(); } return [800, 420]; },
  ];
  const n = views.length, i = Math.min(n - 1, Math.floor(k*n*1.05)), q = (k*n*1.05) % 1;
  const end = seg(k, .9, 1);
  const [gx, gy] = views[i]();
  glow(gx, gy, 220*(.6 + .4*Math.sin(q*Math.PI)), 'rgba(255,214,120,.45)'); // the same golden signature in each
  if(q < .12 || q > .88){ fillAll(`rgba(250,240,222,${q < .12 ? 1 - q/.12 : (q - .88)/.12})`); }
  if(end > 0){ fillAll(`rgba(248,238,221,${end})`); glow(800, 450, 300*(1 - end) + 20, 'rgba(255,214,120,.9)'); }
}, { ch: 10, verses: [['10.25', .02, .3, 'low']] });

/* 15. Chapter 11: the universal form */
add(6.5, (k, t) => {
  const grow = ease(seg(k, .02, .3)), arms = ease(seg(k, .18, .42)), suns = bell(k, .34, .62, .25), mouth = ease(seg(k, .54, .68)), kaal = seg(k, .64, .88), back = ease(seg(k, .9, 1));
  fillAll(vgrad([[0, '#241E58'], [.6, '#5C3A86'], [1, '#A85E8C']])); stars(t, 220, 23, .9);
  const scale = lerp(.25, 1, grow)*(1 - back*.75), cx = 800, cy = lerp(700, 470, grow)*(1 - back) + 700*back;
  c.save(); c.translate(cx, cy); c.scale(scale, scale);
  // many arms, fanned, each bearing conch, discus, mace, lotus
  const nA = Math.round(lerp(2, 24, arms));
  for(let i=0;i<nA;i++){ const a = -Math.PI/2 + (i - (nA - 1)/2)*(Math.PI*1.5/Math.max(1, nA - 1)); c.save(); c.rotate(a + Math.PI/2); c.strokeStyle = KRISHNA; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, -380); c.stroke();
    const icon = i % 4; c.translate(0, -400);
    if(icon === 0){ c.strokeStyle = GOLD; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.stroke(); for(let j=0;j<8;j++){ c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(j*TAU/8 + t)*24, Math.sin(j*TAU/8 + t)*24); c.stroke(); } }
    if(icon === 1){ c.fillStyle = '#F4F1EA'; c.beginPath(); c.ellipse(0, 0, 14, 26, .4, 0, TAU); c.fill(); }
    if(icon === 2){ c.fillStyle = GOLD; c.fillRect(-5, -30, 10, 50); c.beginPath(); c.arc(0, -34, 16, 0, TAU); c.fill(); }
    if(icon === 3){ c.fillStyle = '#F2B8C6'; for(let j=0;j<6;j++){ c.save(); c.rotate(j*TAU/6); c.beginPath(); c.ellipse(0, -14, 8, 16, 0, 0, TAU); c.fill(); c.restore(); } }
    c.restore(); }
  // the body is the cosmos
  c.save(); c.beginPath(); c.moveTo(-120, -180); c.lineTo(120, -180); c.lineTo(160, 420); c.lineTo(-160, 420); c.closePath(); c.clip();
  c.fillStyle = vgrad([[0, '#1B2A6A'], [1, '#2B1458']], -180, 420); c.fillRect(-200, -200, 400, 640);
  const r = rng(9); for(let i=0;i<160;i++){ c.fillStyle = `rgba(255,${200 + r()*55},${180 + r()*75},${.4 + r()*.6})`; c.fillRect(-160 + r()*320, -180 + r()*600, r()*2.4 + .5, r()*2.4 + .5); }
  c.restore();
  c.fillStyle = PITAMBAR; c.beginPath(); c.moveTo(-150, 260); c.lineTo(150, 260); c.lineTo(170, 420); c.lineTo(-170, 420); c.closePath(); c.fill();
  // many heads
  const nH = Math.round(lerp(1, 7, arms));
  for(let h=0; h<nH; h++){ const hx = (h - (nH - 1)/2)*92, hy = -250 + Math.abs(h - (nH - 1)/2)*18, hs = h === (nH - 1)/2 ? 1.25 : 1;
    c.fillStyle = KRISHNA; c.beginPath(); c.arc(hx, hy, 46*hs, 0, TAU); c.fill(); crown(hx, hy - 42*hs, 3.4*hs, h === Math.floor(nH/2));
    c.fillStyle = '#FFE9B8'; c.beginPath(); c.arc(hx - 14*hs, hy - 4, 4*hs, 0, TAU); c.arc(hx + 14*hs, hy - 4, 4*hs, 0, TAU); c.fill(); }
  // the mouth opens on the solar system
  if(mouth > 0){ c.save(); c.translate(0, -230); const R = 150*mouth; c.fillStyle = '#05030C'; c.beginPath(); c.ellipse(0, 40, R, R*.75, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, 40, R, R*.75, 0, 0, TAU); c.clip();
    glow(0, 40, 60*mouth, 'rgba(255,200,100,.9)'); c.fillStyle = '#FFD27A'; c.beginPath(); c.arc(0, 40, 16*mouth, 0, TAU); c.fill();
    for(let p=1;p<=6;p++){ const rr = p*20*mouth, a = t*(1.4/p) + p; c.strokeStyle = 'rgba(255,240,210,.25)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 40, rr, rr*.75, 0, 0, TAU); c.stroke(); c.fillStyle = ['#C9A27A','#E3B04B','#4F86D6','#C0392B','#E9C46A','#D9C38A'][p - 1]; c.beginPath(); c.arc(Math.cos(a)*rr, 40 + Math.sin(a)*rr*.75, 3 + p*.6, 0, TAU); c.fill(); }
    c.restore(); }
  c.restore();
  // a thousand suns
  if(suns > 0){ c.save(); c.globalCompositeOperation = 'lighter'; for(let i=0;i<60;i++){ const a = i/60*TAU + t*.1; c.strokeStyle = `rgba(255,220,150,${.18*suns})`; c.lineWidth = 18; c.beginPath(); c.moveTo(cx, cy - 200*scale); c.lineTo(cx + Math.cos(a)*1800, cy - 200*scale + Math.sin(a)*1800); c.stroke(); } c.restore(); fillAll(`rgba(255,246,220,${.55*suns*suns})`); }
  // Time: the warriors stream into his mouths
  if(kaal > 0 && kaal < 1){ c.save(); for(let i=0;i<90;i++){ const r = rng(i + 300), side = i % 2 ? 1 : -1, q = (kaal*1.6 + r()) % 1, sx = side*(800 + r()*300), sy = 700 + r()*160; const x = lerp(cx + sx, cx, ease(q)), y = lerp(sy, cy - 230*scale, ease(q)), sz = lerp(1, .2, q); c.globalAlpha = (1 - q)*.9; c.fillStyle = '#1A1220'; c.fillRect(x - 4*sz, y - 30*sz, 8*sz, 30*sz); c.beginPath(); c.arc(x, y - 36*sz, 6*sz, 0, TAU); c.fill(); c.fillRect(x + 6*sz, y - 60*sz, 2*sz, 54*sz); } c.restore(); }
  // tiny Arjuna, trembling, hands joined
  const ay = 830; c.save(); c.globalAlpha = 1 - back; arjuna(800, ay, .9, { t, pose: suns > .2 || kaal > 0 ? 'kneel' : 'stand', bow: 'none' }); c.restore();
  if(back > 0){ c.save(); c.globalAlpha = back; camera(700, 600, 1.4, () => { battlefield(t, { sun: .78, gap: 260, frozen: true }); fillAll('rgba(78,76,140,.5)'); glow(720, 640, 360, 'rgba(255,210,120,.28)'); chariot(700, 760, 1.05, { t, still: true, pose: 'kneel', bow: 'floor', halo: 1, flagStill: true }); }); c.restore(); }
}, { ch: 11, verses: [['11.12', .36, .6, 'high'], ['11.32', .64, .9, 'low']] });

/* 16. Chapter 12: devotion — a lotus opens before one who bows */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#9AA4D6'], [.5, '#F4BFB4'], [.7, '#FDE0C4'], [1, '#A07088']]));
  glow(800, 340, 460, 'rgba(255,224,170,.4)');
  const open = ease(seg(k, .2, .75)), bow = ease(seg(k, .05, .35));
  c.fillStyle = vgrad([[0, '#6A4A5E'], [1, '#2A1A26']], 760, VY1); c.fillRect(VX0, 760, VX1 - VX0, VY1 - 760); // still pond
  c.strokeStyle = 'rgba(255,220,200,.18)'; c.lineWidth = 1.5; for(let i=0;i<5;i++){ const rr = ((t*30 + i*70) % 350); c.beginPath(); c.ellipse(950, 774, rr, rr*.12, 0, 0, TAU); c.stroke(); }
  [[760, 790, 70], [1120, 800, 90], [1300, 840, 60]].forEach(([x, y, r]) => { c.fillStyle = '#3E6E4A'; c.beginPath(); c.ellipse(x, y, r, r*.22, 0, .2, TAU - .1); c.lineTo(x, y); c.fill(); }); // lotus pads
  const lotus = (flip) => { for(let ring=0; ring<3; ring++) for(let i=0;i<8;i++){ const sp = [.42, .3, .18][ring], a = -Math.PI/2 + (i - 3.5)*sp*open; c.save(); c.translate(950, 770); c.scale(1, flip); c.rotate(a); c.fillStyle = ['#E98AA4', '#F2B2C4', '#FBDDE4'][ring]; c.beginPath(); c.ellipse(0, -(58 - ring*10)*(.4 + .6*open), 17 - ring*2, (56 - ring*10)*(.4 + .6*open), 0, 0, TAU); c.fill(); c.restore(); } };
  const g0 = c.globalAlpha; c.globalAlpha = g0*.14; c.save(); c.translate(0, 770*.45); c.scale(1, .55); lotus(-1); c.restore(); c.globalAlpha = g0; lotus(1); // its reflection, then the flower
  glow(950, 740, 90*open, 'rgba(255,220,140,.6)'); c.fillStyle = '#F2C46B'; c.beginPath(); c.arc(950, 744, 12*open, 0, TAU); c.fill();
  // the devotee kneels and bows, palms joined
  c.fillStyle = '#1C1220'; c.save(); c.translate(560, 770);
  c.beginPath(); c.ellipse(10, -12, 66, 16, 0, 0, TAU); c.fill(); // folded legs
  c.rotate(-.05 + bow*.75); c.beginPath(); c.moveTo(-22, -10); c.lineTo(-18, -120); c.quadraticCurveTo(0, -136, 18, -120); c.lineTo(22, -10); c.closePath(); c.fill();
  c.beginPath(); c.arc(4, -148, 22, 0, TAU); c.fill(); c.beginPath(); c.arc(-10, -160, 12, 0, TAU); c.fill(); // head and hair knot
  c.strokeStyle = '#1C1220'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, -112); c.lineTo(40, -98); c.lineTo(42, -128); c.stroke();
  c.beginPath(); c.moveTo(42, -126); c.lineTo(40, -152); c.lineTo(50, -128); c.closePath(); c.fill(); c.restore(); // joined palms
  // its reflection on the water
  c.save(); c.globalAlpha = g0*.18; c.fillStyle = '#1C1220'; c.translate(560, 770); c.scale(1, -.5); c.beginPath(); c.ellipse(10, -12, 66, 16, 0, 0, TAU); c.fill(); c.rotate(-.05 + bow*.75); c.fillRect(-20, -120, 40, 110); c.beginPath(); c.arc(4, -148, 22, 0, TAU); c.fill(); c.restore();
  // a few petals drift down in the light
  c.fillStyle = 'rgba(248,200,214,.8)'; for(let i=0;i<10;i++){ const r = rng(i + 120), y = ((t*30*(.5 + r()) + r()*900) % 800), x = lerp(600, 1400, r()) + Math.sin(t + i)*30; c.save(); c.translate(x, y); c.rotate(t + i); c.beginPath(); c.ellipse(0, 0, 4, 9, 0, 0, TAU); c.fill(); c.restore(); }
}, { ch: 12, verses: [['12.13', .32, .95, 'low']] });

/* 17. Chapter 13: the body is the field; the knower of the field watches, unchanged */
function seated(){ c.beginPath(); c.arc(800, 298, 46, 0, TAU);
  c.moveTo(782, 340); c.lineTo(818, 340); c.lineTo(822, 372); c.quadraticCurveTo(880, 376, 902, 398); c.quadraticCurveTo(920, 430, 922, 520); c.quadraticCurveTo(930, 590, 968, 628); c.quadraticCurveTo(1070, 650, 1066, 712); c.quadraticCurveTo(1060, 772, 800, 774);
  c.quadraticCurveTo(540, 772, 534, 712); c.quadraticCurveTo(530, 650, 632, 628); c.quadraticCurveTo(670, 590, 678, 520); c.quadraticCurveTo(680, 430, 698, 398); c.quadraticCurveTo(720, 376, 778, 372); c.closePath(); }
add(3, (k, t) => {
  fillAll(vgrad([[0, '#4E68A8'], [.6, '#A896C0'], [1, '#E4B4AC']])); stars(t, 90, 31, .5);
  const season = k*2.2, ph = season % 1, grow = ph < .55 ? ease(ph/.55) : ph < .8 ? 1 : 1 - ease((ph - .8)/.2), ripe = seg(ph, .35, .7);
  glow(800, 520, 420, 'rgba(255,214,150,.12)');
  c.save(); seated(); c.clip();
  // inside: sky, a sun crossing it, clouds, and a ploughed field to the horizon
  c.fillStyle = vgrad([[0, mix('#5A7AB0', '#E8A86A', ripe)], [1, mix('#BFD4E8', '#F4D6A0', ripe)]], 240, 520); c.fillRect(500, 240, 600, 280);
  const sx = lerp(600, 1000, ph); glow(sx, 470 - Math.sin(ph*Math.PI)*170, 90, 'rgba(255,230,170,.7)'); c.fillStyle = '#FFF2CC'; c.beginPath(); c.arc(sx, 470 - Math.sin(ph*Math.PI)*170, 18, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; for(let i=0;i<3;i++){ const x = ((i*260 + t*18) % 760) + 420, y = 330 + i*40; c.beginPath(); c.ellipse(x, y, 60, 12, 0, 0, TAU); c.ellipse(x + 30, y - 8, 34, 12, 0, 0, TAU); c.fill(); }
  c.fillStyle = vgrad([[0, '#6A5638'], [1, '#3E2E1E']], 520, 780); c.fillRect(500, 520, 600, 260);
  for(let row=0; row<14; row++){ const q = (row + 1)/14, y = 520 + q*q*256, sc = .15 + q;
    for(let m=-14; m<=14; m++){ const x = 800 + m*sc*34, h = grow*26*sc; if(h < .5) continue;
      c.strokeStyle = mix('#4E8A3A', '#D9A63A', ripe); c.lineWidth = Math.max(1, 2*sc); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(t*1.5 + m + row)*3*sc, y - h*.6, x + Math.sin(t*1.5 + m + row)*5*sc, y - h); c.stroke();
      if(ripe > .2){ c.fillStyle = mix('#8AAA4A', '#F0C24E', ripe); c.beginPath(); c.ellipse(x + Math.sin(t*1.5 + m + row)*5*sc, y - h, 2*sc, 5*sc, 0, 0, TAU); c.fill(); } } }
  c.restore();
  c.save(); seated(); c.strokeStyle = 'rgba(255,224,170,.45)'; c.lineWidth = 2.5; c.stroke(); c.restore();
  // the witness: a steady light at the brow that never changes with the seasons
  glow(800, 292, 70, 'rgba(255,240,200,.9)'); c.fillStyle = '#FFF6DC'; c.beginPath(); c.arc(800, 292, 6, 0, TAU); c.fill();
}, { ch: 13, verses: [['13.2', .25, .95, 'low']] });

/* 18. Chapter 14: three strands bind, then fall away */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#4A4688'], [.6, '#8C6E9E'], [1, '#D29A98']]));
  const free = ease(seg(k, .6, .9));
  const fy = lerp(0, -80, free);
  glow(800, 460 + fy, 120 + 200*free, 'rgba(255,230,170,.4)');
  c.fillStyle = '#E9DCC2'; c.globalAlpha = .9; c.fillRect(780, 330 + fy, 40, 330); c.beginPath(); c.arc(800, 300 + fy, 26, 0, TAU); c.fill(); c.globalAlpha = 1;
  [['#F4F1EA', 0], ['#C0392B', 2.1], ['#1C1A2A', 4.2]].forEach(([col, off]) => {
    c.strokeStyle = col === '#1C1A2A' ? '#3A3550' : col; c.lineWidth = 9; c.beginPath();
    for(let i=0;i<=80;i++){ const q = i/80, y = lerp(260, 700, q) + free*q*400, a = q*18 + off + t*1.5*(1 - free), rr = 54 + free*q*300; c.lineTo(800 + Math.cos(a)*rr, y + fy*(1 - q) + Math.sin(a)*8); }
    c.globalAlpha = 1 - free*.8; c.stroke(); c.globalAlpha = 1;
  });
}, { ch: 14, verses: [['14.5', .12, .62, 'low']] });

/* 19. Chapter 15: the ashvattha with its roots above and branches below; its leaves are the hymns */
const ASH = { br: { segs: [], leaves: [] }, roots: makeTree(152, 800, 330, -Math.PI/2, 56, 8, 5, .55, 0) };
[-2, -1, 0, 1, 2].forEach((j, n) => { const T = makeTree(160 + n, 800 + j*8, 470, Math.PI/2 + j*.5, 120 - Math.abs(j)*10, 16, 4, .5, 4); ASH.br.segs.push(...T.segs); ASH.br.leaves.push(...T.leaves); });
const HYMN = ['ॐ', 'ऋ', 'य', 'सा', 'छ', 'अ', 'वे', 'द'];
add(3.2, (k, t) => {
  fillAll(vgrad([[0, '#F2D9B4'], [.35, '#B9A2CC'], [1, '#5E6AA8']]));
  const cut = seg(k, .55, .62), fall = ease(seg(k, .62, .95));
  glow(800, 140, 560*(.5 + .5*fall), 'rgba(255,224,150,.42)');
  const g0 = c.globalAlpha; c.save(); c.globalAlpha = g0*(.75 + .25*fall); c.shadowColor = 'rgba(255,214,120,.8)'; c.shadowBlur = 8*fall; drawTree(ASH.roots, '#B87A22', null, t); c.restore(); // roots in the light
  c.save(); c.translate(0, fall*620); c.globalAlpha = g0*(1 - fall);
  c.fillStyle = '#4A3220'; c.beginPath(); c.moveTo(780, 330); c.lineTo(820, 330); c.quadraticCurveTo(826, 420, 846, 484); c.lineTo(754, 484); c.quadraticCurveTo(774, 420, 780, 330); c.fill();
  c.strokeStyle = 'rgba(30,18,10,.4)'; c.lineWidth = 2; c.beginPath(); for(let i=0;i<4;i++){ c.moveTo(790 + i*7, 340); c.quadraticCurveTo(788 + i*9, 420, 780 + i*13, 476); } c.stroke(); // bark
  drawTree(ASH.br, '#4A3220', ['#3E6E34', '#5A8A40', '#4E7A3A', '#6E9A4A'], t);
  c.font = '22px "Tiro Devanagari Sanskrit", serif'; c.textAlign = 'center'; c.fillStyle = '#F2C46B';
  ASH.br.leaves.forEach(([x, y], i) => { if(i % 23) return; const a = .5 + .5*Math.sin(t*1.3 + i); c.globalAlpha = g0*(1 - fall)*a; glow(x, y - 10, 26, 'rgba(255,214,120,.5)'); c.fillText(HYMN[i % HYMN.length], x, y - 4 - a*10); });
  c.restore();
  if(cut > 0 && cut < 1){ const bx = lerp(560, 1040, cut); c.save(); c.strokeStyle = `rgba(255,240,200,${1 - cut})`; c.lineWidth = 5; c.beginPath(); c.moveTo(560, 334); c.lineTo(bx, 334); c.stroke(); glow(bx, 334, 110, 'rgba(255,240,200,.85)'); c.restore(); }
}, { ch: 15, verses: [['15.1', .06, .5, 'low']] });

/* 20. Chapter 16: two paths; one walks the bright one without fear */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#6E74B0'], [.6, '#C79CB0'], [1, '#EDBE9E']]));
  c.fillStyle = vgrad([[0, '#A87E8C'], [1, '#6E4C62']], 850, VY1 + 60); c.beginPath(); c.ellipse(800, 1500, 1500, 640, 0, 0, TAU); c.fill(); // the hill where the two ways part
  c.fillStyle = '#E9D9B0'; c.beginPath(); c.moveTo(780, 900); c.lineTo(820, 900); c.quadraticCurveTo(700, 600, 420, 300); c.lineTo(380, 300); c.quadraticCurveTo(660, 600, 780, 900); c.fill();
  glow(400, 260, 260, 'rgba(255,224,150,.5)');
  for(let i=0;i<7;i++){ const q = i/7, x = lerp(800, 420, q) - 40, y = lerp(860, 320, q); c.fillStyle = '#FFC24A'; c.beginPath(); c.ellipse(x, y, 4, 8, 0, 0, TAU); c.fill(); glow(x, y, 26, 'rgba(255,180,80,.45)'); }
  c.fillStyle = '#0B0910'; c.beginPath(); c.moveTo(800, 900); c.lineTo(840, 900); c.quadraticCurveTo(960, 640, 1260, 520); c.lineTo(1300, 560); c.quadraticCurveTo(980, 680, 800, 900); c.fill();
  c.strokeStyle = '#2A1E2A'; c.lineWidth = 3; for(let i=0;i<30;i++){ const r = rng(i + 77), x = lerp(860, 1280, r()), y = lerp(860, 540, (x - 860)/420) + (r() - .5)*40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10, y - 14); c.moveTo(x, y); c.lineTo(x - 8, y - 12); c.stroke(); }
  c.save(); for(let i=0;i<6;i++){ glow(1260 + Math.sin(t + i)*20, 520 - i*36, 90 + i*18, 'rgba(50,36,62,.6)'); } c.restore();
  const w = ease(seg(k, .3, 1)), x = lerp(800, 470, w), y = lerp(860, 380, w), s = lerp(1, .45, w);
  c.fillStyle = '#16101C'; c.fillRect(x - 10*s, y - 90*s, 20*s, 90*s); c.beginPath(); c.arc(x, y - 104*s, 14*s, 0, TAU); c.fill();
}, { ch: 16, verses: [['16.1', .1, .55, 'low']] });

/* 21. Chapter 17: three flames, then ॐ तत् सत् */
add(3, (k, t) => {
  fillAll(vgrad([[0, '#3E3A74'], [.6, '#7E628E'], [1, '#C08C8C']]));
  const om = ease(seg(k, .55, .8)), fade = 1 - om*.8;
  const flame = (x, kind) => { const f = kind === 0 ? 1 : kind === 1 ? 1 + .35*Math.sin(t*14) : .7 + .3*Math.sin(t*7);
    c.save(); c.globalAlpha = fade; c.fillStyle = '#A9512C'; c.beginPath(); c.ellipse(x, 640, 40, 12, 0, 0, Math.PI); c.fill();
    if(kind === 2){ c.fillStyle = 'rgba(80,70,90,.6)'; for(let i=0;i<6;i++){ c.beginPath(); c.arc(x + Math.sin(t*2 + i)*10, 560 - i*40 - (t*30 % 40), 14 + i*6, 0, TAU); c.fill(); } }
    glow(x, 600, (kind === 0 ? 180 : 140)*f, kind === 0 ? 'rgba(255,240,200,.5)' : kind === 1 ? 'rgba(230,90,50,.5)' : 'rgba(150,110,70,.25)');
    c.fillStyle = kind === 0 ? '#FFF1C8' : kind === 1 ? '#E84A2A' : '#8A6A4A'; c.beginPath(); c.moveTo(x, 636); c.quadraticCurveTo(x - 16*f, 600, x + (kind === 1 ? Math.sin(t*16)*10 : 0), 560 - 30*f); c.quadraticCurveTo(x + 16*f, 600, x, 636); c.fill(); c.restore(); };
  flame(520, 0); flame(800, 1); flame(1080, 2);
  if(om > 0){ c.save(); c.globalAlpha = om; c.fillStyle = '#F2C46B'; c.font = '150px "Tiro Devanagari Sanskrit", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; glow(800, 330, 380, 'rgba(255,214,120,.3)'); c.fillText('ॐ तत् सत्', 800, 340); c.restore(); }
}, { ch: 17, verses: [['17.23', .62, .97, 'low']] });

/* 22. Chapter 18: surrender — then Arjuna rises, lifts the Gandiva, and time moves again */
add(5.5, (k, t) => {
  const rise = seg(k, .4, .55), lift = seg(k, .52, .64), thaw = ease(seg(k, .7, .9)), conch = seg(k, .78, .98);
  const z = lerp(1.45, 1.1, ease(seg(k, .6, 1)));
  camera(lerp(720, 760, thaw), lerp(600, 520, thaw), z, () => {
    battlefield(t, { sun: .8, gap: 260, frozen: thaw < .5, freezeT: 0 });
    drawDust(thaw > .5 ? t : 0, .3, thaw < .5);
    fillAll(`rgba(78,76,140,${.5*(1 - thaw)})`);
    glow(720, 640, 360*(1 - thaw*.6), 'rgba(255,210,120,.28)');
    const pose = rise < 1 ? (rise > 0 ? 'rise' : 'kneel') : 'stand';
    chariot(700, 760, 1.05, { t, still: true, pose, kneelK: ease(rise), bow: lift >= 1 ? 'up' : (lift > 0 ? 'hand' : 'floor'), halo: 1 - thaw*.5, flagStill: thaw < .5 });
    if(conch > 0 && conch < 1){ c.save(); c.strokeStyle = `rgba(255,246,220,${.8*(1 - conch)})`; c.lineWidth = 5; for(let i=0;i<4;i++){ const rr = conch*900 - i*60; if(rr > 0){ c.beginPath(); c.arc(620, 560, rr, 0, TAU); c.stroke(); } } c.restore(); }
  });
}, { ch: 18, verses: [['18.66', .04, .38, 'low'], ['18.73', .52, .8, 'low']] });

/* 23. back in Hastinapur: Sanjaya's last words; the blind king grips his throne */
add(4, (k, t) => {
  const close = ease(seg(k, 0, .35)), r = lerp(1500, 0, close);
  camera(800, 450, lerp(1.08, 1, close), () => palace(t, { sight: 1 - seg(k, .45, .8), grip: ease(seg(k, .55, .75)), dying: seg(k, .85, 1)*.9 }));
  if(r > 0){ c.save(); c.beginPath(); c.arc(1040, 498, r, 0, TAU); c.clip(); camera(760, 520, 1.1, () => { battlefield(t, { sun: .8, gap: 260 }); chariot(700, 760, 1.05, { t, still: true, pose: 'stand', bow: 'up' }); }); c.restore(); }
  fillAll(`rgba(248,238,221,${seg(k, .9, 1)*.9})`);
}, { verses: [['18.78', .3, .82, 'low']] });

/* ---------- timeline ---------- */
let total = 0; for(const sc of SCENES){ sc.a = total; total += sc.w; sc.b = total; }
const track = document.getElementById('track');
const SCREEN = innerWidth < 700 ? 85 : 100; // vh of scroll per unit
track.style.height = (total*SCREEN + 100) + 'vh';

/* verses as links to the Gita site */
const host = document.getElementById('verses');
SCENES.forEach(sc => sc.verses.forEach(v => {
  const [ref, from, to, place] = v, [chN, vN] = ref.split('.');
  const a = document.createElement('a');
  a.href = `${GITA}${chN}/${vN}/`; a.target = '_blank'; a.rel = 'noopener'; a.className = place; a.tabIndex = -1;
  a.setAttribute('lang', 'sa');
  a.textContent = VERSE[ref] || '';
  const s = document.createElement('span'); s.className = 'ref'; s.textContent = `॥ ${DEV(chN)}.${DEV(vN)} ॥`; a.appendChild(s);
  host.appendChild(a); v.el = a;
}));

/* chapter rail */
const rail = document.getElementById('rail'), railBtns = [];
for(let n=1;n<=18;n++){ const b = document.createElement('button'); b.textContent = DEV(n); b.setAttribute('aria-label', `अध्यायः ${DEV(n)}`); const sc = SCENES.find(s => s.ch === n); b.onclick = () => scrollTo({ top: (sc.a + .02)/total*(document.documentElement.scrollHeight - innerHeight), behavior: reduce ? 'auto' : 'smooth' }); rail.appendChild(b); railBtns.push(b); }
const chEl = document.getElementById('chapter'), cue = document.getElementById('cue'), again = document.getElementById('again');
again.onclick = () => scrollTo({ top: 0, behavior: 'auto' });

/* ---------- loop ---------- */
let shown = 0, lastCh = -1;
function progress(){ const max = document.documentElement.scrollHeight - innerHeight; return max > 0 ? clamp(scrollY/max)*total : 0; }
function frame(now){
  const t = reduce ? 0 : now/1000, target = progress();
  shown = reduce || Math.abs(target - shown) > 6 ? target : shown + (target - shown)*.12;
  const i = Math.max(0, SCENES.findIndex(sc => shown >= sc.a && shown < sc.b) === -1 ? SCENES.length - 1 : SCENES.findIndex(sc => shown >= sc.a && shown < sc.b));
  const sc = SCENES[i], k = clamp((shown - sc.a)/sc.w);
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#F8EEDD'; c.fillRect(0, 0, cv.width, cv.height);
  base();
  // dissolve through black between scenes (continuous scenes cut straight)
  const next = SCENES[i + 1];
  const fin = sc.cont ? 1 : seg(k, 0, .05/sc.w*3), fout = next && next.cont ? 1 : 1 - seg(k, 1 - .05/sc.w*3, 1);
  c.save(); c.globalAlpha = Math.min(fin, fout); sc.draw(k, t); c.restore();
  vignette();
  // verses
  SCENES.forEach(s2 => s2.verses.forEach(v => {
    const on = s2 === sc ? bell(k, v[1], v[2], .14) : 0;
    v.el.style.opacity = on.toFixed(3);
    const reveal = s2 === sc ? seg(k, v[1], v[1] + (v[2] - v[1])*.4) : 0;
    v.el.style.clipPath = `inset(0 ${(100 - reveal*100).toFixed(1)}% 0 0)`;
    const live = on > .5; v.el.classList.toggle('on', live); v.el.tabIndex = live ? 0 : -1;
  }));
  // chapter title
  if(sc.ch !== lastCh){ lastCh = sc.ch; railBtns.forEach((b, n) => b.setAttribute('aria-current', String(n + 1 === sc.ch))); if(sc.ch){ chEl.querySelector('.n').textContent = `अध्यायः ${DEV(sc.ch)}`; chEl.querySelector('.t').textContent = CHAPTERS[sc.ch - 1]; } }
  chEl.style.opacity = sc.ch ? Math.min(1, seg(k, 0, .08)*1.0, 1 - seg(k, .9, 1)).toFixed(2) : 0;
  cue.style.opacity = shown < .4 ? 1 - shown/.4 : 0;
  again.classList.toggle('on', shown > total - .25);
  requestAnimationFrame(frame);
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { omPts = null; requestAnimationFrame(frame); });
})();
