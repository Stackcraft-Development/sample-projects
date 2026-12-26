gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = n => 'R' + Math.round(n).toLocaleString('en-ZA');
const Rm = n => n >= 1e6 ? 'R' + (n / 1e6).toFixed(n % 1e6 ? 2 : 0).replace(/\.?0+$/, '') + 'm' : R(n);
const IMG_W = [200, 500, 700, 900, 1200, 1400];
const IMG = (id, w = 1200) => `img/${id}-${IMG_W.find(x => x >= w) || IMG_W[IMG_W.length - 1]}.webp`;

let lenis = null;
if (!reduce) { lenis = new Lenis({ lerp: .085 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const goTo = sel => { const t = typeof sel === 'string' ? $(sel) : sel; if (!t) return; lenis ? lenis.scrollTo(t, { offset: -70, duration: 1.4 }) : t.scrollIntoView({ behavior: 'smooth' }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { e.preventDefault(); goTo(a.getAttribute('href')); } });

/* theme */
function paintTheme() { const d = document.documentElement.dataset.theme === 'dark'; $('#themeIco').textContent = d ? '☀' : '☾'; $('#themeTxt').textContent = d ? 'Daylight' : 'Evening'; }
$('#themeBtn').onclick = () => { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('kloof-theme', n) } catch (e) {} paintTheme(); };
paintTheme();

/* data */
const homes = [
  { id: 1, t: 'Garden cottage near the gorge', a: 'Kloof', p: 2350000, b: 2, ba: 1, m: 140, tag: 'New', pool: false, pets: true, img: ['1703782997454-8eb0d4d94e9c', '1564078516393-cf04bd966897'], f: ['Fibre', 'Borehole', 'Walk to Krantzkloof'], x: 150, y: 150 },
  { id: 2, t: 'Family home with pool and borehole', a: 'Hillcrest', p: 3950000, b: 4, ba: 3, m: 320, tag: 'Reduced', pool: true, pets: true, img: ['1564013799919-ab600027ffc6', '1583847268964-b28dc8f51f92'], f: ['Pool', 'Borehole', 'Solar', 'Double garage'], x: 270, y: 300 },
  { id: 3, t: 'Thatched house on two acres', a: 'Gillitts', p: 5800000, b: 5, ba: 4, m: 460, tag: 'Acreage', pool: true, pets: true, img: ['1698994705178-d244d73ea573', '1757524503555-b62633f47670'], f: ['2 acres', 'Pool', 'Staff quarters', 'Fireplace'], x: 110, y: 330 },
  { id: 4, t: 'Lock-up-and-go townhouse', a: 'Forest Hills', p: 1890000, b: 2, ba: 2, m: 115, tag: 'Estate', pool: false, pets: false, img: ['1600596542815-ffad4c1539a9', '1618221195710-dd6b41faaea6'], f: ['24h security', 'Communal pool', 'Low levies'], x: 300, y: 120 },
  { id: 5, t: 'Modern build with valley views', a: 'Kloof', p: 7200000, b: 4, ba: 4, m: 410, tag: 'New', pool: true, pets: true, img: ['1761158494764-bbf2a2e2a70d', '1758565811176-ccd94357a844'], f: ['Valley views', 'Pool', 'Solar and battery', 'Home office'], x: 185, y: 210 },
  { id: 6, t: 'Renovated face-brick on a quiet road', a: 'Hillcrest', p: 3200000, b: 3, ba: 2, m: 240, tag: 'Pet friendly', pool: false, pets: true, img: ['1703783859764-e8ee2dd6fccb', '1704902949428-65e05241291a'], f: ['Large garden', 'Fibre', 'Flatlet'], x: 235, y: 360 },
  { id: 7, t: 'White villa with a sundeck pool', a: 'Kloof', p: 6250000, b: 4, ba: 3, m: 380, tag: 'Pool', pool: true, pets: false, img: ['1613977257365-aaae5a9817ff', '1598928506311-c55ded91a20c'], f: ['Pool', 'Wine cellar', 'Generator'], x: 120, y: 230 },
  { id: 8, t: 'Forest Hills family home', a: 'Forest Hills', p: 2790000, b: 3, ba: 2, m: 210, tag: 'Near schools', pool: true, pets: true, img: ['1762811054950-b74e0a055c80', '1758448511322-8bfc73daf606'], f: ['Pool', 'Near schools', 'Braai area'], x: 330, y: 190 },
  { id: 9, t: 'Contemporary home with a lap pool', a: 'Gillitts', p: 4450000, b: 3, ba: 3, m: 290, tag: 'Solar', pool: true, pets: true, img: ['1781795414968-8ece31826420', '1583847268964-b28dc8f51f92'], f: ['Lap pool', 'Solar', 'Rainwater tanks'], x: 70, y: 410 }
];
$('#nListings').textContent = homes.length;
const AREAS = {
  Kloof: { d: 'M120 110 L240 90 L250 260 L95 280 Z', lx: 170, ly: 180, img: '1703782997446-fba282cbfce6', avg: 'R4.6m', drive: '25 min', vibe: 'Gorges, forest and big gardens' },
  'Forest Hills': { d: 'M240 90 L370 80 L380 240 L250 260 Z', lx: 312, ly: 170, img: '1762811054950-b74e0a055c80', avg: 'R2.4m', drive: '22 min', vibe: 'Leafy, practical, close to schools' },
  Gillitts: { d: 'M40 290 L95 280 L180 285 L170 470 L30 460 Z', lx: 100, ly: 380, img: '1698994705178-d244d73ea573', avg: 'R4.9m', drive: '30 min', vibe: 'Smallholdings and horses' },
  Hillcrest: { d: 'M180 285 L250 260 L380 240 L370 460 L170 470 Z', lx: 280, ly: 380, img: '1786051385612-5fac26efaf88', avg: 'R3.3m', drive: '28 min', vibe: 'Village centre, cafés, markets' }
};

/* state */
const F = { area: '', beds: 0, max: 0, pool: false, pets: false, sort: 'new' };
const saved = new Set(), cmp = new Set();
let hot = null;
const match = h => (!F.area || h.a === F.area) && h.b >= F.beds && (!F.max || h.p <= F.max) && (!F.pool || h.pool) && (!F.pets || h.pets);
function results() { let l = homes.filter(match);
  if (F.sort === 'lo') l.sort((a, b) => a.p - b.p); else if (F.sort === 'hi') l.sort((a, b) => b.p - a.p); else if (F.sort === 'm2') l.sort((a, b) => a.p / a.m - b.p / b.m); else l.sort((a, b) => b.id - a.id); return l; }
function syncControls() { $('#fArea').value = F.area; $('#fBeds').value = String(F.beds); $('#fPool').checked = F.pool; $('#fPets').checked = F.pets; $('#fSort').value = F.sort;
  const opt = [...$('#fMax').options].find(o => +o.value === F.max); if (!opt && F.max) { const o = new Option('Up to ' + Rm(F.max), F.max); $('#fMax').add(o); } $('#fMax').value = String(F.max); }
function chipsUI() {
  const c = []; if (F.area) c.push(['area', F.area]); if (F.beds) c.push(['beds', F.beds + '+ beds']); if (F.max) c.push(['max', 'Under ' + Rm(F.max)]); if (F.pool) c.push(['pool', 'Pool']); if (F.pets) c.push(['pets', 'Pet friendly']);
  $('#understood').innerHTML = c.length ? '<span class="lbl">Filters</span>' + c.map(([k, v]) => `<span class="fchip">${v}<button data-k="${k}" aria-label="Remove ${v}">×</button></span>`).join('') : '';
}
$('#understood').onclick = e => { const k = e.target.dataset?.k; if (!k) return; F[k] = k === 'beds' || k === 'max' ? 0 : k === 'area' ? '' : false; render(true); };
function render(anim) {
  syncControls(); chipsUI(); const l = results();
  $('#countTxt').textContent = `${l.length} home${l.length === 1 ? '' : 's'}`; $('#countSub').textContent = l.length ? `${Rm(Math.min(...l.map(h => h.p)))} – ${Rm(Math.max(...l.map(h => h.p)))}` : '';
  $('#grid').innerHTML = l.length ? l.map(h => `<article class="card ${hot === h.id ? 'hot' : ''}" data-id="${h.id}">
    <div class="pic"><span class="badge">${h.tag}</span><button class="heart ${saved.has(h.id) ? 'on' : ''}" data-heart="${h.id}" aria-label="Save">♥</button>
      <img decoding="async" src="${IMG(h.img[0], 900)}" alt="${h.t}" loading="lazy"><img decoding="async" class="b" src="${IMG(h.img[1], 900)}" alt="" loading="lazy"></div>
    <div class="body"><div class="price">${R(h.p)}</div><h3>${h.t}</h3><span class="mini">${h.a} · ${R(h.p / h.m)} per m²</span>
      <div class="specs"><span>${h.b} bed</span><span>${h.ba} bath</span><span>${h.m} m²</span><label class="cmp" data-stop><input type="checkbox" data-cmp="${h.id}" ${cmp.has(h.id) ? 'checked' : ''}>Compare</label></div></div></article>`).join('')
    : `<div class="none"><p class="serif" style="font-size:1.6rem;color:var(--fg)">Nothing matches yet.</p><p>Remove a filter above, or ask the home finder for something close.</p></div>`;
  if (anim) gsap.from('#grid .card', { y: 40, opacity: 0, stagger: .06, duration: .7, ease: 'expo.out' });
  drawMap(l); ScrollTrigger.refresh();
}
['fArea', 'fBeds', 'fMax', 'fPool', 'fPets', 'fSort'].forEach(id => $('#' + id).onchange = e => {
  const k = { fArea: 'area', fBeds: 'beds', fMax: 'max', fPool: 'pool', fPets: 'pets', fSort: 'sort' }[id];
  F[k] = e.target.type === 'checkbox' ? e.target.checked : (k === 'beds' || k === 'max') ? +e.target.value : e.target.value; render(true); });
$('#grid').addEventListener('click', e => {
  const h = e.target.closest('[data-heart]'); if (h) { e.stopPropagation(); const id = +h.dataset.heart; saved.has(id) ? saved.delete(id) : saved.add(id); h.classList.toggle('on'); $('#savedN').textContent = saved.size; gsap.fromTo(h, { scale: 1.4 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); return; }
  const c = e.target.closest('[data-cmp]'); if (c) { const id = +c.dataset.cmp; if (c.checked) { if (cmp.size >= 3) { c.checked = false; flash('You can compare up to three homes.'); return; } cmp.add(id); } else cmp.delete(id); cmpBar(); return; }
  if (e.target.closest('[data-stop]')) return;
  const card = e.target.closest('.card'); if (card) openHome(+card.dataset.id);
});
$('#grid').addEventListener('pointerover', e => { const c = e.target.closest('.card'); const id = c ? +c.dataset.id : null; if (id !== hot) { hot = id; $$('.pin').forEach(p => p.classList.toggle('hot', +p.dataset.id === hot)); } });

/* map */
function drawMap(list) {
  const ids = new Set(list.map(h => h.id));
  let s = `<rect width="400" height="500" fill="var(--map)"/><path d="M0 60 C 120 40, 200 70, 400 30" stroke="var(--map-2)" stroke-width="10" fill="none"/>
    <path d="M10 480 C 120 420, 230 470, 390 410" stroke="var(--bg)" stroke-width="4" fill="none" stroke-dasharray="2 8"/>`;
  Object.entries(AREAS).forEach(([n, a]) => { s += `<path class="area-shape ${F.area === n ? 'on' : ''}" data-area="${n}" d="${a.d}"/><text class="area-name" x="${a.lx}" y="${a.ly}" text-anchor="middle">${n}</text>`; });
  s += `<text x="20" y="40" font-family="Outfit" font-size="11" fill="var(--muted)" letter-spacing="2">M13 → DURBAN</text>`;
  homes.filter(h => ids.has(h.id)).forEach(h => { const label = Rm(h.p), w = label.length * 7.5 + 16;
    s += `<g class="pin ${hot === h.id ? 'hot' : ''}" data-id="${h.id}" transform="translate(${h.x - w / 2},${h.y - 14})"><rect width="${w}" height="26" rx="13"/><text x="${w / 2}" y="17" text-anchor="middle">${label}</text></g>`; });
  $('#map').innerHTML = s;
}
$('#map').addEventListener('click', e => { const p = e.target.closest('.pin'); if (p) { openHome(+p.dataset.id); return; } const a = e.target.closest('[data-area]'); if (a) { F.area = F.area === a.dataset.area ? '' : a.dataset.area; render(true); } });
$('#map').addEventListener('pointerover', e => { const p = e.target.closest('.pin'); hot = p ? +p.dataset.id : null; $$('.card').forEach(c => c.classList.toggle('hot', +c.dataset.id === hot)); $$('.pin').forEach(x => x.classList.toggle('hot', x === p)); });

/* natural-language parsing, shared by the search bar and the assistant */
function parse(text) {
  const q = text.toLowerCase().replace(/,/g, ''); const out = {};
  Object.keys(AREAS).forEach(a => { if (q.includes(a.toLowerCase())) out.area = a; });
  const beds = q.match(/(\d)\s*(?:\+|plus)?\s*(?:bed|br|bedroom)/) || q.match(/(two|three|four|five)\s*(?:bed|bedroom)/);
  if (beds) out.beds = isNaN(beds[1]) ? { two: 2, three: 3, four: 4, five: 5 }[beds[1]] : +beds[1];
  const money = q.match(/(?:under|below|less than|max|up to|budget(?: of)?|r)\s*r?\s*(\d+(?:\.\d+)?)\s*(m|mil|million|k)?/);
  if (money && /under|below|less|max|up to|budget|million|\d\s*m\b|mil/.test(q)) { let v = parseFloat(money[1]); const u = money[2]; v = u && u.startsWith('m') ? v * 1e6 : u === 'k' ? v * 1e3 : v < 100 ? v * 1e6 : v; if (v > 500000) out.max = v; }
  if (/pool|swim/.test(q)) out.pool = true;
  if (/pet|dog|cat/.test(q)) out.pets = true;
  if (/cheap|lowest|affordable/.test(q)) out.sort = 'lo';
  if (/biggest|largest|most expensive|luxury/.test(q)) out.sort = 'hi';
  if (/value|per m|square/.test(q)) out.sort = 'm2';
  return out;
}
function applyParsed(p, reset) { if (reset) Object.assign(F, { area: '', beds: 0, max: 0, pool: false, pets: false, sort: 'new' }); Object.assign(F, p); render(true); }
$('#askForm').onsubmit = e => { e.preventDefault(); const p = parse($('#askIn').value); applyParsed(p, true); if (!Object.keys(p).length) flash('I didn\'t catch any filters there. Try an area, bedrooms, a budget or "pool".'); };
['3 bed with a pool under R4.5m', 'Something in Gillitts', 'Pet friendly, under R3 million', 'Best value per square metre'].forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { $('#askIn').value = t; $('#askForm').requestSubmit(); }; $('#examples').appendChild(b); });
function flash(msg) { const d = document.createElement('div'); d.textContent = msg; Object.assign(d.style, { position: 'fixed', left: '50%', top: '5.5rem', transform: 'translateX(-50%)', background: 'var(--fg)', color: 'var(--bg)', padding: '.8rem 1.2rem', borderRadius: '14px', zIndex: 99, fontSize: '.9rem' }); document.body.appendChild(d); gsap.from(d, { y: -20, opacity: 0 }); setTimeout(() => gsap.to(d, { opacity: 0, onComplete: () => d.remove() }), 2600); }

/* detail modal */
const pm = (P, r = 10.75, n = 20) => { const i = r / 1200, k = n * 12; return P * i / (1 - Math.pow(1 + i, -k)); };
function openHome(id) {
  const h = homes.find(x => x.id === id), gal = [...h.img, '1618221195710-dd6b41faaea6'];
  $('#sheet').innerHTML = `<div class="gal"><img decoding="async" class="main" id="gMain" src="${IMG(gal[0], 1400)}" alt="${h.t}"><button class="mx" data-close aria-label="Close">×</button>
      <div class="thumbs">${gal.map((g, i) => `<button class="${i ? '' : 'on'}" data-g="${g}"><img decoding="async" src="${IMG(g, 200)}" alt=""></button>`).join('')}</div></div>
    <div class="detail"><span class="lbl b">${h.a} · ${h.tag}</span><h2 style="font-size:2.3rem">${h.t}</h2><div class="price" style="font-size:2rem">${R(h.p)}</div>
      <div class="specs" style="margin:0;border:0;padding:0"><span>${h.b} bed</span><span>${h.ba} bath</span><span>${h.m} m²</span><span>${R(h.p / h.m)}/m²</span></div>
      <div class="feat">${h.f.map(x => `<span>${x}</span>`).join('')}</div>
      <p class="mini">With a 10% deposit at 10.75% over 20 years, the bond would be roughly <b style="color:var(--fg)">${R(pm(h.p * .9))} a month</b>, plus about ${R(duty(h.p))} transfer duty.</p>
      <span class="lbl">Book a viewing</span><div class="slots" id="slots">${['Sat 09:00', 'Sat 11:00', 'Sat 14:00', 'Sun 10:00', 'Sun 13:00', 'Tue 17:30'].map(s => `<button>${s}</button>`).join('')}</div>
      <button class="cta" id="bookView">Request viewing</button><p class="mini" id="viewNote"></p>
      <button class="pill" data-heart2="${h.id}">${saved.has(h.id) ? '♥ Saved' : '♡ Save this home'}</button></div>`;
  $('#modal').classList.add('open'); $('#modal').setAttribute('aria-hidden', 'false'); lenis?.stop();
  let slot = null;
  $('#slots').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#slots button').forEach(x => x.classList.toggle('on', x === b)); slot = b.textContent; };
  $('#bookView').onclick = () => { $('#viewNote').textContent = slot ? `Viewing requested for ${slot}. An agent would confirm by WhatsApp. (Demo: nothing was sent.)` : 'Pick a time slot first.'; };
  $('.thumbs').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; $$('.thumbs button').forEach(x => x.classList.toggle('on', x === b)); const m = $('#gMain');
    gsap.to(m, { opacity: 0, duration: .2, onComplete: () => { m.src = IMG(b.dataset.g, 1400); gsap.to(m, { opacity: 1, duration: .4 }); } }); };
  $('[data-heart2]').onclick = e => { saved.has(id) ? saved.delete(id) : saved.add(id); e.target.textContent = saved.has(id) ? '♥ Saved' : '♡ Save this home'; $('#savedN').textContent = saved.size; render(); };
}
function openSheet(html) { $('#sheet').innerHTML = html; $('#modal').classList.add('open'); $('#modal').setAttribute('aria-hidden', 'false'); lenis?.stop(); }
function closeModal() { $('#modal').classList.remove('open'); $('#modal').setAttribute('aria-hidden', 'true'); lenis?.start(); }
$('#modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); openA(false); } });

/* saved + compare */
$('#savedBtn').onclick = () => { if (!saved.size) return flash('Tap ♥ on any home to save it here.');
  const l = homes.filter(h => saved.has(h.id));
  openSheet(`<div class="detail" style="grid-column:1/-1"><button class="mx" data-close style="position:static;align-self:flex-end">×</button><h2>Saved homes</h2><div class="grid">${l.map(h => `<article class="card" data-open="${h.id}"><div class="pic"><img decoding="async" src="${IMG(h.img[0], 700)}" alt=""></div><div class="body"><div class="price">${R(h.p)}</div><h3>${h.t}</h3><span class="mini">${h.a}</span></div></article>`).join('')}</div></div>`);
  $$('[data-open]').forEach(c => c.onclick = () => openHome(+c.dataset.open)); };
function cmpBar() { $('#cbar').classList.toggle('show', cmp.size > 0); $('#cbarTxt').textContent = `${cmp.size} of 3 homes selected`; $('#cbarGo').disabled = cmp.size < 2; $('#cbarGo').style.opacity = cmp.size < 2 ? .5 : 1; }
$('#cbarClr').onclick = () => { cmp.clear(); cmpBar(); render(); };
$('#cbarGo').onclick = () => {
  const l = homes.filter(h => cmp.has(h.id)); const best = (fn, low) => { const v = l.map(fn); const b = low ? Math.min(...v) : Math.max(...v); return h => fn(h) === b ? 'best' : ''; };
  const rows = [['Price', h => R(h.p), best(h => h.p, true)], ['Price per m²', h => R(h.p / h.m), best(h => h.p / h.m, true)], ['Size', h => h.m + ' m²', best(h => h.m)], ['Bedrooms', h => h.b, best(h => h.b)], ['Bathrooms', h => h.ba, best(h => h.ba)], ['Pool', h => h.pool ? 'Yes' : 'No', () => ''], ['Pets', h => h.pets ? 'Yes' : 'No', () => ''], ['Monthly bond*', h => R(pm(h.p * .9)), best(h => h.p, true)], ['Features', h => h.f.join(', '), () => '']];
  openSheet(`<div class="detail" style="grid-column:1/-1"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Side by side</h2><button class="mx" data-close style="position:static">×</button></div>
    <div style="overflow-x:auto"><table class="ctable"><tr><th></th>${l.map(h => `<td><img decoding="async" src="${IMG(h.img[0], 500)}" alt=""><b style="display:block;margin-top:.5rem">${h.t}</b><span class="mini">${h.a}</span></td>`).join('')}</tr>
    ${rows.map(([k, f, cls]) => `<tr><th>${k}</th>${l.map(h => `<td class="${cls(h)}">${f(h)}</td>`).join('')}</tr>`).join('')}</table></div><p class="mini">★ marks the best value in each row. *10% deposit, 10.75%, 20 years.</p></div>`);
};

/* areas accordion */
Object.entries(AREAS).forEach(([n, a], i) => { const homesIn = homes.filter(h => h.a === n).length; const d = document.createElement('div'); d.className = 'area' + (i === 0 ? ' on' : '');
  d.innerHTML = `<img decoding="async" src="${IMG(a.img, 1400)}" alt="${n}" loading="lazy"><span class="vert">${n}</span><div class="in"><span class="lbl b" style="color:#fff">${a.vibe}</span><div class="nm">${n}</div>
    <div class="more"><div><b>${a.avg}</b><small>average price</small></div><div><b>${a.drive}</b><small>to Durban CBD</small></div><div><b>${homesIn}</b><small>listed now</small></div></div>
    <button class="pill" style="margin-top:1rem;background:#fff;color:#111;border:0" data-go="${n}">See homes in ${n} →</button></div>`;
  d.addEventListener('mouseenter', () => act(d)); d.addEventListener('click', e => { if (e.target.dataset.go) { F.area = e.target.dataset.go; render(true); goTo('#finder'); } else act(d); }); $('#areaAcc').appendChild(d); });
function act(d) { $$('.area').forEach(x => x.classList.toggle('on', x === d)); }

/* affordability */
function duty(p) { const b = [[1210000, 0, 0], [1663800, 0, .03], [2329300, 13614, .06], [2994800, 53544, .08], [13310000, 106784, .11], [Infinity, 1241456, .13]];
  let lo = 0; for (const [hi, base, rate] of b) { if (p <= hi) return rate ? base + (p - lo) * rate : 0; lo = hi; } return 0; }
let maxAfford = 0;
function afford() {
  const inc = +$('#aInc').value, dep = +$('#aDep').value, rate = +$('#aRate').value, term = +$('#aTerm').value, i = rate / 1200, n = term * 12;
  const pay = inc * .3, bond = pay * (1 - Math.pow(1 + i, -n)) / i; maxAfford = bond + dep;
  $('#vInc').textContent = R(inc) + ' pm'; $('#vDep').textContent = R(dep); $('#vRate').textContent = rate + '%'; $('#vTerm').textContent = term + ' years';
  $('#maxPrice').textContent = R(Math.round(maxAfford / 10000) * 10000);
  const total = pay * n, capPct = bond / total * 100; $('#dCap').setAttribute('stroke-dasharray', `${capPct.toFixed(1)} ${(100 - capPct).toFixed(1)}`);
  $('#capPct').textContent = capPct.toFixed(0) + '%'; $('#intPct').textContent = (100 - capPct).toFixed(0) + '%';
  $('#kPm').textContent = R(pay); $('#kBond').textContent = R(bond); $('#kDuty').textContent = R(duty(maxAfford)); $('#kHomes').textContent = homes.filter(h => h.p <= maxAfford).length + ' of ' + homes.length;
}
['aInc', 'aDep', 'aRate', 'aTerm'].forEach(id => $('#' + id).oninput = afford); afford();
$('#showRange').onclick = () => { F.max = Math.round(maxAfford / 10000) * 10000; render(true); goTo('#finder'); };

/* assistant */
const ap = $('#apanel'), am = $('#amsgs');
function openA(v) { ap.classList.toggle('open', v); ap.setAttribute('aria-hidden', !v); $('#abtn').setAttribute('aria-expanded', v); if (v) setTimeout(() => $('#ain').focus(), 200); }
$('#abtn').onclick = () => openA(!ap.classList.contains('open')); $('#ax').onclick = () => openA(false);
function abot(text, cards, action) { const d = document.createElement('div'); d.className = 'am b'; d.textContent = text;
  if (cards?.length) { const w = document.createElement('div'); w.className = 'mini-cards'; cards.slice(0, 3).forEach(h => { const b = document.createElement('button'); b.className = 'mc'; b.innerHTML = `<img decoding="async" src="${IMG(h.img[0], 200)}" alt=""><span><b>${R(h.p)}</b><small>${h.t} · ${h.a}</small></span>`; b.onclick = () => openHome(h.id); w.appendChild(b); }); d.appendChild(w); }
  if (action) { const b = document.createElement('button'); b.className = 'lk'; b.textContent = action.label + ' →'; b.onclick = () => { action.fn(); openA(false); }; d.append(document.createElement('br'), b); }
  am.appendChild(d); am.scrollTop = am.scrollHeight; gsap.from(d, { y: 10, opacity: 0, duration: .3 }); }
function auser(t) { const d = document.createElement('div'); d.className = 'am u'; d.textContent = t; am.appendChild(d); am.scrollTop = am.scrollHeight; }
function aquick(list) { const r = document.createElement('div'); r.className = 'aq'; list.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => asend(t); r.appendChild(b); }); am.appendChild(r); am.scrollTop = am.scrollHeight; }
function areply(raw) {
  const q = raw.toLowerCase();
  if (/transfer|duty|cost.*buy|buying cost/.test(q)) { const n = parseFloat((q.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(m|million)?/) || [])[1]); const p = n ? (n < 100 ? n * 1e6 : n) : 3500000;
    return [`For a ${R(p)} home, transfer duty is about ${R(duty(p))} (SARS rates from April 2025). Budget roughly another 1.5–2% for conveyancing and bond registration fees. A conveyancer will give you the exact amount.`]; }
  if (/afford|borrow|salary|income|earn/.test(q)) { const n = parseFloat((q.replace(/[, ]/g, '').match(/r?(\d{4,6})/) || [])[1]); if (n) { $('#aInc').value = n; afford(); }
    return [`${n ? `On ${R(n)} a month, ` : ''}you could look at homes up to about ${$('#maxPrice').textContent}, with the deposit and rate set in the calculator.`, homes.filter(h => h.p <= maxAfford).sort((a, b) => b.p - a.p), { label: 'Open the calculator', fn: () => goTo('#afford') }]; }
  if (/school/.test(q)) return ['Forest Hills is the closest to the main schools, and Hillcrest has the most choice nearby. This home is two minutes from three schools:', homes.filter(h => h.f.includes('Near schools'))];
  if (/commute|drive|durban|far/.test(q)) return [`Driving times to the Durban CBD outside peak hour: ${Object.entries(AREAS).map(([n, a]) => `${n} ${a.drive}`).join(', ')}.`];
  if (/area|suburb|where should|which area/.test(q)) return [Object.entries(AREAS).map(([n, a]) => `${n}: ${a.vibe.toLowerCase()}, average ${a.avg}`).join('\n'), null, { label: 'Explore the areas', fn: () => goTo('#areas') }];
  if (/saved|favourite/.test(q)) { const l = homes.filter(h => saved.has(h.id)); return [l.length ? `You've saved ${l.length}:` : 'You haven\'t saved any homes yet. Tap ♥ on a listing.', l]; }
  if (/compare/.test(q)) return ['Tick "Compare" on two or three listings and a compare bar will appear at the bottom of the screen.'];
  if (/hi|hello|hey|howzit|sawubona/.test(q) && q.length < 20) return ['Hi! Describe the home you want, for example "4 bed in Kloof with a pool", and I\'ll filter the listings for you.'];
  const p = parse(raw);
  if (Object.keys(p).length) { applyParsed(p, true); const l = results(); const bits = [p.beds && `${p.beds}+ bedrooms`, p.area, p.max && `under ${Rm(p.max)}`, p.pool && 'a pool', p.pets && 'pet friendly'].filter(Boolean).join(', ');
    if (!l.length) { const near = homes.filter(h => (!p.area || h.a === p.area)).sort((a, b) => Math.abs(a.p - (p.max || a.p)) - Math.abs(b.p - (p.max || b.p))); return [`Nothing fits all of that (${bits}) right now. These are the closest matches:`, near]; }
    return [`I found ${l.length} home${l.length > 1 ? 's' : ''}${bits ? ` with ${bits}` : ''}. I've also filtered the page for you.`, l, { label: 'See them on the map', fn: () => goTo('#finder') }]; }
  return ['I can search the listings ("3 bed under R4m with a pool"), estimate what you can afford, work out transfer duty, or compare areas.', null];
}
function asend(t) { t = t.trim(); if (!t) return; auser(t); $('#ain').value = ''; const ty = document.createElement('div'); ty.className = 'am b'; ty.textContent = 'Searching listings…'; am.appendChild(ty);
  setTimeout(() => { ty.remove(); const [text, cards, act] = areply(t); abot(text, cards, act); }, 650); }
$('#acomp').onsubmit = e => { e.preventDefault(); asend($('#ain').value); };
abot('Hello! I\'m the Kloof home finder. Tell me what you\'re looking for and I\'ll search our listings.');
aquick(['4 bed with a pool in Kloof', 'Cheapest home with a pool', 'Transfer duty on R3.5m', 'I earn R45 000 a month']);

/* header + motion */
ScrollTrigger.create({ start: 'top -60', end: 99999, onUpdate: s => $('#hdr').classList.toggle('solid', s.scroll() > 60) });
render();
if (reduce) { $('#curtain').remove(); $('#curtainTxt').remove(); gsap.set('#xover', { opacity: 1 }); }
else {
  const ct = new SplitText('#curtainTxt', { type: 'chars' });
  gsap.timeline()
    .from(ct.chars, { yPercent: 100, opacity: 0, stagger: .04, duration: .6, ease: 'power3.out' })
    .to(ct.chars, { yPercent: -100, opacity: 0, stagger: .02, duration: .4, ease: 'power3.in' }, '+=.3')
    .to('#curtain i', { scaleY: 0, transformOrigin: 'top', stagger: .08, duration: .9, ease: 'expo.inOut' }, '-=.1')
    .from('#wL', { xPercent: -60, opacity: 0, duration: 1.4, ease: 'expo.out' }, '-=.7')
    .from('#wR', { xPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out' }, '<')
    .from('#xmedia', { scale: .6, opacity: 0, duration: 1.4, ease: 'expo.out' }, '<')
    .from('.xcorner', { opacity: 0, y: 10, stagger: .08, duration: .6 }, '-=1')
    .set('#curtain, #curtainTxt', { display: 'none' });

  const mob = innerWidth < 960;
  gsap.timeline({ scrollTrigger: { trigger: '#xhero', start: 'top top', end: 'bottom bottom', scrub: 1 } })
    .to('#xmedia', { width: '100vw', height: '100vh', maxHeight: '100vh', borderRadius: 0, ease: 'none' }, 0)
    .to('#xmedia img', { scale: 1, ease: 'none' }, 0)
    .to('#wL', mob ? { yPercent: -250, opacity: 0 } : { xPercent: -120, opacity: 0, ease: 'none' }, 0)
    .to('#wR', mob ? { yPercent: 250, opacity: 0 } : { xPercent: 120, opacity: 0, ease: 'none' }, 0)
    .to('.xcorner', { opacity: 0, ease: 'none', duration: .3 }, 0)
    .to('#xmedia', { '--o': 1 }, .5)
    .to('#xover', { opacity: 1, duration: .3 }, .65)
    .from('#xover h1', { y: 60, duration: .35 }, .65);

  $$('h2').forEach(h => { const s = new SplitText(h, { type: 'lines', mask: 'lines' }); gsap.from(s.lines, { yPercent: 105, stagger: .1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }); });
  gsap.from('.areas .area', { y: 80, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.areas', start: 'top 80%' } });
  gsap.from('.fbig', { yPercent: 50, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
