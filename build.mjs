// Builds index.html, properties.html and desk.html. Run: node build.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';

const ctx = { window: { dispatchEvent() {} }, CustomEvent: class {}, Intl, Date, URLSearchParams, encodeURIComponent };
vm.runInNewContext(fs.readFileSync('js/data.js', 'utf8'), ctx);
const A = ctx.window.Avana, all = A.listings(), rank = A.ranked(all), esc = A.esc, nf = A.nf;
const v = f => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const ico = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* Avana's own mark, redrawn as vector from the Instagram profile picture */
const bars = [...[0, 1, 2, 3, 4].map(i => [357 + i * 16, 150 - i * 6.2, 318 + i * 7.6]), ...[0, 1, 2, 3].map(i => [529 + i * 17, 158 + i * 7, 378 - i * 8])];
const mark = loader => `<svg viewBox="60 100 780 372" ${loader ? 'role="img" aria-label="Avana Real Estate"' : 'aria-hidden="true"'}>
${bars.map((b, i) => `<rect class="lg-bar" style="--i:${i}" x="${b[0]}" y="${b[1].toFixed(0)}" width="10" height="${(b[2] - b[1]).toFixed(0)}" fill="currentColor"/>`).join('')}
<path class="lg-bar" style="--i:5" d="M437 106 496 148V196L470 208V372L437 354Z" fill="currentColor" fill-opacity=".5"/><path class="lg-bar" style="--i:7" d="M474 190 521 150V384L474 374Z" fill="currentColor" fill-opacity=".78"/>
${[['M246 344Q278 268 342 243', 0], ['M304 316Q322 296 342 285', 1], ['M604 243Q686 276 711 372', 2], ['M604 285Q646 306 667 352', 3]].map(a => `<path class="lg-arc" style="--i:${a[1]}" pathLength="1" d="${a[0]}" fill="none" stroke="currentColor" stroke-width="13"/>`).join('')}
<path class="lg-roof" style="--d:.1" pathLength="1" d="M70 446 332 317 588 446V466H545L332 350 118 466H70Z" fill="currentColor"/><path class="lg-roof" style="--d:.35" pathLength="1" d="M522 402 622 348 832 446V466H795L622 378 560 410Z" fill="currentColor"/>
<path class="lg-win" style="--i:4" d="M738 366H776V375H769V410L745 399V375H738Z" fill="currentColor"/>
${[[292, 382, 35], [333, 382, 35], [292, 423, 35], [333, 423, 35], [600, 400, 19], [624, 400, 19], [600, 424, 19], [624, 424, 19]].map((w, i) => `<rect class="lg-win" style="--i:${i % 4}" x="${w[0]}" y="${w[1]}" width="${w[2]}" height="${w[2]}" fill="currentColor"/>`).join('')}</svg>`;

const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-down" viewBox="0 0 12 12"><path d="M6 1v10M1.8 6.8 6 11l4.2-4.2"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h16M13.5 5.5 20 12l-6.5 6.5"/></symbol>
<symbol id="i-ne" viewBox="0 0 24 24"><path d="M6 18 18 6M8.5 6H18v9.5"/></symbol>
<symbol id="i-left" viewBox="0 0 24 24"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></symbol><symbol id="i-right" viewBox="0 0 24 24"><path d="m9.5 5.5 6.5 6.5-6.5 6.5"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></symbol><symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20S3.5 15 3.5 8.9A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 2.5C20.500 15 12 20 12 20Z"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6.500-5.700-6.500-11a6.500 6.500 0 0 1 13 0c0 5.300-6.500 11-6.500 11Z"/><circle cx="12" cy="10" r="2.300"/></symbol>
<symbol id="i-home" viewBox="0 0 24 24"><path d="m3.500 11.500 8.500-7 8.500 7M6 9.800V20h12V9.800"/></symbol>
<symbol id="i-rupee" viewBox="0 0 24 24"><path d="M7 5h10M7 9.500h10M7 14h2.500c6 0 6-9 0-9M8.500 14l6.500 6"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></symbol>
<symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 8h9M18 8h2M4 16h2M11 16h9"/><circle cx="15.500" cy="8" r="2.300"/><circle cx="8.500" cy="16" r="2.300"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24"><path d="M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z"/></symbol>
<symbol id="i-rank" viewBox="0 0 24 24"><path d="M4 6h16M4 12h11M4 18h6"/></symbol>
<symbol id="i-ig" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><path d="M16.700 7.300h.01"/></symbol>
<symbol id="i-share" viewBox="0 0 24 24"><path d="M12 15V4M8 7.500 12 3.500l4 4M5 12.500V20h14v-7.500"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><path d="M4.500 6h15v13.500h-15zM4.500 10.500h15M8.500 3.500V7M15.500 3.500V7"/></symbol>
<symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10.500 20.500h3"/></symbol></defs></svg>`;

const menus = {
  props: [['All properties', 'properties.html'], ['Most watched', 'properties.html?view=rank'], ['Newest first', 'properties.html?sort=new'], ['Houses', 'properties.html?type=house'], ['Plots', 'properties.html?type=plot'], ['Acreage', 'properties.html?type=acreage']],
  areas: A.AREAS.map(a => [esc(a.full), 'properties.html?area=' + a.id]),
  avana: [['What we do', 'index.html#what'], ['About Avana', 'index.html#about'], ['Services', 'index.html#services'], ['Latest', 'index.html#latest'], ['Contact', 'index.html#contact']]
};
const col = (k, l) => `<div class="mega-col" data-col="${k}">${l.map((x, i) => `<a href="${x[1]}"><span style="--i:${i}">${x[0]}</span></a>`).join('')}</div>`;

const head = (o) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${o.title}</title><meta name="description" content="${o.desc}">${o.noindex ? '<meta name="robots" content="noindex">' : `<meta property="og:title" content="${o.title}"><meta property="og:description" content="${o.desc}"><meta property="og:type" content="website"><meta property="og:image" content="https://jeremygideonbareh.github.io/avana-homes/assets/img/og.jpg"><meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#06184f"><link rel="icon" href="assets/img/icon.svg" type="image/svg+xml">
<script>(function(d){d.classList.add('js');try{if(localStorage.getItem('avana:motion')==='off')d.classList.add('reduced');if(sessionStorage.getItem('avana:nav')||sessionStorage.getItem('avana:seen')){d.classList.add('quick')}sessionStorage.removeItem('avana:nav');sessionStorage.setItem('avana:seen','1')}catch(e){}setTimeout(function(){if(!window.UI)d.classList.add('done')},8000)})(document.documentElement)</script>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/playfair-600.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/fonts/general-sans-500.woff2" crossorigin><link rel="preload" as="font" type="font/woff2" href="assets/fonts/playfair-500i.woff2" crossorigin>
<link rel="stylesheet" href="${v('css/base.css')}"><link rel="stylesheet" href="${v('css/panels.css')}"><link rel="stylesheet" href="${v(o.css)}">${o.preload || ''}
</head>
<body${o.solid ? ' data-solid' : ''}>
<div id="ld"><svg class="ap" aria-hidden="true"><path fill="#06184f" fill-rule="evenodd" d="M-9-9H9999V9999H-9Z"/></svg><div class="mk">${mark(true)}<div class="nm" aria-hidden="true">${[...'AVANA'].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</div><div class="sb">Real Estate, Meghalaya</div></div><div class="br" aria-hidden="true"><div><i></i></div><span>0%</span></div></div>
<div class="curtain" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>${sprite}
<header class="hd"><div class="hd-in"><a class="logo" href="index.html" aria-label="Avana Real Estate, home">${mark()}<b>Avana</b></a>
<nav class="nav" aria-label="Main"><button data-menu="props" aria-expanded="false" aria-controls="mega">Properties ${ico('down')}</button><button data-menu="areas" aria-expanded="false" aria-controls="mega">Areas ${ico('down')}</button><button data-menu="avana" aria-expanded="false" aria-controls="mega">Avana ${ico('down')}</button></nav>
<div class="hd-r"><button data-shortlist>Saved <span class="heart-n"></span></button><button class="lnk" data-book="">Book a tour</button><button class="burger" data-menu="mob" aria-expanded="false" aria-controls="mega">Menu</button></div></div>
<div class="mega" id="mega"><div class="mega-in">${col('props', menus.props)}${col('areas', menus.areas)}${col('avana', menus.avana)}${col('mob', [['All properties', 'properties.html'], ['Most watched', 'properties.html?view=rank'], ['Areas', 'index.html#areas'], ['Services', 'index.html#services'], ['About Avana', 'index.html#about'], ['Contact', 'index.html#contact']])}<div class="mega-foot"><a class="dm" href="${A.IG}" target="_blank" rel="noopener">Instagram</a><a class="dm" href="tel:+918414085462">+91 84140 85462</a></div></div></div></header>
<div class="shade nav-s"></div>`;

const panel = (id, title, wide, body = '', foot = true) => `<aside class="panel${wide ? ' wide' : ''}" id="${id}" role="dialog" aria-modal="true" aria-label="${title}"><div class="panel-h"><h2>${title}</h2><button class="x" data-close aria-label="Close">${ico('x')}</button></div><div class="panel-b">${body}</div>${foot ? '<div class="panel-f"></div>' : ''}</aside>`;
const foot = (o) => `
<footer class="ft"><div class="ft-main"><div class="ft-co"><h3>Avana Real Estate</h3><p>Shillong, Meghalaya</p><a class="l" href="tel:+918414085462">+91 84140 85462</a><a class="l" href="${A.IG}" target="_blank" rel="noopener">@avana_realestate_meghalaya</a><div class="row"><a class="btn white s" href="properties.html">All properties</a><a class="btn line s" href="${A.wa('Hello Avana Real Estate, I have a question about a property.')}" target="_blank" rel="noopener">WhatsApp</a></div></div>
<nav class="ft-col" aria-label="Properties"><h3>Properties</h3>${menus.props.map(x => `<a href="${x[1]}">${x[0]}</a>`).join('')}</nav>
<nav class="ft-col" aria-label="Areas"><h3>Areas</h3>${A.AREAS.map(a => `<a href="properties.html?area=${a.id}">${a.name}</a>`).join('')}</nav>
<nav class="ft-col" aria-label="Avana"><h3>Avana</h3>${menus.avana.map(x => `<a href="${x[1]}">${x[0]}</a>`).join('')}</nav>
<nav class="ft-col" aria-label="For the team"><h3>For the team</h3><a href="desk.html">Avana Desk</a></nav></div>
<div class="ft-meta"><span>© 2026 Avana Real Estate</span><button data-motion class="mo"></button></div>
<p class="ft-cred">Design demo. Prices, sizes and distances come from Avana’s Instagram posts. View counts were read on ${A.AS_OF}. Property photos are Avana’s own. The wide hill scenes are illustrations, not listed properties.</p>
<div class="wm" aria-hidden="true">${[...'Avana'].map(c => `<span>${c}</span>`).join('')}</div></footer>`;
const tail = (o) => `
${o.dock ? '<div class="dock"><button class="btn" data-book="">Book a tour</button></div>' : ''}
<div class="cur" aria-hidden="true"></div><div class="shade top"></div>
${panel('pp', 'Property')}${panel('sl', 'Your shortlist', true)}${panel('bk', 'Book a tour')}${o.panels || ''}
<div class="toast" role="status" aria-live="polite"></div>
<script>document.querySelectorAll('.mo').forEach(function(b){b.textContent=document.documentElement.classList.contains('reduced')?'Turn animation on':'Turn animation off'})</script>
<script src="${v('js/vendor.js')}" defer></script>
<script src="${v('js/data.js')}" defer></script><script src="${v('js/ui.js')}" defer></script><script src="${v(o.js)}" defer></script>
</body></html>`;

const img = (p, alt = '', x = '', sizes = '(max-width:900px) 92vw, 32vw') => `<img ${A.pic(p, sizes)} alt="${esc(alt)}" loading="lazy" decoding="async" ${x}>`;
const wide = (n, alt, x = '') => `<img src="assets/img/${n}.webp" srcset="assets/img/${n}-sm.webp ${n === 'sky' ? 1100 : 900}w, assets/img/${n}.webp ${n === 'sky' ? 2000 : 1600}w" sizes="100vw" alt="${alt}" loading="lazy" decoding="async" ${x}>`;

/* ---------------- home ---------------- */
const newest = all.slice().sort((a, b) => b.date.localeCompare(a.date) || (b.views || 0) - (a.views || 0))[0], low = all.filter(p => p.rate).sort((a, b) => a.rate - b.rate)[0];
const newest2 = newest.id === low.id ? all.find(p => p.id === 'DgbVgt0SgLW') : newest;
const deck = [[rank[0], 'Most watched'], [newest2, 'New this week'], [low, 'Lowest rate']];
const feat = rank.slice(0, 4), back = ['sky', 'plateau', 'road', 'terraces'];
const total = rank.reduce((s, p) => s + p.views, 0);
const areas5 = ['umsawli', 'umpling', 'mawpdang', 'mawpat', 'laitkor'].map(i => A.AREAS.find(a => a.id === i));
const ti = s => `<span class="ti"><img src="assets/img/p/${s}-s.webp" alt=""></span>`;
const caps = [['Buying land', 'Plots from 2,530 sq ft up to 3 acres', 'DgHK5lTRo2T-1', 'properties.html?type=plot'], ['Buying a house', 'See inside before you visit', 'DgJQKVSywgL-2', 'properties.html?type=house'], ['Site visits', 'Walk the land and its boundaries', 'DgHF9O5RPci-2', '#tour'], ['Main road frontage', 'For shops, offices and homes', 'DgJe6CExxJH-1', 'properties.html?flag=road'], ['Selling your property', 'A reel, a poster and real enquiries', 'DgJQKVSywgL-3', '#sell']];
const facts = [[String(all.length), 'Properties listed now'], [nf.format(1489), 'Followers on Instagram'], [nf.format(total), 'Views on our latest property reels'], [String(A.AREAS.length), 'Areas around Shillong'], ['₹' + low.rate, 'Lowest rate per sq ft'], ['3', 'Acres in the largest holding']];

fs.writeFileSync('index.html', head({ title: 'Avana Real Estate | Land and homes in Shillong, Meghalaya', desc: 'See every plot and house Avana has listed in Shillong and New Shillong, with prices, sizes, Instagram views and tour booking.', css: 'css/home.css', preload: '<link rel="preload" as="image" href="assets/video/hero.webp" media="(min-aspect-ratio:1/1)"><link rel="preload" as="image" href="assets/video/hero-m.webp" media="(max-aspect-ratio:1/1)">' }) + `
<main id="main">
<section class="first"><div class="first-bg"><div class="first-mv" style="position:absolute;inset:0;will-change:transform"><div data-arrive style="position:absolute;inset:0"><picture><source media="(max-aspect-ratio:1/1)" srcset="assets/video/hero-m.webp"><img src="assets/video/hero.webp" alt="" data-crit></picture><video muted loop playsinline autoplay preload="auto" aria-hidden="true" data-crit><source src="assets/video/hero-m.mp4" type="video/mp4" media="(max-aspect-ratio:1/1)"><source src="assets/video/hero.mp4" type="video/mp4"></video></div></div></div><div class="first-ov"></div>
<div class="first-in"><div><h1 class="t2xl" aria-label="Find land and homes in Meghalaya"><span class="w" aria-hidden="true"><span>Find land</span></span><span class="w" aria-hidden="true"><span>and homes in</span></span><span class="w" aria-hidden="true"><span><i>Meghalaya</i></span></span></h1><p class="dl">Plots and houses around Shillong, with the price, the size and the distance up front.</p></div>
<div class="first-r"><div class="deck" data-own-scroll>${deck.map(([p, k]) => `<a href="properties.html#${p.id}" data-open="${p.id}"><div><p class="k">${k}</p><p class="n">${esc(p.title)}, ${A.priceText(p)}</p></div><div class="im"><img ${A.pic(p.pics[0], '200px')} alt=""><span>${ico('ne')}</span></div></a>`).join('')}</div><a class="btn white" href="properties.html">See all properties</a></div></div></section>

<section class="block" id="what" data-warm><p class="topic dm" data-topic>What we do</p><h2 class="txl" data-title>From <i>hillside</i> plots ${ti('DgbVMUbS5Gd-1')} to <i>family</i> homes, we find the <i>places</i> ${ti('DgJQKVSywgL-1')} where Shillong lives ${ti('DgHK5lTRo2T-1')} & grows</h2></section>

<div class="tone"><section class="areas" id="areas" data-warm><div class="areas-l"><h2 class="tl" data-title>Explore the<br><i>hills</i></h2><nav class="areas-list" aria-label="Areas">${areas5.map((a, i) => `<a class="ts${i ? '' : ' on'}" href="properties.html?area=${a.id}"><span>${a.name}<small>${all.filter(p => p.area === a.id).length} listed</small>${i < 99 ? '<span class="only-m">' + ico('arrow') + '</span>' : ''}</span><span class="only-d">${ico('arrow')}</span><img src="assets/img/${a.img}-s.webp" alt="" loading="lazy"></a>`).join('')}</nav><p class="dl soft" data-fade>From the New Secretariat road to the fields of Laitkor, see what is for sale in each area.</p><a class="btn line" href="properties.html#all">View all areas</a></div><div class="areas-r"><div>${areas5.map((a, i) => `<img src="assets/img/${a.img}.webp" alt="${i ? '' : 'Open green land in Umsawli'}">`).join('')}</div></div></section>

<section class="facts"><div class="facts-h"><p class="topic dm" data-topic>Key figures</p><h2 class="tl" data-title>Real listings, real prices, and the interest to match</h2></div><div class="facts-g">${facts.map(f => `<div class="fact"><div class="num t2xl" data-v="${f[0]}">${f[0]}</div><p class="dl">${f[1]}</p></div>`).join('')}</div></section></div>

<section class="feat" id="watched" style="--n:${(feat.length - 0.45).toFixed(2)}" data-cur="Open property" aria-label="Most watched properties"><div class="feat-st"><div class="feat-bg">${feat.map((p, i) => `<div data-id="${p.id}" data-t="${esc(p.title)}">${wide(back[i], '')}</div>`).join('')}</div><div class="feat-cw"><button class="feat-c" data-open="${feat[0].id}" aria-label="Open ${esc(feat[0].title)}"><span class="tl">Most <i>watched</i></span><span class="feat-im" style="display:block"><span style="position:absolute;inset:0">${feat.map(p => `<span class="s"><img ${A.pic(p.pics[0], '(max-width:900px) 80vw, 23vw')} alt=""></span>`).join('')}</span></span><span class="feat-t ts" style="display:block"><span style="display:block" class="tt">${feat.map(p => `<b>${esc(p.title)}</b>`).join('')}</span></span><span class="feat-d dm" style="display:block">${feat.map(p => `<span class="p"><span>${A.priceText(p)}, ${A.sizeText(p)}<br>${nf.format(p.views)} views on Instagram</span></span>`).join('')}</span><span class="feat-n ds"><span class="nw"><span class="nn" style="display:block">${feat.map((p, i) => `<b>0${i + 1}</b>`).join('')}</span></span>/0${feat.length}</span></button></div></div></section>

<section class="all"><h2 class="tl" data-title>See every property<br>we have <i>listed</i></h2><a class="btn" href="properties.html">See all ${all.length} properties</a></section>

<section class="about" id="about"><p class="topic dm" data-topic>About us</p><h2 class="tl" data-title>We don’t only list properties. We connect buyers and sellers, and guide both through the sale in <i>Meghalaya</i></h2><p class="dl soft" data-fade>Avana is run from Shillong by Constan Shullai. You see the land, ask the questions and know the price before you decide.</p><button class="btn" data-book="">Book a tour</button></section>
<div class="para">${wide('villa', '')}</div>

<section class="caps" id="services" data-warm><div class="caps-h"><h2 class="tl" data-title>How we <i>help</i></h2><div><p class="dl soft" data-fade>One person to call, from the first visit to the handover.</p><div class="prog" aria-hidden="true"><div></div></div></div></div><div class="trk" data-cur="Drag" tabindex="0" role="group" aria-label="Services, scroll sideways">${caps.map(c => { const inner = `<div class="im"><div class="in">${img('assets/img/p/' + c[2] + '.webp', '', 'draggable="false"')}</div></div><h3 class="dl">${c[0]}</h3><p class="soft">${c[1]}</p>`; return c[3] === '#tour' ? `<a class="cap zoom" href="properties.html" data-book="">${inner}</a>` : c[3] === '#sell' ? `<a class="cap zoom" target="_blank" rel="noopener" href="${A.wa('Hello Avana Real Estate, I would like to sell my property. Location: ')}">${inner}</a>` : `<a class="cap zoom" href="${c[3]}">${inner}</a>`; }).join('')}</div></section>

<section class="news" id="latest" data-warm><div class="news-h"><h2 class="tl" data-title>Latest <i>reels</i></h2><a class="btn line only-d" href="${A.IG}" target="_blank" rel="noopener">See all on Instagram</a></div>
${[['New Shillong', 'New projects are rising near the New Secretariat', 'A walk past the roads and buildings under construction, a few minutes from several plots on this site.', '27 Nov 2026 · 997 views', 'DgPhb95yoqK-1', A.IG + 'reel/DgPhb95yoqK/'], ['Umpling', 'Step inside the yellow house near Windermere Hospital', 'The bay windows, the garden and the open kitchen. It is the most watched reel of the last twelve.', '24 Nov 2026 · 2,288 views', 'DgJQKVSywgL-1', A.IG + 'reel/DgJQKVSywgL/']].map(n => `<article class="ni"><div class="im zoom"><div><a href="${n[5]}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${img('assets/img/p/' + n[4] + '.webp')}</a></div></div><div class="tx"><div><p class="dm soft">${n[0]}</p><h3 class="tm" data-title><a href="${n[5]}" target="_blank" rel="noopener">${n[1]}</a></h3><p class="dl soft ds2" data-fade>${n[2]}</p></div><div class="bt ds soft"><span>${n[3]}</span>${ico('ne')}</div></div></article>`).join('')}<div class="mob only-m"><a class="btn line" href="${A.IG}" target="_blank" rel="noopener">See all on Instagram</a></div></section>

<section class="cta" id="contact" data-warm>${wide('sky', '')}<div class="cta-in"><h2 class="t2xl" data-title>Let’s <i>walk</i><br>the land</h2><p class="dl" data-fade>Pick a day, choose the properties you like, and we will show you around.</p><div class="row"><button class="btn" data-book="">Book a tour</button><a class="btn line" href="${A.wa('Hello Avana Real Estate, I would like some help finding a property.')}" target="_blank" rel="noopener">Ask on WhatsApp</a></div></div></section>
</main>` + foot({}) + tail({ js: 'js/home.js', dock: true }));

/* ---------------- properties ---------------- */
const sel = (id, label, ic) => `<label>${ico(ic)}<span class="sr">${label}</span><select id="${id}"></select></label>`;
fs.writeFileSync('properties.html', head({ title: 'All properties | Avana Real Estate, Shillong', desc: 'Search every plot, acreage and house Avana has for sale around Shillong by area, landmark, budget and size, and see which ones people watch most.', css: 'css/listings.css', preload: '<link rel="preload" as="image" href="assets/img/plateau.webp" media="(min-width:901px)">' }) + `
<main id="main">
<section class="lh"><div class="lh-bg"><div class="lh-mv" style="position:absolute;inset:0"><div data-arrive style="position:absolute;inset:0"><img src="assets/img/plateau.webp" srcset="assets/img/plateau-sm.webp 900w, assets/img/plateau.webp 1600w" sizes="100vw" alt="" data-crit></div></div></div>
<div class="lh-in"><h1 class="t2xl" aria-label="Find your place in the hills"><span class="w" aria-hidden="true"><span>Find your <i>place</i></span></span><span class="w" aria-hidden="true"><span>in the hills</span></span></h1><form class="hs" id="hs">${sel('h-area', 'Area', 'pin')}${sel('h-type', 'Type', 'home')}${sel('h-budget', 'Budget', 'rupee')}<button class="btn">Search</button></form></div></section>
<section class="ls" id="all"><div class="ls-h"><h2 class="tl" data-title>All <i>properties</i></h2><p class="dl soft">Every listing shows how many people have watched it on Instagram, so you can see what is getting attention.</p></div>
<div class="bar"><form id="qf" role="search">${ico('search')}<input class="inp" id="q" type="search" autocomplete="off" placeholder="Area, landmark or road" aria-label="Search by area, landmark or road" role="combobox" aria-expanded="false" aria-controls="sug" aria-autocomplete="list"><ul id="sug" role="listbox" aria-label="Suggestions" hidden></ul></form><button id="f-open">${ico('sliders')} Filters <span id="fc"></span></button><label id="sortw"><span class="sr">Sort by</span><select class="inp" id="sort"></select></label><div class="seg" role="group" aria-label="View"><button data-view="grid" aria-pressed="true">${ico('grid')}<span>Photos</span></button><button data-view="rank" aria-pressed="false">${ico('rank')}<span>Most watched</span></button></div></div>
<div class="ls-m"><aside id="f-side" aria-label="Filters" data-own-scroll><div id="f-body"></div></aside><div class="ls-r"><div class="ls-c"><h3 id="cnt" aria-live="polite"></h3><div id="tags"></div></div><div id="res" class="grid"></div></div></div></section>
<section class="tip"><div><h3 class="ts">Before you visit</h3><p class="dm soft">Save the ones you like with the heart. You can compare them side by side and book one tour for all of them.</p></div><div><h3 class="ts">Buying in Meghalaya</h3><p class="dm soft">The state has its own rules on who can buy land. Ask about your eligibility before you pay an advance.</p></div><div><h3 class="ts">Land sold in plots</h3><p class="dm soft">Some large holdings are divided. Open one, slide to the size you need and see the cost at the asking rate.</p></div></section>
</main>` + foot({}) + tail({ js: 'js/listings.js', panels: panel('filters', 'Filters').replace('<div class="panel-f"></div>', '<div class="panel-f"><button class="btn" id="f-go" data-r="1">Show</button></div>') }));

/* ---------------- desk ---------------- */
const tabs = [['board', 'Customers'], ['tours', 'Tours'], ['props', 'Properties'], ['demand', 'Demand']];
fs.writeFileSync('desk.html', head({ title: 'Avana Desk', desc: 'Customers, tours and listings.', css: 'css/desk.css', solid: true, noindex: true }) + `
<main id="main" class="dk"><div class="dk-h"><div><h1 class="tl">Avana <i>Desk</i></h1><p class="dm soft">Every tour request, customer and listing in one place.</p></div><div><button class="btn line" id="csv">Export to Excel</button><button class="btn" id="add">Add a customer</button></div></div>
<div class="note"><span>Demo: this desk saves to this browser only and has no login yet. The live version needs a secure account and a shared database.</span><button id="smp-x"><span id="smp">Remove sample customers</span></button></div>
<div id="kpi"></div><div class="tabs" role="tablist">${tabs.map(t => `<button role="tab" data-tab="${t[0]}" aria-selected="false">${t[1]}</button>`).join('')}<input class="inp" id="dq" type="search" placeholder="Search" aria-label="Search the desk"></div><div id="view" role="tabpanel"></div></main>` + foot({}) + tail({ js: 'js/desk.js', panels: panel('lp', 'Customer', false, '', false) + panel('ap', 'Add a customer', false, `<form novalidate><label class="fld"><span>Name</span><input name="name"><div class="err">Please enter a name</div></label><label class="fld"><span>WhatsApp number</span><input name="phone" type="tel" inputmode="tel"><div class="err">Please enter a 10 digit number</div></label><label class="fld"><span>Interested in</span><select name="prop"></select></label><label class="fld"><span>Preferred area</span><select name="area"></select></label><label class="fld"><span>Budget in rupees</span><input name="budget" type="number" min="0" inputmode="numeric"></label><label class="fld"><span>Came from</span><select name="source"><option>Instagram message</option><option>Phone call</option><option>WhatsApp</option><option>Referral</option><option>Walk in</option></select></label><label class="fld"><span>Note</span><textarea name="note"></textarea></label><button class="btn" style="width:100%">Save customer</button></form>`, false) }));

fs.writeFileSync('assets/img/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#06184f"/><path d="M8 42 28 30l20 12M36 37l9-6 13 9" fill="none" stroke="#fff" stroke-width="5"/><path d="M27 25V11M33 27V9M39 28V13" stroke="#dee9ff" stroke-width="3.5"/><path d="M24 42h8v8h-8z" fill="#fff"/></svg>`);
console.log('built', all.length, 'listings, total views', total);
