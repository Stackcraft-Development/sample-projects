gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const R = n => 'R' + n.toLocaleString('en-ZA');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: .09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const t = document.querySelector(a.getAttribute('href')); if (!t) return;
  e.preventDefault(); lenis ? lenis.scrollTo(t, { offset: -60, duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' });
});

/* ---------- theme ---------- */
function paintTheme() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#themeIcon').textContent = dark ? '☾' : '☀'; $('#themeLbl').textContent = dark ? 'Candlelight' : 'Daylight';
}
$('#themeBtn').onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next; try { localStorage.setItem('ember-theme', next) } catch (e) {}
  paintTheme(); drawSeats();
};
paintTheme();

/* ---------- cursor + click spark ---------- */
const cur = $('#cur'), ring = $('#ring');
const cx = gsap.quickTo(cur, 'x', { duration: .1 }), cy = gsap.quickTo(cur, 'y', { duration: .1 });
const rx = gsap.quickTo(ring, 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: .45, ease: 'power3' });
addEventListener('pointermove', e => { cx(e.clientX); cy(e.clientY); rx(e.clientX); ry(e.clientY); });
document.addEventListener('pointerover', e => {
  const big = e.target.closest('[data-cursor]'), link = e.target.closest('a,button');
  ring.classList.toggle('big', !!big); ring.textContent = big ? (big.dataset.cursorText || '') : '';
  gsap.to(ring, { scale: link && !big ? 1.4 : 1, duration: .3 });
});
addEventListener('click', e => {
  for (let i = 0; i < 8; i++) {
    const s = document.createElement('i'); s.className = 'spark'; document.body.appendChild(s);
    const a = i / 8 * Math.PI * 2;
    gsap.set(s, { left: e.clientX, top: e.clientY, rotation: a * 180 / Math.PI + 90, xPercent: -50, yPercent: -50 });
    gsap.to(s, { x: Math.cos(a) * 34, y: Math.sin(a) * 34, scaleY: 0, opacity: 0, duration: .5, ease: 'power2.out', onComplete: () => s.remove() });
  }
});

/* ---------- hero sparks canvas ---------- */
let woodHue = 22;
(function sparks() {
  // same sparks, drawn from a pre-made glow sprite instead of a per-spark shadow blur (much cheaper), and paused off screen
  const c = $('#sparks'), x = c.getContext('2d'); let w, h, ps = [], mouse = { x: -999, y: -999 };
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => { w = c.width = c.offsetWidth * DPR; h = c.height = c.offsetHeight * DPR; };
  size(); addEventListener('resize', size);
  const sprites = new Map();   // one glow image per hue step
  const sprite = hue => { const k = Math.round(hue / 4) * 4; if (sprites.has(k)) return sprites.get(k);
    const s = document.createElement('canvas'), R = 32; s.width = s.height = R * 2; const g = s.getContext('2d');
    const gr = g.createRadialGradient(R, R, 0, R, R, R);
    gr.addColorStop(0, `hsla(${k},100%,80%,1)`); gr.addColorStop(.12, `hsla(${k},100%,62%,.95)`); gr.addColorStop(.35, `hsla(${k},100%,55%,.35)`); gr.addColorStop(1, `hsla(${k},100%,50%,0)`);
    g.fillStyle = gr; g.fillRect(0, 0, R * 2, R * 2); sprites.set(k, s); return s; };
  $('#hero').addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mouse = { x: (e.clientX - r.left) * DPR, y: (e.clientY - r.top) * DPR };
    for (let i = 0; i < 2; i++) ps.push(mk(mouse.x, mouse.y, true)); });
  function mk(px, py, fromMouse) { return { x: px ?? Math.random() * w, y: py ?? h + 10, vx: (Math.random() - .5) * (fromMouse ? 2 : .6), vy: -(Math.random() * 1.6 + .6) * DPR, life: 1, r: (Math.random() * 1.8 + .6) * DPR, hue: woodHue + Math.random() * 18 }; }
  let on = true; new IntersectionObserver(([en]) => { const was = on; on = en.isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(c);
  function loop() {
    if (!on || document.hidden) { if (document.hidden) document.addEventListener('visibilitychange', () => requestAnimationFrame(loop), { once: true }); return; }
    x.clearRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
    if (ps.length < 160) ps.push(mk());
    for (const p of ps) { p.x += p.vx + Math.sin(p.y / 40) * .4; p.y += p.vy; p.life -= .004;
      const d = p.r * 9; x.globalAlpha = Math.max(0, p.life); x.drawImage(sprite(p.hue), p.x - d / 2, p.y - d / 2, d, d); }
    x.globalAlpha = 1;
    ps = ps.filter(p => p.life > 0 && p.y > -20);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ---------- wood picker + flame ---------- */
const woods = [
  { n: 'Rooikrans', d: 'Dense, slow, steady coals. The Cape braai classic, cleared from invasive stands.', t: 780, b: '3 h', f: 'Lamb', hue: 22 },
  { n: 'Vine cuttings', d: 'From Stellenbosch pruning season. Burns fast and hot, with a sweet smoke.', t: 650, b: '40 min', f: 'Line fish', hue: 38 },
  { n: 'Sekelbos', d: 'Sickle bush from the Limpopo. Very hot, very clean. We save it for steak.', t: 900, b: '4 h', f: 'Sirloin', hue: 8 },
  { n: 'Oak offcuts', d: 'From a Paarl cooper. Gentle heat for vegetables and long, slow roasts.', t: 560, b: '2 h', f: 'Cauliflower', hue: 45 }
];
let woodI = 0;
function setWood(i) {
  woodI = i; const w = woods[i]; woodHue = w.hue;
  $$('.wood-tab').forEach((b, j) => b.classList.toggle('on', j === i));
  $('#woodName').textContent = w.n; $('#woodDesc').textContent = w.d; $('#woodFor').textContent = w.f; $('#woodBurn').textContent = w.b; $('#woodNow').textContent = w.n;
  gsap.to({ v: parseInt($('#woodTemp').textContent) || 0 }, { v: w.t, duration: 1, ease: 'power2.out', onUpdate() { $('#woodTemp').textContent = Math.round(this.targets()[0].v) + '°C' } });
}
woods.forEach((w, i) => { const b = document.createElement('button'); b.className = 'wood-tab';
  b.innerHTML = `<span class="serif">${w.n}</span><small>${w.t}°C</small>`; b.onclick = () => setWood(i); $('#woodTabs').appendChild(b); });
setWood(0);
(function flame() {
  const c = $('#flame'), x = c.getContext('2d'); let w, h, t = 0, burst = 0;
  const size = () => { w = c.width = c.offsetWidth; h = c.height = c.offsetHeight; }; size(); addEventListener('resize', size);
  c.parentElement.addEventListener('click', () => { burst = 1; setWood((woodI + 1) % woods.length); });
  let on = false; new IntersectionObserver(([en]) => { const was = on; on = en.isIntersecting; if (on && !was) requestAnimationFrame(loop); }).observe(c);
  function loop() {
    if (!on || document.hidden) { if (document.hidden) document.addEventListener('visibilitychange', () => requestAnimationFrame(loop), { once: true }); return; }
    t += .03; burst *= .96; x.fillStyle = 'rgba(11,8,6,.35)'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter';
    const heat = woods[woodI].t / 900;
    for (let i = 0; i < 44; i++) {
      const p = i / 44, bx = w * (.2 + p * .6), sway = Math.sin(t * 2 + i) * 18 * (1 + burst);
      const fh = h * (.25 + .35 * heat + burst * .2) * (0.5 + Math.abs(Math.sin(i * 1.7 + t)) * .5) * (1 - Math.abs(p - .5) * 1.2);
      const g = x.createRadialGradient(bx + sway, h * .82 - fh * .5, 2, bx, h * .82 - fh * .3, fh * .6);
      g.addColorStop(0, `hsla(${woodHue + 25},100%,70%,.18)`); g.addColorStop(.5, `hsla(${woodHue},100%,50%,.08)`); g.addColorStop(1, 'transparent');
      x.fillStyle = g; x.beginPath(); x.ellipse(bx + sway * .5, h * .82 - fh * .4, fh * .22, fh * .6, 0, 0, 7); x.fill();
    }
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#1a0f08'; x.fillRect(0, h * .84, w, h);
    for (let i = 0; i < 14; i++) { x.fillStyle = `hsla(${woodHue},90%,${30 + Math.sin(t * 3 + i) * 12}%,1)`; x.beginPath(); x.ellipse(w * (.18 + i * .05), h * .85, 26, 9, 0, 0, 7); x.fill(); }
    requestAnimationFrame(loop);
  }
})();

/* ---------- menu + tasting tray ---------- */
const menu = [
  { c: 'Small plates', n: 'Coal-baked bread', d: 'Cultured butter, smoked salt', p: 55, t: ['V'] },
  { c: 'Small plates', n: 'Ember-roasted beetroot', d: 'Labneh, pickled shallot, pumpkin seeds', p: 95, t: ['V', 'GF'] },
  { c: 'Small plates', n: 'Kalk Bay snoek croquettes', d: 'Apricot blatjang, charred lemon', p: 110, t: [] },
  { c: 'Small plates', n: 'Grilled West Coast mussels', d: 'Garlic, white wine butter', p: 125, t: ['GF'] },
  { c: 'From the fire', n: 'Karoo lamb rib', d: 'Slow-cooked over vine cuttings, mint salsa verde', p: 265, t: ['GF'] },
  { c: 'From the fire', n: 'Dry-aged sirloin, 300 g', d: 'Bone-marrow butter, ember onions', p: 320, t: ['GF'] },
  { c: 'From the fire', n: 'Whole line fish', d: "Today's catch, fynbos oil, sea herbs", p: 295, t: ['GF'] },
  { c: 'From the fire', n: 'Hearth-roasted cauliflower', d: 'Brown butter, almonds, raisins', p: 175, t: ['V', 'GF', 'N'] },
  { c: 'Sweet', n: 'Burnt honey malva', d: 'Buttermilk ice cream', p: 95, t: ['V'] },
  { c: 'Sweet', n: 'Smoked chocolate tart', d: 'Salted caramel, crème fraîche', p: 105, t: ['V', 'N'] },
  { c: 'Sweet', n: 'Grilled stone fruit', d: 'Rooibos syrup, mascarpone', p: 90, t: ['V', 'GF'] }
];
const courses = ['All', 'Small plates', 'From the fire', 'Sweet'], diets = { V: 'Vegetarian', GF: 'Gluten-free', NF: 'Nut-free' };
let course = 'All', diet = new Set(), tray = new Set();
courses.forEach(c => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = c; b.onclick = () => { course = c; renderMenu(true) }; $('#courses').appendChild(b); });
Object.entries(diets).forEach(([k, v]) => { const b = document.createElement('button'); b.className = 'chip diet'; b.dataset.k = k; b.textContent = v;
  b.onclick = () => { diet.has(k) ? diet.delete(k) : diet.add(k); renderMenu(true) }; $('#diets').appendChild(b); });
const fits = m => (course === 'All' || m.c === course) && [...diet].every(k => k === 'NF' ? !m.t.includes('N') : m.t.includes(k));
function renderMenu(anim) {
  $$('#courses .chip').forEach(b => b.classList.toggle('on', b.textContent === course));
  $$('#diets .chip').forEach(b => b.classList.toggle('on', diet.has(b.dataset.k)));
  const list = menu.map((m, i) => ({ ...m, i })).filter(fits);
  $('#menuGrid').innerHTML = list.length ? list.map((m, k) => `<div class="dish"><span class="num">${String(k + 1).padStart(2, '0')}</span>
    <div><h3>${m.n}<span class="tags">${m.t.filter(x => x !== 'N').map(x => `<i>${x}</i>`).join('')}${m.t.includes('N') ? '<i>NUTS</i>' : ''}</span></h3><p>${m.d}</p></div>
    <span class="price">${R(m.p)}</span><button class="add ${tray.has(m.i) ? 'in' : ''}" data-i="${m.i}" aria-label="Add ${m.n} to tasting tray">${tray.has(m.i) ? '✓' : '+'}</button></div>`).join('')
    : '<p class="empty">Nothing matches all of those filters. Try removing one.</p>';
  if (anim) gsap.from('#menuGrid .dish', { y: 24, opacity: 0, stagger: .04, duration: .5, ease: 'power3.out' });
}
$('#menuGrid').onclick = e => { const b = e.target.closest('.add'); if (!b) return; const i = +b.dataset.i; tray.has(i) ? tray.delete(i) : tray.add(i); renderMenu(); renderTray(); };
function pairing(items) {
  if (!items.length) return '';
  const fire = items.filter(m => m.c === 'From the fire').map(m => m.n);
  if (fire.some(n => /sirloin|lamb/i.test(n))) return 'Wine pairing: <b>Swartland Syrah</b> for the red meat (R95 a glass).';
  if (fire.some(n => /fish/i.test(n)) || items.some(m => /mussel|snoek/i.test(m.n))) return 'Wine pairing: <b>Elgin Sauvignon Blanc</b> for the seafood (R80 a glass).';
  if (items.every(m => m.c === 'Sweet')) return 'Pairing: <b>Cape Vintage port</b> or a rooibos espresso.';
  return 'Wine pairing: <b>Old-vine Chenin Blanc</b>, which goes with almost all of it (R85 a glass).';
}
function renderTray() {
  const items = [...tray].map(i => menu[i]);
  $('#trayN').textContent = items.length; $('#trayItems').textContent = items.map(m => m.n).join(' · ');
  $('#trayTot').textContent = R(items.reduce((s, m) => s + m.p, 0)); $('#trayPair').innerHTML = pairing(items);
  $('#tray').classList.toggle('show', items.length > 0);
}
$('#trayClear').onclick = () => { tray.clear(); renderMenu(); renderTray(); };
renderMenu();

/* ---------- booking ---------- */
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const TIMES = ['18:00', '19:00', '20:00', '21:00'];
let bDate = null, bTime = null, guests = 2, picked = new Set();
const takenSeats = (d, t) => { const set = new Set(); let h = hash(d + t); const n = h % 9; for (let i = 0; set.size < n && i < 40; i++) { h = Math.imul(h ^ i, 2654435761) >>> 0; set.add(h % 12); } return set; };
const fmtDate = d => d.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' });
const dates = [...Array(14)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
dates.forEach((d, i) => {
  const b = document.createElement('button'); b.className = 'date'; const closed = d.getDay() === 0 || d.getDay() === 1;
  b.disabled = closed; b.innerHTML = `<small>${d.toLocaleDateString('en-ZA', { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-ZA', { month: 'short' })}</small>`;
  b.onclick = () => { bDate = d; bTime = null; picked.clear(); renderBooking(); }; b.dataset.i = i; $('#dates').appendChild(b);
});
bDate = dates.find(d => d.getDay() > 1);
const key = d => d.toISOString().slice(0, 10);
const freeCount = (d, t) => 12 - takenSeats(key(d), t).size;
$('#seatsTonight').textContent = (dates[0].getDay() > 1) ? TIMES.reduce((s, t) => Math.max(s, freeCount(dates[0], t)), 0) : 'Closed';
$('#gMinus').onclick = () => { guests = Math.max(1, guests - 1); trimPicked(); renderBooking(); };
$('#gPlus').onclick = () => { guests = Math.min(6, guests + 1); renderBooking(); };
function trimPicked() { while (picked.size > guests) picked.delete([...picked].pop()); }
function renderBooking() {
  $$('.date').forEach(b => b.classList.toggle('on', bDate && +b.dataset.i === dates.findIndex(d => +d === +bDate)));
  $('#gCount').textContent = guests;
  $('#times').innerHTML = TIMES.map(t => { const f = freeCount(bDate, t); return `<button class="time ${bTime === t ? 'on' : ''}" data-t="${t}" ${f < guests ? 'disabled' : ''}>${t}<small>${f} free</small></button>`; }).join('');
  if (!bTime || freeCount(bDate, bTime) < guests) { bTime = TIMES.find(t => freeCount(bDate, t) >= guests) || null; if (bTime) $(`.time[data-t="${bTime}"]`)?.classList.add('on'); }
  drawSeats();
}
$('#times').onclick = e => { const b = e.target.closest('.time'); if (!b || b.disabled) return; bTime = b.dataset.t; picked.clear(); renderBooking(); };
function drawSeats() {
  const svg = $('#seatSvg'), taken = bTime ? takenSeats(key(bDate), bTime) : new Set(Array.from({ length: 12 }, (_, i) => i));
  const css = getComputedStyle(document.documentElement), ember = css.getPropertyValue('--ember').trim(), fg = css.getPropertyValue('--fg').trim(), muted = css.getPropertyValue('--muted').trim();
  let out = `<defs><radialGradient id="hg"><stop offset="0" stop-color="#ffcf7a"/><stop offset=".5" stop-color="${ember}"/><stop offset="1" stop-color="${ember}" stop-opacity="0"/></radialGradient></defs>
    <path d="M60 250 A190 190 0 0 1 440 250" fill="none" stroke="${muted}" stroke-opacity=".5" stroke-width="34" stroke-linecap="round"/>
    <circle cx="250" cy="250" r="70" fill="url(#hg)"><animate attributeName="r" values="64;74;64" dur="3s" repeatCount="indefinite"/></circle>
    <text x="250" y="300" text-anchor="middle" font-family="Karla" font-size="12" letter-spacing="3" fill="${muted}">THE HEARTH</text>`;
  for (let i = 0; i < 12; i++) {
    const a = Math.PI + (i + .5) / 12 * Math.PI, sx = 250 + Math.cos(a) * 232, sy = 250 + Math.sin(a) * 232;
    const isT = taken.has(i), isP = picked.has(i);
    out += `<g class="seat" data-s="${i}" role="button" aria-label="Seat ${i + 1}${isT ? ' taken' : ''}"><circle cx="${sx}" cy="${sy}" r="17" fill="${isP ? ember : isT ? muted : 'transparent'}" fill-opacity="${isT && !isP ? .3 : 1}" stroke="${isP ? ember : muted}" stroke-width="1.5"/>
      <text x="${sx}" y="${sy + 4}" text-anchor="middle" font-family="Karla" font-size="11" fill="${isP ? '#fff' : fg}" opacity="${isT ? .4 : 1}">${i + 1}</text></g>`;
  }
  svg.innerHTML = out;
  $('#seatHint').textContent = bTime ? `${picked.size} of ${guests} seats chosen` : 'No time free for this group';
}
$('#seatSvg').onclick = e => {
  const g = e.target.closest('.seat'); if (!g || !bTime) return; const i = +g.dataset.s;
  if (takenSeats(key(bDate), bTime).has(i)) return;
  if (picked.has(i)) picked.delete(i); else { if (picked.size >= guests) picked.delete([...picked][0]); picked.add(i); }
  drawSeats(); gsap.fromTo(`.seat[data-s="${i}"] circle`, { scale: .6, transformOrigin: 'center' }, { scale: 1, duration: .4, ease: 'back.out(3)' });
};
$('#bookForm').onsubmit = e => {
  e.preventDefault();
  if (!bTime) return $('#bNote').textContent = 'There is no time free for that group size on this night. Try another night.';
  if (picked.size !== guests) return $('#bNote').textContent = `Please choose ${guests} seat${guests > 1 ? 's' : ''} on the counter (${picked.size} chosen).`;
  const name = $('#bName').value.trim();
  $('#tWhen').textContent = `${fmtDate(bDate)}, ${bTime}`;
  $('#tWho').textContent = `${name} · ${guests} guest${guests > 1 ? 's' : ''} · seat${guests > 1 ? 's' : ''} ${[...picked].map(s => s + 1).sort((a, b) => a - b).join(', ')}${tray.size ? ` · tasting tray of ${tray.size} saved` : ''}`;
  $('#tRef').textContent = 'Ref ES-' + (hash(name + bTime + key(bDate)) % 90000 + 10000) + ' · demo only, nothing was sent';
  $('#bookForm').style.display = 'none'; $('#ticket').style.display = 'block';
  gsap.from('#ticket', { y: 40, rotation: -3, opacity: 0, duration: .8, ease: 'back.out(1.6)' });
};
renderBooking();

/* ---------- chat: Ask Ash ---------- */
const panel = $('#chatPanel'), msgs = $('#msgs');
function openChat(v) { panel.classList.toggle('open', v); panel.setAttribute('aria-hidden', !v); $('#chatBtn').setAttribute('aria-expanded', v); if (v) setTimeout(() => $('#chatIn').focus(), 200); }
$('#chatBtn').onclick = () => openChat(!panel.classList.contains('open'));
$('#chatClose').onclick = () => openChat(false);
addEventListener('keydown', e => { if (e.key === 'Escape') openChat(false); });
function bubble(text, who, link) {
  const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text;
  if (link) { const a = document.createElement('a'); a.href = link.href; a.textContent = link.label + ' →'; a.onclick = () => openChat(false); d.append(document.createElement('br'), a); }
  msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; gsap.from(d, { y: 10, opacity: 0, duration: .3 });
}
function chips(list) { const row = document.createElement('div'); row.className = 'quick'; list.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => send(t); row.appendChild(b); }); msgs.appendChild(row); msgs.scrollTop = msgs.scrollHeight; }
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
function answer(raw) {
  const q = raw.toLowerCase();
  const num = (q.match(/\b(\d{1,2})\b/) || [])[1] || ({ one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 })[(q.match(/\b(one|two|three|four|five|six)\b/) || [])[1]];
  const day = DAYS.find(d => q.includes(d)) || (q.includes('tonight') || q.includes('today') ? 'today' : q.includes('tomorrow') ? 'tomorrow' : null);
  if (/\b(book|reserv|table|seat)/.test(q)) {
    if (num) { guests = Math.min(6, Math.max(1, +num)); }
    if (day) {
      let target = day === 'today' ? dates[0] : day === 'tomorrow' ? dates[1] : dates.find(d => DAYS[d.getDay()] === day);
      if (target && (target.getDay() === 0 || target.getDay() === 1)) return { t: `We're closed on ${DAYS[target.getDay()]}s, sorry. We open Tuesday to Saturday. Shall I look at Tuesday instead?`, f: ['Book Tuesday', 'What are your hours?'] };
      if (target) bDate = target;
    }
    bTime = null; picked.clear(); renderBooking();
    if (+num > 6) return { t: 'For more than six guests we plan the evening with you by phone. Call us on 021 000 0000, or leave your number in the booking form and we\'ll call you.', l: { href: '#book', label: 'Open booking' } };
    const best = TIMES.filter(t => freeCount(bDate, t) >= guests);
    return { t: best.length ? `I've set up the booking for ${guests} guest${guests > 1 ? 's' : ''} on ${fmtDate(bDate)}. Free times: ${best.join(', ')}. Pick your seats on the counter map to finish.` : `${fmtDate(bDate)} is full for ${guests}. Try another night.`, l: { href: '#book', label: 'Choose seats' }, f: ['Is there parking?', 'Do you cater for vegetarians?'] };
  }
  if (/vegetarian|vegan|meat.?free|plant/.test(q)) { course = 'All'; diet = new Set(['V']); renderMenu(true);
    const v = menu.filter(m => m.t.includes('V')); return { t: `Yes. Vegetarian dishes tonight:\n${v.map(m => `• ${m.n} (${R(m.p)})`).join('\n')}\nI've filtered the menu for you. For vegan options, tell us when you book and the kitchen will adapt.`, l: { href: '#menu', label: 'See filtered menu' } }; }
  if (/gluten|coeliac|celiac/.test(q)) { course = 'All'; diet = new Set(['GF']); renderMenu(true); const g = menu.filter(m => m.t.includes('GF'));
    return { t: `${g.length} dishes are gluten-free: ${g.map(m => m.n).join(', ')}. Our kitchen handles flour, so please tell your server if you're coeliac.`, l: { href: '#menu', label: 'See filtered menu' } }; }
  if (/nut.?free/.test(q)) { course = 'All'; diet = new Set(['NF']); renderMenu(true); return { t: 'Done: the menu now shows only nut-free dishes.', l: { href: '#menu', label: 'See menu' } }; }
  if (/nut|allerg/.test(q)) return { t: 'The cauliflower and the chocolate tart contain nuts. For any allergy, tell us when you book and again at the counter: we cook everything to order, but we can\'t promise a kitchen completely free of allergens.', f: ['Show nut-free dishes'] };
  if (/hour|open|close|time|when/.test(q)) return { t: 'Dinner is Tuesday to Saturday, 18:00 to 22:30 (last seating 21:00). Saturday lunch is from 12:30. We\'re closed Sunday and Monday.', f: ['Book for Friday', 'Where are you?'] };
  if (/where|address|location|park|find you/.test(q)) return { t: 'We\'re on Bree Street in the Cape Town city centre. There\'s paid street parking, and a secure garage two blocks away on Strand Street. Most guests come by e-hailing taxi.', f: ['What are your hours?'] };
  if (/price|cost|expensive|budget|spend/.test(q)) { const avg = menu.filter(m => m.c === 'From the fire').reduce((s, m) => s + m.p, 0) / 4;
    return { t: `Small plates are R55 to R125, mains from the fire average ${R(Math.round(avg))}, and desserts are around R95. Most guests spend R450 to R600 a head before wine.` }; }
  if (/wine|drink|cork|byo/.test(q)) return { t: 'We pour small-producer Cape wines by the glass. Corkage is R80 a bottle, one bottle per table. Build a tasting tray and I\'ll suggest a pairing.', l: { href: '#menu', label: 'Build a tasting tray' } };
  if (/kid|child|baby/.test(q)) return { t: 'Children are welcome at Saturday lunch. Evenings at the counter are best for ages 12 and up, because the seats are high stools next to the fire.' };
  if (/dress|wear/.test(q)) return { t: 'No dress code. It gets warm by the hearth, so dress in layers.' };
  if (/voucher|gift/.test(q)) return { t: 'Gift vouchers come in R500, R1 000 and "dinner for two". Ask at the counter or call us. (In this demo they can\'t be bought online.)' };
  if (/menu|dish|eat|food|special/.test(q)) { const f = menu.filter(m => m.c === 'From the fire'); return { t: `From the fire tonight:\n${f.map(m => `• ${m.n}, ${R(m.p)}`).join('\n')}\nWant only vegetarian or gluten-free dishes?`, f: ['Vegetarian options', 'Gluten-free options'], l: { href: '#menu', label: 'Full menu' } }; }
  if (/wood|fire|rooikrans|smoke/.test(q)) return { t: `Tonight's fire is ${woods[woodI].n}: ${woods[woodI].d.toLowerCase()} You can try the others in the fire section.`, l: { href: '#story', label: 'See the woods' } };
  if (/hi|hello|hey|howzit|molo|sawubona/.test(q)) return { t: 'Howzit! I\'m Ash. I can book you a seat, filter the menu for your diet, or tell you about the fire.', f: ['Book for two on Friday', 'Vegetarian options', 'What are your hours?'] };
  if (/thank/.test(q)) return { t: 'Pleasure. See you at the counter.' };
  return { t: 'I\'m not sure about that one. I can help with bookings, the menu, dietary needs, hours and directions. For anything else, call 021 000 0000.', f: ['Book a table', 'Show the menu', 'Where are you?'] };
}
function send(text) {
  text = text.trim(); if (!text) return; bubble(text, 'me'); $('#chatIn').value = '';
  const ty = document.createElement('div'); ty.className = 'msg bot typing'; ty.innerHTML = '<span></span><span></span><span></span>'; msgs.appendChild(ty); msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => { ty.remove(); const a = answer(text); bubble(a.t, 'bot', a.l); if (a.f) chips(a.f); }, Math.min(1100, 400 + text.length * 15));
}
$('#compose').onsubmit = e => { e.preventDefault(); send($('#chatIn').value); };
bubble("Evening! I'm Ash, your host. Ask me anything about the menu, a booking or the fire.", 'bot');
chips(['Book for two on Friday', 'Vegetarian options', 'Is there parking?']);

/* ---------- motion ---------- */
const header = $('#hdr');
ScrollTrigger.create({ start: 80, onUpdate: s => header.classList.toggle('solid', s.scroll() > 80) });

function intro() {
  const split = new SplitText('#heroTitle .ln', { type: 'chars' });
  const tl = gsap.timeline();
  tl.to('#loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' })
    .from('#heroBg', { scale: 1.25, duration: 2, ease: 'expo.out' }, '-=.7')
    .from(split.chars, { yPercent: 110, rotate: 8, stagger: .035, duration: 1.1, ease: 'expo.out' }, '-=1.6')
    .from('.hero-row > *, .stats', { y: 30, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out' }, '-=.9')
    .from('header', { y: -30, opacity: 0, duration: .6 }, '-=.6')
    .set('#loader', { display: 'none' });
}
if (reduce) { $('#loader').style.display = 'none'; }
else {
  const o = { v: 0 };
  gsap.to(o, { v: 100, duration: 1.8, ease: 'power2.inOut', onUpdate: () => { $('#count').textContent = String(Math.round(o.v)).padStart(3, '0'); $('#lbar').style.width = o.v + '%'; }, onComplete: intro });

  gsap.to('#heroBg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

  // manifesto: words light up as you scroll
  const words = new SplitText('#manifesto', { type: 'words', wordsClass: 'word' });
  gsap.to(words.words, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  $$('h2').forEach(h => { const s = new SplitText(h, { type: 'lines', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 100, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }); });

  // horizontal pinned gallery
  const track = $('#htrack');
  const dist = () => track.scrollWidth - innerWidth;
  const hz = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#gallery', pin: true, scrub: 1, end: () => '+=' + dist(), invalidateOnRefresh: true, onUpdate: s => $('#hprog').style.width = s.progress * 100 + '%' } });
  $$('.hcard img').forEach(img => gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: hz, start: 'left right', end: 'right left', scrub: true } }));

  gsap.from('.flame-card', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.flame-card', start: 'top 80%' } });
  gsap.from('.seatmap', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.seatmap', start: 'top 85%' } });
  gsap.from('.foot-big', { xPercent: -20, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
