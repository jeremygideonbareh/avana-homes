/* Avana Desk: enquiries, tours, properties and demand. Demo storage is this browser only. */
window.pageInit = function () {
  const A = window.Avana, U = window.UI, { $, $$, reduced, ico, roll, toast } = U, { store, esc, nf } = A;
  const STAGES = [['new', 'New'], ['contacted', 'Contacted'], ['tour', 'Tour booked'], ['offer', 'Negotiating'], ['closed', 'Bought'], ['lost', 'Not going ahead']];
  const LIVE = l => l.stage !== 'closed' && l.stage !== 'lost', SLOTS = ['Morning, 10 to 12', 'Midday, 12 to 2', 'Afternoon, 2 to 4:30'], AT = s => (SLOTS.indexOf(s) + 1 || 9);
  const NEXT = { new: 'Reply and confirm a time', contacted: 'Book the tour', tour: 'Show the property', offer: 'Agree the price', closed: 'Hand over the papers', lost: 'Ask again when something similar is listed' };
  const pad = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const day = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 2 ? 'Just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  const prop = id => A.listings().find(p => p.id === id);
  const leads = () => store.get('leads', []), save = l => store.set('leads', l);
  const upd = (id, f) => save(leads().map(l => (l.id === id ? f(Object.assign({}, l)) : l)));

  /* sample enquiries so the desk is not empty on first open; clearly marked and removable */
  if (!store.get('seeded', false)) {
    const H = 36e5, s = (n, at, name, props, stage, o) => Object.assign({ id: 'S' + n, sample: true, at: Date.now() - at, name, phone: '0000000000', props, stage, note: '', source: 'Sample', log: [] }, o);
    save(leads().concat([
      s(1, 2 * H, 'Sample buyer A', ['DgbVMUbS5Gd', 'Df7rnp-yCBc'], 'new', { date: plus(2), slot: 'Morning, 10 to 12', note: 'Wants about 5,000 sq ft in Diengpasoh.', budget: 2000000, area: 'diengpasoh' }),
      s(2, 26 * H, 'Sample buyer B', ['DgJQKVSywgL'], 'tour', { date: plus(1), slot: 'Midday, 12 to 2', note: 'Family of five, ready to move.', budget: 30000000, area: 'umpling' }),
      s(3, 50 * H, 'Sample buyer C', ['DgbVgt0SgLW', 'DgbU5qvyCkh'], 'contacted', { follow: plus(0), note: 'Works at Nazareth Hospital. Comparing two plots.', budget: 3500000, area: 'mawpat' }),
      s(4, 120 * H, 'Sample buyer D', ['DgHF9O5RPci'], 'offer', { follow: plus(3), note: 'Asking for 8,000 sq ft out of the 20,000.', area: 'umsawli' })
    ])); store.set('seeded', true);
  }

  let tab = location.hash === '#properties' ? 'props' : 'board', open = null, q = '';
  const tag = l => (l.sample ? '<span class="smp">Sample</span>' : '');
  const due = l => l.follow && l.follow <= plus(0) && LIVE(l);

  function kpis() {
    const L = leads(), wk = plus(7), t0 = plus(0), tours = L.filter(l => l.date && l.date >= t0 && l.date <= wk && LIVE(l));
    $('#kpi').innerHTML = [[L.filter(l => l.stage === 'new').length, 'New enquiries'], [tours.length, 'Tours in the next 7 days'], [L.filter(due).length, 'Follow-ups due today'], [A.listings().filter(p => p.status === 'available').length, 'Properties available']].map(k => `<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('');
    $('#smp').hidden = !L.some(l => l.sample);
  }
  const cardH = l => `<article class="ld" draggable="true" data-lead="${l.id}"><button class="ld-o" data-lo="${l.id}"><b>${esc(l.name)}</b>${tag(l)}</button><p>${l.props.length ? l.props.map(id => { const p = prop(id); return p ? esc(p.title) : ''; }).filter(Boolean).slice(0, 2).join('<br>') + (l.props.length > 2 ? '<br>and ' + (l.props.length - 2) + ' more' : '') : 'No property chosen yet'}</p><div class="ld-f">${l.date ? `<span>${ico('cal')} ${day(l.date)}</span>` : ''}${l.follow ? `<span class="${due(l) ? 'due' : ''}">${ico('bell')} ${due(l) ? 'Follow up today' : day(l.follow)}</span>` : ''}<span class="soft">${ago(l.at)}</span></div></article>`;
  const match = l => !q || (l.name + ' ' + l.phone + ' ' + l.note + ' ' + l.props.map(i => (prop(i) || {}).title).join(' ')).toLowerCase().includes(q);

  function board() {
    const L = leads().filter(match);
    $('#view').innerHTML = `<div class="kb" data-own-scroll>${STAGES.map(([k, t]) => { const c = L.filter(l => l.stage === k).sort((a, b) => b.at - a.at); return `<section class="kc" data-stage="${k}" aria-label="${t}"><h2>${t}<em>${c.length}</em></h2><div>${c.map(cardH).join('') || `<p class="mt">${k === 'new' ? 'Website tour requests land here' : 'Drag a customer here'}</p>`}</div></section>`; }).join('')}</div>`;
  }
  function tours() {
    const t0 = plus(0), L = leads().filter(l => l.date && LIVE(l) && match(l)).sort((a, b) => a.date.localeCompare(b.date) || AT(a.slot) - AT(b.slot)), g = {}; L.forEach(l => (g[l.date] = g[l.date] || []).push(l));
    $('#view').innerHTML = Object.keys(g).length ? Object.entries(g).map(([d, ls]) => `<section class="dy"><h2>${day(d)}${d === t0 ? ' <mark>Today</mark>' : d < t0 ? ' <small>Past</small>' : ''}</h2><div>${ls.map(l => `<article class="tr"><span>${esc(l.slot || 'Time to agree')}${l.slot && ls.filter(x => x.slot === l.slot).length > 1 ? '<em>Two tours at this time</em>' : ''}</span><div><button class="ld-o" data-lo="${l.id}"><b>${esc(l.name)}</b>${tag(l)}</button><p>${l.props.map(i => prop(i)).filter(Boolean).map(p => esc(p.title)).join(', ') || 'No property chosen yet'}</p></div><span class="st">${l.stage === 'tour' ? 'Confirmed' : 'To confirm'}</span>${l.props[0] ? `<a class="btn line s" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(prop(l.props[0]).place + ', Shillong')}">Directions</a>` : ''}</article>`).join('')}</div></section>`).join('') : '<p class="mt big">No tours planned yet. Requests from the website appear here with their day and time.</p>';
  }
  function props() {
    const r = A.ranked(), L = A.listings().filter(p => !q || (p.title + p.areaName).toLowerCase().includes(q));
    $('#view').innerHTML = `<p class="ds soft" style="margin-bottom:18px">Changes here show on the website straight away in this browser. Update the views from your Instagram insights to keep the ranking honest.</p><div class="tb" data-own-scroll><table><thead><tr><th>Property</th><th>Status</th><th>Price (₹)</th><th>Instagram views</th><th>Rank</th><th>Enquiries</th></tr></thead><tbody>${L.map(p => `<tr data-p="${p.id}"><td><img ${A.pic(p.pics[0], '74px')} alt="" loading="lazy"><div><b>${esc(p.title)}</b><small>${A.sizeText(p)} · ${esc(p.areaName)}</small></div></td><td data-h="Status"><select class="inp" data-e="status" aria-label="Status of ${esc(p.title)}">${['available', 'reserved', 'sold'].map(s => `<option value="${s}"${p.status === s ? ' selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select></td><td data-h="Price"><input class="inp" type="number" min="1" data-e="${p.total ? 'total' : 'rate'}" value="${p.total || p.rate}" aria-label="Price of ${esc(p.title)}"><small>${p.total ? A.money(p.total) + ' in total' : 'per sq ft'}</small></td><td data-h="Instagram views"><input class="inp" type="number" min="0" data-e="views" value="${p.views == null ? '' : p.views}" placeholder="Add" aria-label="Instagram views of ${esc(p.title)}"></td><td data-h="Rank">${r.findIndex(x => x.id === p.id) + 1 || '–'}</td><td data-h="Requests">${leads().filter(l => !l.sample && l.props.includes(p.id)).length}${p.added ? ` <button class="clr2" data-pdel="${p.id}">Delete</button>` : ''}</td></tr>`).join('')}</tbody></table></div><button class="btn s" id="addp" style="margin:20px 8px 0 0">Add a property</button><button class="btn line s" id="rst" style="margin-top:20px">Undo all property edits</button>`;
    roll($('#view'));
  }
  function demand() {
    const L = leads().filter(l => !l.sample), P = A.listings(), max = Math.max(1, ...P.map(p => p.views || 0)), asks = id => L.filter(l => l.props.includes(id)).length;
    const ar = A.AREAS.map(a => { const ps = P.filter(p => p.area === a.id); return { n: a.full, v: ps.reduce((s, p) => s + (p.views || 0), 0), e: L.filter(l => l.props.some(i => ps.some(p => p.id === i))).length, c: ps.length }; }).sort((a, b) => b.v - a.v), am = Math.max(1, ...ar.map(a => a.v));
    $('#view').innerHTML = `<div class="dm2"><section><h2>Interest by property</h2><p class="ds soft">Reel views against tour requests. Many views and no requests usually means the price or the details need work.</p>${P.filter(p => p.views != null).sort((a, b) => b.views - a.views).map(p => `<div class="hb2"><span>${esc(p.title)}</span><div><i style="width:${p.views / max * 100}%"></i></div><b>${nf.format(p.views)}</b><em>${asks(p.id)} ${asks(p.id) === 1 ? 'request' : 'requests'}</em></div>`).join('')}</section><section><h2>Interest by area</h2><p class="ds soft">Views added up for every listing in the area.</p>${ar.map(a => `<div class="hb2"><span>${esc(a.n)}</span><div><i style="width:${a.v / am * 100}%"></i></div><b>${a.v ? nf.format(a.v) : '–'}</b><em>${a.c} listed</em></div>`).join('')}</section></div>`;
    if (!reduced) gsap.from('.hb2 i', { scaleX: 0, transformOrigin: '0 0', duration: 1.1, stagger: 0.03, ease: 'avana' });
  }
  const V = { board, tours, props, demand };
  function paint(anim) {
    kpis(); $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab)); V[tab]();
    if (anim && !reduced) gsap.from('#view>*', { autoAlpha: 0, y: 18, duration: 0.6, ease: 'avana', clearProps: 'all' });
  }

  /* customer panel */
  const first = l => l.name.split(' ')[0];
  const msgs = l => {
    const ps = l.props.map(prop).filter(Boolean), names = ps.map(p => p.title).join(' and ') || 'a property';
    return [['Confirm the tour', `Hello ${first(l)}, this is Avana Real Estate. Your tour of ${names} is confirmed for ${l.date ? day(l.date) : 'the day we agree'}${l.slot ? ', ' + l.slot.toLowerCase() : ''}. I will send the meeting point shortly.`], ['Offer another time', `Hello ${first(l)}, thank you for asking about ${names}. That time is taken. Would the day after suit you?`], ['Follow up', `Hello ${first(l)}, how did you feel about ${names}? I am happy to answer questions or show you something similar.`]];
  };
  function lead(id) {
    const l = leads().find(x => x.id === id); if (!l) return; open = id; const used = new Set(l.props);
    const sug = A.listings().filter(p => p.status === 'available' && !used.has(p.id) && (!l.area || p.area === l.area) && (!l.budget || (p.plots ? p.rate * 2500 : p.cost) <= l.budget)).sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 3);
    const b = $('#lp .panel-b');
    b.innerHTML = `<h3 class="tm">${esc(l.name)} ${tag(l)}</h3><p class="dm soft" style="margin:4px 0 18px">${l.sample ? 'Sample record, no real number' : '+91 ' + l.phone.replace(/(\d{5})(\d{5})/, '$1 $2')} · ${esc(l.source)} · ${ago(l.at)}</p>
      ${l.sample ? '' : `<div class="chips" style="margin-bottom:18px"><a class="chip" href="tel:+91${l.phone}"><span>${ico('phone')} Call ${esc(first(l))}</span></a></div>`}
      <label class="fld"><span>Stage</span><select data-l="stage">${STAGES.map(([k, t]) => `<option value="${k}"${l.stage === k ? ' selected' : ''}>${t}</option>`).join('')}</select></label><p class="note" style="margin:-4px 0 18px">Next step: ${NEXT[l.stage]}</p>
      <div class="two"><label class="fld"><span>Tour day</span><input type="date" data-l="date" value="${l.date || ''}"></label><label class="fld"><span>Tour time</span><select data-l="slot"><option value="">To agree</option>${SLOTS.map(x => `<option${l.slot === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
      <div class="two"><label class="fld"><span>Follow up on</span><input type="date" data-l="follow" value="${l.follow || ''}"></label><label class="fld"><span>Budget in rupees</span><input type="number" min="0" inputmode="numeric" data-l="budget" value="${l.budget || ''}" placeholder="Not given"></label></div>
      <div class="two"><label class="fld"><span>Name</span><input data-l="name" value="${esc(l.name)}"></label><label class="fld"><span>Preferred area</span><select data-l="area"><option value="">Any area</option>${A.AREAS.map(x => `<option value="${x.id}"${l.area === x.id ? ' selected' : ''}>${esc(x.full)}</option>`).join('')}</select></label></div>
      ${l.note ? `<p class="dm" style="margin-bottom:20px">“${esc(l.note)}”</p>` : ''}
      <h4 class="lab">Interested in</h4>${l.props.map(prop).filter(Boolean).map(p => `<div class="bk-prop"><img ${A.pic(p.pics[0], '72px')} alt=""><div><b class="dm">${esc(p.title)}</b><p>${A.priceText(p)} · ${l.sizes && l.sizes[p.id] ? 'wants ' + nf.format(l.sizes[p.id]) + ' sq ft' : A.sizeText(p)}</p></div><button data-lrem="${p.id}" aria-label="Remove ${esc(p.title)}">${ico('x')}</button></div>`).join('') || '<p class="dm soft">Nothing chosen yet.</p>'}
      ${sug.length ? `<h4 class="lab" style="margin-top:24px">Also worth showing</h4>${sug.map(p => `<div class="bk-prop"><img ${A.pic(p.pics[0], '72px')} alt=""><div><b class="dm">${esc(p.title)}</b><p>${A.priceText(p)} · ${A.sizeText(p)}</p></div><button data-ladd="${p.id}" aria-label="Add ${esc(p.title)}">${ico('plus')}</button></div>`).join('')}` : ''}
      <h4 class="lab" style="margin-top:24px">Reply on WhatsApp</h4>${l.sample ? '<p class="dm soft">Sample records have no number. Open a real request to reply.</p>' : `<div class="chips">${msgs(l).map(m => `<a class="chip" target="_blank" rel="noopener" href="https://wa.me/91${l.phone}?text=${encodeURIComponent(m[1])}"><span>${m[0]}</span></a>`).join('')}</div>`}
      <h4 class="lab" style="margin-top:24px">Notes</h4><form id="nf" class="nf"><input class="inp" name="t" aria-label="Add a note" placeholder="Add a note" autocomplete="off"><button class="btn s">Add</button></form><ul class="lg">${(l.log || []).slice().reverse().map(n => `<li>${esc(n.t)}<small>${ago(n.at)}</small></li>`).join('')}</ul>
      <button class="clr2" data-ldel="${l.id}">Delete this customer</button>`;
    roll($('#lp')); if (!$('#lp').classList.contains('on')) b.scrollTop = 0; U.openPanel('lp');
  }
  $('#lp').addEventListener('change', e => { const k = e.target.dataset.l; if (!k) return; const v = k === 'budget' ? +e.target.value || 0 : e.target.value.trim(); if (k === 'name' && !v) { lead(open); return; } upd(open, l => { l[k] = v; if (k === 'stage') l.log = (l.log || []).concat({ t: 'Moved to ' + STAGES.find(s => s[0] === v)[1], at: Date.now() }); return l; }); lead(open); const again = $(`#lp [data-l="${k}"]`); if (again) again.focus({ preventScroll: true }); toast('Saved'); });
  $('#lp').addEventListener('submit', e => { e.preventDefault(); const t = e.target.elements.t.value.trim(); if (!t) return; upd(open, l => { l.log = (l.log || []).concat({ t, at: Date.now() }); return l; }); lead(open); });

  document.addEventListener('click', e => {
    const t = s => e.target.closest(s); let n;
    if ((n = t('[data-tab]'))) { tab = n.dataset.tab; paint(true); }
    else if ((n = t('[data-lo]'))) lead(n.dataset.lo);
    else if ((n = t('[data-lead]')) && !t('a')) lead(n.dataset.lead);
    else if ((n = t('[data-ladd]'))) { upd(open, l => { l.props = l.props.concat(n.dataset.ladd); return l; }); lead(open); }
    else if ((n = t('[data-lrem]'))) { upd(open, l => { l.props = l.props.filter(x => x !== n.dataset.lrem); return l; }); lead(open); }
    else if ((n = t('[data-pdel]'))) { store.set('added', store.get('added', []).filter(x => x.id !== n.dataset.pdel)); toast('Property deleted'); }
    else if (t('#addp')) { $('#np form').reset(); U.openPanel('np'); }
    else if ((n = t('[data-ldel]'))) { if (n.dataset.sure) { save(leads().filter(l => l.id !== n.dataset.ldel)); U.closePanel($('#lp')); toast('Deleted'); } else { n.dataset.sure = 1; n.textContent = 'Tap again to delete for good'; } }
    else if (t('#smp-x')) { save(leads().filter(l => !l.sample)); toast('Samples removed'); }
    else if (t('#rst')) { store.set('edits', {}); toast('Property edits undone'); }
    else if (t('#add')) { $('#ap form').reset(); U.openPanel('ap'); }
    else if (t('#csv')) {
      const c = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
      const rows = [['Name', 'Phone', 'Stage', 'Tour day', 'Time', 'Follow up', 'Budget', 'Area', 'Properties', 'Note', 'Source', 'Received']].concat(leads().map(l => [l.name, l.phone, STAGES.find(s => s[0] === l.stage)[1], l.date, l.slot, l.follow, l.budget || '', (A.AREAS.find(a2 => a2.id === l.area) || {}).full, l.props.map(i => (prop(i) || {}).title).join('; '), l.note, l.source, new Date(l.at).toLocaleString('en-GB')]));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(c).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'avana-customers.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  });
  $('#ap select[name=prop]').innerHTML = '<option value="">Not decided</option>' + A.listings().map(p => `<option value="${p.id}">${esc(p.title)}</option>`).join('');
  $('#ap select[name=area]').innerHTML = '<option value="">Any area</option>' + A.AREAS.map(a => `<option value="${a.id}">${esc(a.full)}</option>`).join('');
  $('#ap form').addEventListener('submit', e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), num = d.phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const nb = e.target.elements.name.closest('.fld'), pb = e.target.elements.phone.closest('.fld'); nb.classList.toggle('bad', !d.name.trim()); pb.classList.toggle('bad', !/^[6-9]\d{9}$/.test(num)); if (!d.name.trim() || !/^[6-9]\d{9}$/.test(num)) return;
    if (leads().some(l => l.phone === num && !l.sample)) { const o = leads().find(l => l.phone === num && !l.sample); U.closePanel($('#ap')); toast(o.name + ' is already in the desk'); lead(o.id); return; }
    save([{ id: 'M' + Date.now(), at: Date.now(), name: d.name.trim(), phone: num, props: d.prop ? [d.prop] : [], area: d.area, budget: +d.budget || 0, note: d.note.trim(), stage: 'new', source: d.source, log: [] }].concat(leads())); U.closePanel($('#ap')); toast('Customer added');
  });
  /* add a property: it appears on the website and in search straight away (this browser only, like everything in the demo) */
  $('#np select[name=area]').innerHTML = A.AREAS.map(a => `<option value="${a.id}">${esc(a.full)}</option>`).join('');
  const shrink = f => new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const k = Math.min(1, 900 / i.width), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.78)); }; i.onerror = no; i.src = u; });
  $('#np form').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), need = ['title', 'place', 'size', 'price']; let bad = 0;
    need.forEach(k => { const b = !String(d[k]).trim() || (/size|price/.test(k) && !(+d[k] > 0)); f.elements[k].closest('.fld').classList.toggle('bad', b); bad += b; });
    const file = f.elements.photo.files[0]; f.elements.photo.closest('.fld').classList.toggle('bad', !file); if (bad || !file) return;
    let photo; try { photo = await shrink(file); } catch (x) { toast('That photo could not be read. Try a JPG.'); return; }
    const reel = /^https:\/\/(www\.)?instagram\.com\//.test(d.reel.trim()) ? d.reel.trim() : '';
    const p = { id: 'N' + Date.now(), added: true, title: d.title.trim(), place: d.place.trim(), area: d.area, type: d.type, size: +d.size, near: [], nearText: d.near.trim() || d.place.trim(), views: null, likes: 0, date: plus(0), imgs: 1, photos: [photo], reel, plots: !!d.plots && d.kind === 'rate' }; p[d.kind] = +d.price;
    store.set('added', [p].concat(store.get('added', []))); if (!store.get('added', []).some(x => x.id === p.id)) { toast('This browser is out of space. Use a smaller photo.'); return; }
    U.closePanel($('#np')); toast('Added. It is now on the properties page.');
  });
  $('#view').addEventListener('change', e => {
    const k = e.target.dataset.e; if (!k) return; const id = e.target.closest('[data-p]').dataset.p, ed = store.get('edits', {}); let v = e.target.value;
    if (k !== 'status') { v = v === '' ? null : Math.max(0, Math.round(+v)); if (k !== 'views' && !v) { paint(); return; } }
    ed[id] = Object.assign({}, ed[id], { [k]: v }); store.set('edits', ed); toast('Saved. The website now shows this.');
  });
  $('#dq').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); V[tab](); });

  /* drag between stages with a mouse; the stage menu in the customer panel does the same on touch */
  let dr = null;
  document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-lead]'); if (!c) return; dr = c.dataset.lead; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dr); c.classList.add('dg'); });
  document.addEventListener('dragend', () => { dr = null; $$('.dg,.ov').forEach(x => x.classList.remove('dg', 'ov')); });
  document.addEventListener('dragover', e => { const s = e.target.closest('[data-stage]'); if (!dr || !s) return; e.preventDefault(); $$('.ov').forEach(x => x !== s && x.classList.remove('ov')); s.classList.add('ov'); });
  document.addEventListener('drop', e => { const s = e.target.closest('[data-stage]'); if (!dr || !s) return; e.preventDefault(); const k = s.dataset.stage; upd(dr, l => { if (l.stage !== k) { l.stage = k; l.log = (l.log || []).concat({ t: 'Moved to ' + STAGES.find(x => x[0] === k)[1], at: Date.now() }); } return l; }); });

  addEventListener('avana:leads', () => paint()); addEventListener('avana:edits', () => paint()); addEventListener('avana:added', () => paint());
  addEventListener('storage', e => { if (/avana:(leads|edits)/.test(e.key || '')) paint(); });
  paint(true);
};
