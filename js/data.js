/* Avana listings. Every fact below comes from Avana's own Instagram posters and captions.
   views: public reel view count read on 2 Dec 2026. null = Instagram did not show it publicly. */
(function () {
  const AS_OF = '2 Dec 2026';
  const PHONE = '918414085462';
  const IG = 'https://www.instagram.com/avana_realestate_meghalaya/';

  const AREAS = [
    { id: 'umsawli', name: 'Umsawli', full: 'Umsawli & New Secretariat', img: 'p/DgHK5lTRo2T-1' },
    { id: 'umpling', name: 'Umpling', full: 'Umpling & Pynthor', img: 'p/DgJQKVSywgL-1' },
    { id: 'mawpdang', name: 'Mawpdang', full: 'Ummir & Mawpdang', img: 'p/DgJPpE_Ssvd-2' },
    { id: 'mawpat', name: 'Mawpat', full: 'Mawpat, Mawkasiang & Mawlong', img: 'p/DgJRWPCybkl-1' },
    { id: 'diengpasoh', name: 'Diengpasoh', full: 'Diengpasoh', img: 'p/DgbVMUbS5Gd-1' },
    { id: 'laitkor', name: 'Laitkor', full: 'Laitkor', img: 'p/DgJNPHSytDc-1' },
    { id: 'upper', name: 'Upper Shillong', full: 'Upper Shillong', img: 'p/Dgakw_VyNpY-2' },
    { id: 'umroi', name: 'Umroi', full: 'Umroi', img: 'p/DgA6gLAyzmt-1' }
  ];

  const NEAR = { secretariat: 'New Secretariat', stadium: 'Football stadium', campus: 'University or college', hospital: 'Hospital', school: 'School & market', airport: 'Airport' };

  // rate = rupees per sq ft, total = fixed asking price in rupees, plots = sold in smaller plots,
  // ns = the poster or caption says New Shillong, disp = the poster says 'picture for display purpose only'
  const L = [
    { id: 'DgJQKVSywgL', title: 'Two-storey house in Umpling', place: 'Umpling', area: 'umpling', type: 'house', size: 5000, total: 25000000, near: ['hospital'], nearText: 'Near Windermere Hospital', views: 2288, likes: 18, date: '2026-11-24', urgent: true, disp: true, imgs: 3 },
    { id: 'DgJe6CExxJH', title: 'Main road plot in Pynthor', place: 'Pynthor', area: 'umpling', type: 'plot', size: 8000, plus: true, total: 65000000, near: ['school'], nearText: '1 minute from the market and BDW School', views: 1408, likes: 4, date: '2026-11-24', road: true, disp: true, imgs: 2 },
    { id: 'DgbVMUbS5Gd', ns: true, title: 'Open hillside in Diengpasoh', place: 'Diengpasoh', area: 'diengpasoh', type: 'plot', size: 20000, rate: 200, plots: true, near: [], nearText: 'About 1 km from the main road', views: 1400, likes: 8, date: '2026-12-01', disp: true, imgs: 1 },
    { id: 'DgJRWPCybkl', ns: true, title: 'Pine-side plot in Mawkasiang', place: 'Mawkasiang', area: 'mawpat', type: 'plot', size: 5000, rate: 1400, near: [], nearText: '2 minutes from the main road', views: 675, likes: 3, date: '2026-11-24', disp: true, imgs: 1 },
    { id: 'DgbU5qvyCkh', ns: true, title: 'Starter plot in Mawlong', place: 'Mawlong', area: 'mawpat', type: 'plot', size: 2645, rate: 620, near: ['secretariat'], nearText: '10 minutes from the New Secretariat, near Lavee’s Pool House', views: 565, likes: 3, date: '2026-12-01', disp: true, imgs: 1 },
    { id: 'DgJPpE_Ssvd', ns: true, title: 'Three acres on the Mawkhanu road', place: 'Mawpdang', area: 'mawpdang', type: 'acreage', size: 130680, sizeText: '3 acres', rate: 600, plots: true, near: ['stadium'], nearText: '3 km from the Mawkhanu football stadium', views: 535, likes: 4, date: '2026-11-24', road: true, urgent: true, nego: true, disp: true, imgs: 2 },
    { id: 'DgbVUH4y7Re', title: 'Levelled plot in Umlyngka', place: 'Umlyngka, Laimer', area: 'upper', type: 'plot', size: 2530, rate: 1100, near: [], nearText: 'Umlyngka Pdengshnong', views: 451, reels: 2, likes: 2, date: '2026-12-01', disp: true, imgs: 1, extra: ['p/Dgakw_VyNpY-1', 'p/Dgakw_VyNpY-2'] },
    { id: 'DgHK5lTRo2T', ns: true, title: 'Umsawli main road land', place: 'Umsawli', area: 'umsawli', type: 'plot', size: 24000, rate: 2500, near: ['secretariat'], nearText: '10 minutes from the New Secretariat, opposite the District Session Judge', views: 424, likes: 0, date: '2026-11-23', road: true, disp: true, imgs: 2 },
    { id: 'DgbVgt0SgLW', ns: true, title: 'Family plot in Mawier, Mawpat', place: 'Mawpat', area: 'mawpat', type: 'plot', size: 3200, rate: 1000, near: ['hospital', 'campus'], nearText: 'Near Nazareth Hospital and ICFAI University', views: 418, likes: 2, date: '2026-12-01', imgs: 1 },
    { id: 'DgJNPHSytDc', title: 'Terraced plot in Laitkor', place: 'Laitkor', area: 'laitkor', type: 'plot', size: 2600, rate: 990, near: ['campus'], nearText: '1 minute from the main road, behind Woodland Institute of Nursing', views: 339, likes: 0, date: '2026-11-24', urgent: true, disp: true, imgs: 2 },
    { id: 'DgHF9O5RPci', ns: true, title: 'Umsawli land near IIM', place: 'Umsawli', area: 'umsawli', type: 'plot', size: 20000, rate: 2500, plots: true, nego: true, near: ['campus', 'secretariat'], nearText: 'Near Martin Luther University and IIM, 10 minutes from the New Secretariat', views: null, likes: 0, date: '2026-11-23', urgent: true, disp: true, imgs: 2 },
    { id: 'DgGykicxgLP', ns: true, title: 'Ummir main road plot', place: 'Ummir', area: 'mawpdang', type: 'plot', size: 6000, rate: 1200, near: ['stadium'], nearText: '7 minutes from the Mawkhanu football stadium', views: null, likes: 1, date: '2026-11-23', road: true, disp: true, imgs: 1 },
    { id: 'DgGyLinR55b', ns: true, title: 'Highway plot to Mawkhanu', place: 'Ummir', area: 'mawpdang', type: 'plot', size: 6000, rate: 850, near: ['stadium'], nearText: '10 minutes from the Mawkhanu football stadium', views: null, likes: 0, date: '2026-11-23', road: true, disp: true, imgs: 1 },
    { id: 'DgGxvNYRRi2', ns: true, title: 'One acre in Mawpat Bribah', place: 'Mawpat', area: 'mawpat', type: 'acreage', size: 43560, sizeText: '1 acre', rate: 1400, plots: true, near: ['secretariat'], nearText: '5 minutes from the New Secretariat, with a view of it', views: null, likes: 0, date: '2026-11-23', render: 'Artist’s view of the New Secretariat nearby, not the plot', imgs: 1 },
    { id: 'DgA6gLAyzmt', title: 'Pine land in Umphrew Block 4', place: 'Umphrew', area: 'umroi', type: 'plot', size: 3000, plus: true, rate: 250, near: ['airport'], nearText: 'Near Umroi Airport', views: null, likes: 1, date: '2026-11-21', urgent: true, imgs: 2 },
    { id: 'Df-MbLRy3Hq', title: 'Laitkor plot on the Pomlakrai road', place: 'Laitkor', area: 'laitkor', type: 'plot', size: 3800, approx: true, rate: 950, total: 3600000, near: [], nearText: 'On the Pomlakrai road', views: null, likes: 1, date: '2026-11-20', imgs: 1 },
    { id: 'Df7toXgSX_D', ns: true, title: 'View plot in Mawdiangdiang', place: 'Mawdiangdiang', area: 'umsawli', type: 'plot', size: 14000, rate: 1900, near: ['secretariat'], nearText: 'Off the Umsawli main road, with a view of the New Secretariat', views: null, likes: 5, date: '2026-11-19', urgent: true, imgs: 1 },
    { id: 'Df7rnp-yCBc', title: 'One acre on Diengpasoh Jaroit road', place: 'Diengpasoh', area: 'diengpasoh', type: 'acreage', size: 43560, sizeText: '1 acre', rate: 240, nego: true, near: [], nearText: 'On the Diengpasoh Jaroit main road', views: null, likes: 1, date: '2026-11-19', road: true, urgent: true, imgs: 2 },
    { id: 'Df5xSL3x7wB', ns: true, title: 'Ridge plot in Lyngkien', place: 'Lyngkien', area: 'umsawli', type: 'plot', size: 6000, rate: 1600, nego: true, near: ['secretariat'], nearText: 'Near the New Secretariat', views: null, likes: 1, date: '2026-11-18', imgs: 1 }
  ];

  const store = {
    get(k, d) { try { const v = localStorage.getItem('avana:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('avana:' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } window.dispatchEvent(new CustomEvent('avana:' + k)); }
  };

  // Edits made in the client desk (price, views, status) are applied over the base data.
  function listings() {
    const edits = store.get('edits', {});
    return store.get('added', []).concat(L).map(p => {
      const e = edits[p.id] || {}, o = Object.assign({ status: 'available' }, p, e);
      if (e.total && p.rate) o.rate = Math.round(e.total / p.size); // keep the rate true to an edited total
      o.pics = p.photos || Array.from({ length: p.imgs }, (_, i) => `assets/img/p/${p.id}-${i + 1}.webp`).concat((p.extra || []).map(x => `assets/img/${x}.webp`));
      o.cost = o.total || (o.rate ? o.rate * o.size : null);
      o.reel = p.added ? p.reel || '' : IG + 'reel/' + p.id + '/';
      o.areaName = AREAS.find(a => a.id === o.area).full;
      return o;
    });
  }
  const ranked = list => (list || listings()).filter(p => p.views != null).sort((a, b) => b.views - a.views);

  const nf = new Intl.NumberFormat('en-IN');
  const trim = n => String(+n.toFixed(2));
  function money(n) {
    if (n >= 1e7) return '₹' + trim(n / 1e7) + ' Cr';
    if (n >= 1e5) return '₹' + trim(n / 1e5) + ' lakh';
    return '₹' + nf.format(Math.round(n));
  }
  const sizeText = p => (p.approx ? 'About ' : '') + (p.sizeText || nf.format(p.size) + (p.plus ? '+' : '') + ' sq ft');
  const priceText = p => p.total ? money(p.total) : '₹' + nf.format(p.rate) + ' / sq ft';
  const priceSub = p => p.total ? (p.rate ? '₹' + nf.format(p.rate) + ' / sq ft' : 'Full asking price') : p.plots ? '2,500 sq ft for ' + money(2500 * p.rate) : 'About ' + money(p.cost) + ' in total';
  const typeText = { house: 'House', plot: 'Plot', acreage: 'Acreage' };
  const dateText = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  // one photo, two widths: the browser picks the small file for cards and thumbnails
  const pic = (src, sizes) => /^data:/.test(src) ? `src="${src}"` : `src="${src}" srcset="${src.replace('.webp', '-s.webp')} 560w, ${src} 960w" sizes="${sizes}"`;
  const wa = t => 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(t);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  window.Avana = { AS_OF, PHONE, IG, AREAS, NEAR, listings, ranked, store, nf, money, sizeText, priceText, priceSub, typeText, dateText, pic, wa, esc };
})();
