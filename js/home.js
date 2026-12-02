/* Home page motion. Timings and triggers follow the reference build. */
window.pageInit = function () {
  const U = window.UI, { $, $$, reveal, reduced, touch } = U;
  const ease = 'avana';

  /* the page is prebuilt from the base data; if the desk has changed a price, status or view count, show that instead */
  (function sync() {
    const A = window.Avana; if (!Object.keys(A.store.get('edits', {})).length && !A.store.get('added', []).length) return;
    const live = A.listings().filter(p => p.status === 'available'), top = A.ranked(live), bg = $$('.feat-bg>div'); if (top.length < bg.length) return;
    const four = top.slice(0, bg.length), img = (n, p, z) => { n.outerHTML = `<img ${A.pic(p.pics[0], z)} alt="">`; };
    four.forEach((p, i) => { bg[i].dataset.id = p.id; bg[i].dataset.t = p.title; img($$('.feat-im .s img')[i], p, '(max-width:900px) 80vw, 23vw'); $$('.feat-t .tt>b')[i].textContent = p.title; $$('.feat-d .p>span')[i].innerHTML = `${A.priceText(p)}, ${A.sizeText(p)}<br>${A.nf.format(p.views)} views on Instagram`; });
    $('.feat-c').dataset.open = four[0].id; $('.feat-c').setAttribute('aria-label', 'Open ' + four[0].title);
    const low = live.filter(p => p.rate).sort((a, b) => a.rate - b.rate)[0], fresh = live.filter(p => p !== low && p !== four[0]).sort((a, b) => b.date.localeCompare(a.date))[0];
    $$('.deck a').forEach((a, i) => { const p = [four[0], fresh, low][i]; if (!p) return; a.dataset.open = p.id; a.href = 'properties.html#' + p.id; $('.n', a).textContent = p.title + ', ' + A.priceText(p); img($('img', a), p, '200px'); });
    const b = $('.all .btn'); delete b.dataset.r; b.textContent = 'See all ' + live.length + ' properties'; U.roll();
    const n = $$('.num'); n[0].dataset.v = String(live.length); n[4].dataset.v = '₹' + A.nf.format(low.rate);
  })();

  /* hero: video, heading, card deck */
  const v = $('.first video');
  if (v) {
    if (reduced) { v.removeAttribute('autoplay'); v.pause(); }
    else {
      const play = () => v.play().catch(() => {}); play();
      new IntersectionObserver(e => (e[0].isIntersecting ? play() : v.pause())).observe(v);
      addEventListener('touchstart', play, { once: true, passive: true });
    }
  }
  const late = U.html.classList.contains('done'); // the loader gave up waiting, so the hero is already on screen: leave it alone
  if (!reduced && !late) {
    const em = new SplitText('.first h1 i', { type: 'chars' });
    const tl = gsap.timeline({ paused: true, onComplete: () => em.revert() })
      .from('.first h1 .w>span', { yPercent: 130, duration: 1.2, stagger: 0.1, ease }, 0)
      .from(em.chars, { yPercent: 40, autoAlpha: 0, filter: 'blur(5px)', duration: 1.2, stagger: 0.07, ease }, 0.45)
      .from('.first .dl', { autoAlpha: 0, duration: 1.5, ease }, 0.6)
      .from('.deck', { yPercent: 130, autoAlpha: 0, duration: 1.6, ease }, 0.35)
      .from('.first-r .btn', { autoAlpha: 0, yPercent: 60, duration: 1, ease, clearProps: 'all' }, 0.9)
      .from('.hd-in>*', { autoAlpha: 0, y: -14, duration: 1, stagger: 0.08, ease, clearProps: 'all' }, 0.4);
    U.ready.then(() => tl.play());
  }
  if (!reduced) {
    gsap.timeline({ scrollTrigger: { trigger: '.first', start: 'top top', end: 'bottom top', scrub: touch ? 0.4 : 1 } })
      .to('.first-mv', { scale: 1.25, ease: 'none' }, 0).to('.first-ov', { opacity: 0.8, ease: 'none' }, 0);
  }
  const cards = $$('.deck a'); let ci = 0;
  if (cards.length > 1 && !reduced) {
    gsap.set(cards, { visibility: 'visible', transformOrigin: '50% 50% -60px' }); gsap.set(cards.slice(1), { yPercent: 104 });
    const step = () => {
      if (document.hidden || scrollY > innerHeight) return;
      const a = cards[ci], b = cards[ci = (ci + 1) % cards.length];
      cards.forEach((c, i) => { c.inert = i !== ci; });
      gsap.timeline().set(b, { yPercent: 104, rotateX: 0, scale: 1, opacity: 1, zIndex: 2 }).set(a, { zIndex: 1 })
        .to(a, { yPercent: -60, rotateX: 22, scale: 0.86, opacity: 0, duration: 1, ease }, 0).to(b, { yPercent: 0, duration: 1, ease }, 0);
    };
    cards.forEach((c, i) => { c.inert = i !== 0; });
    U.ready.then(() => {
      let t = setInterval(step, 4200); const d = $('.deck');
      d.addEventListener('pointerenter', () => clearInterval(t)); d.addEventListener('pointerleave', () => { clearInterval(t); t = setInterval(step, 4200); });
    });
  }

  $$('[data-topic]').forEach(reveal.topic);
  $$('[data-title]').forEach(e => reveal.title(e));
  $$('[data-fade]').forEach(e => reveal.fade(e));

  /* areas: picture wipes in from the top left corner when a name is hovered */
  const links = $$('.areas-list a'), pics = $$('.areas-r img'); let on = 0;
  if (pics.length) {
    const stage = pics[0].parentNode, src = pics.map(p => p.cloneNode()); pics.slice(1).forEach(p => p.remove());
    const show = i => { // every picture arrives as a new layer over whatever is showing, so there is never a gap underneath
      if (i === on) return; links[on].classList.remove('on'); links[i].classList.add('on'); on = i;
      const n = src[i].cloneNode(); n.loading = 'eager'; stage.appendChild(n);
      gsap.fromTo(n, { clipPath: 'inset(0% 100% 100% 0%)', scale: 1.12 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: reduced ? 0 : 1.2, ease, onComplete() { while (stage.firstChild !== n && stage.contains(n)) { gsap.killTweensOf(stage.firstChild); stage.firstChild.remove(); } } });
    };
    links.forEach((l, i) => { l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(i); }); l.addEventListener('focus', () => show(i)); });
  }
  if (!reduced) {
    gsap.from(links, { xPercent: -20, opacity: 0, duration: 1, stagger: 0.1, ease, clearProps: 'all', scrollTrigger: { trigger: '.areas-list', start: 'top 84%', toggleActions: 'play none none none' } });
    if (innerWidth > 900) {
      gsap.fromTo('.areas-r>div', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.areas-r', scrub: true } });
      gsap.from('.areas-r', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease, clearProps: 'clipPath', scrollTrigger: { trigger: '.areas-r', start: 'top 82%', toggleActions: 'play none none none' } });
    }
  }

  /* key figures: the page turns deep green, digits roll up */
  ScrollTrigger.create({ trigger: '.facts', start: 'top 45%', end: 'bottom 12%', onToggle: s => { $('.tone').classList.toggle('deep', s.isActive); $('.dock').classList.toggle('inv', s.isActive); } });
  $$('.num').forEach(n => {
    const t = n.dataset.v; n.setAttribute('role', 'img'); n.setAttribute('aria-label', t);
    n.innerHTML = [...t].map(c => /\d/.test(c)
      ? `<span class="d" aria-hidden="true"><span data-to="${c}">${Array.from({ length: +c + 1 }, (_, i) => `<b>${i}</b>`).join('')}</span></span>`
      : `<span class="c" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const cols = $$('.d>span', n), y = i => { const k = +cols[i].dataset.to; return k ? -100 * k / (k + 1) : 0; };
    if (reduced) gsap.set(cols, { yPercent: y });
    else gsap.fromTo(cols, { yPercent: i => (+cols[i].dataset.to ? 0 : 100) }, { yPercent: y, duration: 1.4, stagger: 0.12, ease: 'sine.inOut', scrollTrigger: { trigger: n, start: 'top 94%', toggleActions: 'play none none none' } });
  });

  /* most watched: sticky stage, each picture wipes up over the last */
  const feat = $('.feat');
  if (feat) {
    const bg = $$('.feat-bg>div'), im = $$('.feat-im .s'), N = bg.length, ds = $$('.feat-d .p>span'), tt = $('.feat-t .tt'), nn = $('.feat-n .nn'); let cur = 0;
    const list = bg.map(b => ({ id: b.dataset.id, title: b.dataset.t }));
    const go = i => {
      if (i === cur) return; const down = i > cur, old = cur; cur = i;
      const far = Math.abs(i - old) > 1; gsap.to([tt, nn], { yPercent: -100 * i / N, duration: far ? 0 : 0.42, ease, overwrite: true });
      gsap.killTweensOf(ds); ds.forEach((d, k) => { if (k !== i && k !== old) gsap.set(d, { yPercent: 110, autoAlpha: 0 }); });
      gsap.to(ds[old], { yPercent: down ? -110 : 110, autoAlpha: 0, duration: far ? 0 : 0.25, ease });
      gsap.fromTo(ds[i], { yPercent: down ? 110 : -110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: far ? 0 : 0.4, delay: far ? 0 : 0.05, ease: 'power3.out' });
      $('.feat-c').dataset.open = list[i].id; $('.feat-c').setAttribute('aria-label', 'Open ' + list[i].title);
    };
    gsap.set(ds.slice(1), { yPercent: 110, autoAlpha: 0 });
    gsap.set([...bg.slice(1), ...im.slice(1)], { clipPath: 'inset(100% 0% 0% 0%)' });
    const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, scrollTrigger: { trigger: feat, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : touch ? 0.25 : 0.6, invalidateOnRefresh: true } });
    for (let k = 1; k < N; k++) {
      const at = k - 0.8;
      tl.to([bg[k], im[k]], { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, at);
      if (!reduced) {
        tl.fromTo($('img', bg[k]), { scale: 1.22 }, { scale: 1.02, duration: 1 }, at);
        tl.fromTo($('img', im[k]), { scale: 1.2 }, { scale: 1, duration: 1 }, at);
      }
    }
    tl.to({}, { duration: 0.35 }, N - 0.8);
    /* the text changes when the wipe itself passes halfway, so picture and caption stay together */
    tl.eventCallback('onUpdate', () => { const t = tl.time(); let i = 0; for (let k = 1; k < N; k++) if (t > k - 0.42) i = k; go(i); });
    if (!reduced) {
      gsap.fromTo('.feat-c', { y: () => innerHeight * 0.55 }, { y: 0, duration: 1.5, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: feat, start: 'top 60%', toggleActions: 'play none none none' } });
      gsap.fromTo($('img', bg[0]), { scale: 1.2 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: feat, start: 'top bottom', end: 'top top', scrub: true } });
    }
  }

  /* decode the large pictures in idle time so they never stall a scroll */
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  U.ready.then(() => { const q = $$('.feat-bg img,.feat-im img,.areas-r img,.para img,.cap img,.ni img,.cta>img'); const next = () => { const i = q.shift(); if (!i) return; i.loading = 'eager'; (i.decode ? i.decode() : Promise.resolve()).catch(() => {}).then(() => idle(next)); }; setTimeout(() => idle(next), 900); });

  /* give moving pictures their own layer shortly before they arrive, and take it away again afterwards */
  const near = new IntersectionObserver(es => es.forEach(e => { const t = e.target.matches('.trk') ? $$('.cap .in') : [$('img', e.target)]; t.forEach(x => { x.style.willChange = e.isIntersecting ? 'transform' : ''; }); }), { rootMargin: '1400px 0px' });
  if (!reduced) $$('.para,.cta,.trk').forEach(x => near.observe(x));

  /* full-width pictures */
  if (!reduced) {
    gsap.fromTo('.para img', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.para', scrub: true } });
    gsap.fromTo('.cta>img', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.cta', scrub: true } });
    $$('.cap .in').forEach(n => gsap.fromTo(n, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.trk', scrub: true } }));
    $$('.cap').forEach((c, i) => gsap.from($('.im', c), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, delay: i * 0.09, ease, clearProps: 'clipPath', scrollTrigger: { trigger: '.trk', start: 'top 85%', toggleActions: 'play none none none' } }));
    gsap.from('.prog', { scaleX: 0, transformOrigin: '0 0', duration: 0.9, ease, scrollTrigger: { trigger: '.prog', start: 'top 92%', toggleActions: 'play none none none' } });
    $$('.ni').forEach(n => gsap.from($('.im>div', n), { xPercent: -110, duration: 1.1, ease: 'power2.out', clearProps: 'all', scrollTrigger: { trigger: n, start: 'top 80%', toggleActions: 'play none none none' } }));
  }

  /* services track: native swipe on touch, drag with momentum on desktop */
  const tr = $('.trk'), bar = $('.prog div');
  if (tr) {
    const paint = () => { const m = tr.scrollWidth - tr.clientWidth; bar.style.transform = `scaleX(${m > 4 ? 0.3 + 0.7 * tr.scrollLeft / m : 1})`; };
    tr.addEventListener('scroll', paint, { passive: true }); paint();
    if (!touch) {
      let down = false, x0 = 0, s0 = 0, vx = 0, lx = 0, lt = 0, moved = 0; // vx is in px per second
      tr.addEventListener('pointerdown', e => { if (e.button) return; down = true; x0 = lx = e.clientX; lt = e.timeStamp; s0 = tr.scrollLeft; vx = moved = 0; });
      addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - x0, dt = Math.max(1, e.timeStamp - lt); moved = Math.max(moved, Math.abs(d)); vx = vx * 0.6 + (e.clientX - lx) / dt * 1000 * 0.4; lx = e.clientX; lt = e.timeStamp; tr.scrollLeft = s0 - d; });
      const end = e => { if (!down) return; down = false; if (e.type === 'pointercancel' || e.timeStamp - lt > 60) vx = 0; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
      gsap.ticker.add((t, dt) => { if (!down && Math.abs(vx) > 8) { tr.scrollLeft -= vx * dt / 1000; vx *= Math.exp(-dt / 260); } });
      tr.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
      tr.addEventListener('dragstart', e => e.preventDefault());
    }
  }
};
