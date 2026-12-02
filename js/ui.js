/* Shared behaviour: smooth scroll, loader and page transitions, header, buttons, panels, shortlist, property panel, tour booking. */
(function () {
  const A = window.Avana, { store, esc } = A;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const touch = matchMedia('(hover:none),(pointer:coarse)').matches;
  const reduced = html.classList.contains('reduced');
  const ico = (n, c = '') => `<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  /* ---------- easing: the reference curve, cubic-bezier(.28,.11,.32,1) ---------- */
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
  CustomEase.create('avana', '.28,.11,.32,1');
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.ticker.lagSmoothing(0);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduced && !touch) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, prevent: n => !!(n.closest && n.closest('.panel,[data-own-scroll]')) });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
  }
  const scrollTo = (t, o = {}) => lenis ? lenis.scrollTo(t, Object.assign({ duration: 1.4, easing: x => 1 - Math.pow(1 - x, 4) }, o)) : (typeof t === 'number' ? window.scrollTo({ top: t, behavior: reduced ? 'auto' : 'smooth' }) : t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }));
  window.__lenis = lenis;

  /* ---------- letter-roll buttons ---------- */
  function roll(root = document) {
    $$('.btn', root).forEach(b => {
      if (b.dataset.r) return; b.dataset.r = 1;
      const n = [...b.childNodes].find(x => x.nodeType === 3 && x.textContent.trim()); if (!n) return;
      const t = n.textContent.trim().replace(/\s+/g, ' ');
      const row = [...t].map((c, i) => `<b style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</b>`).join('');
      const s = document.createElement('span');
      s.innerHTML = `<span class="sr">${esc(t)}</span><span class="roll" aria-hidden="true"><span>${row}</span><span>${row}</span></span>`;
      n.replaceWith(s);
    });
  }

  /* ---------- reveals ---------- */
  const reveal = {
    title(el, o = {}) {
      if (!el || reduced) return;
      const sp = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
      sp.masks.forEach(m => m.classList.add('ln-mask'));
      const ems = $$('i,em', el).map(e => new SplitText(e, { type: 'chars' }));
      const pics = $$('.ti img', el);
      const tl = gsap.timeline({ scrollTrigger: o.now ? undefined : { trigger: el, start: o.start || 'top 87%', once: true }, delay: o.delay || 0, onComplete: () => { ems.forEach(e => e.revert()); sp.revert(); gsap.set(el, { clearProps: 'all' }); } });
      tl.from(sp.lines, { yPercent: 125, duration: 1.2, stagger: 0.1, ease: 'avana' }, 0);
      ems.forEach(e => tl.from(e.chars, Object.assign({ yPercent: 40, autoAlpha: 0, duration: 1.1, stagger: 0.06, ease: 'avana' }, touch ? {} : { filter: 'blur(3px)' }), 0.12));
      if (pics.length) tl.from(pics, { yPercent: 120, autoAlpha: 0, rotate: 20, duration: 1.2, stagger: 0.2, ease: 'avana', clearProps: 'all' }, 0.1);
      return tl;
    },
    topic(el) {
      if (!el || reduced) return;
      const sp = new SplitText(el, { type: 'chars' });
      gsap.from(sp.chars, { yPercent: 120, duration: 1.6, ease: 'expo.out', stagger: { amount: 0.25, from: 'center' }, scrollTrigger: { trigger: el, start: 'top 95%', once: true }, onComplete: () => sp.revert() });
    },
    fade(el, o = {}) {
      if (!el || reduced) return;
      gsap.from(el, { autoAlpha: 0, duration: 1.5, ease: 'avana', scrollTrigger: { trigger: el, start: o.start || 'top 90%', once: true } });
    }
  };

  /* ---------- loader: Avana's roofline draws, then the house becomes a window into the page ---------- */
  const ld = $('#ld'); const ready = {}; ready.p = new Promise(r => ready.ok = r);
  function apertureAt(s) {
    const w = innerWidth, h = innerHeight, cx = w / 2, cy = h / 2;
    // gable house, drawn round its own middle
    const pts = [[0, -190], [256, -62], [256, -42], [213, -42], [213, 150], [-213, 150], [-213, -42], [-256, -42], [-256, -62]];
    return `M-9-9H${w + 9}V${h + 9}H-9Z` + (s > 0 ? 'M' + pts.map(p => (cx + p[0] * s).toFixed(1) + ' ' + (cy + p[1] * s).toFixed(1)).join('L') + 'Z' : '');
  }
  function coverScale() { const w = innerWidth / 2, h = innerHeight / 2; return Math.max(w / 213, h / 150, (h + w / 2) / 190) * 1.04; }
  function openHouse() {
    if (!ld || html.classList.contains('done')) { ready.ok(); return; }
    const path = $('.ap path', ld), o = { s: 0 }, end = coverScale(), rest = Math.min(innerWidth * 0.5, 520) / 512;
    const draw = () => path.setAttribute('d', apertureAt(o.s));
    if (reduced) { html.classList.add('done'); ready.ok(); return; }
    gsap.timeline({ onComplete() { html.classList.add('done'); ScrollTrigger.refresh(); } })
      .to('#ld .nm,#ld .sb', { autoAlpha: 0, y: 10, duration: 0.28, ease: 'power1.in' }, 0)
      .to('#ld .br', { autoAlpha: 0, duration: 0.35 }, 0)
      .to('#ld .mk svg', { scale: 1.12, autoAlpha: 0, duration: 0.34, ease: 'power2.in' }, 0.06)
      .to(o, { s: rest, duration: 0.6, ease: 'expo.out', onUpdate: draw }, 0.36)
      .to(o, { s: end, duration: 1, ease: 'expo.inOut', onUpdate: draw }, 0.74)
      .fromTo('[data-arrive]', { scale: 1.22 }, { scale: 1, duration: 1.5, ease: 'power3.out', clearProps: 'transform' }, 0.3)
      .add(() => ready.ok(), 1.05);
  }
  function load() {
    if (lenis) { lenis.stop(); ready.p.then(() => { if (!locks.size) lenis.start(); }); }
    const quick = html.classList.contains('quick');
    const bar = $('#ld .br i'), pct = $('#ld .br span'); const st = { v: 0 };
    const set = v => gsap.to(st, { v, duration: 0.8, ease: 'power2.out', overwrite: true, onUpdate() { if (bar) { bar.style.transform = `scaleX(${st.v})`; pct.textContent = Math.round(st.v * 100) + '%'; } } });
    const jobs = [document.fonts ? document.fonts.ready : 0, ...$$('[data-crit]').map(m => m.tagName === 'VIDEO'
      ? new Promise(r => { if (m.readyState >= 3) r(); else { m.addEventListener('canplay', r, { once: true }); m.addEventListener('error', r, { once: true }); } })
      : (m.decode ? m.decode().catch(() => {}) : 0))];
    let n = 0; jobs.forEach(j => Promise.resolve(j).then(() => set(++n / jobs.length * 0.92)));
    set(0.18);
    const min = quick || reduced ? 0 : 2050, max = quick ? 700 : 4200; // counted from the start of the page load
    const all = Promise.all(jobs);
    Promise.race([all.then(() => new Promise(r => setTimeout(r, Math.max(0, min - performance.now())))), new Promise(r => setTimeout(r, Math.max(400, max - performance.now())))])
      .then(() => { set(1); setTimeout(openHouse, quick || reduced ? 0 : 260); });
  }

  /* ---------- page change: green curtain out, house window in ---------- */
  const curtain = $('.curtain');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target || reduced) return;
    const u = new URL(a.href, location.href); if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    if (u.pathname === location.pathname && a.hasAttribute('data-soft')) return;
    e.preventDefault(); try { sessionStorage.setItem('avana:nav', '1'); } catch (x) { /* fine */ }
    curtain.classList.add('in'); setTimeout(() => location.href = a.href, 560);
  });
  addEventListener('pageshow', e => { if (e.persisted) { curtain.classList.remove('in'); } });

  /* ---------- header ---------- */
  const hd = $('.hd'), mega = $('.mega'), shade = $('.shade.nav-s'), dock = $('.dock');
  let last = 0, openMenu = null; const alwaysSolid = document.body.hasAttribute('data-solid');
  function onScroll() {
    const y = Math.max(0, scrollY), dy = y - last; if (Math.abs(dy) < 4 && y > 4) return;
    const past = y > innerHeight * 0.75;
    if (!openMenu) { hd.classList.toggle('up-away', dy > 0 && y > 120); hd.classList.toggle('solid', alwaysSolid || (dy < 0 && y > 60) || (past && hd.classList.contains('solid'))); if (y < 60 && !alwaysSolid) hd.classList.remove('solid'); }
    if (dock) { const end = y + innerHeight > html.scrollHeight - innerHeight * 0.9; dock.classList.toggle('on', past && !end); }
    last = y;
  }
  addEventListener('scroll', onScroll, { passive: true }); hd.classList.toggle('solid', alwaysSolid);
  function menu(k) {
    openMenu = k; mega.classList.toggle('open', !!k); shade.classList.toggle('on', !!k);
    $$('[data-menu]').forEach(b => b.setAttribute('aria-expanded', b.dataset.menu === k));
    if (k) { hd.classList.remove('solid', 'up-away'); $$('.mega-col').forEach(c => c.classList.toggle('on', c.dataset.col === k)); } else { last = scrollY + 1; onScroll(); hd.classList.toggle('solid', alwaysSolid || scrollY > 120); }
    mega.toggleAttribute('inert', !k); lock('menu', !!k && innerWidth <= 900);
    const bg = $('.burger'); bg.firstChild.textContent = k ? 'Close' : 'Menu';
  }
  $$('[data-menu]').forEach(b => { b.addEventListener('click', () => menu(openMenu === b.dataset.menu ? null : b.dataset.menu)); });
  shade.addEventListener('click', () => menu(null)); mega.setAttribute('inert', '');
  $$('.mega a').forEach(a => a.addEventListener('click', () => menu(null)));

  /* ---------- scroll lock + panels ---------- */
  const locks = new Set();
  function lock(k, on) { locks[on ? 'add' : 'delete'](k); const l = locks.size > 0; if (lenis) lenis[l ? 'stop' : 'start'](); else document.body.style.overflow = l ? 'hidden' : ''; } // Lenis stops the page without hiding the scrollbar, so nothing shifts sideways
  const top = $('.shade.top'); let stack = [];
  function openPanel(id) {
    const p = $('#' + id); if (!p || stack.includes(p)) return p; p.dataset.back = ''; p._from = document.activeElement;
    stack.push(p); p.style.zIndex = 100 + stack.length; p.removeAttribute('inert'); p.classList.add('on'); top.classList.add('on'); top.style.zIndex = 99 + stack.length; lock('panel', true); cursor(null);
    setTimeout(() => { const x = $('.x', p); if (x) x.focus({ preventScroll: true }); }, 60); return p;
  }
  function closePanel(p) {
    p = p || stack[stack.length - 1]; if (!p) return; stack = stack.filter(x => x !== p); p.classList.remove('on'); p.setAttribute('inert', '');
    if (!stack.length) { top.classList.remove('on'); lock('panel', false); } else top.style.zIndex = 99 + stack.length;
    if (p.id === 'pp' && location.hash) history.replaceState(null, '', location.pathname + location.search);
    if (p._from && p._from.isConnected) p._from.focus({ preventScroll: true });
  }
  $$('.panel').forEach(p => p.setAttribute('inert', ''));
  top.addEventListener('click', () => closePanel());
  document.addEventListener('click', e => { const x = e.target.closest('[data-close]'); if (x) closePanel(x.closest('.panel')); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (stack.length) closePanel(); else if (openMenu) { const b = $(`[data-menu="${openMenu}"]`); menu(null); b.focus(); } }
    if (e.key === 'Tab' && stack.length) { const f = $$('a[href],button:not([disabled]),input,select,textarea', stack[stack.length - 1]).filter(n => n.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });

  /* ---------- toast ---------- */
  let tt; function toast(m) { const t = $('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); }

  /* ---------- cursor label ---------- */
  const cur = $('.cur'); let cx, cy; if (cur && !touch) { cx = gsap.quickTo(cur, 'x', { duration: 0.45, ease: 'power3' }); cy = gsap.quickTo(cur, 'y', { duration: 0.45, ease: 'power3' }); addEventListener('pointermove', e => { cx(e.clientX + 16); cy(e.clientY + 14); }, { passive: true }); }
  function cursor(t) { if (!cur || touch) return; if (t) cur.textContent = t; cur.classList.toggle('on', !!t); }
  $$('[data-cur]').forEach(n => { n.addEventListener('pointerenter', () => cursor(n.dataset.cur)); n.addEventListener('pointerleave', () => cursor(null)); });

  /* ---------- shortlist ---------- */
  const saved = () => store.get('saved', []);
  function toggleSave(id) { const s = saved(), on = !s.includes(id); store.set('saved', on ? s.concat(id) : s.filter(x => x !== id)); toast(on ? 'Saved to your shortlist' : 'Removed from your shortlist'); return on; }
  function paintSaved() { const s = saved(); $$('.heart-n').forEach(n => n.textContent = s.length || ''); $$('[data-save]').forEach(b => { const on = s.includes(b.dataset.save); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); }); }
  function shortlist() {
    const all = A.listings(), s = saved().map(id => all.find(p => p.id === id)).filter(Boolean), b = $('#sl .panel-b'), f = $('#sl .panel-f');
    if (!s.length) { b.innerHTML = `<p class="tm">Nothing saved yet</p><p class="dm soft" style="margin:12px 0 24px">Tap the heart on any property to keep it here, compare prices side by side and book one tour for all of them.</p><a class="btn" href="properties.html">See all properties</a>`; f.hidden = true; }
    else {
      const cheapest = Math.min(...s.filter(p => p.rate).map(p => p.rate));
      b.innerHTML = `<div class="cmp">${s.map(p => `<article class="cmp-i"><button class="cmp-im" data-open="${p.id}" aria-label="Open ${esc(p.title)}"><img ${A.pic(p.pics[0], '110px')} alt="" width="200" height="140" loading="lazy"></button><div><h3 class="dm">${esc(p.title)}</h3><dl><div><dt>Price</dt><dd>${A.priceText(p)}${p.rate && p.rate === cheapest && s.length > 1 ? ' <mark>Lowest rate</mark>' : ''}</dd></div><div><dt>Size</dt><dd>${A.sizeText(p)}</dd></div><div><dt>Location</dt><dd>${esc(p.nearText)}</dd></div><div><dt>Reel views</dt><dd>${p.views != null ? A.nf.format(p.views) : 'Not shown publicly'}</dd></div></dl></div><button class="x" data-save="${p.id}" aria-label="Remove ${esc(p.title)}">${ico('x')}</button></article>`).join('')}</div>`;
      f.hidden = false; f.innerHTML = `<button class="btn" data-book="${s.map(p => p.id).join(',')}">${s.length > 1 ? 'Book one tour for all ' + s.length : 'Book a tour'}</button>`;
    }
    roll($('#sl')); paintSaved();
  }
  addEventListener('avana:saved', () => { paintSaved(); if ($('#sl').classList.contains('on')) shortlist(); });

  /* ---------- property panel ---------- */
  function popularity(p) {
    const r = A.ranked(), i = r.findIndex(x => x.id === p.id);
    if (i < 0) return `<div class="pop"><div class="pop-t"><span>${ico('eye')} Reel views</span><span class="soft">Not shown publicly</span></div><p class="ds soft">Instagram does not show a public count for this reel yet. ${p.likes ? A.nf.format(p.likes) + (p.likes === 1 ? ' like' : ' likes') + ' so far.' : ''}</p></div>`;
    const max = r[0].views;
    return `<div class="pop"><div class="pop-t"><span>${ico('eye')} ${A.nf.format(p.views)} views on Instagram</span><span>No. ${i + 1} of ${r.length}</span></div><div class="pop-b"><i style="--w:${(p.views / max).toFixed(3)}"></i></div><p class="ds soft">${i === 0 ? 'The most watched property Avana has listed.' : i < 3 ? 'One of the three most watched listings.' : 'Compared with the most watched listing, which has ' + A.nf.format(max) + '.'}${p.reels ? ' Added up from ' + p.reels + ' reels.' : ''} Counted ${A.AS_OF}.</p></div>`;
  }
  function property(id) {
    const p = A.listings().find(x => x.id === id); if (!p) return;
    const pp = $('#pp'), gone = p.status !== 'available';
    $('.panel-b', pp).innerHTML = `<h3 class="tm">${esc(p.title)}</h3><p class="dm soft" style="margin:6px 0 20px">${esc(p.nearText)}</p>
      <div class="gal" data-own-scroll>${p.pics.map((s, i) => `<img ${A.pic(s, '(max-width:900px) 92vw, 470px')} alt="${esc(p.title)}, photo ${i + 1} of ${p.pics.length}" ${i ? 'loading="lazy"' : ''}>`).join('')}</div>
      ${p.pics.length > 1 ? `<div class="gal-n"><span class="ds soft"><b>1</b> / ${p.pics.length}</span><span><button class="x" data-gal="-1" aria-label="Previous photo">${ico('left')}</button><button class="x" data-gal="1" aria-label="Next photo">${ico('right')}</button></span></div>` : ''}
      <div class="pr"><b class="tl">${A.priceText(p)}</b><span class="dm soft">${A.priceSub(p)}${p.nego ? ' · Negotiable' : ''}</span></div>
      ${popularity(p)}
      <dl class="fx"><div><dt>Size</dt><dd>${A.sizeText(p)}</dd></div><div><dt>Type</dt><dd>${A.typeText[p.type]}</dd></div><div><dt>Area</dt><dd>${esc(p.areaName)}</dd></div><div><dt>Listed</dt><dd>${A.dateText(p.date)}</dd></div>${p.road ? '<div><dt>Road</dt><dd>On a main road</dd></div>' : ''}${p.plots ? '<div><dt>Sold as</dt><dd>Available in plots</dd></div>' : ''}${p.urgent ? '<div><dt>Seller</dt><dd>Urgent sale</dd></div>' : ''}${gone ? `<div><dt>Status</dt><dd>${p.status === 'sold' ? 'Sold' : 'Reserved'}</dd></div>` : ''}</dl>
      ${p.rate && !p.total ? `<div class="calc"><label class="dm" for="cs">${p.plots ? 'How much land do you need?' : 'What will it cost?'}</label><div class="calc-o"><output class="tm"></output><span class="dm soft"></span></div>${p.plots ? `<input id="cs" type="range" min="1000" max="${Math.min(p.size, 20000)}" step="250" value="2500" aria-label="Plot size in square feet">` : ''}<p class="ds soft">Size multiplied by the asking rate. Registration, stamp duty and fees are extra.</p></div>` : ''}
      <div class="lk"><a href="${p.reel}" target="_blank" rel="noopener">${ico('ig')} Watch the reel</a><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.place + ', Shillong, Meghalaya')}" target="_blank" rel="noopener">${ico('pin')} See the locality on a map</a><button data-share="${p.id}">${ico('share')} Share</button></div>
      <p class="note">Meghalaya has its own rules on who can buy land. Ask us about your eligibility before you pay any advance.</p>`;
    $('.panel-f', pp).innerHTML = gone ? `<a class="btn" href="properties.html?area=${p.area}">See similar properties</a>` : `<button class="btn" data-book="${p.id}">Book a tour</button><button class="btn line hb" data-save="${p.id}" aria-label="Save to shortlist">${ico('heart')}</button>`;
    const cs = $('#cs', pp), out = $('.calc output', pp); if (out) { const up = () => { const n = cs ? +cs.value : p.size; out.textContent = A.money(n * p.rate); out.nextElementSibling.textContent = 'for ' + A.nf.format(n) + ' sq ft'; }; if (cs) cs.addEventListener('input', up); up(); }
    const g = $('.gal', pp); g.addEventListener('scroll', () => { const n = $('.gal-n b', pp); if (n) n.textContent = Math.round(g.scrollLeft / g.clientWidth) + 1; }, { passive: true });
    $('.panel-b', pp).scrollTop = 0; roll(pp); paintSaved(); openPanel('pp'); history.replaceState(null, '', '#' + id);
    if (!reduced) { gsap.from($('.pop-b i', pp), { scaleX: 0, duration: 1.4, ease: 'avana', delay: 0.35 }); gsap.from($$('.panel-b>*', pp), { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.05, ease: 'avana', delay: 0.15, clearProps: 'transform,opacity,visibility' }); }
  }

  /* ---------- tour booking ---------- */
  let bk = [];
  const SLOTS = ['Morning, 10 to 12', 'Midday, 12 to 2', 'Afternoon, 2 to 4:30'];
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  function days() { const o = []; for (let i = 1; i <= 21; i++) { const d = new Date(); d.setDate(d.getDate() + i); if (d.getDay() !== 0) o.push(d); } return o; }
  function book(ids) {
    bk = (ids || []).slice(); const me = store.get('me', {});
    $('#bk .panel-b').innerHTML = `<form id="bf" novalidate><h3 class="tm" style="margin-bottom:18px">See it in person</h3>
      <div class="fs"><div class="bk-l"></div><label class="fld" style="margin-top:14px"><span>Add a property</span><select id="badd"></select></label></div>
      <fieldset class="fs"><legend>Pick a day</legend><div class="days" data-own-scroll>${days().map((d, i) => `<label class="chip"><input type="radio" name="date" value="${iso(d)}" ${i === 0 ? 'checked' : ''}><span>${d.toLocaleDateString('en-GB', { weekday: 'short' })}<b>${d.getDate()}</b>${d.toLocaleDateString('en-GB', { month: 'short' })}</span></label>`).join('')}</div></fieldset>
      <fieldset class="fs"><legend>Pick a time</legend><div class="chips">${SLOTS.map((s, i) => `<label class="chip"><input type="radio" name="slot" value="${s}" ${i === 0 ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></fieldset>
      <label class="fld"><span>Your name</span><input name="name" autocomplete="name" value="${esc(me.name || '')}" required><div class="err">Please enter your name</div></label>
      <label class="fld"><span>WhatsApp number</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(me.phone || '')}" required><div class="err">Please enter a 10 digit number</div></label>
      <label class="fld"><span>Anything we should know? (optional)</span><textarea name="note" placeholder="Budget, plot size, where to meet"></textarea></label>
      <p class="note">This sends a request, not a confirmed booking. Avana confirms the time with you on WhatsApp.</p></form>`;
    $('#bk .panel-f').innerHTML = `<button class="btn" form="bf" type="submit">Request this tour</button>`; $('#bk .panel-f').hidden = false;
    paintBk(); roll($('#bk')); openPanel('bk');
    $('#bf').addEventListener('submit', submit);
    $('#badd').addEventListener('change', e => { if (e.target.value) { bk.push(e.target.value); paintBk(); } });
    $$('#bf input').forEach(i => i.addEventListener('input', () => i.closest('.fld') && i.closest('.fld').classList.remove('bad')));
  }
  function paintBk() {
    const all = A.listings();
    $('.bk-l').innerHTML = bk.length ? bk.map(id => { const p = all.find(x => x.id === id); return `<div class="bk-prop"><img ${A.pic(p.pics[0], '72px')} alt=""><div><b class="dm">${esc(p.title)}</b><p>${A.priceText(p)} · ${A.sizeText(p)}</p></div><button type="button" data-unbook="${id}" aria-label="Remove ${esc(p.title)}">${ico('x')}</button></div>`; }).join('') : '<p class="dm soft">Choose a property below, or leave it open and we will suggest some.</p>';
    $('#badd').innerHTML = '<option value="">Choose from the list</option>' + all.filter(p => p.status === 'available' && !bk.includes(p.id)).map(p => `<option value="${p.id}">${esc(p.title)} · ${A.priceText(p)}</option>`).join('');
  }
  function submit(e) {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), num = (d.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const bad = []; if (!d.name.trim()) bad.push(f.elements.name); if (!/^\d{10}$/.test(num)) bad.push(f.elements.phone);
    $$('.fld', f).forEach(x => x.classList.remove('bad')); if (bad.length) { bad.forEach(b => { b.closest('.fld').classList.add('bad'); b.setAttribute('aria-invalid', 'true'); }); bad[0].focus(); return; }
    const all = A.listings(), ps = bk.map(id => all.find(p => p.id === id));
    const lead = { id: 'L' + Date.now(), at: Date.now(), name: d.name.trim(), phone: num, props: bk.slice(), date: d.date, slot: d.slot, note: (d.note || '').trim(), stage: 'new', source: 'Website tour form', log: [] };
    store.set('leads', [lead].concat(store.get('leads', []))); store.set('me', { name: lead.name, phone: num });
    const day = new Date(d.date + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    const msg = `Hello Avana Real Estate, I would like to book a tour.\n\n${ps.length ? ps.map(p => `• ${p.title} (${A.priceText(p)}, ${A.sizeText(p)})\n  ${p.reel}`).join('\n') : '• Please suggest properties for me'}\n\nDay: ${day}\nTime: ${d.slot}\nName: ${lead.name}\nWhatsApp: ${num}${lead.note ? '\nNote: ' + lead.note : ''}`;
    $('#bk .panel-b').innerHTML = `<div class="ok" role="status"><svg class="big" viewBox="60 300 780 180"><path d="M70 448 332 317 588 448V466H545L332 345 118 466H70Z" pathLength="1" fill="none" stroke="currentColor" stroke-width="14"/><path d="M520 405 622 348 832 448V466H795L622 374 540 418" pathLength="1" fill="none" stroke="currentColor" opacity=".45" stroke-width="14"/></svg><h3 class="tm">One last step, ${esc(lead.name.split(' ')[0])}</h3><p class="dm">Your request for <b>${day}</b>, ${esc(d.slot.toLowerCase())}, is ready. Send it on WhatsApp so Avana can confirm the time and meeting point.</p><a class="btn" href="${A.wa(msg)}" target="_blank" rel="noopener">Send on WhatsApp</a><p class="note">Bring a photo ID and good shoes. Most sites are on a slope, and the ground can be soft after rain.</p></div>`;
    $('#bk .panel-f').hidden = true; roll($('#bk')); $('#bk .panel-b').scrollTop = 0; const go = $('#bk .ok .btn'); go.focus({ preventScroll: true });
    if (!reduced) { gsap.from('#bk .big path', { strokeDasharray: 1, strokeDashoffset: 1, duration: 1.2, stagger: 0.25, ease: 'avana' }); gsap.from('#bk .ok>*:not(svg)', { y: 20, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: 'avana', delay: 0.2 }); }
  }

  /* ---------- delegated actions ---------- */
  document.addEventListener('click', e => {
    const t = s => e.target.closest(s); let n;
    if ((n = t('[data-save]'))) { e.preventDefault(); const on = toggleSave(n.dataset.save); if (on && !reduced) gsap.fromTo($('.ico', n), { scale: 0.6 }, { scale: 1, duration: 0.6, ease: 'back.out(3)' }); }
    else if ((n = t('[data-book]'))) { e.preventDefault(); if (openMenu) menu(null); book(n.dataset.book ? n.dataset.book.split(',') : []); }
    else if ((n = t('[data-open]'))) { e.preventDefault(); property(n.dataset.open); }
    else if ((n = t('[data-shortlist]'))) { if (openMenu) menu(null); shortlist(); openPanel('sl'); }
    else if ((n = t('[data-unbook]'))) { bk = bk.filter(x => x !== n.dataset.unbook); paintBk(); }
    else if ((n = t('[data-gal]'))) { const g = $('#pp .gal'); g.scrollBy({ left: g.clientWidth * n.dataset.gal, behavior: reduced ? 'auto' : 'smooth' }); }
    else if ((n = t('[data-share]'))) { const u = new URL('properties.html#' + n.dataset.share, location.href).href; if (navigator.share) navigator.share({ title: 'Avana Real Estate', url: u }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => toast('Link copied'), () => toast(u)); }
    else if ((n = t('[data-motion]'))) { try { localStorage.setItem('avana:motion', reduced ? 'on' : 'off'); } catch (x) { /* fine */ } location.reload(); }
    else if ((n = t('a[href^="#"]')) && n.getAttribute('href').length > 1) { const el = $(n.getAttribute('href')); if (el) { e.preventDefault(); scrollTo(el); } }
  });

  /* ---------- footer ---------- */
  function footer() {
    if (reduced) return;
    gsap.from('.wm span', { yPercent: 105, ease: 'none', stagger: { each: 0.18, from: 'end' }, scrollTrigger: { trigger: '.wm', start: 'top 100%', end: '86% 100%', scrub: 0.5 } });
  }

  roll(); paintSaved();
  window.UI = { $, $$, lenis, touch, reduced, reveal, roll, scrollTo, property, book, openPanel, closePanel, cursor, toast, ico, paintSaved, ready: ready.p, html };
  /* behind the loading screen, draw each heavy section once so nothing has to be prepared mid-scroll */
  const frame = () => new Promise(r => { const t = setTimeout(r, 60); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r(); })); });
  async function warm() {
    if (touch || reduced || html.classList.contains('quick') || location.hash || scrollY > 4) return;
    for (const s of $$('[data-warm]')) { window.scrollTo(0, s.getBoundingClientRect().top + scrollY - innerHeight * 0.2); await frame(); await frame(); }
    window.scrollTo(0, 0); await frame();
  }
  document.addEventListener('DOMContentLoaded', () => { load(); Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 2200))]).then(warm).then(() => { if (window.pageInit) window.pageInit(); footer(); ScrollTrigger.refresh(); }); const h = location.hash.slice(1); if (h && A.listings().some(p => p.id === h)) ready.p.then(() => property(h)); });
})();
