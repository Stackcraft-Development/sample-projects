gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = n => 'R' + Math.round(n).toLocaleString('en-ZA');
const IMG_W = [700];
const IMG = (id, w = 700) => `img/${id}-${IMG_W.find(x => x >= w) || IMG_W[IMG_W.length - 1]}.webp`;

let lenis = null;
if (!reduce) { lenis = new Lenis({ lerp: .08 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const goTo = sel => { const t = $(sel); if (!t) return; lenis ? lenis.scrollTo(t, { offset: -80, duration: 1.6 }) : t.scrollIntoView({ behavior: 'smooth' }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { e.preventDefault(); if (a.dataset.svc) pickSvc(a.dataset.svc); goTo(a.getAttribute('href')); } });

/* theme */
function paint() { const d = document.documentElement.dataset.theme === 'dark'; $('#themeBtn').textContent = d ? '☀' : '☾'; $('#themeBtn').setAttribute('aria-label', d ? 'Switch to light mode' : 'Switch to dark mode'); }
$('#themeBtn').onclick = () => { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; try { localStorage.setItem('sable-theme', n) } catch (e) {} paint(); };
paint();

/* rotating word */
const ROT = ['commercial', 'property', 'labour', 'estates'];
let ri = 0;
setInterval(() => { if (reduce) return; ri = (ri + 1) % ROT.length; const box = $('#rot'), old = box.firstElementChild, nw = document.createElement('span'); nw.textContent = ROT[ri]; box.appendChild(nw);
  gsap.fromTo(nw, { yPercent: 100 }, { yPercent: -100, duration: .9, ease: 'expo.inOut' }); gsap.to(old, { yPercent: -100, duration: .9, ease: 'expo.inOut', onComplete: () => { old.remove(); gsap.set(nw, { yPercent: 0 }); } }); }, 2600);

/* true focus (adapted from React Bits TrueFocus) */
const fw = $$('#focus span'); let fi = 0, fpaused = false;
function focusOn(i) { fi = i; fw.forEach((w, j) => w.classList.toggle('on', j === i)); const r = fw[i].getBoundingClientRect(), p = $('#focus').getBoundingClientRect();
  Object.assign($('#fbox').style, { left: (r.left - p.left) + 'px', top: (r.top - p.top) + 'px', width: r.width + 'px', height: r.height + 'px' }); }
fw.forEach((w, i) => { w.onmouseenter = () => { fpaused = true; focusOn(i); }; w.onmouseleave = () => fpaused = false; });
setInterval(() => { if (!fpaused) focusOn((fi + 1) % fw.length); }, 1800);
addEventListener('load', () => focusOn(0)); addEventListener('resize', () => focusOn(fi));

/* practice hover image (follows the cursor) */
const hi = $('#hoverimg'); const hx = gsap.quickTo(hi, 'x', { duration: .6, ease: 'power3' }), hy = gsap.quickTo(hi, 'y', { duration: .6, ease: 'power3' });
$$('#plist a').forEach(a => { a.addEventListener('mouseenter', () => { hi.innerHTML = `<img decoding="async" src="${IMG(a.dataset.img)}" alt="">`; gsap.to(hi, { opacity: 1, scale: 1, rotation: gsap.utils.random(-6, 6), duration: .5, ease: 'expo.out' }); });
  a.addEventListener('mouseleave', () => gsap.to(hi, { opacity: 0, scale: .8, duration: .4 })); });
addEventListener('pointermove', e => { hx(e.clientX + 30); hy(e.clientY); });
$$('#plist a').forEach(a => IMG(a.dataset.img) && (new Image().src = IMG(a.dataset.img)));

/* fee estimator */
const VAT = .15;
const SVC = {
  will: { n: 'Will', d: 'Single, joint or with a testamentary trust', opts: [{ k: 'type', l: 'Type', c: [['Single will', 1800], ['Joint (mirror) wills', 2900], ['Will with testamentary trust', 6500]] }] },
  shareholders: { n: 'Shareholders agreement', d: 'For two to six shareholders', opts: [{ k: 'cx', l: 'Complexity', c: [['Standard', 14000], ['With vesting or buy-sell', 24000], ['Bespoke, multiple classes', 38000]] }, { k: 'sh', l: 'Shareholders', range: [2, 6, 2], per: 1500 }] },
  employment: { n: 'Employment contract pack', d: 'Contract, policies and a handbook', opts: [{ k: 'pk', l: 'Pack', c: [['Contract template', 4500], ['Contract and core policies', 9500], ['Full HR pack', 16500]] }] },
  ccma: { n: 'CCMA representation', d: 'Conciliation or arbitration', opts: [{ k: 'st', l: 'Stage', c: [['Conciliation', 7500], ['Arbitration (per day)', 14500]] }, { k: 'days', l: 'Days', range: [1, 3, 1], per: 0, mult: true }] },
  transfer: { n: 'Property transfer', d: 'Transferring attorney fees', opts: [{ k: 'price', l: 'Purchase price', range: [500000, 10000000, 2500000], step: 50000, money: true }] },
  estate: { n: 'Estate administration', d: 'Winding up a deceased estate', opts: [{ k: 'val', l: 'Gross estate value', range: [250000, 15000000, 3000000], step: 50000, money: true }] }
};
const svcArea = { commercial: 'shareholders', property: 'transfer', labour: 'ccma', estates: 'will' };
let cur = 'will', sel = {};
Object.entries(SVC).forEach(([k, s]) => { const b = document.createElement('button'); b.dataset.k = k; b.innerHTML = `<div><span>${s.n}</span><br><small>${s.d}</small></div><small>→</small>`; b.onclick = () => pickSvc(k); $('#svc').appendChild(b); });
function pickSvc(k) { if (svcArea[k]) k = svcArea[k]; cur = k; sel = {}; SVC[k].opts.forEach(o => sel[o.k] = o.c ? 0 : o.range[2]); drawEst(); }
function transferFee(p) { const base = 6500; let fee = base; if (p > 500000) fee += Math.ceil((p - 500000) / 100000) * 1150; return Math.min(fee, 95000); }
function calcFee() { const s = SVC[cur]; let fee = 0;
  if (cur === 'transfer') fee = transferFee(sel.price);
  else if (cur === 'estate') fee = sel.val * .035;
  else { s.opts.forEach(o => { if (o.c) fee += o.c[sel[o.k]][1]; }); s.opts.forEach(o => { if (o.range && o.per) fee += (sel[o.k] - o.range[0]) * o.per; if (o.mult && s.opts[0].c[sel.st][0].includes('per day')) fee *= sel[o.k]; }); }
  return fee; }
function drawEst() {
  const s = SVC[cur]; $$('#svc button').forEach(b => b.classList.toggle('on', b.dataset.k === cur)); $('#estName').textContent = s.n;
  $('#estOpts').innerHTML = s.opts.map(o => o.c ? `<div class="opt"><label class="l">${o.l}</label><div class="chips">${o.c.map((c, i) => `<button data-o="${o.k}" data-i="${i}" class="${sel[o.k] === i ? 'on' : ''}">${c[0]}</button>`).join('')}</div></div>`
    : `<div class="opt"><label class="l">${o.l}: <b style="color:var(--fg)" id="v_${o.k}">${o.money ? R(sel[o.k]) : sel[o.k]}</b></label><input type="range" data-r="${o.k}" min="${o.range[0]}" max="${o.range[1]}" step="${o.step || 1}" value="${sel[o.k]}"></div>`).join('');
  if (cur === 'ccma' && !s.opts[0].c[sel.st][0].includes('per day')) { const r = $('[data-r=days]'); if (r) r.closest('.opt').style.display = 'none'; }
  showFee();
}
function showFee() { const fee = calcFee(), lo = Math.round(fee * .9 / 100) * 100, hi = Math.round(fee * 1.1 / 100) * 100;
  const o = { v: parseFloat($('#feeOut').dataset.v || 0) }; $('#feeOut').dataset.v = fee;
  gsap.to(o, { v: fee, duration: .6, ease: 'power2.out', onUpdate: () => $('#feeOut').textContent = cur === 'estate' ? R(o.v) : `${R(o.v * .9)} – ${R(o.v * 1.1)}` });
  const vat = fee * VAT;
  $('#feeBreak').innerHTML = `<span>Midpoint fee</span><span>${R(fee)}</span><span>VAT at 15%</span><span>${R(vat)}</span><span><b>Midpoint incl. VAT</b></span><span><b>${R(fee + vat)}</b></span>${cur === 'transfer' ? `<span>Plus disbursements (est.)</span><span>${R(2800)}</span>` : ''}${cur === 'estate' ? '<span style="grid-column:1/-1;color:var(--muted)">The executor\'s fee is capped at 3.5% of gross assets by regulation.</span>' : ''}`; }
$('#estOpts').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; sel[b.dataset.o] = +b.dataset.i; drawEst(); });
$('#estOpts').addEventListener('input', e => { const r = e.target.closest('[data-r]'); if (!r) return; sel[r.dataset.r] = +r.value; const o = SVC[cur].opts.find(x => x.k === r.dataset.r); $('#v_' + r.dataset.r).textContent = o.money ? R(+r.value) : r.value; showFee(); });
$('#feeCta').addEventListener('click', () => { $('#bArea').value = SVC[cur].n; });
pickSvc('will');

/* counters */
$$('[data-count]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to({ v: 0 }, { v: +el.dataset.count, duration: 2, ease: 'power3.out', onUpdate() { el.textContent = Math.round(this.targets()[0].v).toLocaleString('en-ZA') + (el.dataset.suffix || '') } }) }));

/* sticky index */
const secs = ['practice', 'fees', 'transfer', 'people', 'consult', 'faq'];
secs.forEach(id => ScrollTrigger.create({ trigger: '#' + id, start: 'top 50%', end: 'bottom 50%', onToggle: s => s.isActive && $$('#index a').forEach(a => a.classList.toggle('on', a.dataset.sec === id)) }));
ScrollTrigger.create({ trigger: '.wrap', start: 'top top', end: 'bottom bottom', onUpdate: s => $('#iprog').style.transform = `scaleX(${s.progress})` });

/* timeline */
ScrollTrigger.create({ trigger: '#tl', start: 'top 60%', end: 'bottom 60%', scrub: true, onUpdate: s => { $('#rail').style.transform = `scaleY(${s.progress})`; const st = $$('.st'); st.forEach((x, i) => x.classList.toggle('on', s.progress >= i / st.length - .01)); } });

/* calendar */
const TZ = 'Africa/Johannesburg';
const today = new Date(); today.setHours(0, 0, 0, 0);
let view = new Date(today.getFullYear(), today.getMonth(), 1), pickD = null, pickT = null;
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const SLOTS = ['08:30', '09:30', '10:30', '11:30', '13:30', '14:30', '15:30', '16:30'];
const isAvail = d => d >= today && d.getDay() > 0 && d.getDay() < 6 && (d - today) / 864e5 <= 60;
const taken = (d, t) => hash(d.toDateString() + t) % 3 === 0;
function drawCal() {
  $('#calMonth').textContent = view.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
  const first = (view.getDay() + 6) % 7, n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  let h = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span class="dn">${d}</span>`).join('') + '<span></span>'.repeat(first);
  for (let i = 1; i <= n; i++) { const d = new Date(view.getFullYear(), view.getMonth(), i); const av = isAvail(d);
    h += `<button data-d="${i}" ${av ? '' : 'disabled'} class="${av ? 'av' : ''} ${+d === +today ? 'today' : ''} ${pickD && +d === +pickD ? 'on' : ''}">${i}</button>`; }
  $('#days').innerHTML = h; $('#calPrev').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
  const now = new Date();
  $('#slots').innerHTML = pickD ? SLOTS.map(t => { const [hh, mm] = t.split(':'); const dt = new Date(pickD); dt.setHours(+hh, +mm); const off = taken(pickD, t) || dt < now;
    return `<button data-t="${t}" ${off ? 'disabled' : ''} class="${pickT === t ? 'on' : ''}">${t}</button>`; }).join('') : '<p class="lead" style="grid-column:1/-1;font-size:.85rem">Days with a dot have free times. Choose one.</p>';
  $('#bWhen').textContent = pickD && pickT ? `${pickD.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })} · ${pickT} SAST` : 'Choose a day and time';
}
$('#days').onclick = e => { const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; pickD = new Date(view.getFullYear(), view.getMonth(), +b.dataset.d); pickT = null; drawCal(); gsap.from('#slots button', { y: 10, opacity: 0, stagger: .03, duration: .3 }); };
$('#slots').onclick = e => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; pickT = b.dataset.t; drawCal(); };
$('#calPrev').onclick = () => { view.setMonth(view.getMonth() - 1); drawCal(); }; $('#calNext').onclick = () => { view.setMonth(view.getMonth() + 1); drawCal(); };
$('#bform').onsubmit = e => { e.preventDefault(); if (!pickD || !pickT) { $('#bMsg').textContent = 'Please choose a day and a time on the calendar first.'; return; }
  $('#cWhen').textContent = `${pickD.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long' })}, ${pickT}`;
  $('#cWho').textContent = `${$('#bName').value}, a partner will confirm by email at ${$('#bEmail').value} within one working day.${$('#bArea').value ? ` Matter: ${$('#bArea').value}.` : ''}`;
  $('#bform').style.display = 'none'; $('#conf').style.display = 'block'; gsap.from('#conf', { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'expo.out' }); };
drawCal();

/* FAQ with live search */
const FAQ = [
  ['What does a first consultation cost?', 'The first thirty minutes are free. We use them to understand the problem and then send you a written fixed quote.'],
  ['Do you work outside Gauteng?', 'Yes. Most commercial and estates work can be done remotely, and we work with correspondent attorneys for court matters in other provinces.'],
  ['How long does a property transfer take?', 'Usually eight to twelve weeks from signed offer to registration. It depends on bond approval, clearance certificates and the Deeds Office.'],
  ['How long do I have to refer a dismissal to the CCMA?', 'In general, an unfair dismissal dispute must be referred within 30 days of the dismissal, and an unfair labour practice within 90 days. If you are close to a deadline, contact us today.'],
  ['What makes a will valid in South Africa?', 'In general, you must sign the will at the end and on every page, in front of two competent witnesses who also sign. A witness, or their spouse, should not benefit from the will.'],
  ['Can you help with a CCMA matter that has already started?', 'Yes. Send us the referral form and any correspondence, and we\'ll tell you within one working day whether and how we can help.'],
  ['Do your quotes include VAT?', 'Our quotes show the fee before VAT and the total including VAT at 15%, so there are no surprises. Disbursements such as Deeds Office fees are listed separately.']
];
function drawFaq(q = '') {
  const t = q.trim().toLowerCase(), re = t ? new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi') : null;
  const l = FAQ.filter(([a, b]) => !t || (a + ' ' + b).toLowerCase().includes(t));
  $('#faqs').innerHTML = l.map(([a, b], i) => `<details ${t && i === 0 ? 'open' : ''}><summary><span>${re ? a.replace(re, '<mark>$1</mark>') : a}</span></summary><p>${re ? b.replace(re, '<mark>$1</mark>') : b}</p></details>`).join('');
  $('#fnone').style.display = l.length ? 'none' : 'block'; }
$('#fq').oninput = e => drawFaq(e.target.value); drawFaq();

/* intake assistant: guided flow plus free questions */
const ip = $('#ipanel'), imsg = $('#imsgs');
function openI(v) { ip.classList.toggle('open', v); ip.setAttribute('aria-hidden', !v); $('#ibtn').setAttribute('aria-expanded', v); if (v) setTimeout(() => $('#iin').focus(), 300); }
$('#ibtn').onclick = () => openI(!ip.classList.contains('open')); $('#ix').onclick = () => openI(false);
addEventListener('keydown', e => { if (e.key === 'Escape') openI(false); });
function ib(t, action) { const d = document.createElement('div'); d.className = 'im b'; d.textContent = t;
  if (action) { const b = document.createElement('button'); b.className = 'lk'; b.textContent = action.label + ' →'; b.onclick = () => { action.fn(); openI(false); }; d.append(document.createElement('br'), b); }
  imsg.appendChild(d); imsg.scrollTop = imsg.scrollHeight; gsap.from(d, { y: 10, opacity: 0, duration: .3 }); }
function iu(t) { const d = document.createElement('div'); d.className = 'im u'; d.textContent = t; imsg.appendChild(d); imsg.scrollTop = imsg.scrollHeight; }
function iq(list) { const r = document.createElement('div'); r.className = 'iq'; list.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => isend(t); r.appendChild(b); }); imsg.appendChild(r); imsg.scrollTop = imsg.scrollHeight; }
const AREA = {
  labour: { re: /dismiss|fired|ccma|disciplin|employ|retrench|labour|hearing|staff|worker/, who: 'Priya Naidoo', svc: 'ccma', name: 'Labour' },
  property: { re: /house|property|transfer|bond|lease|landlord|tenant|sectional|levy|deed|buy.*home|sell.*home/, who: 'Michael Reed', svc: 'transfer', name: 'Property' },
  estates: { re: /will|estate|died|death|passed away|inherit|trust|executor|deceased/, who: 'Ayanda Sable', svc: 'will', name: 'Estates' },
  commercial: { re: /shareholder|partner|company|contract|supplier|business|share|buy.?out|director|agreement/, who: 'Ayanda Sable', svc: 'shareholders', name: 'Commercial' }
};
let flow = null;
function ireply(raw) {
  const q = raw.toLowerCase();
  if (flow?.step === 'urgent') { const urgent = /yes|soon|week|days|tomorrow|urgent|deadline|court/.test(q) && !/^no/.test(q); const a = AREA[flow.area], desc = flow.desc; flow = null;
    return { t: `${urgent ? 'Because there is a deadline, mark the request as urgent and a partner will call you today. ' : ''}This sounds like a ${a.name.toLowerCase()} matter. ${a.who} would usually take it. I've opened the fee estimator for this kind of work and filled in the consultation form.`,
      a: { label: 'Book with ' + a.who.split(' ')[0], fn: () => { pickSvc(a.svc); $('#bArea').value = a.name + (urgent ? ' (urgent)' : ''); $('#bNote').value = desc; goTo('#consult'); } } }; }
  if (/ccma|dismiss|fired/.test(q) && /how long|deadline|days|time limit|when/.test(q)) return { t: 'In general, refer an unfair dismissal to the CCMA within 30 days of the dismissal, and an unfair labour practice within 90 days. Late referrals need a condonation application. If you\'re close to the deadline, book an urgent consultation.', a: { label: 'Book now', fn: () => goTo('#consult') } };
  if (/valid will|will valid|sign.*will|witness/.test(q)) return { t: 'In general, a South African will must be signed at the end and on every page, in front of two competent witnesses who also sign. A witness shouldn\'t benefit from the will. We can draft and supervise the signing, from R1 800.', a: { label: 'Estimate a will', fn: () => { pickSvc('will'); goTo('#fees'); } } };
  if (/fee|cost|price|how much|quote|expensive/.test(q)) return { t: 'Most of our work is quoted as a fixed fee after the free 30-minute consultation. The estimator shows the usual ranges with VAT.', a: { label: 'Open the fee estimator', fn: () => goTo('#fees') } };
  if (/how long.*transfer|transfer.*how long|registration/.test(q)) return { t: 'A property transfer usually takes eight to twelve weeks from signed offer to registration.', a: { label: 'See the steps', fn: () => goTo('#transfer') } };
  if (/hour|open|where|address|park/.test(q)) return { t: 'We\'re on Rivonia Road in Sandton, open 08:00 to 17:00 on weekdays. There\'s visitor parking in the basement. Consultations can also be held on video.' };
  for (const [k, a] of Object.entries(AREA)) if (a.re.test(q)) { flow = { step: 'urgent', area: k, desc: raw }; return { t: `Thank you. That sounds like a ${a.name.toLowerCase()} matter. One more question: is there a deadline, court date or hearing coming up in the next two weeks?`, f: ['Yes, it\'s urgent', 'No deadline yet'] }; }
  if (/hi|hello|hey|good (morning|afternoon)/.test(q)) return { t: 'Good day. In a sentence or two, what\'s happening? For example: "I was dismissed last week" or "We want to buy out a partner".', f: ['I was dismissed', 'We\'re buying a house', 'My father passed away', 'Shareholder dispute'] };
  return { t: 'I didn\'t quite follow. Could you describe the matter in one sentence, for example "my tenant stopped paying" or "I need a will"?', f: ['I need a will', 'Problem with an employee', 'Buying a property'] };
}
function isend(t) { t = t.trim(); if (!t) return; iu(t); $('#iin').value = '';
  setTimeout(() => { const r = ireply(t); ib(r.t, r.a); if (r.f) iq(r.f); }, 550); }
$('#icomp').onsubmit = e => { e.preventDefault(); isend($('#iin').value); };
ib('Good day. I\'ll ask two short questions and point you to the right partner. What is your matter about?');
iq(['I was dismissed', 'We\'re buying a house', 'My father passed away', 'Shareholder dispute']);

/* header + motion */
ScrollTrigger.create({ start: 'top -60', end: 99999, onUpdate: s => $('#hdr').classList.toggle('solid', s.scroll() > 60) });
if (reduce) $('#intro').remove();
else {
  const h1 = new SplitText('.hero h1', { type: 'lines', mask: 'lines' });
  gsap.timeline()
    .from('#seal', { rotation: -120, scale: .6, opacity: 0, duration: 1.2, ease: 'expo.out' })
    .to('#seal', { scale: 1.1, opacity: 0, duration: .5, ease: 'power2.in' }, '+=.2')
    .to('#intro', { clipPath: 'circle(0% at 50% 50%)', duration: 1.1, ease: 'expo.inOut' }, '-=.2')
    .from(h1.lines, { yPercent: 110, stagger: .1, duration: 1.1, ease: 'expo.out' }, '-=.6')
    .from('#portrait', { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut' }, '<')
    .from('#portrait img', { scale: 1.6, duration: 1.8, ease: 'expo.out' }, '<')
    .from('.hero .eye, .focus, .hero .btn, header', { opacity: 0, y: 16, stagger: .08, duration: .6 }, '-=1')
    .set('#intro', { display: 'none' });
  gsap.set('#intro', { clipPath: 'circle(150% at 50% 50%)' });
  gsap.to('#portrait img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '#portrait', start: 'top top', end: 'bottom top', scrub: true } });
  $$('section h2').forEach(h => { const s = new SplitText(h, { type: 'lines', mask: 'lines' }); gsap.from(s.lines, { yPercent: 105, stagger: .1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }); });
  gsap.from('.person', { y: 60, opacity: 0, stagger: .12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.team', start: 'top 80%' } });
  gsap.from('.fbig', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
