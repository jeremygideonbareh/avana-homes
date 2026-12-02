/* All properties: search, filters, ranking by Instagram views. State lives in the URL so any search can be shared. */
window.pageInit = function () {
  const A = window.Avana, U = window.UI, { $, $$, reduced, ico, roll } = U, esc = A.esc, nf = A.nf;
  if (window.Flip) gsap.registerPlugin(Flip);

  const BUDGETS = [[0, 'Any budget'], [2000000, 'Up to ₹20 lakh'], [3000000, 'Up to ₹30 lakh'], [5000000, 'Up to ₹50 lakh'], [10000000, 'Up to ₹1 Cr'], [30000000, 'Up to ₹3 Cr'], [100000000, 'Up to ₹10 Cr']];
  const SIZES = [['', 'Any size'], ['s', 'Under 3,000 sq ft'], ['m', '3,000 to 6,000 sq ft'], ['l', '6,000 to 25,000 sq ft'], ['x', '1 acre and above']];
  const SORTS = [['views', 'Most watched'], ['new', 'Newest first'], ['price', 'Lowest total price'], ['rate', 'Lowest rate per sq ft'], ['size', 'Largest first']];
  const FLAGS = { ns: 'New Shillong', plots: 'Available in plots', road: 'On a main road', nego: 'Price negotiable', urgent: 'Urgent sale' };

  const def = () => ({ q: '', area: [], near: [], type: '', budget: 0, size: '', flag: [], sort: 'views', view: 'grid' });
  let S = def();
  const arr = v => (v ? v.split(',').filter(Boolean) : []);
  function read() {
    const u = new URLSearchParams(location.search), d = def(), type = u.get('type') || '';
    S = { q: u.get('q') || '', area: arr(u.get('area')).filter(a => A.AREAS.some(x => x.id === a)), near: arr(u.get('near')).filter(n => A.NEAR[n]), type: A.typeText[type] ? type : '', budget: BUDGETS.some(b => b[0] === +u.get('budget')) ? +u.get('budget') : 0, size: SIZES.some(s => s[0] === u.get('size')) ? u.get('size') : '', flag: arr(u.get('flag')).filter(f => FLAGS[f]), sort: SORTS.some(s => s[0] === u.get('sort')) ? u.get('sort') : d.sort, view: u.get('view') === 'rank' ? 'rank' : 'grid' };
  }
  function write() {
    const u = new URLSearchParams(), d = def();
    Object.keys(S).forEach(k => { const v = Array.isArray(S[k]) ? S[k].join(',') : String(S[k] || ''); if (v && v !== String(d[k])) u.set(k, v); });
    const s = u.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }

  const norm = s => s.toLowerCase().replace(/[’']/g, '').normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');
  const hay = p => norm([p.title, p.place, p.areaName, p.ns ? 'new shillong' : '', p.nearText, p.near.map(n => A.NEAR[n]).join(' '), p.near.includes('school') ? 'bdw international school' : '', p.near.includes('airport') ? 'shillong airport' : '', p.type === 'house' ? 'house home building' : 'plot land jaka site ' + (p.type === 'acreage' ? 'acreage' : ''), A.sizeText(p).replace(/,/g, ''), p.sizeText || '', p.road ? 'main road highway' : '', p.urgent ? 'urgent' : '', p.nego ? 'negotiable' : '', 'shillong'].join(' '));
  const STOP = ['in', 'at', 'near', 'the', 'for', 'sale', 'of', 'a', 'to', 'buy', 's', 'under', 'below', 'upto', 'up', 'within', 'budget', 'rs', 'price', 'ban', 'die', 'ha', 'ka', 'property', 'properties'];
  const MIN = { s: 2000, m: 3000, l: 6000, x: 43560 }; // smallest plot in each size band
  const least = p => (p.plots ? p.rate * Math.min(p.size, S.size ? MIN[S.size] : 2500) : p.cost); // the least you would spend on it
  function asked() { // "land under 30 lakh in laitkor" is read as words plus a budget
    let max = 0; const t = S.q.toLowerCase().replace(/,/g, '').replace(/(\d+(?:\.\d+)?)\s*(lakhs?|lacs?|l|crores?|cr)\b/g, (m, n, u) => { max = n * (/^c/.test(u) ? 1e7 : 1e5); return ' '; });
    return { max, words: norm(t).split(/\s+/).filter(w => w && !STOP.includes(w)) };
  }
  function hit(p, skip) {
    if (S.q) {
      const h = ' ' + hay(p) + ' ', { max, words } = asked();
      if (max && least(p) > max) return false;
      if (!words.includes('pool') && words.some(w => /^(house|home)s?$/.test(w)) && p.type !== 'house') return false;
      if (!words.every(w => (/^\d+$/.test(w) ? h.includes(' ' + w + ' ') : h.includes(w) || (w.length > 3 && w.endsWith('s') && h.includes(w.slice(0, -1)))))) return false;
    }
    if (skip !== 'area' && S.area.length && !S.area.includes(p.area)) return false;
    if (skip !== 'near' && S.near.length && !S.near.some(n => p.near.includes(n))) return false;
    if (S.type && p.type !== S.type && !(S.type === 'plot' && p.type === 'acreage' && p.plots)) return false;
    if (S.budget && least(p) > S.budget) return false;
    if (S.size) { const z = p.size; if (!(S.size === 's' ? z < 3000 || p.plots : S.size === 'm' ? (z >= 3000 && z <= 6000) || p.plots : S.size === 'l' ? (z > 6000 && z <= 25000) || (p.plots && z > 25000) : z >= 43560)) return false; }
    return S.flag.every(f => p[f]);
  }
  const by = { views: (a, b) => (b.views == null ? -1 : b.views) - (a.views == null ? -1 : a.views) || b.likes - a.likes, new: (a, b) => b.date.localeCompare(a.date) || (b.views || 0) - (a.views || 0), price: (a, b) => a.cost - b.cost, rate: (a, b) => (a.rate || a.cost / a.size) - (b.rate || b.cost / b.size), size: (a, b) => b.size - a.size };

  /* ---------- controls ---------- */
  const opt = (l, v) => l.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join('');
  function controls() {
    const all = A.listings(), n = (k, id) => all.filter(p => hit(p, k) && (k === 'area' ? p.area === id : p.near.includes(id))).length;
    $('#f-body').innerHTML = `
      <fieldset><legend>Area</legend><label class="ck"><input type="checkbox" data-k="flag" value="ns"${S.flag.includes('ns') ? ' checked' : ''}><span></span>Anywhere in New Shillong<em>${all.filter(p => p.ns).length}</em></label>${A.AREAS.map(a => { const c = n('area', a.id); return `<label class="ck${c ? '' : ' off'}"><input type="checkbox" data-k="area" value="${a.id}"${S.area.includes(a.id) ? ' checked' : ''}><span></span>${esc(a.full)}<em>${c}</em></label>`; }).join('')}</fieldset>
      <fieldset><legend>Close to</legend>${Object.entries(A.NEAR).map(([k, t]) => { const c = n('near', k); return `<label class="ck${c ? '' : ' off'}"><input type="checkbox" data-k="near" value="${k}"${S.near.includes(k) ? ' checked' : ''}><span></span>${esc(t)}<em>${c}</em></label>`; }).join('')}</fieldset>
      <fieldset><legend>Type</legend><div class="chips">${[['', 'All']].concat(Object.entries(A.typeText)).map(([k, t]) => `<label class="chip"><input type="radio" name="ft" data-k="type" value="${k}"${S.type === k ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>Budget</legend><select class="inp" data-k="budget" aria-label="Budget">${opt(BUDGETS, S.budget)}</select><p class="ds soft">Land sold in plots is checked against the smallest size you choose, or 2,500 sq ft.</p></fieldset>
      <fieldset><legend>Size</legend><select class="inp" data-k="size" aria-label="Size">${opt(SIZES, S.size)}</select></fieldset>
      <fieldset><legend>More</legend>${Object.entries(FLAGS).filter(f => f[0] !== 'ns').map(([k, t]) => `<label class="ck"><input type="checkbox" data-k="flag" value="${k}"${S.flag.includes(k) ? ' checked' : ''}><span></span>${t}</label>`).join('')}</fieldset>`;
    $('#h-area').innerHTML = '<option value="">All areas</option>' + opt(A.AREAS.map(a => [a.id, esc(a.full)]), S.area.length === 1 ? S.area[0] : '');
    $('#h-type').innerHTML = '<option value="">Houses and land</option>' + opt(Object.entries(A.typeText), S.type);
    $('#h-budget').innerHTML = opt(BUDGETS, S.budget);
    $('#sort').innerHTML = opt(SORTS, S.sort); if ($('#q') !== document.activeElement) $('#q').value = S.q;
    $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === S.view));
    const k = S.area.length + S.near.length + S.flag.length + !!S.type + !!S.budget + !!S.size; $('#fc').textContent = k || '';
    const tag = (t, key, v) => `<button class="chip" data-clear="${key}" data-v="${v}" aria-label="Remove filter ${esc(t)}">${esc(t)} ${ico('x')}</button>`;
    $('#tags').innerHTML = (S.q ? tag('“' + S.q + '”', 'q', '') : '') + S.area.map(a => tag(A.AREAS.find(x => x.id === a).name, 'area', a)).join('') + S.near.map(a => tag('Near ' + A.NEAR[a], 'near', a)).join('') + (S.type ? tag(A.typeText[S.type], 'type', '') : '') + (S.budget ? tag(BUDGETS.find(b => b[0] === S.budget)[1], 'budget', '') : '') + (S.size ? tag(SIZES.find(b => b[0] === S.size)[1], 'size', '') : '') + S.flag.map(f => tag(FLAGS[f], 'flag', f)).join('') + (k + !!S.q > 1 ? '<button class="clr" data-clear="all">Clear all</button>' : '');
  }

  /* ---------- results ---------- */
  const wrap = $('#res');
  const status = p => (p.status === 'sold' ? '<span class="bdg dark">Sold</span>' : p.status === 'reserved' ? '<span class="bdg dark">Reserved</span>' : p.urgent ? '<span class="bdg">Urgent sale</span>' : '');
  const eye = p => (p.views != null ? `<span class="vw" title="Instagram reel views, ${A.AS_OF}">${ico('eye')} ${nf.format(p.views)}<span class="sr"> Instagram views</span></span>` : `<span class="vw soft" title="Instagram does not show a public count for this reel">${ico('ig')} Reel</span>`);
  const card = (p, rank, i) => `<article class="pc${p.status !== 'available' ? ' gone' : ''}" data-flip-id="${p.id}">
      <div class="pc-im zoom"><button data-open="${p.id}" aria-label="Open ${esc(p.title)}"><img ${A.pic(p.pics[0], '(max-width:900px) 92vw, 23vw')} alt="${esc(p.title)}" ${i > 5 ? 'loading="lazy"' : ''} width="480" height="318"></button>
        <div class="pc-b">${rank && rank <= 3 ? `<span class="bdg top">No. ${rank} most watched</span>` : ''}${status(p)}${p.render ? `<span class="bdg">Artist’s view</span>` : ''}</div>
        <button class="pc-h" data-save="${p.id}" aria-label="Save ${esc(p.title)}">${ico('heart')}</button></div>
      <div class="pc-t"><h3><button data-open="${p.id}">${esc(p.title)}</button></h3>${eye(p)}</div>
      <p class="pc-n">${esc(p.nearText)}</p>
      <div class="pc-p"><div><b>${A.priceText(p)}</b><span>${A.priceSub(p)}</span></div><div><b>${A.sizeText(p)}</b><span>${A.typeText[p.type]}${p.plots ? ', in plots' : ''}</span></div></div>
      ${p.status === 'available' ? `<button class="btn line s" data-book="${p.id}">Book a tour</button>` : ''}</article>`;
  const row = (p, rank, max) => `<article class="rk" data-flip-id="${p.id}"><span class="rk-n">${rank || '–'}</span><button class="rk-im" data-open="${p.id}" aria-label="Open ${esc(p.title)}"><img ${A.pic(p.pics[0], '130px')} alt="" width="160" height="110" loading="lazy"></button>
      <div class="rk-m"><div class="rk-t"><h3><button data-open="${p.id}">${esc(p.title)}</button></h3><b>${p.views != null ? nf.format(p.views) + ' <small>views</small>' : '<small>Views not shown publicly</small>'}</b></div><div class="rk-b"><i style="width:${p.views != null ? Math.max(1.5, p.views / max * 100) : 0}%"></i></div><p>${A.priceText(p)} · ${A.sizeText(p)} · ${esc(p.areaName)}</p></div>
      <button class="pc-h" data-save="${p.id}" aria-label="Save ${esc(p.title)}">${ico('heart')}</button></article>`;

  let first = true, shown = '';
  function render() {
    const all = A.listings(), rank = A.ranked(all), rk = id => rank.findIndex(x => x.id === id) + 1, list = all.filter(p => hit(p)).sort(by[S.view === 'rank' ? 'views' : S.sort]);
    list.sort((a, b) => (a.status !== 'available') - (b.status !== 'available'));
    write(); controls();
    const where = S.area.length === 1 ? ' in ' + A.AREAS.find(a => a.id === S.area[0]).full : '';
    $('#cnt').textContent = list.length + (list.length === 1 ? ' property' : ' properties') + where;
    $('#f-go').dataset.n = list.length; const g = $('#f-go'); g.textContent = 'Show ' + list.length + (list.length === 1 ? ' property' : ' properties');
    $('#sortw').classList.toggle('off', S.view === 'rank'); $('#sort').disabled = S.view === 'rank';
    const key = S.view + list.map(p => p.id + p.status + p.views + p.total + p.rate).join(); if (key === shown) { U.paintSaved(); return; } const sameView = shown && shown.startsWith(S.view); shown = key;
    const flip = !first && !reduced && window.Flip && sameView && list.length ? Flip.getState('#res [data-flip-id]') : null;
    wrap.className = S.view === 'rank' ? 'ranks' : 'grid';
    wrap.innerHTML = list.length ? list.map((p, i) => (S.view === 'rank' ? row(p, rk(p.id), rank[0].views) : card(p, rk(p.id), i))).join('')
      : `<div class="none"><h3 class="tm">Nothing matches all of that yet</h3><p class="dm soft">Remove a filter, or tell Avana what you need and they will look for it.</p><div><button class="btn" data-clear="all">Clear all filters</button><a class="btn line" target="_blank" rel="noopener" href="${A.wa('Hello Avana Real Estate, I am looking for: ' + [S.q, where.replace(' in ', ''), S.type && A.typeText[S.type], S.budget && BUDGETS.find(b => b[0] === S.budget)[1]].filter(Boolean).join(', '))}">Ask on WhatsApp</a></div></div>`;
    roll(wrap); U.paintSaved();
    if (reduced) return;
    if (flip) Flip.from(flip, { duration: 0.75, ease: 'avana', absolute: true, stagger: 0.012, onEnter: e => gsap.fromTo(e, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'avana', clearProps: 'all' }), onComplete: () => ScrollTrigger.refresh() });
    else if (S.view === 'rank') { gsap.from('.rk', { autoAlpha: 0, y: 24, duration: 0.7, stagger: 0.04, ease: 'avana', clearProps: 'all' }); gsap.from('.rk-b i', { scaleX: 0, transformOrigin: '0 0', duration: 1.3, stagger: 0.05, ease: 'avana' }); }
    else if (first) { const c = $$('.pc'); gsap.set(c, { opacity: 0, y: 46 }); ScrollTrigger.batch(c, { start: 'top 96%', onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'avana', clearProps: 'all' }) }); }
    else gsap.from('.pc', { autoAlpha: 0, y: 30, duration: 0.7, stagger: 0.03, ease: 'avana', clearProps: 'all' });
    first = false;
  }

  const set = (k, v) => { S[k] = v; render(); };
  document.addEventListener('change', e => {
    const i = e.target, k = i.dataset.k; if (!k) return;
    if (i.type === 'checkbox') { S[k] = i.checked ? S[k].concat(i.value) : S[k].filter(x => x !== i.value); const v = i.value; render(); const b = $(`#f-body [data-k="${k}"][value="${v}"]`); if (b) b.focus({ preventScroll: true }); }
    else { const v = i.value; set(k, k === 'budget' ? +v : v); const b = i.type === 'radio' ? $(`#f-body [data-k="${k}"][value="${v}"]`) : $(`#f-body [data-k="${k}"]`); if (b && i.closest('#f-body, #filters')) b.focus({ preventScroll: true }); }
  });
  let t; $('#q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => set('q', e.target.value.trim()), 160); });
  $('#qf').addEventListener('submit', e => { e.preventDefault(); $('#q').blur(); hideSug(); });
  $('#sort').addEventListener('change', e => set('sort', e.target.value));
  $$('[data-view]').forEach(b => b.addEventListener('click', () => set('view', b.dataset.view)));
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-clear]'); if (!c) return; const k = c.dataset.clear;
    if (k === 'all') { S = Object.assign(def(), { view: S.view, sort: S.sort }); $('#q').value = ''; } else if (k === 'q') { S.q = ''; $('#q').value = ''; } else if (Array.isArray(S[k])) S[k] = S[k].filter(x => x !== c.dataset.v); else S[k] = def()[k];
    render();
  });
  $('#hs').addEventListener('submit', e => {
    e.preventDefault(); const a = $('#h-area').value; S.area = a ? [a] : []; S.type = $('#h-type').value; S.budget = +$('#h-budget').value; render(); U.scrollTo($('#all'), { offset: 0 });
  });

  /* search suggestions: areas, places and landmarks */
  const sug = $('#sug'); let si = -1;
  const words = [...new Set(A.AREAS.map(a => a.full).concat(A.listings().map(p => p.place), ['New Shillong', 'New Secretariat', 'IIM Shillong', 'Mawkhanu football stadium', 'Nazareth Hospital', 'Windermere Hospital', 'Umroi Airport', 'ICFAI University', 'Martin Luther University', 'BDW School']))];
  const hideSug = () => { sug.hidden = true; si = -1; $('#q').setAttribute('aria-expanded', 'false'); };
  function showSug() {
    const q = norm($('#q').value).trim(), l = words.filter(w => (q ? norm(w).includes(q) : w === 'New Shillong' || A.AREAS.some(a => a.full === w))).slice(0, 9);
    if (!l.length) return hideSug();
    sug.innerHTML = l.map((w, i) => `<li role="option" id="sg${i}" data-w="${esc(w)}">${ico('pin')} ${esc(w)}</li>`).join(''); sug.hidden = false; si = -1; $('#q').setAttribute('aria-expanded', 'true');
  }
  function pick(w) { const a = A.AREAS.find(x => x.full === w); hideSug(); if (a) { S.q = ''; $('#q').value = ''; S.area = [a.id]; } else { S.q = w.replace(/^IIM Shillong$/, 'IIM'); $('#q').value = S.q; } $('#q').blur(); render(); }
  $('#q').addEventListener('focus', showSug); $('#q').addEventListener('input', showSug); $('#q').addEventListener('blur', () => setTimeout(hideSug, 160));
  sug.addEventListener('pointerdown', e => { const l = e.target.closest('li'); if (l) { e.preventDefault(); pick(l.dataset.w); } });
  $('#q').addEventListener('keydown', e => {
    const li = $$('li', sug); if (e.key === 'Escape') return hideSug(); if (sug.hidden || !li.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); si = (si + (e.key === 'ArrowDown' ? 1 : -1) + li.length) % li.length; li.forEach((x, i) => x.setAttribute('aria-selected', i === si)); $('#q').setAttribute('aria-activedescendant', 'sg' + si); }
    else if (e.key === 'Enter' && si >= 0) { e.preventDefault(); pick(li[si].dataset.w); }
  });

  /* filters: a sidebar on desktop, the side panel on phones */
  const fb = $('#f-body'), home = $('#f-side'), inPanel = $('#filters .panel-b'); const place = () => (innerWidth <= 900 ? inPanel : home).appendChild(fb); place(); addEventListener('resize', place);
  $('#f-open').addEventListener('click', () => U.openPanel('filters')); $('#f-go').addEventListener('click', () => U.closePanel($('#filters')));

  /* hero */
  if (!reduced && !U.html.classList.contains('done')) {
    const em = new SplitText('.lh h1 i', { type: 'chars' });
    const tl = gsap.timeline({ paused: true, onComplete: () => em.revert() }).from('.lh h1 .w>span', { yPercent: 130, duration: 1.2, stagger: 0.1, ease: 'avana' }, 0).from(em.chars, { yPercent: 40, autoAlpha: 0, filter: 'blur(5px)', duration: 1.2, stagger: 0.07, ease: 'avana' }, 0.35).from('.hs>*', { autoAlpha: 0, y: 40, duration: 1.1, stagger: 0.08, ease: 'avana', clearProps: 'all' }, 0.4);
    U.ready.then(() => tl.play());
    gsap.to('.lh-mv', { scale: 1.2, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.lh', start: 'top top', end: 'bottom top', scrub: true } });
  }
  read(); render();
  addEventListener('avana:edits', () => { shown = ''; render(); });
  addEventListener('storage', e => { if (e.key === 'avana:edits') { shown = ''; render(); } });
  if (location.search) U.ready.then(() => { if (!location.hash) U.scrollTo($('#all'), { duration: 1.2 }); });
};
