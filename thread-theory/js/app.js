const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
gsap.registerPlugin(ScrollTrigger, SplitText, Draggable, InertiaPlugin);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = n => 'R' + n.toLocaleString('en-ZA');
const IMG_W = [200, 800, 900, 1100];
const IMG = (id, w = 900) => `img/${id}-${IMG_W.find(x => x >= w) || IMG_W[IMG_W.length - 1]}.webp`;

let lenis = null;
if (!reduce) { lenis = new Lenis({ lerp: .09 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const goTo = sel => { const t = $(sel); if (!t) return; lenis ? lenis.scrollTo(t, { offset: -50, duration: 1.5 }) : t.scrollIntoView({ behavior: 'smooth' }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { e.preventDefault(); goTo(a.getAttribute('href')); } });

/* cursor */
const dot = $('#dot'), dx = gsap.quickTo(dot, 'x', { duration: .25, ease: 'power3' }), dy = gsap.quickTo(dot, 'y', { duration: .25, ease: 'power3' });
addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); });
document.addEventListener('pointerover', e => dot.classList.toggle('big', !!e.target.closest('.item .shot, .lk, #sticker, .stage')));

/* decrypt / scramble text (adapted from React Bits DecryptedText) */
const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';
function scramble(el, final = el.dataset.t || el.textContent) { el.dataset.t = final; let f = 0; clearInterval(el._s);
  el._s = setInterval(() => { el.textContent = final.split('').map((c, i) => c === ' ' ? ' ' : i < f / 2 ? final[i] : CH[Math.random() * CH.length | 0]).join(''); if (++f > final.length * 2) { clearInterval(el._s); el.textContent = final; } }, 24); }
document.addEventListener('mouseover', e => { const t = e.target.closest('[data-scr]'); if (t && !t.contains(e.relatedTarget)) scramble(t); });

/* Johannesburg clock */
const jhb = () => new Date().toLocaleTimeString('en-ZA', { timeZone: 'Africa/Johannesburg', hour: '2-digit', minute: '2-digit', second: '2-digit' });
setInterval(() => { const ec = $('#enterClock'); if (ec) ec.textContent = 'JHB ' + jhb(); $('#tz').textContent = 'Orlando West · ' + jhb() + ' SAST'; }, 1000);

/* enter screen */
let entered = false, autoT = 6;
const autoI = setInterval(() => { autoT--; $('#autoN').textContent = autoT; if (autoT <= 0) enter(); }, 1000);
$('#goBtn').onclick = enter;
lenis?.stop();
function enter() {
  if (entered) return; entered = true; clearInterval(autoI); lenis?.start();
  if (reduce) { $('#enter').remove(); return; }
  gsap.timeline()
    .to('#enter', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' })
    .from('#hwA', { yPercent: 100, opacity: 0, duration: 1.2, ease: 'expo.out' }, '-=.5')
    .from('#hwB', { yPercent: -100, opacity: 0, duration: 1.2, ease: 'expo.out' }, '<.1')
    .from('#model', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'expo.inOut' }, '<')
    .from('#model img', { scale: 1.6, duration: 1.6, ease: 'expo.out' }, '<')
    .from('.hcap', { opacity: 0, y: 12, stagger: .08, duration: .6 }, '-=.8')
    .from('#sticker', { scale: 0, rotation: -90, duration: .8, ease: 'back.out(2)' }, '-=.4')
    .add(() => { $$('.hcap b, .hcap a').forEach(el => scramble(el)); $('#enter').remove(); });
}

/* hero parallax with the mouse */
const mx = gsap.quickTo('#model', 'xPercent', { duration: 1, ease: 'power3' }), my = gsap.quickTo('#model img', 'yPercent', { duration: 1, ease: 'power3' });
$('#hero').addEventListener('pointermove', e => { const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; mx(-50 + nx * 6); my(ny * -5);
  gsap.to('#hwA', { x: nx * -30, duration: 1 }); gsap.to('#hwB', { x: nx * 30, duration: 1 }); });
gsap.set('#model', { xPercent: -50, yPercent: -50 });

/* countdown to next Friday 18:00 SAST (16:00 UTC) */
function nextDrop() { const n = new Date(), t = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), 16));
  while (t.getUTCDay() !== 5 || t <= n) t.setUTCDate(t.getUTCDate() + 1); return t; }
const target = nextDrop(), units = [['d', 'Days'], ['h', 'Hrs'], ['m', 'Min'], ['s', 'Sec']];
$('#clock').innerHTML = units.map(([k, l], i) => `${i ? '<span class="sep">:</span>' : ''}<div class="unit"><span class="n"><span id="c${k}">00</span></span><small class="up" style="font-family:JetBrains Mono;font-weight:400;font-size:.7rem">${l}</small></div>`).join('');
let last = {};
function tick() { let s = Math.max(0, (target - new Date()) / 1000 | 0); const v = { d: s / 86400 | 0, h: (s % 86400) / 3600 | 0, m: (s % 3600) / 60 | 0, s: s % 60 };
  for (const k in v) { const str = String(v[k]).padStart(2, '0'); if (last[k] !== str) { const el = $('#c' + k); el.textContent = str; if (last[k] !== undefined && !reduce) gsap.fromTo(el, { yPercent: -100 }, { yPercent: 0, duration: .5, ease: 'expo.out' }); last[k] = str; } } }
tick(); setInterval(tick, 1000);
$('#notify').onsubmit = e => { e.preventDefault(); $('#notifyMsg').textContent = '✓ You\'re on the early-access list (demo: no email was stored).'; e.target.reset(); };

/* curved loop */
let off = 0, cv = 0;
const onScreen = (el, cb) => { if (!el) return; new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: '100px' }).observe(el); };
// the curved text only re-flows while it is on screen
let curveVis = true; const ctext = $('#ctext'); onScreen(document.querySelector('.curve'), v => curveVis = v);
gsap.ticker.add(() => { if (!curveVis) return; const v = lenis ? lenis.velocity : 0; cv += (v - cv) * .08; off = (off - .06 - cv * .02) % 50; ctext.setAttribute('startOffset', off.toFixed(3) + '%'); });

/* products */
const P = [
  { id: 1, n: 'Orlando heavy tee', k: 'tops', p: 450, img: ['1778759335271-91d85dacaf96', '1626286199395-9b1def993a59'], c: 'Washed black', tag: '' },
  { id: 2, n: 'Vilakazi hoodie', k: 'tops', p: 1100, img: ['1564557287817-3785e38ec1f5', '1611817757591-c3f345024273'], c: 'Concrete grey', tag: 'Low stock' },
  { id: 3, n: 'Rank jacket', k: 'outer', p: 1650, img: ['1642400997428-a575ce05ce0c', '1576775068668-c147f14c36f7'], c: 'Signal red', tag: '' },
  { id: 4, n: 'Studio hoodie', k: 'tops', p: 1050, img: ['1688111421205-a0a85415b224', '1611817757591-c3f345024273'], c: 'Bone', tag: 'New' },
  { id: 5, n: 'Stairwell hoodie', k: 'tops', p: 1100, img: ['1578768079052-aa76e52ff62e', '1517841905240-472988babdf9'], c: 'Rust', tag: '' },
  { id: 6, n: 'Kasi utility vest', k: 'outer', p: 1250, img: ['1556940114-7e0900e48a86', '1532332248682-206cc786359f'], c: 'Teal / blue', tag: 'Last 6' },
  { id: 7, n: 'Corner tee', k: 'tops', p: 480, img: ['1626286199395-9b1def993a59', '1531901599143-df5010ab9438'], c: 'Optic white', tag: '' },
  { id: 8, n: 'Night shift set', k: 'outer', p: 1890, img: ['1596389662344-80f794f1ca99', '1687910623555-25c1df52d708'], c: 'Black', tag: 'New' }
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
let filt = 'all';
[['all', 'All'], ['tops', 'Tops'], ['outer', 'Outerwear']].forEach(([k, l]) => { const b = document.createElement('button'); b.textContent = l; b.dataset.k = k; b.onclick = () => { filt = k; drawGrid(true); }; $('#ftabs').appendChild(b); });
function drawGrid(anim) {
  $$('#ftabs button').forEach(b => b.classList.toggle('on', b.dataset.k === filt));
  $('#grid').innerHTML = P.filter(p => filt === 'all' || p.k === filt).map((p, i) => `<article class="item">
    <div class="shot">${p.tag ? `<span class="tag up">${p.tag}</span>` : ''}<img decoding="async" src="${IMG(p.img[0])}" alt="${p.n}" loading="lazy"><img decoding="async" class="b" src="${IMG(p.img[1])}" alt="" loading="lazy">
      <div class="qadd up"><span>Quick add</span><span>${['S', 'M', 'L', 'XL'].map(s => `<button data-add="${p.id}" data-s="${s}">${s}</button>`).join('')}</span></div></div>
    <div class="meta"><span class="nm" data-scr>${p.n}</span><span>${R(p.p)}</span></div><div class="sub up"><span>${p.c}</span><button class="qv up" data-qv="${p.id}">Quick view</button></div></article>`).join('');
  if (anim) gsap.from('#grid .item', { y: 40, opacity: 0, stagger: .05, duration: .7, ease: 'expo.out' });
}
drawGrid();
$('#grid').addEventListener('click', e => { const a = e.target.closest('[data-add]'); if (a) { addToCart({ id: +a.dataset.add, size: a.dataset.s }); return; } const q = e.target.closest('[data-qv]'); if (q) quickView(+q.dataset.qv); });

function quickView(id) { const p = P.find(x => x.id === id); let sz = null;
  $('#mbox').innerHTML = `<div class="im"><img decoding="async" src="${IMG(p.img[0], 1100)}" alt="${p.n}"></div><div class="tx"><div style="display:flex;justify-content:space-between" class="up"><span class="br">${p.c}</span><button class="br up" style="background:none;border:0" id="mClose">Close</button></div>
    <h3 class="cond">${p.n}</h3><p class="up" style="font-size:1rem">${R(p.p)}</p><p>Made from 320 gsm organic cotton in a boxy, dropped-shoulder cut. Garment-dyed, so each piece is a little different. Made in Soweto.</p>
    <div class="seg" id="mSizes">${SIZES.map(s => `<button>${s}</button>`).join('')}</div>
    <table class="up"><tr><th>Size</th><th>XS</th><th>S</th><th>M</th><th>L</th><th>XL</th><th>XXL</th></tr><tr><td>Chest cm</td><td>104</td><td>110</td><td>116</td><td>122</td><td>128</td><td>134</td></tr><tr><td>Length cm</td><td>66</td><td>69</td><td>72</td><td>75</td><td>78</td><td>80</td></tr></table>
    <button class="addb up" id="mAdd"><span>Add to cart</span><span>${R(p.p)}</span></button><p class="up" id="mMsg" style="color:var(--red)"></p></div>`;
  $('#modal').classList.add('on'); $('#shade').classList.add('on'); lenis?.stop();
  $('#mSizes').onclick = e => { const b = e.target.closest('button'); if (!b) return; sz = b.textContent; $$('#mSizes button').forEach(x => x.classList.toggle('on', x === b)); };
  $('#mAdd').onclick = () => { if (!sz) { $('#mMsg').textContent = 'Choose a size first.'; return; } addToCart({ id, size: sz }); closeAll(); };
  $('#mClose').onclick = closeAll; }

/* tee configurator */
const COLS = [['Washed black', '#1b1b1b', '#efede8'], ['Bone', '#e9e2d2', '#0e0e0e'], ['Signal red', '#e2381c', '#fff'], ['Olive', '#5a5e3c', '#efede8'], ['Sky', '#b9cde0', '#0e0e0e']];
const GR = {
  none: ['Blank', ''],
  star: ['Star', '<path d="M50 8 61 38 94 38 67 57 77 90 50 70 23 90 33 57 6 38 39 38Z" fill="currentColor"/>'],
  taxi: ['Taxi', '<rect x="10" y="38" width="80" height="34" rx="8" fill="currentColor"/><path d="M22 38 32 20H68L78 38Z" fill="currentColor"/><circle cx="28" cy="74" r="8" fill="currentColor"/><circle cx="72" cy="74" r="8" fill="currentColor"/>'],
  wave: ['Signal', '<path d="M4 50 Q 16 20 28 50 T 52 50 T 76 50 T 100 50" stroke="currentColor" stroke-width="8" fill="none" stroke-linecap="round"/>'],
  logo: ['T/T mark', '<text x="50" y="68" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="52" style="font-variation-settings:\'wdth\' 62" fill="currentColor">T/T</text>']
};
const cfg = { col: 0, gr: 'star', txt: '', size: '' };
let flipped = false;
const teePath = 'M120 30 Q200 70 280 30 L380 90 L340 170 L300 150 L300 420 L100 420 L100 150 L60 170 L20 90 Z';
function drawTee() {
  const [cn, fill, ink] = COLS[cfg.col], g = GR[cfg.gr];
  const shadow = '<path d="' + teePath + '" fill="url(#sh)" opacity=".35"/>';
  const defs = `<defs><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>`;
  $('#teeFront').innerHTML = defs + `<path d="${teePath}" fill="${fill}" stroke="rgba(0,0,0,.25)"/><path d="M160 46 Q200 76 240 46" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/>${shadow}
    <g transform="translate(150 130)" style="color:${ink}"><svg width="100" height="100" viewBox="0 0 100 100">${g[1]}</svg></g>`;
  $('#teeBack').innerHTML = defs + `<path d="${teePath}" fill="${fill}" stroke="rgba(0,0,0,.25)"/><path d="M160 40 Q200 52 240 40" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="3"/>${shadow}
    <text x="200" y="200" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="${cfg.txt.length > 8 ? 40 : 54}" style="font-variation-settings:'wdth' 62" fill="${ink}">${(cfg.txt || 'YOUR TEXT').replace(/[<>&]/g, '')}</text>
    <text x="200" y="232" text-anchor="middle" font-family="JetBrains Mono" font-size="11" letter-spacing="3" fill="${ink}" opacity=".7">THREAD/THEORY · SOWETO</text>`;
  $('#colName').textContent = cn; $('#grName').textContent = g[0]; $('#txtN').textContent = cfg.txt.length + '/12';
  $('#customPrice').textContent = R(customPrice());
  $$('#colours button').forEach((b, i) => b.classList.toggle('on', i === cfg.col)); $$('#graphics button').forEach(b => b.classList.toggle('on', b.dataset.g === cfg.gr)); $$('#sizes button').forEach(b => b.classList.toggle('on', b.textContent === cfg.size));
}
const customPrice = () => 550 + (cfg.txt ? 80 : 0) + (cfg.gr !== 'none' ? 0 : -50);
COLS.forEach(([n, f], i) => { const b = document.createElement('button'); b.style.background = f; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { cfg.col = i; drawTee(); gsap.fromTo('#tee', { scale: .96 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); }; $('#colours').appendChild(b); });
Object.entries(GR).forEach(([k, [n, svg]]) => { const b = document.createElement('button'); b.dataset.g = k; b.title = n; b.innerHTML = svg ? `<svg viewBox="0 0 100 100">${svg}</svg>` : '<span class="up">None</span>'; b.onclick = () => { cfg.gr = k; if (flipped) flip(); drawTee(); }; $('#graphics').appendChild(b); });
SIZES.forEach(s => { const b = document.createElement('button'); b.textContent = s; b.onclick = () => { cfg.size = s; drawTee(); }; $('#sizes').appendChild(b); });
$('#txt').oninput = e => { cfg.txt = e.target.value.toUpperCase(); if (!flipped) flip(); drawTee(); };
function flip() { flipped = !flipped; $('#tee').classList.toggle('flip', flipped); $('#sideLbl').textContent = flipped ? 'Back' : 'Front'; $('#flip').textContent = flipped ? '↻ Show the front' : '↻ Show the back'; }
$('#flip').onclick = flip;
$('#addCustom').onclick = () => { if (!cfg.size) { $('#sizeHint').textContent = '← pick a size'; $('#sizeHint').style.color = 'var(--red)'; gsap.fromTo('#sizes', { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return; }
  addToCart({ custom: true, size: cfg.size, label: `Custom tee · ${COLS[cfg.col][0]} · ${GR[cfg.gr][0]}${cfg.txt ? ` · "${cfg.txt}"` : ''}`, price: customPrice(), swatch: COLS[cfg.col][1] }); };
drawTee();

/* size finder */
let pref = 0, rec = 'M';
function fit() { const h = +$('#fH').value, w = +$('#fW').value; $('#vH').textContent = h + ' cm'; $('#vW').textContent = w + ' kg';
  const bmiScore = (w / ((h / 100) ** 2) - 22) / 3.2, hScore = (h - 175) / 9; let idx = Math.round(2 + bmiScore * .7 + hScore * .5 + pref); idx = Math.max(0, Math.min(5, idx));
  rec = SIZES[idx]; $('#sizeOut').textContent = rec;
  $('#sizeWhy').textContent = `Based on ${h} cm and ${w} kg with a ${['fitted', 'regular', 'oversized'][pref + 1]} fit. Chest ${[104, 110, 116, 122, 128, 134][idx]} cm.`;
  gsap.fromTo('#sizeOut', { scale: .9 }, { scale: 1, duration: .4, ease: 'back.out(3)' }); }
$('#fH').oninput = fit; $('#fW').oninput = fit;
$('#fitPref').onclick = e => { const b = e.target.closest('button'); if (!b) return; pref = +b.dataset.p; $$('#fitPref button').forEach(x => x.classList.toggle('on', x === b)); fit(); };
$('#useSize').onclick = () => { cfg.size = rec; drawTee(); toast(`Size ${rec} selected for your custom tee`); goTo('#build'); };
$('#fitBtn').onclick = () => goTo('#fit');
fit();

/* lookbook */
const LOOK = [['1722625957003-4f1f1f6942e3', 'Look 01', 'Orlando tee'], ['1642400997428-a575ce05ce0c', 'Look 02', 'Rank jacket'], ['1578768079052-aa76e52ff62e', 'Look 03', 'Stairwell hoodie'], ['1688111421205-a0a85415b224', 'Look 04', 'Studio hoodie'], ['1596389662344-80f794f1ca99', 'Look 05', 'Night shift set'], ['1564557287817-3785e38ec1f5', 'Look 06', 'Vilakazi hoodie'], ['1576775068668-c147f14c36f7', 'Look 07', 'Layered']];
$('#strip').innerHTML = LOOK.map(([id, a, b]) => `<figure class="lk"><div class="im"><img decoding="async" src="${IMG(id, 800)}" alt="${b}" draggable="false"></div><p><span>${a}</span><span>${b}</span></p></figure>`).join('');
addEventListener('load', () => Draggable.create('#strip', { type: 'x', inertia: true, bounds: { minX: Math.min(0, innerWidth - $('#strip').scrollWidth), maxX: 0 }, edgeResistance: .85 }));

/* sticker (drag anywhere) */
Draggable.create('#sticker', { type: 'x,y', inertia: true, bounds: document.body, onPress() { gsap.to(this.target, { scale: 1.1, rotation: -8, duration: .2 }) }, onRelease() { gsap.to(this.target, { scale: 1, rotation: 0, duration: .6, ease: 'elastic.out(1,.4)' }) } });

/* cart */
const cart = [];
function addToCart(o) {
  const key = o.custom ? o.label + o.size : o.id + '|' + o.size, ex = cart.find(l => l.key === key);
  if (ex) ex.q++; else cart.push({ key, q: 1, ...o });
  drawCart(); toast(o.custom ? 'Custom tee added' : `${P.find(p => p.id === o.id).n} · ${o.size} added`);
  gsap.fromTo('#cartBtn', { scale: 1.3 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.3)' });
}
const FREE = 1200, DEL = 99;
function drawCart() {
  let sub = 0, n = 0;
  $('#lines').innerHTML = cart.length ? cart.map((l, i) => { const p = l.custom ? null : P.find(x => x.id === l.id), price = l.custom ? l.price : p.p; sub += price * l.q; n += l.q;
    return `<div class="ln"><div class="th">${l.custom ? `<div style="width:100%;height:100%;background:${l.swatch}"></div>` : `<img decoding="async" src="${IMG(p.img[0], 200)}" alt="">`}</div>
      <div class="up"><b>${l.custom ? esc(l.label) : p.n}</b><br>Size ${l.size} · ${R(price)}</div><div class="q"><button data-i="${i}" data-d="-1">−</button><span>${l.q}</span><button data-i="${i}" data-d="1">+</button></div></div>`; }).join('')
    : '<p class="up" style="padding:2rem 0;color:var(--grey)">Your cart is empty.</p>';
  const del = sub === 0 || sub >= FREE ? 0 : DEL;
  $('#sub').textContent = R(sub); $('#del').textContent = del ? R(del) : 'Free'; $('#tot').textContent = R(sub + del); $('#cartN').textContent = n;
  $('#meter').style.width = Math.min(100, sub / FREE * 100) + '%'; $('#shipMsg').textContent = sub >= FREE ? '✓ Free delivery unlocked' : `${R(FREE - sub)} away from free delivery`;
}
$('#lines').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const l = cart[+b.dataset.i]; l.q += +b.dataset.d; if (l.q <= 0) cart.splice(+b.dataset.i, 1); drawCart(); };
function openCart() { $('#drawer').classList.add('on'); $('#shade').classList.add('on'); lenis?.stop(); }
function closeAll() { $('#drawer').classList.remove('on'); $('#modal').classList.remove('on'); $('#shade').classList.remove('on'); lenis?.start(); }
$('#cartBtn').onclick = openCart; $('#closeCart').onclick = closeAll; $('#shade').onclick = closeAll;
$('#modal').onclick = e => { if (e.target.id === 'modal') closeAll(); };
addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
$('#checkout').onclick = () => toast('Demo store: no payment is taken');
let tt; function toast(m) { $('#toast').textContent = m; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 2200); }
drawCart();

/* scroll motion */
if (!reduce) {
  gsap.to('#hwA', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#hwB', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#model img', { scale: 1.35, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.sec-h h2, .opts h3, .fit .cond, .drop .cond').forEach(h => { const s = new SplitText(h, { type: 'chars' }); gsap.from(s.chars, { yPercent: 100, opacity: 0, stagger: .025, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }); });
  gsap.from('.fbig', { xPercent: 30, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
