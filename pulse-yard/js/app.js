gsap.registerPlugin(ScrollTrigger);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = n => 'R' + Math.round(n).toLocaleString('en-ZA');

let lenis = null;
if (!reduce) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const goTo = sel => { const t = $(sel); if (!t) return; lenis ? lenis.scrollTo(t, { offset: -40, duration: 1.4 }) : t.scrollIntoView({ behavior: 'smooth' }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { e.preventDefault(); goTo(a.getAttribute('href')); } });

/* ---------- scramble nav ---------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/<>';
$$('[data-scr]').forEach(el => { const orig = el.textContent; el.addEventListener('mouseenter', () => { let f = 0; const id = setInterval(() => {
  el.textContent = orig.split('').map((c, i) => i < f / 2 ? orig[i] : GLYPHS[Math.random() * GLYPHS.length | 0]).join(''); if (++f > orig.length * 2) { clearInterval(id); el.textContent = orig; } }, 28); }); });

const onScreen = (el, cb) => { if (!el) return; new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: '100px' }).observe(el); };
/* ---------- text pressure hero (adapted from React Bits TextPressure) ---------- */
(function pressure() {
  const h = $('#press'); h.innerHTML = h.textContent.split('').map(c => `<span>${c}</span>`).join('');
  const spans = $$('#press span'); const m = { x: innerWidth / 2, y: innerHeight * .7 }, c = { ...m };
  // same effect; it now measures every letter first and then restyles them (no layout thrash), skips frames where
  // nothing moved, and stops while the hero is off screen
  let dirty = true, vis = true, lastSY = scrollY;
  addEventListener('pointermove', e => { m.x = e.clientX; m.y = e.clientY; dirty = true; });
  addEventListener('resize', () => dirty = true);
  onScreen(h, v => { vis = v; if (v) dirty = true; });
  const prev = spans.map(() => '');
  (function loop() {
    requestAnimationFrame(loop);
    if (!vis) return;
    if (scrollY !== lastSY) { lastSY = scrollY; dirty = true; }
    const moving = Math.abs(m.x - c.x) > .3 || Math.abs(m.y - c.y) > .3;
    if (!moving && !dirty) return;
    dirty = false;
    c.x += (m.x - c.x) / 12; c.y += (m.y - c.y) / 12;
    const maxD = h.getBoundingClientRect().width / 2;
    const rs = spans.map(s => s.getBoundingClientRect());
    spans.forEach((s, i) => { const r = rs[i], d = Math.hypot(c.x - (r.left + r.width / 2), c.y - (r.top + r.height / 2));
      const k = Math.max(0, 1 - d / maxD), wdth = 25 + k * 126, wght = 200 + k * 800;
      const fv = `"wdth" ${wdth.toFixed(0)},"wght" ${wght.toFixed(0)}`, col = k > .75 ? 'var(--lime)' : '';
      if (prev[i] !== fv + col) { prev[i] = fv + col; s.style.fontVariationSettings = fv; s.style.color = col; } });
  })();
})();

/* ---------- velocity marquee (adapted from React Bits ScrollVelocity) ---------- */
const words = ['Barbell club', 'Engine', 'Restore', 'Open gym', 'Coached', 'No mirrors'];
$$('.vel-row').forEach(r => { const chunk = words.map(w => `<span>${w}</span><span class="star">✦</span>`).join(''); r.innerHTML = chunk.repeat(4); });
let vx = [0, 0], vel = 0;
// row widths are measured once (and on resize) instead of every frame, and the rows only move while on screen
const velRows = $$('.vel-row'); let halves = velRows.map(r => r.scrollWidth / 2), velVis = true;
addEventListener('resize', () => halves = velRows.map(r => r.scrollWidth / 2));
document.fonts && document.fonts.ready.then(() => halves = velRows.map(r => r.scrollWidth / 2));
onScreen(velRows[0] && velRows[0].parentElement, v => velVis = v);
gsap.ticker.add(() => {
  if (!velVis) return;
  const v = lenis ? lenis.velocity : 0; vel += (v - vel) * .1;
  velRows.forEach((r, i) => { const dir = +r.dataset.dir, half = halves[i];
    vx[i] += dir * (1.2 + Math.abs(vel) * .5) * (vel < -.1 ? -1 : 1);
    const x = ((vx[i] % half) + half) % half; r.style.transform = `translateX(${-x}px) skewX(${gsap.utils.clamp(-12, 12, -vel * .6)}deg)`; });
});

/* ---------- live count ---------- */
const now = new Date(), hourNow = now.getHours(), dayNow = (now.getDay() + 6) % 7; // 0 = Monday
const busyData = (d, h) => { if (d === 6 || h < 5 || h > 20) return 0; const am = Math.exp(-((h - 6.5) ** 2) / 1.6) * 85, pm = Math.exp(-((h - 17.8) ** 2) / 2.2) * 95, lunch = Math.exp(-((h - 12.5) ** 2) / 1) * 40;
  return Math.round(Math.min(100, (d === 5 ? 0.6 : 1) * (am + pm + lunch) + 8 + ((d * 7 + h * 3) % 9))); };
const liveTarget = Math.round(busyData(dayNow, hourNow) * .42);
ScrollTrigger.create({ trigger: '#hero', start: 'top 80%', once: true, onEnter: () => gsap.to({ v: 0 }, { v: liveTarget, duration: 2.2, ease: 'power3.out', onUpdate() { $('#liveCount').textContent = Math.round(this.targets()[0].v) } }) });

/* ---------- busyness chart ---------- */
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], HRS = [...Array(16)].map((_, i) => i + 5);
let bDay = dayNow;
DAYS.forEach((d, i) => { const b = document.createElement('button'); b.className = 'tab'; b.textContent = d; b.onclick = () => { bDay = i; drawChart(); }; $('#dayTabs').appendChild(b); });
$('#hours').innerHTML = HRS.map(h => `<span>${h % 3 === 2 ? String(h).padStart(2, '0') : ''}</span>`).join('');
function label(v) { return v === 0 ? 'Closed' : v < 30 ? 'Quiet' : v < 60 ? 'Steady' : v < 85 ? 'Busy' : 'Packed'; }
function drawChart() {
  $$('#dayTabs .tab').forEach((b, i) => b.classList.toggle('on', i === bDay));
  const vals = HRS.map(h => busyData(bDay, h));
  $$('#chart .bar').forEach(b => b.remove());
  HRS.forEach((h, i) => { const b = document.createElement('div'); b.className = 'bar' + (bDay === dayNow && h === hourNow ? ' now' : ''); b.dataset.h = h; b.dataset.v = vals[i];
    $('#chart').appendChild(b); gsap.fromTo(b, { height: 4 }, { height: Math.max(4, vals[i] * 2.7), duration: .8, delay: i * .02, ease: 'expo.out' }); });
  if (vals.every(v => v === 0)) { $('#verdict').innerHTML = `${DAYS[bDay]}: we're closed. Rest day.`; return; }
  const open = HRS.map((h, i) => ({ h, v: vals[i] })).filter(o => o.v > 0), q = open.reduce((a, b) => b.v < a.v ? b : a), p = open.reduce((a, b) => b.v > a.v ? b : a);
  $('#verdict').innerHTML = `${DAYS[bDay]}: quietest at <span class="lime">${String(q.h).padStart(2, '0')}:00</span>, busiest at ${String(p.h).padStart(2, '0')}:00.`;
}
const tip = $('#tip');
$('#chart').addEventListener('pointermove', e => { const b = e.target.closest('.bar'); if (!b) { tip.style.opacity = 0; return; }
  const r = b.getBoundingClientRect(), cr = $('#chart').getBoundingClientRect();
  tip.textContent = `${String(b.dataset.h).padStart(2, '0')}:00 · ${label(+b.dataset.v)} (${b.dataset.v}%)`; tip.style.left = (r.left - cr.left + r.width / 2) + 'px'; tip.style.top = (r.top - cr.top) + 'px'; tip.style.opacity = 1; });
$('#chart').addEventListener('pointerleave', () => tip.style.opacity = 0);
drawChart();

/* ---------- plate loader ---------- */
const PLATES = [[25, '#e8322b', 88], [20, '#2a5bd7', 88], [15, '#f2c014', 80], [10, '#2f9e44', 70], [5, '#f1f1f1', 52], [2.5, '#d22', 40], [1.25, '#bbb', 34]];
$('#legendp').innerHTML = PLATES.map(p => `<span><i style="background:${p[1]}"></i>${p[0]} kg</span>`).join('');
function platesFor(kg) { let side = Math.max(0, (kg - 20) / 2); const out = []; for (const p of PLATES) while (side >= p[0] - 1e-9) { out.push(p); side -= p[0]; } return { out, left: side }; }
function loadBar(kg) {
  kg = Math.round(kg / 2.5) * 2.5; $('#kg').value = kg; $('#kgOut').textContent = kg;
  const { out, left } = platesFor(kg);
  const html = out.map(p => `<div class="plate" style="background:${p[1]};height:${p[2] * 2}px"></div>`).join('') + '<div class="collar"></div>';
  $('#sideL').innerHTML = html; $('#sideR').innerHTML = html;
  gsap.from('.side .plate', { scaleY: 0, duration: .45, stagger: .03, ease: 'back.out(2)' });
  $('#perSide').textContent = kg <= 20 ? 'Empty bar: 20 kg' : `Per side: ${out.map(p => p[0]).join(' + ')} kg${left > 0 ? ` (${left} kg can't be loaded)` : ''}`;
}
$('#kg').oninput = e => loadBar(+e.target.value);
function orm() {
  const w = +$('#ormW').value, r = Math.min(12, Math.max(1, +$('#ormR').value)); const max = r === 1 ? w : w * (1 + r / 30);
  $('#ormOut').textContent = max ? Math.round(max) + ' kg' : '–';
  $('#pct').innerHTML = [60, 70, 80, 85, 90].map(p => `<button data-kg="${max * p / 100}"><b>${Math.round(max * p / 100 / 2.5) * 2.5}</b><small>${p}%</small></button>`).join('');
  return max;
}
$('#ormW').oninput = orm; $('#ormR').oninput = orm; $('#pct').onclick = e => { const b = e.target.closest('button'); if (b) loadBar(+b.dataset.kg); };
orm(); loadBar(100);

/* ---------- quiz ---------- */
const Q = [
  { q: 'What do you want most?', o: [['Get properly strong', 's'], ['Get fit and lose fat', 'c'], ['Stop hurting, move better', 'm']] },
  { q: 'How often can you come?', o: [['Twice a week', 2], ['Three or four times', 4], ['Most days', 6]] },
  { q: 'Have you lifted a barbell before?', o: [['Never', 0], ['A bit', 1], ['Yes, regularly', 2]] }
];
let qi = 0, ans = [];
function drawQuiz() {
  const box = $('#qbox');
  if (qi < Q.length) {
    box.innerHTML = `<div class="qprog">${Q.map((_, i) => `<i class="${i <= qi ? 'on' : ''}"></i>`).join('')}</div><p class="mono" style="color:var(--grey);margin-bottom:.6rem">Question ${qi + 1} of ${Q.length}</p>
      <p class="qq">${Q[qi].q}</p><div class="opts">${Q[qi].o.map((o, i) => `<button class="opt" data-i="${i}">${o[0]}<span>0${i + 1}</span></button>`).join('')}</div>`;
  } else {
    const prog = { s: ['Barbell Club', 'Three coached strength sessions a week, eight-week blocks.'], c: ['Engine', 'Conditioning circuits that are kind to beginners and hard on everyone.'], m: ['Restore', 'Mobility and breathing work, plus light strength once you feel ready.'] }[ans[0]];
    const plan = ans[1] <= 2 ? 'Twice a week, R850 / mo' : 'Unlimited, R1 250 / mo';
    const extra = ans[2] === 0 && ans[0] === 's' ? ' Start with two technique sessions before your first block.' : '';
    box.innerHTML = `<div class="result"><p class="mono" style="color:var(--grey)">Your match</p><h3>${prog[0]}</h3><p style="margin:1rem 0;font-size:1.1rem">${prog[1]}${extra}</p>
      <p class="mono">Suggested plan → <span class="lime">${plan}</span></p><div style="display:flex;gap:.6rem;margin-top:2rem;flex-wrap:wrap"><a class="mag" style="background:var(--lime);color:var(--ink)" href="#timetable">See ${prog[0]} classes</a><button class="mag" style="background:none;border:1px solid var(--ink-3)" id="redo">Start again</button></div></div>`;
    $('#redo').onclick = () => { qi = 0; ans = []; drawQuiz(); };
    ttType = { s: 'strength', c: 'cardio', m: 'mobility' }[ans[0]]; drawTT();
  }
  gsap.from('#qbox > *', { y: 30, opacity: 0, stagger: .06, duration: .5, ease: 'power3.out' });
}
$('#qbox').addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b) return; ans.push(Q[qi].o[+b.dataset.i][1]); qi++; drawQuiz(); });
drawQuiz();

/* ---------- timetable ---------- */
const CL = [
  [0, '05:30', 'Barbell Club', 'strength', 'Thabo', 7], [0, '18:00', 'Engine', 'cardio', 'Naledi', 2], [0, '19:00', 'Restore', 'mobility', 'Lerato', 4],
  [1, '06:00', 'Restore', 'mobility', 'Lerato', 3], [1, '17:30', 'Barbell Club', 'strength', 'Thabo', 9], [1, '18:30', 'Engine', 'cardio', 'Sipho', 6],
  [2, '05:30', 'Engine', 'cardio', 'Naledi', 5], [2, '12:15', 'Engine', 'cardio', 'Sipho', 1], [2, '19:00', 'Restore', 'mobility', 'Lerato', 2],
  [3, '06:00', 'Barbell Club', 'strength', 'Thabo', 4], [3, '18:00', 'Engine', 'cardio', 'Naledi', 10], [4, '06:00', 'Engine', 'cardio', 'Sipho', 3],
  [4, '17:00', 'Restore', 'mobility', 'Lerato', 5], [5, '08:00', 'Barbell Club', 'strength', 'Thabo', 8], [5, '09:30', 'Engine', 'cardio', 'Naledi', 6]
].map(([d, t, n, k, c, taken]) => ({ d, t, n, k, c, taken, cap: 10, mine: false, wait: false }));
let ttDay = Math.min(dayNow, 5), ttType = 'all';
['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((d, i) => { const b = document.createElement('button'); b.className = 'tab'; b.textContent = d; b.onclick = () => { ttDay = i; drawTT(true); }; $('#ttDays').appendChild(b); });
[['all', 'All'], ['strength', 'Strength'], ['cardio', 'Conditioning'], ['mobility', 'Mobility']].forEach(([k, v]) => { const b = document.createElement('button'); b.className = 'tab'; b.dataset.k = k; b.textContent = v; b.onclick = () => { ttType = k; drawTT(true); }; $('#ttType').appendChild(b); });
function drawTT(anim) {
  $$('#ttDays .tab').forEach((b, i) => b.classList.toggle('on', i === ttDay)); $$('#ttType .tab').forEach(b => b.classList.toggle('on', b.dataset.k === ttType));
  const list = CL.map((c, i) => ({ ...c, i })).filter(c => c.d === ttDay && (ttType === 'all' || c.k === ttType));
  $('#tt').innerHTML = list.length ? list.map(c => { const left = c.cap - c.taken, cls = { strength: 't-s', cardio: 't-c', mobility: 't-m' }[c.k];
    return `<article class="cls"><div class="top"><span class="time">${c.t}</span><span class="tag ${cls}">${c.n}</span></div>
      <div class="cap"><i style="width:${c.taken / c.cap * 100}%"></i></div>
      <div class="row"><span>Coach ${c.c}</span><span>${left > 0 ? left + ' of 10 spots left' : 'Full'}</span></div>
      <button class="bk ${c.mine ? 'done' : c.wait ? 'wait' : ''}" data-i="${c.i}">${c.mine ? 'Booked ✓ (tap to cancel)' : c.wait ? 'On waitlist ✓' : left > 0 ? 'Book spot' : 'Join waitlist'}</button></article>`; }).join('')
    : '<p class="lead">No classes of that type on this day. Try another day.</p>';
  if (anim) gsap.from('.cls', { y: 30, opacity: 0, stagger: .05, duration: .5, ease: 'power3.out' });
}
$('#tt').onclick = e => { const b = e.target.closest('.bk'); if (!b) return; const c = CL[+b.dataset.i];
  if (c.mine) { c.mine = false; c.taken--; } else if (c.wait) c.wait = false; else if (c.taken < c.cap) { c.mine = true; c.taken++; } else c.wait = true; drawTT(); };
drawTT();

/* ---------- billing toggle ---------- */
let yearly = false;
function billing() {
  $$('#billing button').forEach(b => b.classList.toggle('on', (b.dataset.b === 'y') === yearly));
  const on = $('#billing button.on'); $('#knob').style.width = on.offsetWidth + 'px'; $('#knob').style.transform = `translateX(${on.offsetLeft - 4}px)`;
  $$('[data-m]').forEach(s => { const base = +s.dataset.m, target = yearly ? base * .85 : base; gsap.to({ v: parseFloat(s.textContent.replace(/[^\d]/g, '')) }, { v: target, duration: .6, ease: 'power2.out', onUpdate() { s.textContent = R(this.targets()[0].v) } }); });
}
$('#billing').onclick = e => { const b = e.target.closest('button'); if (!b) return; yearly = b.dataset.b === 'y'; billing(); };
addEventListener('load', billing); addEventListener('resize', billing);

/* ---------- magnetic buttons (adapted from React Bits Magnet) ---------- */
$$('.mag, .coach-btn').forEach(el => { const xt = gsap.quickTo(el, 'x', { duration: .5, ease: 'elastic.out(1,.4)' }), yt = gsap.quickTo(el, 'y', { duration: .5, ease: 'elastic.out(1,.4)' });
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * .3); yt((e.clientY - r.top - r.height / 2) * .3); });
  el.addEventListener('pointerleave', () => { xt(0); yt(0); }); });

/* ---------- Coach Pulse: chat + "Hey Coach" voice ---------- */
const panel = $('#cpanel'), cm = $('#cmsgs');
function openC(v) { panel.classList.toggle('open', v); panel.setAttribute('aria-hidden', !v); $('#cbtn').setAttribute('aria-expanded', v); if (v) setTimeout(() => $('#cin').focus(), 250); }
$('#cbtn').onclick = () => openC(!panel.classList.contains('open')); $('#cclose').onclick = () => openC(false);
addEventListener('keydown', e => { if (e.key === 'Escape') openC(false); });
function say(t, who, link) { const d = document.createElement('div'); d.className = 'm ' + who; d.textContent = t;
  if (link) { const a = document.createElement('a'); a.href = link.href; a.textContent = link.label + ' →'; a.onclick = () => openC(false); d.append(document.createElement('br'), a); }
  cm.appendChild(d); cm.scrollTop = cm.scrollHeight; gsap.from(d, { y: 10, opacity: 0, duration: .3 }); }
function quick(list) { const r = document.createElement('div'); r.className = 'qk'; list.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => send(t); r.appendChild(b); }); cm.appendChild(r); cm.scrollTop = cm.scrollHeight; }
const FULLDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
function reply(raw) {
  const q = raw.toLowerCase(); const n = parseFloat((q.match(/(\d+(?:[.,]\d+)?)/) || [])[1]?.replace(',', '.'));
  let d = FULLDAYS.findIndex(x => q.includes(x)); if (q.includes('today')) d = dayNow; if (q.includes('tomorrow')) d = (dayNow + 1) % 7;
  if (/plate|load|bar/.test(q) && n) { loadBar(n); const { out } = platesFor(n); return { t: n <= 20 ? 'That\'s just the empty bar: 20 kg.' : `For ${Math.round(n / 2.5) * 2.5} kg, put ${out.map(p => p[0]).join(' + ')} kg on each side. I've loaded it on the plate maths bar.`, l: { href: '#tools', label: 'See the bar' } }; }
  if (/(1rm|one rep|max)/.test(q) && n) { const reps = parseInt((q.match(/(\d+)\s*(reps?|x|times)/) || [])[1]) || 1; const w = parseFloat(q.match(/(\d+(?:\.\d+)?)\s*(kg|kilo)/)?.[1] || n);
    $('#ormW').value = w; $('#ormR').value = reps; const m = orm(); return { t: `${w} kg for ${reps} rep${reps > 1 ? 's' : ''} works out to an estimated max of about ${Math.round(m)} kg. Your 80% working weight is ${Math.round(m * .8 / 2.5) * 2.5} kg.`, l: { href: '#tools', label: 'Open plate maths' } }; }
  if (/quiet|busy|empty|crowd|packed/.test(q)) { const dd = d >= 0 ? d : dayNow; bDay = dd; drawChart(); if (dd === 6) return { t: 'We\'re closed on Sundays.' };
    const open = HRS.map(h => ({ h, v: busyData(dd, h) })).filter(o => o.v > 0), lo = open.reduce((a, b) => b.v < a.v ? b : a);
    return { t: `On ${DAYS[dd]} the quietest hour is ${String(lo.h).padStart(2, '0')}:00. The rush is 17:00–19:00 on weekdays.`, l: { href: '#busy', label: 'See the chart' } }; }
  if (/book|class|timetable|schedule|session/.test(q)) { const dd = d >= 0 ? d : Math.min(dayNow, 5); if (dd === 6) return { t: 'No classes on Sunday. Saturday has Barbell Club at 08:00 and Engine at 09:30.', f: ['Classes on Saturday'] };
    const type = /strength|barbell/.test(q) ? 'strength' : /engine|cardio|condition/.test(q) ? 'cardio' : /restore|mobility|stretch/.test(q) ? 'mobility' : 'all';
    ttDay = dd; ttType = type; drawTT(true); const list = CL.filter(c => c.d === dd && (type === 'all' || c.k === type));
    if (/book/.test(q) && list.length) { const c = list.find(c => c.taken < c.cap && !c.mine); if (c) { c.mine = true; c.taken++; drawTT(); return { t: `Booked: ${c.n} at ${c.t} on ${DAYS[dd]} with Coach ${c.c}. (Demo: nothing was sent.)`, l: { href: '#timetable', label: 'See your booking' } }; } }
    return { t: list.length ? `${DAYS[dd]}:\n${list.map(c => `• ${c.t} ${c.n} with ${c.c}, ${c.cap - c.taken} spots`).join('\n')}` : `Nothing of that type on ${DAYS[dd]}.`, l: { href: '#timetable', label: 'Open timetable' }, f: ['Book the first one'] }; }
  if (/first one/.test(q)) return reply('book ' + FULLDAYS[ttDay]);
  if (/price|cost|member|plan|join|how much/.test(q)) return { t: 'Unlimited is R1 250 a month, twice a week is R850, and a drop-in class is R150. Paying yearly saves 15%. Your first week is free, and we don\'t ask for a card.', l: { href: '#join', label: 'See plans' } };
  if (/beginner|start|new|never/.test(q)) return { t: 'Start with Engine or Restore. If you want to lift, Barbell Club begins with two technique sessions. The three-question quiz will match you to a program.', l: { href: '#programs', label: 'Programs' } };
  if (/where|address|park|location/.test(q)) return { t: 'We\'re on De Korte Street in Braamfontein, two minutes from the Rea Vaya station. There\'s secure parking behind the building, free for members.' };
  if (/hour|open|close/.test(q)) return { t: 'Open 05:00 to 21:00, Monday to Saturday. Closed Sunday.' };
  if (/hi|hello|hey|howzit|yo/.test(q)) return { t: 'Ready when you are. Ask me about classes, quiet times, plate loading or your max.', f: ['Plates for 140 kg', 'When is it quiet on Wednesday?', 'Book Engine tomorrow'] };
  return { t: 'I can help with classes, quiet times, plate loading, estimating your max, and membership. Try "plates for 120 kg".', f: ['Classes today', 'How much is membership?'] };
}
function send(text, voice) { text = text.trim(); if (!text) return; say(text, 'u'); $('#cin').value = '';
  const ty = document.createElement('div'); ty.className = 'm b'; ty.textContent = '…'; cm.appendChild(ty);
  setTimeout(() => { ty.remove(); const a = reply(text); say(a.t, 'b', a.l); if (a.f) quick(a.f); if (voice) speak(a.t); }, 500); }
$('#ccomp').onsubmit = e => { e.preventDefault(); send($('#cin').value); };
say('Coach Pulse here. Ask about classes, quiet hours, plates or your 1-rep max. Turn on voice and you can just say "Hey Coach".', 'b');
quick(['Plates for 140 kg', 'When is it quiet today?', '100 kg for 5 reps max', 'Book Engine tomorrow']);

// voice, following the same wake-word pattern as the JengaOI example
const RecAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, vOn = false, waiting = false, speaking = false, active = false;
function vUI(msg) { $('#vstate').textContent = msg; $('#vbtn').textContent = vOn ? 'Turn voice off' : 'Enable voice'; $('#vbtn').classList.toggle('on', vOn); $('#vbtn').setAttribute('aria-pressed', vOn);
  $('#coachDot').classList.toggle('on', vOn); $('#coachDotTxt').textContent = vOn ? 'Coach listening' : 'Coach off'; $('#cbtn').classList.toggle('listen', vOn && active && !speaking); $('#cbtnLbl').textContent = vOn ? 'Say "Hey Coach"' : 'Coach Pulse'; }
function speak(t) { if (!window.speechSynthesis) return; speaking = true; try { rec && rec.stop() } catch (e) {} const u = new SpeechSynthesisUtterance(t.replace(/•/g, '')); u.lang = 'en-ZA'; u.rate = 1.05;
  u.onend = u.onerror = () => { speaking = false; if (vOn) startRec(); vUI('Listening for "Hey Coach".'); }; speechSynthesis.cancel(); speechSynthesis.speak(u); vUI('Coach is talking…'); }
function startRec() { if (!rec || !vOn || speaking || active) return; try { rec.start(); } catch (e) {} }
function heard(text) { const w = text.trim(); if (!w) return;
  if (waiting) { waiting = false; openC(true); send(w, true); return; }
  const m = w.match(/\b(hey|hi|okay|ok)[\s,]+coach\b/i); if (!m) return;
  const rest = w.slice(m.index + m[0].length).replace(/^[\s,.!?]+/, ''); openC(true);
  if (rest) send(rest, true); else { waiting = true; vUI('I\'m listening: ask your question.'); setTimeout(() => { if (waiting) { waiting = false; vUI('Listening for "Hey Coach".'); } }, 10000); } }
if (!RecAPI) { $('#vbtn').disabled = true; vUI('Voice isn\'t supported in this browser. Try Chrome or Edge, or type below.'); }
$('#vbtn').onclick = () => {
  if (vOn) { vOn = false; waiting = false; try { rec.stop() } catch (e) {} speechSynthesis?.cancel(); vUI('Voice is off.'); return; }
  if (!rec) { rec = new RecAPI(); rec.lang = 'en-ZA'; rec.continuous = true; rec.interimResults = false;
    rec.onstart = () => { active = true; vUI(waiting ? 'I\'m listening: ask your question.' : 'Listening for "Hey Coach".'); };
    rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) heard(e.results[i][0].transcript); };
    rec.onerror = e => { active = false; if (['not-allowed', 'service-not-allowed'].includes(e.error)) { vOn = false; vUI('Microphone access was blocked. Allow it in the browser and use localhost or HTTPS.'); } else if (e.error === 'language-not-supported') rec.lang = 'en-US'; };
    rec.onend = () => { active = false; if (vOn && !speaking) setTimeout(startRec, 400); vUI(vOn ? 'Listening for "Hey Coach".' : 'Voice is off.'); }; }
  vOn = true; vUI('Asking for microphone access…'); startRec();
};

/* ---------- intro + scroll motion ---------- */
function intro() {
  gsap.timeline()
    .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' })
    .from('#heroPh', { scale: 1.3, duration: 1.8, ease: 'expo.out' }, '-=.6')
    .from('#press span', { yPercent: 120, stagger: .05, duration: 1, ease: 'expo.out' }, '-=1.5')
    .from('.hero-meta > *', { y: 20, opacity: 0, stagger: .08, duration: .6 }, '-=.8')
    .set('#loader', { display: 'none' });
}
if (reduce) { $('#loader').style.display = 'none'; }
else {
  const path = $('#ecg'), L = path.getTotalLength(); gsap.set(path, { strokeDasharray: L, strokeDashoffset: L });
  gsap.timeline({ onComplete: intro })
    .to(path, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' })
    .to({ v: 60 }, { v: 142, duration: 1.4, ease: 'power2.in', onUpdate() { $('#bpm').textContent = Math.round(this.targets()[0].v) } }, 0);

  gsap.to('#heroPh', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  $$('.pcard').forEach((c, i, all) => { if (i === all.length - 1) return;
    gsap.to(c, { scale: .9 - (all.length - i) * .01, opacity: .5, ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top 6rem', scrub: true } }); });
  $$('h2').forEach(h => gsap.from(h, { y: 80, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  gsap.from('.fbig', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
