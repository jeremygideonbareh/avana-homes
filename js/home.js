/* Home page motion. Timings and triggers follow the reference build. */
window.pageInit = function () {
  const U = window.UI, { $, $$, reveal, reduced, touch } = U;
  const ease = 'avana';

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
  if (!reduced) {
    const em = new SplitText('.first h1 i', { type: 'chars' });
    const tl = gsap.timeline({ paused: true, onComplete: () => em.revert() })
      .from('.first h1 .w>span', { yPercent: 130, duration: 1.2, stagger: 0.1, ease }, 0)
      .from(em.chars, { yPercent: 40, autoAlpha: 0, filter: 'blur(5px)', duration: 1.2, stagger: 0.07, ease }, 0.45)
      .from('.first .dl', { autoAlpha: 0, duration: 1.5, ease }, 0.6)
      .from('.deck', { yPercent: 130, autoAlpha: 0, duration: 1.6, ease }, 0.35)
      .from('.first-r .btn', { autoAlpha: 0, yPercent: 60, duration: 1, ease, clearProps: 'all' }, 0.9)
      .from('.hd-in>*', { autoAlpha: 0, y: -14, duration: 1, stagger: 0.08, ease, clearProps: 'all' }, 0.4);
    U.ready.then(() => tl.play());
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
  const links = $$('.areas-list a'), pics = $$('.areas-r img'); let on = 0, z = 2;
  if (pics.length) {
    gsap.set(pics.slice(1), { clipPath: 'inset(0% 100% 100% 0%)' });
    const show = i => {
      if (i === on) return; links[on].classList.remove('on'); links[i].classList.add('on'); on = i;
      gsap.killTweensOf(pics[i]); gsap.set(pics[i], { zIndex: ++z });
      gsap.fromTo(pics[i], { clipPath: 'inset(0% 100% 100% 0%)', scale: 1.12 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: reduced ? 0 : 1.3, ease });
    };
    links.forEach((l, i) => { l.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(i); }); l.addEventListener('focus', () => show(i)); });
  }
  if (!reduced) {
    gsap.from(links, { xPercent: -20, autoAlpha: 0, duration: 1, stagger: 0.1, ease, clearProps: 'all', scrollTrigger: { trigger: '.areas-list', start: 'top 84%', once: true } });
    if (innerWidth > 900) {
      gsap.fromTo('.areas-r>div', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.areas-r', scrub: true } });
      gsap.from('.areas-r', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease, clearProps: 'clipPath', scrollTrigger: { trigger: '.areas-r', start: 'top 82%', once: true } });
    }
  }

  /* key figures: the page turns deep green, digits roll up */
  ScrollTrigger.create({ trigger: '.facts', start: 'top 45%', end: 'bottom 45%', onToggle: s => { $('.tone').classList.toggle('deep', s.isActive); $('.dock').classList.toggle('inv', s.isActive); } });
  $$('.num').forEach(n => {
    const t = n.dataset.v; n.setAttribute('role', 'img'); n.setAttribute('aria-label', t);
    n.innerHTML = [...t].map(c => /\d/.test(c)
      ? `<span class="d" aria-hidden="true"><span data-to="${c}">${Array.from({ length: +c + 1 }, (_, i) => `<b>${i}</b>`).join('')}</span></span>`
      : `<span class="c" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const cols = $$('.d>span', n), y = i => { const k = +cols[i].dataset.to; return k ? -100 * k / (k + 1) : 0; };
    if (reduced) gsap.set(cols, { yPercent: y });
    else gsap.fromTo(cols, { yPercent: i => (+cols[i].dataset.to ? 0 : 100) }, { yPercent: y, duration: 1.4, stagger: 0.12, ease: 'sine.inOut', scrollTrigger: { trigger: n, start: 'top 94%', once: true } });
  });

  /* most watched: sticky stage, each picture wipes up over the last */
  const feat = $('.feat');
  if (feat) {
    const bg = $$('.feat-bg>div'), im = $$('.feat-im .s'), N = bg.length, ds = $$('.feat-d .p>span'), tt = $('.feat-t .tt'), nn = $('.feat-n .nn'); let cur = 0;
    const list = bg.map(b => ({ id: b.dataset.id, title: b.dataset.t }));
    const go = i => {
      if (i === cur) return; const down = i > cur, old = cur; cur = i;
      gsap.to([tt, nn], { yPercent: -100 * i / N, duration: 0.7, ease, overwrite: true });
      gsap.killTweensOf(ds); ds.forEach((d, k) => { if (k !== i && k !== old) gsap.set(d, { yPercent: 110, autoAlpha: 0 }); });
      gsap.to(ds[old], { yPercent: down ? -110 : 110, autoAlpha: 0, duration: 0.35, ease });
      gsap.fromTo(ds[i], { yPercent: down ? 110 : -110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.55, delay: 0.2, ease: 'power3.out' });
      $('.feat-c').dataset.open = list[i].id; $('.feat-c').setAttribute('aria-label', 'Open ' + list[i].title);
    };
    gsap.set(ds.slice(1), { yPercent: 110, autoAlpha: 0 });
    gsap.set([...bg.slice(1), ...im.slice(1)], { clipPath: 'inset(100% 0% 0% 0%)' });
    const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, scrollTrigger: { trigger: feat, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : touch ? 0.35 : 0.9, invalidateOnRefresh: true } });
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
    tl.eventCallback('onUpdate', () => { const t = tl.time(); let i = 0; for (let k = 1; k < N; k++) if (t > k - 0.3) i = k; go(i); });
    if (!reduced) {
      gsap.fromTo('.feat-c', { y: () => innerHeight * 0.55 }, { y: 0, duration: 1.5, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: feat, start: 'top 60%', once: true } });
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
    $$('.cap').forEach((c, i) => gsap.from($('.im', c), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, delay: i * 0.09, ease, clearProps: 'clipPath', scrollTrigger: { trigger: '.trk', start: 'top 85%', once: true } }));
    gsap.from('.prog', { scaleX: 0, transformOrigin: '0 0', duration: 0.9, ease, scrollTrigger: { trigger: '.prog', start: 'top 92%', once: true } });
    $$('.ni').forEach(n => gsap.from($('.im>div', n), { xPercent: -110, duration: 1.1, ease: 'power2.out', clearProps: 'all', scrollTrigger: { trigger: n, start: 'top 80%', once: true } }));
  }

  /* services track: native swipe on touch, drag with momentum on desktop */
  const tr = $('.trk'), bar = $('.prog div');
  if (tr) {
    const paint = () => { const m = tr.scrollWidth - tr.clientWidth; bar.style.transform = `scaleX(${m > 4 ? 0.3 + 0.7 * tr.scrollLeft / m : 1})`; };
    tr.addEventListener('scroll', paint, { passive: true }); paint();
    if (!touch) {
      let down = false, x0 = 0, s0 = 0, vx = 0, lx = 0, moved = 0;
      tr.addEventListener('pointerdown', e => { if (e.button) return; down = true; x0 = lx = e.clientX; s0 = tr.scrollLeft; vx = moved = 0; });
      addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - x0; moved = Math.max(moved, Math.abs(d)); vx = vx * 0.6 + (e.clientX - lx) * 0.4; lx = e.clientX; tr.scrollLeft = s0 - d; });
      addEventListener('pointerup', () => { down = false; });
      gsap.ticker.add(() => { if (!down && Math.abs(vx) > 0.2) { tr.scrollLeft -= vx; vx *= 0.94; } });
      tr.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
      tr.addEventListener('dragstart', e => e.preventDefault());
    }
  }
};
