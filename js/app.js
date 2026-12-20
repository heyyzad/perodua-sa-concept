(function () {
  'use strict';
  const D = window.PSA;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const shell = $('#shell');

  /* ---------- state ---------- */
  let lang = localStorage.getItem('psa.lang') || 'bm';
  const T = (bm, en) => (lang === 'en' ? en : bm);
  const L = o => (o ? (lang === 'en' ? o.en : o.bm) : '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rm = n => 'RM' + Math.round(n).toLocaleString('en-MY');
  const rm0 = n => 'RM ' + Math.round(n).toLocaleString('en-MY');
  const M = id => D.models.find(m => m.id === id) || D.models.find(m => m.id === 'myvi');
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const C = Object.assign({ m: 'myvi', v: 0, dp: 0, y: 9, r: 5, show: 'myvi' }, load('psa.calc', {}));
  if (!D.models.some(m => m.id === C.m)) { C.m = 'myvi'; C.v = 0; }
  if (!D.models.some(m => m.id === C.show)) C.show = 'myvi';
  C.sv = C.sv || {}; C.sc = C.sc || {};
  const saveC = () => save('psa.calc', C);
  const Q = { name: '', phone: '', errs: {} };           // quick send under the calculator
  const FQ = { cat: 'all', q: '' };                      // Q&A filter

  (function detectSrc() {
    const q = new URLSearchParams(location.search);
    const h = new URLSearchParams((location.hash.split('?')[1] || ''));
    const s = q.get('src') || h.get('src');
    if (s && D.sources.some(x => x.id === s)) sessionStorage.setItem('psa.src', s);
  })();
  const autoSrc = () => sessionStorage.getItem('psa.src');

  /* ---------- money ---------- */
  function pmt(P, ratePct, years) {
    const n = years * 12, r = ratePct / 1200;
    if (P <= 0) return 0;
    return r ? P * r / (1 - Math.pow(1 + r, -n)) : P / n;
  }
  function quote(mid, vi, dp, y, r) {
    const m = M(mid), v = m.variants[Math.min(vi, m.variants.length - 1)];
    const price = v[1], dep = Math.round(price * dp / 100), loan = price - dep;
    const mo = pmt(loan, r, y), total = mo * y * 12;
    return { m, v, price, dep, loan, mo, interest: total - loan, total };
  }
  const varMo = (m, i) => { const v = m.variants[i]; return v[6] || quote(m.id, i, 0, 9, 5).mo; };
  const fromMo = m => varMo(m, 0);
  const maxReb = m => { const n = m.variants.map(v => v[5]).filter(x => typeof x === 'number'); return n.length ? Math.max(...n) : null; };
  const rebTxt = r => r ? (typeof r === 'number' ? rm(r) : r) : '';

  /* ---------- images & icons ---------- */
  const carSrc = (m, ci) => m.cuts[Math.min(ci || 0, m.cuts.length - 1)][2];
  const carImg = (m, ci, cls, lazy) => `<img src="${carSrc(m, ci)}" alt="Perodua ${esc(m.name)}"${cls ? ` class="${cls}"` : ''}${lazy === false ? '' : ' loading="lazy"'} draggable="false">`;
  const saImg = cls => `<img src="${D.sa.photo}" alt="${esc(D.sa.name)}"${cls ? ` class="${cls}"` : ''}>`;
  const svg = (p, f) => `<svg viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" stroke="${f ? 'none' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    wa: svg('<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/>', 1),
    tiktok: svg('<path d="M16.5 3a4.5 4.5 0 0 0 4.5 4.5v3.2a7.6 7.6 0 0 1-4.5-1.5v6.3A6.5 6.5 0 1 1 10 9v3.3a3.2 3.2 0 1 0 3.2 3.2V3z"/>', 1),
    arr: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    calc: svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0"/>'),
    wheel: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M12 14.2V21M9.9 11.3 3.5 9.4M14.1 11.3l6.4-1.9"/>'),
    swap: svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
    doc: svg('<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'),
    check: svg('<path d="M5 12.5l4.2 4L19 7"/>'),
    eng: svg('<path d="M4 10h3l2-3h6v3h3v6h-3v3H9l-2-3H4z"/>'),
    seat: svg('<path d="M8 4h5l1 9H9z"/><path d="M7 13h10v3H7zM9 16v4M15 16v4"/>'),
    gear: svg('<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v8M12 8v8M18 8v4H6"/>'),
    fuel: svg('<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"/><path d="M8 7h4"/>'),
    pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    shield: svg('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    rot: svg('<path d="M3 12c0-2.2 4-4 9-4s9 1.8 9 4-4 4-9 4"/><path d="M9 13l3 3-3 3"/>'),
    tag: svg('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')
  };
  const waUrl = txt => 'https://api.whatsapp.com/send?text=' + encodeURIComponent(txt);
  const openWA = txt => window.open(waUrl(txt), '_blank', 'noopener');

  /* ---------- shell ---------- */
  function frame(inner, opts) {
    opts = opts || {};
    const nav = [['tawaran', T('Tawaran', 'Offers')], ['model', T('Model', 'Models')], ['ansuran', T('Kira ansuran', 'Instalment')], ['proses', T('Proses', 'Process')], ['soal', T('Soal jawab', 'Q&A')], ['lokasi', T('Lokasi', 'Location')]];
    return `
<div class="util"><div class="wrap">
  <span class="on">${T('Zuhri online · balas dalam ±15 minit', 'Zuhri is online · replies in ~15 minutes')}</span>
  <span class="hide-m loc">${ICON.pin}${esc(D.outlet.name)}</span>
  <div class="sp">
    <a href="#" data-act="wa" class="ic-l">${ICON.wa}<span>${esc(D.sa.phone)}</span></a>
    <a href="${D.sa.tiktok}" target="_blank" rel="noopener" class="ic" aria-label="TikTok" title="TikTok">${ICON.tiktok}</a>
    <button class="lang" data-act="lang" aria-label="Language">${lang === 'bm' ? 'EN' : 'BM'}</button>
  </div>
</div></div>
<header class="hdr" id="hdr"><div class="wrap">
  <a class="brand" href="#/"><img class="plogo" src="${D.sa.logo}" alt="Perodua"><span class="who">${saImg()}<span><b>${esc(D.sa.name)}</b><small>Sales Advisor · Setia Alam</small></span></span></a>
  <nav class="nav" id="nav">${nav.map(([id, t]) => `<a href="#/${id}" data-nav="${id}">${t}</a>`).join('')}</nav>
  <div class="hdr-r">
    <a class="btn btn-r btn-s" href="#/borang?t=td">${T('Book test drive', 'Book a test drive')}</a>
    <button class="burger" data-act="burger" aria-label="Menu"><i></i><i></i><i></i></button>
  </div>
</div></header>
<main>${inner}</main>
${opts.noFoot ? '' : footer()}
${opts.noBar ? '' : `<nav class="mbar" aria-label="Quick actions">
  <a href="#/ansuran">${ICON.calc}${T('Kira', 'Calculate')}</a>
  <a href="#" class="wa" data-act="wa">${ICON.wa}WhatsApp</a>
  <a href="#/borang?t=td">${ICON.wheel}Test drive</a>
</nav>`}
<div class="toast" id="toast"></div>`;
  }
  function footer() {
    return `
<section class="fcta"><div class="wrap">
  <h2>${T('Dah jumpa yang berkenan? Pandu dulu.', 'Found the one? Drive it first.')}</h2>
  <div class="row"><a class="btn btn-w" href="#/borang?t=td">${T('Book test drive', 'Book a test drive')}</a><a class="btn btn-ol" href="#" data-act="wa">${ICON.wa}WhatsApp ${esc(D.sa.name)}</a></div>
</div></section>
<footer class="foot"><div class="wrap">
  <div class="cols">
    <div><img class="flogo" src="${D.sa.logoW}" alt="Perodua">
      <p><b style="color:#fff">${esc(D.sa.name)}</b> · Sales Advisor<br>${esc(D.outlet.name)}</p>
      <div class="soc"><a href="#" data-act="wa" aria-label="WhatsApp">${ICON.wa}</a><a href="${D.sa.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">${ICON.tiktok}</a></div></div>
    <div><h4>Model</h4>${D.models.map(m => `<a href="#/kereta/${m.id}">Perodua ${esc(m.name)}</a>`).join('')}</div>
    <div><h4>${T('Bantuan', 'Help')}</h4><a href="#/ansuran">${T('Kira ansuran', 'Instalment calculator')}</a><a href="#/proses">${T('Dokumen loan', 'Loan documents')}</a><a href="#/borang?t=tradein">Trade-in</a><a href="#/soal">${T('Soal jawab', 'Q&A')}</a></div>
    <div><h4>${T('Hubungi', 'Contact')}</h4><a href="#" data-act="wa">WhatsApp ${esc(D.sa.phone)}</a><a href="#/lokasi">${T('Lokasi outlet', 'Outlet location')}</a><a href="#/borang?t=td">Test drive</a></div>
  </div>
  <div class="bt"><span>© 2026 ${esc(D.sa.name)} · ${T('Laman peribadi Sales Advisor, bukan laman rasmi Perodua.', 'Personal site of a Sales Advisor, not an official Perodua website.')}</span>
    <span>${T('Konsep: harga dari poster Nov 2026; testimoni & gambar pelanggan ialah contoh.', 'Concept: prices from the Nov 2026 posters; testimonials & customer photos are samples.')} <a href="#/pengurus">${T('Paparan pengurus', 'Manager view')}</a> · <a href="#/kredit">${T('Sumber gambar', 'Image sources')}</a></span></div>
</div></footer>`;
  }

  /* ---------- home ---------- */
  const HERO_ORDER = ['myvi', 'ativa', 'traz', 'axia', 'alza', 'aruz'];
  function slideHTML(m, i) {
    const v = m.variants[0], rb = maxReb(m);
    return `<div class="slide${i === 0 ? ' on' : ''}" data-i="${i}">
      <div class="bg" style="background-image:url('${m.hero.replace('.jpg', '-w.jpg')}?v=6')"><i class="sh"></i></div>
      <div class="in"><div class="tx">
        <div class="kick">${rb ? `<span class="badge">${T('Rebat sehingga', 'Rebate up to')} ${rebTxt(rb)}</span>` : ''}${m.badge ? `<span class="badge wt">${L(m.badge)}</span>` : ''}</div>
        <h1><small>Perodua</small>${esc(m.name)}</h1>
        <p class="tagl">${L(m.tag)}</p>
        <div class="offer">
          <div><small>${T('Harga OTR dari', 'OTR from')}</small><b class="num">${rm(v[1])}</b></div>
          <div><small>${T('Bulanan dari', 'Monthly from')}</small><b class="num r">${rm(fromMo(m))}<em>/${T('bln', 'mo')}</em></b></div>
        </div>
        <div class="cta"><a class="btn btn-r" href="#/borang?t=td&m=${m.id}">${T('Book test drive', 'Book a test drive')}</a><a class="btn btn-ol" href="#/kereta/${m.id}">${T('Lihat', 'View')} ${esc(m.name)} ${ICON.arr}</a></div>
        <ul class="feat">${m.feat.map(f => `<li><b>${esc(f[0])}</b><span>${esc(T(f[1], f[2]))}</span></li>`).join('')}</ul>
      </div></div></div>`;
  }
  function nextSlot() {
    const d = new Date(Date.now() + 864e5);
    return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ms-MY', { weekday: 'long' }) + ', 10:00';
  }
  function pageHome() {
    const hs = HERO_ORDER.map(M), low = Math.min(...D.models.map(fromMo));
    return frame(`
<section class="hero" id="hero">
  ${hs.map(slideHTML).join('')}
  <div class="htabs"><div class="wrap">${hs.map((m, i) => `<button data-act="slide" data-i="${i}" class="${i === 0 ? 'on' : ''}"><i></i><b>${esc(m.name)}</b><span>${T('dari', 'from')} ${rm(fromMo(m))}/${T('bln', 'mo')}</span></button>`).join('')}</div></div>
</section>

<section class="quick"><div class="wrap"><div class="grid">
  <a href="#/ansuran"><span class="ic">${ICON.calc}</span><h3>${T('Kira ansuran', 'Calculate instalment')}</h3><b>${T('Bulanan dari', 'Monthly from')} ${rm(low)}</b><p>${T('Tukar deposit dan tempoh, tahu terus berapa sebulan.', 'Change deposit and tenure, see the monthly right away.')}</p><i>${ICON.arr}</i></a>
  <a href="#/borang?t=td"><span class="ic">${ICON.wheel}</span><h3>${T('Book test drive', 'Book a test drive')}</h3><b>${T('Slot terdekat', 'Next slot')}: ${nextSlot()}</b><p>${T('Pandu dulu, baru buat keputusan. Tak ada bayaran.', 'Drive first, decide later. No charge.')}</p><i>${ICON.arr}</i></a>
  <a href="#/borang?t=tradein"><span class="ic">${ICON.swap}</span><h3>${T('Nilai trade-in', 'Trade-in value')}</h3><b>${T('Kereta lama jadi deposit', 'Old car becomes the deposit')}</b><p>${T('Baki loan kereta lama diurus sekali.', 'Your old loan balance is handled in the same deal.')}</p><i>${ICON.arr}</i></a>
  <a href="#/proses"><span class="ic">${ICON.doc}</span><h3>${T('Dokumen loan', 'Loan documents')}</h3><b>${T('5 – 6 dokumen sahaja', 'Only 5 – 6 documents')}</b><p>${T('Senarai ikut jenis kerja. Tanda mana yang dah ada.', 'A list by job type. Tick what you already have.')}</p><i>${ICON.arr}</i></a>
</div>
<div class="why"><img src="${D.sa.badge}" alt="Perodua"><div class="wl"><b>${T('Kenapa Perodua', 'Why Perodua')}</b><span>${T('Jenama kereta nombor satu Malaysia', "Malaysia's best-selling car brand")}</span></div>
  <ul><li>${ICON.shield}<span><b>${T('Waranti 5 tahun', '5-year warranty')}</b>${T('atau 150,000 km', 'or 150,000 km')}</span></li>
  <li>${ICON.fuel}<span><b>${T('Sehingga 27.4 km/l', 'Up to 27.4 km/l')}</b>${T('enjin EEV jimat minyak', 'fuel-saving EEV engines')}</span></li>
  <li>${ICON.eng}<span><b>Smart Drive Assist</b>${T('bantuan keselamatan pemanduan', 'driver safety assistance')}</span></li>
  <li>${ICON.tag}<span><b>${T('Nilai jual semula tinggi', 'Strong resale value')}</b>${T('alat ganti mudah & murah', 'parts are cheap and easy to find')}</span></li></ul></div>
</div></section>

<section class="sec" id="tawaran"><div class="wrap">
  <div class="sh rv"><div><h2>${T('Tawaran bulan ini', "This month's offers")}</h2><p>${T('Harga OTR dan bulanan ikut senarai harga Zuhri (pinjaman penuh, 9 tahun). Rebat ikut variant.', "OTR and monthly prices from Zuhri's price list (full loan, 9 years). Rebates vary by variant.")}</p></div>
    <a class="lnk" href="#" data-act="wa" data-msg="promo">${T('Tanya stok & promo', 'Ask about stock & deals')} ${ICON.arr}</a></div>
  <div class="offers">${D.models.map(offerCard).join('')}</div>
</div></section>

<section class="sec soft" id="model"><div class="wrap">
  <div class="sh rv"><div><h2>${T('Pilih Perodua anda', 'Choose your Perodua')}</h2><p>${T('Seret gambar untuk pusing kereta 360°. Tukar warna dan variant, harga berubah terus.', 'Drag the picture to spin the car 360°. Change colour and variant, the price updates instantly.')}</p></div></div>
  <div class="mtabs" role="tablist">${D.models.map(m => `<button data-act="show" data-id="${m.id}" class="${m.id === C.show ? 'on' : ''}">${esc(m.name)}</button>`).join('')}</div>
  <div id="show">${showHTML(C.show)}</div>
</div></section>

<section class="sec dark" id="ansuran"><div class="wrap">
  <div class="sh rv"><div><h2>${T('Kira ansuran bulanan', 'Work out your monthly')}</h2><p>${T('Gerakkan deposit dan tempoh. Lepas tu isi nama dan nombor, Zuhri semak kelayakan loan anda.', 'Move the deposit and tenure. Then add your name and number and Zuhri checks your loan eligibility.')}</p></div></div>
  <div class="calc rv" id="calc">${calcHTML()}</div>
</div></section>

<section class="sec" id="proses"><div class="wrap">
  <div class="sh rv"><div><h2>${T('Dari tanya sampai dapat kunci', 'From first question to the keys')}</h2><p>${T('Lima langkah. Zuhri update status setiap langkah melalui WhatsApp.', 'Five steps. Zuhri updates you on each one over WhatsApp.')}</p></div></div>
  <ol class="steps rv">${[
    [T('Pilih & kira', 'Choose & calculate'), T('Pilih model, kira ansuran, test drive kalau nak.', 'Pick a model, check the instalment, test drive if you like.'), T('Hari 1', 'Day 1')],
    ['Booking', T(`Yuran RM${D.bookingFee}. Boleh dipulangkan, tolak caj pentadbiran.`, `RM${D.bookingFee} fee. Refundable, less an admin charge.`), T('Hari 1', 'Day 1')],
    [T('Mohon loan', 'Loan'), T('Zuhri hantar dokumen ke bank yang paling sesuai dengan profil anda.', 'Zuhri sends your documents to the banks that fit your profile best.'), T('1 – 3 hari bekerja', '1 – 3 working days')],
    [T('Insurans & daftar', 'Insurance & JPJ'), T('Pilih insurans, pendaftaran JPJ dan nombor plat.', 'Choose insurance, JPJ registration and number plate.'), T('Ikut stok', 'Depends on stock')],
    [T('Serah kunci', 'Key handover'), T('Zuhri terangkan semua fungsi kereta sebelum anda pandu balik.', 'Zuhri walks you through every feature before you drive home.'), T('Tarikh pilihan anda', 'A date you choose')]
  ].map((s, i) => `<li><span class="n num">${i + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p><span class="t">${ICON.clock}${s[2]}</span></li>`).join('')}</ol>
  <div class="docs rv" id="docs">${docsHTML()}</div>
</div></section>

<section class="sec dark" id="sa"><div class="wrap meet">
  <div class="meet-ph rv">${saImg()}<div class="lab"><div><b>${esc(D.sa.name)}</b><small>Sales Advisor · ${esc(D.sa.outlet)}</small></div><img src="${D.sa.badge}" alt="Perodua"></div></div>
  <div class="rv">
    <h2>${T('Satu orang uruskan semuanya', 'One person handles everything')}</h2>
    <p class="txt">${T('Dari pilih variant sampai serah kunci, Zuhri uruskan sendiri. Kalau loan pertama tak lulus, Zuhri cuba bank lain. Selepas ambil kereta pun, WhatsApp je untuk servis pertama atau tuntutan waranti.', 'From choosing the variant to handing over the keys, Zuhri handles it personally. If the first loan is rejected, Zuhri tries another bank. After delivery, one WhatsApp message is enough for your first service or warranty claims.')}</p>
    <div class="stats">
      <div><b class="num">${D.sa.followers}</b><small>${T('pengikut TikTok', 'TikTok followers')}</small></div>
      <div><b class="num">${D.sa.likes}</b><small>${T('likes TikTok', 'TikTok likes')}</small></div>
      <div><b class="num">420+</b><small>${T('kereta diserahkan (contoh)', 'cars delivered (sample)')}</small></div>
    </div>
    <ul class="perks">${[T('Balas WhatsApp 8 pagi – 10 malam', 'WhatsApp replies 8am – 10pm'), T('Semak kelayakan loan percuma', 'Free loan eligibility check'), T('Urus trade-in & baki loan lama', 'Handles trade-in & old loan balance'), T('Live TikTok setiap minggu', 'Weekly TikTok Live sessions')].map(x => `<li>${ICON.check}${x}</li>`).join('')}</ul>
    <div class="row"><a class="btn btn-wa" href="#" data-act="wa">${ICON.wa}WhatsApp ${esc(D.sa.name)}</a><a class="btn btn-ol" href="${D.sa.tiktok}" target="_blank" rel="noopener">${ICON.tiktok}TikTok</a></div>
  </div>
</div></section>

<section class="sec" id="pelanggan"><div class="wrap">
  <div class="sh rv"><div><h2>${T('Pelanggan yang dah ambil kunci', 'Customers who got their keys')}</h2><p>${T('Gambar dan ulasan contoh. Versi sebenar guna gambar serah kunci dan ulasan Google pelanggan Zuhri sendiri.', "Sample photos and reviews. The real site uses Zuhri's own handover photos and Google reviews.")}</p></div></div>
  <div class="wall rv">${D.customers.map((c, i) => `<figure class="c${i + 1}"><span class="smp">${T('Contoh', 'Sample')}</span><img src="${c.img}" alt="" loading="lazy" style="object-position:${c.pos || '50% 50%'}"><figcaption><b>${esc(c.who)}</b><span>Perodua ${esc(c.car)} · ${esc(c.area)} · ${esc(c.when)}</span></figcaption></figure>`).join('')}</div>
  <div class="reviews">${D.quotes.map(q => `<div class="rv-c rv"><div class="stars" aria-label="5/5">★★★★★</div><blockquote>${esc(L(q))}</blockquote><div class="who2"><span class="av">${esc(q.who[0])}</span><div><b>${esc(q.who)}</b><small>${esc(q.car)}</small></div></div></div>`).join('')}</div>
</div></section>

<section class="sec tight"><div class="wrap">
  <div class="trade rv">
    <div class="trade-im" style="background-image:url('img/hero/myvi-boot.jpg')"></div>
    <div class="trade-tx">
      <h2>${T('Kereta lama jadi deposit', 'Your old car becomes the deposit')}</h2>
      <ul>${[T('Penilaian percuma, Zuhri aturkan dengan rakan trade-in', 'Free valuation, arranged by Zuhri with a trade-in partner'), T('Baki loan kereta lama diselesaikan sekali', 'Your old loan balance is settled in the same deal'), T('Tak perlu iklan dan layan pembeli sendiri', 'No need to advertise or deal with buyers yourself')].map(x => `<li>${ICON.check}${x}</li>`).join('')}</ul>
      <div class="mini"><input class="inp" id="tiCar" placeholder="${T('Kereta lama, cth: Saga 2014', 'Current car, e.g. Saga 2014')}" aria-label="${T('Kereta lama', 'Current car')}"><button class="btn btn-r" data-act="tradego">${T('Dapatkan nilai', 'Get a value')}</button></div>
    </div>
  </div>
</div></section>

<section class="sec soft" id="soal"><div class="wrap qa">
  <div class="qa-l rv"><h2>${T('Soal jawab', 'Questions & answers')}</h2><p>${T('Soalan yang selalu pelanggan tanya sebelum beli.', 'What customers usually ask before buying.')}</p>
    <div class="ask"><b>${T('Soalan lain? Tanya Zuhri terus', 'Another question? Ask Zuhri directly')}</b>
      <textarea class="inp" id="askQ" rows="3" placeholder="${T('cth: Gaji RM2,500, boleh lulus loan Myvi tak?', 'e.g. With a RM2,500 salary, can I get a Myvi loan?')}" aria-label="${T('Soalan anda', 'Your question')}"></textarea>
      <button class="btn btn-wa" data-act="ask">${ICON.wa}${T('Hantar soalan', 'Send question')}</button></div></div>
  <div class="qa-r rv">
    <label class="qsearch">${ICON.search}<input id="faqQ" data-act="faqq" placeholder="${T('Cari soalan, cth: deposit', 'Search, e.g. deposit')}" value="${esc(FQ.q)}" aria-label="${T('Cari soalan', 'Search questions')}"></label>
    <div class="chips" id="faqCats">${faqCats()}</div>
    <div class="faq" id="faqList">${faqList()}</div>
  </div>
</div></section>

<section class="sec" id="lokasi"><div class="wrap">
  <div class="visit rv">
    <div class="visit-l"><h3>${D.outlet.name}</h3>
      <div class="r"><span>${T('Alamat', 'Address')}</span><b>${D.outlet.addr}</b></div>
      ${D.outlet.hours.map(h => `<div class="r"><span>${T(h[0], h[1])}</span><b>${T(h[2], h[3])}</b></div>`).join('')}
      <div class="r"><span>WhatsApp</span><b>${esc(D.sa.name)} · ${esc(D.sa.phone)}</b></div>
      <div class="row" style="margin-top:22px"><a class="btn btn-d btn-s" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${D.outlet.lat},${D.outlet.lng}">Google Maps</a><a class="btn btn-o btn-s" target="_blank" rel="noopener" href="https://waze.com/ul?ll=${D.outlet.lat},${D.outlet.lng}&navigate=yes">Waze</a></div></div>
    <iframe title="Map" loading="lazy" src="https://maps.google.com/maps?q=${D.outlet.lat},${D.outlet.lng}&z=15&output=embed"></iframe>
  </div>
</div></section>`);
  }
  function offerCard(m) {
    const rb = maxReb(m);
    return `<a class="oc rv" href="#/kereta/${m.id}">
      <div class="im">${rb ? `<span class="badge">${T('Rebat', 'Rebate')} ${rebTxt(rb)}</span>` : m.badge ? `<span class="badge dk">${L(m.badge)}</span>` : ''}${carImg(m, 0)}</div>
      <div class="bd"><div class="top"><h3>${esc(m.name)}</h3><span class="ty">${L(D.types[m.type])} · ${m.seats} ${T('tempat duduk', 'seats')}</span></div>
      <div class="bot"><div><small>${T('OTR dari', 'OTR from')}</small><b class="num">${rm(m.variants[0][1])}</b></div><div><small>${T('Bulanan dari', 'Monthly from')}</small><b class="num r">${rm(fromMo(m))}</b></div><span class="go">${T('Lihat', 'View')} ${ICON.arr}</span></div></div></a>`;
  }
  /* model showcase: 360 spin, colours, variants. Used on home and on the model page. */
  function showHTML(mid, full) {
    const m = M(mid);
    const vi = Math.min(C.sv[m.id] || 0, m.variants.length - 1), ci = Math.min(C.sc[m.id] || 0, m.cuts.length - 1);
    const v = m.variants[vi], cut = m.cuts[ci];
    return `<div class="show" data-m="${m.id}" data-full="${full ? 1 : ''}">
      <div class="stage">
        <div class="spin" style="aspect-ratio:${m.fr[0]}/${m.fr[1]}" data-src="${cut[3]}" data-f="6">${carImg(m, ci, 'shimg', false)}<div class="spin-l"></div></div>
        <div class="stage-b"><span class="hint">${ICON.rot}${T('Seret untuk pusing 360°', 'Drag to spin 360°')}</span>
          <div class="swatch">${m.cuts.map((c, i) => `<button data-act="scol" data-i="${i}" class="${i === ci ? 'on' : ''}" style="background:${c[1]}" title="${esc(c[0])}" aria-label="${esc(c[0])}"></button>`).join('')}<span class="swname">${esc(cut[0])}</span></div></div>
      </div>
      <div class="show-info">
        <div class="ty">${L(D.types[m.type])} · ${m.seats} ${T('tempat duduk', 'seats')}</div>
        ${full ? `<h1>Perodua ${esc(m.name)}</h1>` : `<h3>Perodua ${esc(m.name)}</h3>`}
        <p>${L(m.blurb)}</p>
        <div class="vchips">${m.variants.map((x, i) => `<button data-act="svar" data-i="${i}" class="${i === vi ? 'on' : ''}">${esc(x[0])}</button>`).join('')}</div>
        <div class="prices"><div><small>${T('Harga OTR', 'OTR price')}</small><b class="num">${rm(v[1])}</b>${v[5] ? `<span class="rb">${T('Rebat', 'Rebate')} ${rebTxt(v[5])}</span>` : ''}</div><div><small>${T('Bulanan', 'Monthly')}</small><b class="num r">${rm(varMo(m, vi))}<em>/${T('bln', 'mo')}</em></b></div></div>
        <ul class="specs"><li>${ICON.eng}<b>${esc(v[2])}</b></li><li>${ICON.gear}<b>${esc(v[3].replace(' 4-kelajuan', ''))}</b></li><li>${ICON.seat}<b>${m.seats} ${T('tempat', 'seats')}</b></li>${v[4] ? `<li>${ICON.fuel}<b>${v[4]} km/l</b></li>` : ''}</ul>
        <div class="act"><a class="btn btn-r" href="#/borang?t=td&m=${m.id}&v=${vi}">${T('Book test drive', 'Book a test drive')}</a>${full ? `<a class="btn btn-o" href="#/ansuran" data-act="toCalc" data-m="${m.id}" data-i="${vi}">${T('Kira ansuran', 'Calculate')}</a>` : `<a class="btn btn-o" href="#/kereta/${m.id}">${T('Lihat penuh', 'Full details')}</a>`}</div>
      </div></div>`;
  }

  /* ---------- calculator ---------- */
  function calcHTML() {
    const m = M(C.m);
    if (C.v >= m.variants.length) C.v = 0;
    const q = quote(C.m, C.v, C.dp, C.y, C.r);
    const sal = Math.ceil(q.mo / 0.2 / 100) * 100;
    return `<div class="calc-in">
      <div class="two">
        <div class="fld"><label for="cM">Model</label><select class="sel" id="cM" data-act="cM">${D.models.map(x => `<option value="${x.id}" ${x.id === C.m ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
        <div class="fld"><label for="cV">Variant</label><select class="sel" id="cV" data-act="cV">${m.variants.map((v, i) => `<option value="${i}" ${i === C.v ? 'selected' : ''}>${esc(v[0])} · ${rm(v[1])}</option>`).join('')}</select></div>
      </div>
      <div class="fld"><label for="cD">${T('Deposit', 'Down payment')} <output id="oD" class="num">${C.dp}% · ${rm(q.dep)}</output></label>
        <input type="range" id="cD" min="0" max="30" step="1" value="${C.dp}" data-act="cD"><div class="ticks"><span>0%</span><span>10%</span><span>20%</span><span>30%</span></div></div>
      <div class="fld"><div class="lb">${T('Tempoh pinjaman', 'Loan tenure')}</div>
        <div class="seg" role="group">${[5, 6, 7, 8, 9].map(y => `<button data-act="cY" data-y="${y}" class="${y === C.y ? 'on' : ''}">${y} ${T('thn', 'yr')}</button>`).join('')}</div></div>
      <div class="fld"><label for="cR">${T('Kadar faedah setahun', 'Interest rate p.a.')} <output id="oR" class="num">${C.r.toFixed(2)}%</output></label>
        <input type="range" id="cR" min="2.5" max="8" step="0.05" value="${C.r}" data-act="cR"><div class="ticks"><span>2.5%</span><span>${T('biasa 4 – 6%', 'typical 4 – 6%')}</span><span>8%</span></div></div>
      <p class="note">${T('Anggaran sahaja, kadar efektif atas baki berkurangan (peraturan sewa beli sejak 1 Jun 2026). Kadar sebenar ikut kelulusan bank.', 'Estimate only, effective rate on a reducing balance (hire-purchase rule since 1 June 2026). Actual rate depends on bank approval.')}</p>
    </div>
    <div class="calc-out">
      <div class="res"><div class="car">${carImg(m, 0, '', false)}</div><div><small>${esc(m.name)} ${esc(q.v[0])} · ${T('anggaran bulanan', 'estimated monthly')}</small>
        <div class="mo num" id="oMo">${rm(q.mo)}<em>/${T('bulan', 'month')}</em></div></div></div>
      <div class="brk">
        <div><span>${T('Deposit', 'Down payment')}</span><b class="num">${rm0(q.dep)}</b></div>
        <div><span>${T('Jumlah pinjaman', 'Loan amount')}</span><b class="num">${rm0(q.loan)}</b></div>
        <div><span>${T('Gaji disyorkan', 'Suggested salary')}</span><b class="num">${rm0(sal)}+</b></div>
      </div>
      <div class="qsend">
        <b>${T('Nak Zuhri semak kelayakan loan?', 'Want Zuhri to check your loan eligibility?')}</b>
        <div class="two"><div class="fld${Q.errs.name ? ' bad' : ''}"><input class="inp" id="qN" data-act="qinp" data-k="name" autocomplete="name" placeholder="${T('Nama', 'Name')}" value="${esc(Q.name)}" aria-label="${T('Nama', 'Name')}"><div class="err">${T('Isi nama', 'Enter your name')}</div></div>
        <div class="fld${Q.errs.phone ? ' bad' : ''}"><input class="inp" id="qP" data-act="qinp" data-k="phone" inputmode="tel" autocomplete="tel" placeholder="${T('No. WhatsApp', 'WhatsApp number')}" value="${esc(Q.phone)}" aria-label="${T('No. WhatsApp', 'WhatsApp number')}"><div class="err">${T('Cth: 012-345 6789', 'E.g. 012-345 6789')}</div></div></div>
        <button class="btn btn-wa" data-act="qsend">${ICON.wa}${T('Hantar kiraan ke WhatsApp Zuhri', "Send this to Zuhri's WhatsApp")}</button>
        <p class="fine">${T('Kiraan di atas dihantar sekali. Dengan menghantar, anda setuju Zuhri hubungi anda.', 'The calculation above is sent along. By sending, you agree that Zuhri may contact you.')}</p>
      </div>
    </div>`;
  }
  let moShown = null;
  function tweenMo(el, to) {
    if (!el) return;
    const from = moShown == null ? to : moShown; moShown = to;
    const t0 = performance.now(), dur = 380, unit = `<em>/${T('bulan', 'month')}</em>`;
    (function f(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.innerHTML = rm(from + (to - from) * e) + unit; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function refreshCalc() {
    saveC();
    const box = $('#calc'); if (!box) return;
    const focusId = document.activeElement && document.activeElement.id;
    const prev = moShown;
    box.innerHTML = calcHTML();
    moShown = prev; tweenMo($('#oMo'), quote(C.m, C.v, C.dp, C.y, C.r).mo);
    if (focusId && $('#' + focusId)) $('#' + focusId).focus();
  }
  function liveCalc() {
    saveC();
    const q = quote(C.m, C.v, C.dp, C.y, C.r);
    $('#oD').textContent = `${C.dp}% · ${rm(q.dep)}`;
    $('#oR').textContent = C.r.toFixed(2) + '%';
    tweenMo($('#oMo'), q.mo);
    const b = $$('.brk b');
    [q.dep, q.loan].forEach((v, i) => { if (b[i]) b[i].textContent = rm0(v); });
    if (b[2]) b[2].textContent = rm0(Math.ceil(q.mo / 0.2 / 100) * 100) + '+';
  }

  /* ---------- documents checklist ---------- */
  function docsHTML() {
    const job = C.job || 'gaji', d = D.docs[job];
    const done = load('psa.docs.' + job, []);
    const pct = Math.round(done.length / d.list.length * 100);
    return `<div class="docs-l"><h3>${T('Dokumen loan', 'Loan documents')}</h3><p>${T('Pilih jenis kerja, tanda apa yang dah ada. Senarai disimpan dalam phone anda.', 'Pick your job type and tick what you have. The list is saved on your phone.')}</p>
      <div class="seg v">${Object.keys(D.docs).map(k => `<button data-act="job" data-id="${k}" class="${k === job ? 'on' : ''}">${L(D.docs[k])}</button>`).join('')}</div></div>
      <div class="docs-r"><ul class="chk">${d.list.map((x, i) => `<li class="${done.includes(i) ? 'done' : ''}"><input type="checkbox" id="dk${i}" data-act="doc" data-i="${i}" ${done.includes(i) ? 'checked' : ''}><label for="dk${i}">${T(x[0], x[1])}</label></li>`).join('')}</ul>
      <div class="prog"><span>${done.length}/${d.list.length} ${T('sedia', 'ready')}</span><i><b style="width:${pct}%"></b></i><span>${pct === 100 ? T('Lengkap, boleh terus mohon', 'Complete, ready to apply') : ''}</span></div></div>`;
  }

  /* ---------- Q&A ---------- */
  const FAQ_CATS = () => [['all', T('Semua', 'All')], ['loan', 'Loan'], ['harga', T('Harga & booking', 'Price & booking')], ['trade', 'Trade-in'], ['lepas', T('Lepas beli', 'After buying')]];
  function faq() {
    return [
      ['loan', T('Boleh mohon loan tanpa deposit?', 'Can I apply with zero down payment?'), T('Bulanan dalam senarai harga dikira dengan pinjaman penuh. Kelulusan bergantung pada profil anda; ada skim untuk graduan dan penjawat awam. Hantar profil, Zuhri semak yang mana layak.', 'The monthly figures in the price list assume a full loan. Approval depends on your profile; there are schemes for graduates and civil servants. Send your profile and Zuhri will check.')],
      ['loan', T('Gaji berapa baru lulus loan?', 'What salary do I need for a loan?'), T('Panduan kasar: ansuran tak lebih 20% gaji kasar. Contoh, Axia sekitar RM400 sebulan sesuai untuk gaji RM2,000 ke atas. Bank tetap tengok semua komitmen lain anda.', 'Rule of thumb: the instalment should be under 20% of gross pay. For example, an Axia at about RM400 a month suits a salary of RM2,000 and up. The bank still looks at your other commitments.')],
      ['loan', T('Ada rekod CTOS/CCRIS, masih boleh cuba?', 'I have a CTOS/CCRIS record. Can I still try?'), T('Boleh cuba. Bank nilai rekod bayaran terkini anda. Zuhri beritahu terus terang peluangnya selepas semak dokumen.', 'You can try. Banks look at your recent repayment record. Zuhri will tell you honestly what your chances are after checking your documents.')],
      ['loan', T('Kerja sendiri atau Grab, boleh mohon?', 'I am self-employed or drive for Grab. Can I apply?'), T('Boleh. Biasanya perlu penyata bank 6 bulan dan SSM atau bukti pendapatan. Senarai penuh ada di bahagian Dokumen loan.', 'Yes. You usually need 6 months of bank statements and SSM or proof of income. The full list is in the Loan documents section.')],
      ['loan', T('Berapa lama loan nak lulus?', 'How long does loan approval take?'), T('Biasanya 1 hingga 3 hari bekerja selepas dokumen lengkap.', 'Usually 1 to 3 working days once your documents are complete.')],
      ['harga', T('Yuran booking boleh dapat balik?', 'Is the booking fee refundable?'), T(`Boleh. Yuran booking RM${D.bookingFee} dipulangkan jika anda batal, tolak caj pentadbiran kecil. Kalau loan tak lulus, Zuhri terangkan pilihan lain dulu.`, `Yes. The RM${D.bookingFee} booking fee is refunded if you cancel, less a small admin charge. If the loan is not approved, Zuhri goes through other options with you first.`)],
      ['harga', T('Harga beli dengan SA lebih mahal?', 'Is it more expensive through an SA?'), T('Tidak. Harga ikut senarai rasmi dan promo semasa. Bezanya, anda ada satu orang yang uruskan semuanya.', 'No. Prices follow the official list and current promos. The difference is one person handles everything for you.')],
      ['harga', T('Harga OTR tu dah termasuk apa?', 'What does the OTR price include?'), T('Harga atas jalan termasuk cukai jualan, pendaftaran dan cukai jalan. Insurans dikira berasingan ikut NCD anda.', 'On-the-road price includes sales tax, registration and road tax. Insurance is calculated separately based on your NCD.')],
      ['harga', T('Berapa lama nak tunggu kereta?', 'How long is the wait?'), T('Bergantung pada model, variant dan warna. Zuhri semak stok semasa dan beritahu anggaran tarikh sebelum anda booking.', 'It depends on model, variant and colour. Zuhri checks current stock and gives you an estimated date before you book.')],
      ['trade', T('Kereta lama masih ada loan, boleh trade-in?', 'My old car still has a loan. Can I trade it in?'), T('Boleh. Baki loan diselesaikan dari nilai trade-in, dan beza dikira sebagai deposit atau perlu ditambah.', 'Yes. The outstanding loan is settled from the trade-in value, and the difference counts towards your deposit or is topped up.')],
      ['trade', T('Kereta bukan Perodua boleh trade-in?', 'Can I trade in a non-Perodua car?'), T('Boleh, semua jenama. Hantar model, tahun dan gambar, Zuhri dapatkan anggaran nilai.', 'Yes, any brand. Send the model, year and photos and Zuhri will get you an estimate.')],
      ['lepas', T('Waranti berapa lama?', 'How long is the warranty?'), T('Waranti kilang Perodua 5 tahun atau 150,000 km, mana yang dulu. Zuhri terangkan syarat penuh masa serah kunci.', 'Perodua factory warranty is 5 years or 150,000 km, whichever comes first. Zuhri explains the full terms at handover.')],
      ['lepas', T('Lepas beli, boleh hubungi Zuhri lagi?', 'Can I still contact Zuhri after buying?'), T('Boleh. WhatsApp je untuk temujanji servis pertama, tuntutan waranti atau tambah aksesori.', 'Yes. Just send a WhatsApp for your first service appointment, warranty claims or accessories.')]
    ];
  }
  const faqCats = () => FAQ_CATS().map(([k, t]) => `<button data-act="faqc" data-id="${k}" class="${FQ.cat === k ? 'on' : ''}">${t}</button>`).join('');
  function faqList() {
    const q = FQ.q.trim().toLowerCase();
    const rows = faq().filter(f => (FQ.cat === 'all' || f[0] === FQ.cat) && (!q || (f[1] + ' ' + f[2]).toLowerCase().includes(q)));
    if (!rows.length) return `<p class="none">${T('Tak jumpa. Cuba tanya Zuhri terus guna kotak soalan.', 'Nothing found. Ask Zuhri directly using the question box.')}</p>`;
    return rows.map((f, i) => `<details${i === 0 && !q ? ' open' : ''}><summary>${f[1]}</summary><p>${f[2]}</p></details>`).join('');
  }

  /* ---------- model page ---------- */
  function pageModel(id) {
    const m = M(id), vi = Math.min(C.sv[m.id] || 0, m.variants.length - 1), v = m.variants[vi];
    const others = D.models.filter(x => x.id !== m.id).slice(0, 3);
    return frame(`
<div class="mtop"><div class="wrap">
  <div class="crumb"><a href="#/">${T('Utama', 'Home')}</a> / <a href="#/model">Model</a> / ${esc(m.name)}</div>
  <div id="show">${showHTML(m.id, true)}</div>
</div></div>
<div class="wrap mbody">
  <h2 class="h3">${T('Semua variant', 'All variants')}</h2>
  <div class="vtab"><table><thead><tr><th>Variant</th><th>${T('Harga OTR', 'OTR price')}</th><th>${T('Rebat', 'Rebate')}</th><th>${T('Bulanan', 'Monthly')}</th><th></th></tr></thead><tbody>
    ${m.variants.map((x, i) => `<tr class="${i === vi ? 'on' : ''}"><td><b>${esc(m.name)} ${esc(x[0])}</b></td><td class="num">${rm(x[1])}</td><td class="rb">${x[5] ? rebTxt(x[5]) : '–'}</td><td class="num">${rm(varMo(m, i))}</td><td><a class="btn btn-o btn-s" href="#/borang?t=quote&m=${m.id}&v=${i}">${T('Sebut harga', 'Get quote')}</a></td></tr>`).join('')}
  </tbody></table></div>
  <p class="fine">${T('Harga & rebat: senarai harga Zuhri (Nov 2026). Bulanan: pinjaman penuh, 9 tahun.', "Price & rebate: Zuhri's price list (Nov 2026). Monthly: full loan, 9 years.")}</p>
  <img class="mbanner" src="${m.hero}" alt="Perodua ${esc(m.name)}" loading="lazy">
  ${m.inter && m.inter.length ? `<h2 class="h3">${T('Dalaman', 'Interior')}</h2><div class="gal n${m.inter.length}">${m.inter.map(s => `<img src="${s}" alt="Perodua ${esc(m.name)}" loading="lazy">`).join('')}</div>` : ''}
  <h2 class="h3">${T('Spesifikasi', 'Specifications')} · ${esc(v[0])}</h2>
  <table class="spec">
    <tr><th>${T('Enjin', 'Engine')}</th><td>${esc(v[2])}</td></tr>
    <tr><th>${T('Transmisi', 'Transmission')}</th><td>${esc(v[3])}</td></tr>
    <tr><th>${T('Tempat duduk', 'Seats')}</th><td>${m.seats}</td></tr>
    ${v[4] ? `<tr><th>${T('Penggunaan bahan api', 'Fuel economy')}</th><td>${v[4]} km/l</td></tr>` : ''}
    <tr><th>${T('Waranti', 'Warranty')}</th><td>${T('5 tahun atau 150,000 km', '5 years or 150,000 km')}</td></tr>
    <tr><th>${T('Yuran booking', 'Booking fee')}</th><td>RM${D.bookingFee}</td></tr>
  </table>
  <h2 class="h3">${T('Model lain', 'Other models')}</h2>
  <div class="offers" style="margin-bottom:90px">${others.map(offerCard).join('')}</div>
</div>`);
  }

  /* ---------- lead form: one page, only name + phone are required ---------- */
  let W = null;
  function newW(qs) {
    const p = new URLSearchParams(qs || '');
    const m = D.models.some(x => x.id === p.get('m')) ? p.get('m') : (C.m || 'myvi');
    const t = ['td', 'quote', 'tradein'].includes(p.get('t')) ? p.get('t') : 'td';
    return { t, m, v: Math.min(+(p.get('v') || 0), M(m).variants.length - 1), calc: p.get('calc') === '1', pay: '', when: '', tradeCar: p.get('tc') || '', day: '', time: '', name: Q.name, phone: Q.phone, src: autoSrc() || '', note: '', more: false, errs: {} };
  }
  const INTENT = () => ({ td: [T('Test drive', 'Test drive')], quote: [T('Sebut harga', 'Quote')], tradein: ['Trade-in'] });
  const PAY = () => ({ loan: [T('Loan bank', 'Bank loan')], cash: [T('Tunai', 'Cash')], unsure: [T('Belum pasti', 'Not sure yet')] });
  const WHEN = () => ({ now: [T('Bulan ni', 'This month')], soon: [T('1 – 3 bulan', '1 – 3 months')], look: [T('Tengok dulu', 'Just looking')] });
  const AREAS = () => ['Setia Alam', 'Shah Alam', 'Klang', 'Bukit Raja', 'Puncak Alam', 'Subang', 'Petaling Jaya', T('Lain-lain', 'Other')];
  const SLOTS = () => [['pagi', T('Pagi', 'Morning'), '10 – 12'], ['tgh', T('Tengah hari', 'Midday'), '12 – 3'], ['ptg', T('Petang', 'Afternoon'), '3 – 6']];
  const days = () => Array.from({ length: 6 }, (_, i) => { const d = new Date(Date.now() + (i + 1) * 864e5); return { iso: d.toISOString().slice(0, 10), top: i === 0 ? T('Esok', 'Tomorrow') : d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ms-MY', { weekday: 'short' }), num: d.getDate() }; });
  const fmtDate = s => { if (!s) return ''; const d = new Date(s + 'T00:00:00'); return d.toLocaleDateString(lang === 'en' ? 'en-GB' : 'ms-MY', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const slotTxt = k => { const s = SLOTS().find(x => x[0] === k); return s ? `${s[1]} (${s[2]})` : ''; };

  function pageForm(qs) {
    if (!W || qs !== W.qs) { W = newW(qs); W.qs = qs; }
    return frame(`<div class="fpage"><div class="wrap"><div class="wiz">
      <div class="wiz-main" id="wizMain">${formHTML()}</div>
      <aside class="wiz-side" id="wizSide">${wizSide()}</aside>
    </div></div></div>`, { noFoot: true, noBar: true });
  }
  const chip = (k, v, lab, sub, on) => `<button type="button" class="chip${on ? ' on' : ''}" data-act="w" data-k="${k}" data-v="${v}"><b>${lab}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  function formHTML() {
    const m = M(W.m), E = k => W.errs[k] ? ' bad' : '', auto = autoSrc();
    const title = { td: T('Book test drive', 'Book a test drive'), quote: T('Minta sebut harga', 'Get a quote'), tradein: T('Nilai trade-in', 'Trade-in valuation') }[W.t];
    return `
      <div class="ftabs" role="tablist">${Object.entries(INTENT()).map(([k, v]) => `<button type="button" data-act="w" data-k="t" data-v="${k}" class="${W.t === k ? 'on' : ''}">${v[0]}</button>`).join('')}</div>
      <h2>${title}</h2><p class="sub">${T('Isi nama dan nombor je dah cukup. Yang lain pilihan, tapi bantu Zuhri balas lebih tepat.', 'Name and number are enough. The rest is optional but helps Zuhri reply accurately.')}</p>

      <div class="fgrp"><div class="lb"><span class="st num">1</span>${T('Kereta', 'Car')}</div>
        <div class="cars">${D.models.map(x => `<button type="button" class="carb${W.m === x.id ? ' on' : ''}" data-act="w" data-k="m" data-v="${x.id}">${carImg(x, 0)}<b>${esc(x.name)}</b></button>`).join('')}</div>
        <div class="vchips">${m.variants.map((x, i) => `<button type="button" data-act="w" data-k="v" data-v="${i}" class="${i === W.v ? 'on' : ''}">${esc(x[0])}</button>`).join('')}</div>
        <div class="pline"><span>${esc(m.name)} ${esc(m.variants[Math.min(W.v, m.variants.length - 1)][0])} · ${rm(m.variants[Math.min(W.v, m.variants.length - 1)][1])}</span><b class="r">${rm(varMo(m, Math.min(W.v, m.variants.length - 1)))}/${T('bln', 'mo')}</b></div>
        ${W.t === 'tradein' ? `<div class="fld${E('tradeCar')}" style="margin-top:14px"><label for="wTC">${T('Kereta lama anda', 'Your current car')}</label><input class="inp" id="wTC" data-act="winp" data-k="tradeCar" placeholder="${T('cth: Proton Saga 2014', 'e.g. Proton Saga 2014')}" value="${esc(W.tradeCar)}"><div class="err">${T('Isi model & tahun kereta lama', 'Enter the model & year')}</div></div>` : ''}
      </div>

      ${W.t === 'td' ? `<div class="fgrp"><div class="lb"><span class="st num">2</span>${T('Bila nak datang?', 'When would you like to come?')} <em>${T('pilihan', 'optional')}</em></div>
        <div class="days">${days().map(d => `<button type="button" class="day${W.day === d.iso ? ' on' : ''}" data-act="w" data-k="day" data-v="${d.iso}"><small>${d.top}</small><b class="num">${d.num}</b></button>`).join('')}</div>
        <div class="chips3">${SLOTS().map(s => chip('time', s[0], s[1], s[2], W.time === s[0])).join('')}</div></div>` : ''}

      <div class="fgrp"><div class="lb"><span class="st num">${W.t === 'td' ? 3 : 2}</span>${T('Maklumat anda', 'Your details')}</div>
        <div class="two">
          <div class="fld${E('name')}"><label for="wN">${T('Nama', 'Name')}</label><input class="inp" id="wN" data-act="winp" data-k="name" autocomplete="name" value="${esc(W.name)}"><div class="err">${T('Isi nama anda', 'Enter your name')}</div></div>
          <div class="fld${E('phone')}"><label for="wP">${T('No. WhatsApp', 'WhatsApp number')}</label><input class="inp" id="wP" data-act="winp" data-k="phone" inputmode="tel" autocomplete="tel" placeholder="012-345 6789" value="${esc(W.phone)}"><div class="err">${T('Nombor tak sah. Cth: 012-345 6789', 'Invalid number. E.g. 012-345 6789')}</div></div>
        </div>
        <div class="fld"><div class="lb2">${T('Bila nak beli?', 'When are you buying?')} <em>${T('pilihan', 'optional')}</em></div><div class="chips3">${Object.entries(WHEN()).map(([k, v]) => chip('when', k, v[0], '', W.when === k)).join('')}</div></div>
        ${W.more ? `
        <div class="fld"><div class="lb2">${T('Cara bayaran', 'Payment')}</div><div class="chips3">${Object.entries(PAY()).map(([k, v]) => chip('pay', k, v[0], '', W.pay === k)).join('')}</div></div>
        ${auto ? '' : `<div class="fld"><label for="wS">${T('Tahu pasal Zuhri dari mana?', 'How did you hear about Zuhri?')}</label><select class="sel" id="wS" data-act="wsel" data-k="src"><option value="">${T('Pilih', 'Choose')}</option>${D.sources.map(s => `<option value="${s.id}" ${W.src === s.id ? 'selected' : ''}>${L(s)}</option>`).join('')}</select></div>`}
        <div class="fld"><label for="wNo">${T('Nota', 'Note')}</label><textarea class="inp" id="wNo" rows="2" data-act="winp" data-k="note" placeholder="${T('cth: nak warna merah, boleh datang hujung minggu je', 'e.g. prefer red, can only come on weekends')}">${esc(W.note)}</textarea></div>`
        : `<button type="button" class="more" data-act="wmore">+ ${T('Tambah cara bayaran atau nota', 'Add payment method or a note')}</button>`}
      </div>

      <div class="fsend"><button class="btn btn-wa" data-act="wsend">${ICON.wa}${T('Hantar ke WhatsApp Zuhri', "Send to Zuhri's WhatsApp")}</button></div>
      <p class="fine">${T('Dengan menghantar, anda setuju Zuhri hubungi anda tentang pertanyaan ini. Tiada spam.', 'By sending, you agree that Zuhri may contact you about this enquiry. No spam.')}${auto ? ` · ${T('Sumber', 'Source')}: ${L(D.sources.find(s => s.id === auto))}` : ''}</p>`;
  }
  function wizSide() {
    const m = M(W.m), vi = Math.min(W.v, m.variants.length - 1), v = m.variants[vi];
    const mo = W.calc ? quote(m.id, vi, C.dp, C.y, C.r).mo : varMo(m, vi);
    const rows = [['Model', `${m.name} ${v[0]}`], [T('Harga OTR', 'OTR price'), rm(v[1])], [T('Bulanan', 'Monthly'), `${rm(mo)}/${T('bln', 'mo')}`]];
    if (v[5]) rows.splice(2, 0, [T('Rebat', 'Rebate'), rebTxt(v[5])]);
    if (W.t === 'td' && (W.day || W.time)) rows.push(['Test drive', [fmtDate(W.day), slotTxt(W.time)].filter(Boolean).join(', ')]);
    return `<div class="ph">${carImg(m, 0, '', false)}</div>${rows.map(r => `<div class="r"><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join('')}
      <p class="fine">${W.calc ? T(`Ikut kiraan anda: deposit ${C.dp}%, ${C.y} tahun, ${C.r.toFixed(2)}%.`, `From your calculation: ${C.dp}% down, ${C.y} years, ${C.r.toFixed(2)}%.`) : T('Bulanan ikut senarai harga (pinjaman penuh, 9 tahun).', 'Monthly from the price list (full loan, 9 years).')}</p>
      <div class="sa">${saImg()}<div><b>${esc(D.sa.name)} · Sales Advisor</b><small>${T('Balas WhatsApp dalam ±15 minit', 'Replies on WhatsApp in ~15 minutes')}</small></div></div>`;
  }
  const phoneOk = p => /^(\+?6?0)1[0-9]{8,9}$/.test(String(p).replace(/[\s-]/g, ''));
  function quality(l) {
    const s = ({ now: 3, soon: 2, look: 0 }[l.when] || 0) + ({ cash: 2, loan: 1, unsure: 0 }[l.pay] || 0) + (l.t === 'td' ? 1 : 0) + (l.calc ? 1 : 0);
    return s >= 4 ? 'hot' : s >= 2 ? 'warm' : 'cold';
  }
  const QLAB = () => ({ hot: T('Panas', 'Hot'), warm: T('Suam', 'Warm'), cold: T('Sejuk', 'Cold') });
  function waText(l) {
    const m = M(l.m), v = m.variants[l.v];
    const lines = [T(`Salam ${D.sa.name}, saya ${l.name}.`, `Hi ${D.sa.name}, I'm ${l.name}.`), `${T('Nak', 'Request')}: ${INTENT()[l.t][0]}`, `Model: Perodua ${m.name} ${v[0]} (${rm(v[1])})`];
    if (l.calc) lines.push(`${T('Kiraan', 'Calculation')}: ≈ ${rm(l.mo)}/${T('bln', 'mo')} (${T('deposit', 'deposit')} ${l.dp}%, ${l.y} ${T('thn', 'yrs')})`);
    if (l.t === 'td' && (l.day || l.time)) lines.push(`Test drive: ${[fmtDate(l.day), slotTxt(l.time)].filter(Boolean).join(', ')}`);
    if (l.tradeCar) lines.push(`Trade-in: ${l.tradeCar}`);
    if (l.when) lines.push(`${T('Bila beli', 'Buying')}: ${WHEN()[l.when][0]}`);
    if (l.pay) lines.push(`${T('Bayaran', 'Payment')}: ${PAY()[l.pay][0]}`);
    if (l.note) lines.push(`${T('Nota', 'Note')}: ${l.note}`);
    lines.push('', `Ref ${l.id}${l.src ? ` · ${T('dari', 'via')} ${L(D.sources.find(s => s.id === l.src))}` : ''}`);
    return lines.join('\n');
  }
  function sendLead(l) {
    l.id = 'PSA-' + String(Math.floor(1000 + Math.random() * 9000)); l.ts = Date.now(); l.mine = true; l.area = ''; l.q = quality(l);
    if (!l.src) l.src = autoSrc() || 'google';
    const leads = load('psa.leads', []); leads.unshift(l); save('psa.leads', leads);
    openWA(waText(l));
    W = null;
    location.hash = '#/terima/' + l.id;
  }
  function submitForm() {
    const e = {};
    if (!W.name.trim()) e.name = 1;
    if (!phoneOk(W.phone)) e.phone = 1;
    if (W.t === 'tradein' && !W.tradeCar.trim()) e.tradeCar = 1;
    W.errs = e;
    if (Object.keys(e).length) { $('#wizMain').innerHTML = formHTML(); const b = $('.fld.bad'); if (b) { b.scrollIntoView({ block: 'center', behavior: 'smooth' }); const i = $('input', b); if (i) i.focus({ preventScroll: true }); } return; }
    const vi = Math.min(W.v, M(W.m).variants.length - 1);
    const mo = W.calc ? quote(W.m, vi, C.dp, C.y, C.r).mo : varMo(M(W.m), vi);
    sendLead({ t: W.t, m: W.m, v: vi, pay: W.pay, when: W.when, tradeCar: W.t === 'tradein' ? W.tradeCar.trim() : '', day: W.day, time: W.time, name: W.name.trim(), phone: W.phone.trim(), src: W.src, note: W.note.trim(), calc: W.calc, mo, dp: W.calc ? C.dp : 0, y: W.calc ? C.y : 9 });
  }
  function submitQuick() {
    const e = {};
    if (!Q.name.trim()) e.name = 1;
    if (!phoneOk(Q.phone)) e.phone = 1;
    Q.errs = e;
    if (Object.keys(e).length) { refreshCalc(); const b = $('.qsend .fld.bad input'); if (b) b.focus(); return; }
    const q = quote(C.m, C.v, C.dp, C.y, C.r);
    sendLead({ t: 'quote', m: C.m, v: C.v, pay: 'loan', when: '', tradeCar: '', day: '', time: '', name: Q.name.trim(), phone: Q.phone.trim(), src: autoSrc() || '', note: '', calc: true, mo: q.mo, dp: C.dp, y: C.y });
  }

  function pageThanks(id) {
    const l = load('psa.leads', []).find(x => x.id === id);
    if (!l) return pageHome();
    const m = M(l.m), txt = waText(l);
    return frame(`<div class="fpage"><div class="wrap"><div class="thanks">
      <div><span class="ref num">${esc(l.id)}</span><h1>${T('Terima kasih', 'Thank you')}, ${esc(l.name.split(' ')[0])}</h1>
        <p class="lead">${T(`${D.sa.name} akan WhatsApp anda dalam masa 15 minit (8 pagi – 10 malam).`, `${D.sa.name} will WhatsApp you within 15 minutes (8am – 10pm).`)}</p>
        <div class="wa-prev"><pre>${esc(txt)}</pre></div>
        <p class="fine">${T(`Konsep: dalam versi sebenar mesej ni terus masuk WhatsApp ${D.sa.name} (${D.sa.phone}) dan disimpan dalam Google Sheet. Di sini WhatsApp minta anda pilih kenalan.`, `Concept: in the real version this message goes straight to ${D.sa.name}'s WhatsApp (${D.sa.phone}) and is saved to a Google Sheet. Here WhatsApp asks you to choose a contact.`)}</p>
        <div class="row" style="margin-top:20px"><a class="btn btn-wa" target="_blank" rel="noopener" href="${waUrl(txt)}">${ICON.wa}${T('Buka WhatsApp semula', 'Open WhatsApp again')}</a><a class="btn btn-o" href="#/">${T('Kembali ke utama', 'Back to home')}</a></div>
      </div>
      <div><div class="ph">${carImg(m, 0, '', false)}</div>
        <h2>${T('Sementara tunggu, sediakan dokumen', 'While you wait, get your documents ready')}</h2>
        <div class="docs flat" id="docs">${docsHTML()}</div>
      </div></div></div></div>`, { noFoot: true });
  }

  /* ---------- manager dashboard ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, w) { let x = r() * w.reduce((a, b) => a + b[1], 0); for (const [k, p] of w) { if ((x -= p) <= 0) return k; } return w[0][0]; }
  let SAMPLE = null;
  function sample() {
    if (SAMPLE) return SAMPLE;
    const r = rng(20261220), out = [];
    const names = ['Aina Sofea', 'Hafiz Rahim', 'Siti Nurhaliza', 'Kumar Selvam', 'Tan Mei Ling', 'Daniel Lee', 'Syafiq Aiman', 'Nurul Huda', 'Rajesh Nair', 'Wong Wei Jie', 'Farah Diana', 'Iskandar Zul', 'Hidayah Omar', 'Arif Hakimi', 'Priya Devi', 'Zulkifli Ahmad', 'Liyana Aziz', 'Kelvin Ng', 'Haziq Danial', 'Aisyah Humaira', 'Ravi Kumar', 'Amirah Batrisya', 'Khairul Anuar', 'Jessica Lim'];
    const now = Date.now(), DAY = 864e5, weekly = [3, 4, 4, 6, 5, 7, 8, 9, 9, 11, 12, 14];
    weekly.forEach((n, w) => {
      for (let i = 0; i < n; i++) {
        const ageDays = (11 - w) * 7 + Math.floor(r() * 7), late = w >= 6;
        const l = { id: 'PSA-' + (1000 + out.length * 7 % 9000 + Math.floor(r() * 6)), ts: now - ageDays * DAY - Math.floor(r() * 10) * 36e5,
          t: pick(r, [['td', 40], ['quote', 48], ['tradein', 12]]), m: pick(r, [['myvi', 32], ['axia', 20], ['ativa', 16], ['alza', 13], ['traz', 11], ['aruz', 8]]), v: 0,
          pay: pick(r, [['loan', 72], ['cash', 10], ['unsure', 18]]), when: pick(r, [['now', 30], ['soon', 42], ['look', 28]]),
          src: pick(r, [['tiktok', 42], ['mudah', 22], ['google', late ? 18 : 6], ['facebook', 13], ['kawan', 7]]),
          name: names[Math.floor(r() * names.length)], phone: '01' + Math.floor(r() * 9) + '-xxx ' + String(1000 + Math.floor(r() * 8999)), area: AREAS()[Math.floor(r() * 7)] };
        l.q = quality(l);
        l.st = ageDays < 2 ? 'new' : pick(r, ageDays > 30 ? [['contacted', 25], ['td', 20], ['booked', 18], ['delivered', 12], ['lost', 25]] : [['contacted', 45], ['td', 25], ['booked', 12], ['lost', 18]]);
        out.push(l);
      }
    });
    return (SAMPLE = out);
  }
  const STATUS = () => [['new', T('Baru', 'New')], ['contacted', T('Dihubungi', 'Contacted')], ['td', 'Test drive'], ['booked', 'Booking'], ['delivered', T('Serah kunci', 'Delivered')], ['lost', T('Tak jadi', 'Lost')]];
  const F = { days: 90, src: 'all', spend: load('psa.spend', 500) };
  function allLeads() {
    const st = load('psa.status', {});
    const mine = load('psa.leads', []).filter(l => D.models.some(m => m.id === l.m)).map(l => Object.assign({ st: 'new' }, l));
    return mine.concat(sample()).map(l => Object.assign({}, l, { st: st[l.id] || l.st })).sort((a, b) => b.ts - a.ts);
  }
  function pageDash() {
    return frame(`<div class="dash-top"><div class="wrap"><div class="who3">${saImg()}<div><h1>${T('Paparan pengurus', 'Manager view')}</h1><p>${T('Pilot 1 SA · data contoh + lead yang anda hantar dari borang. Versi sebenar: Google Sheet, perlu log masuk.', 'Pilot, 1 SA · sample data + any lead you sent from the form. Real version: Google Sheet, login required.')}</p></div></div>
      <div class="row"><button class="btn btn-ol btn-s" data-act="csv">${T('Muat turun CSV', 'Download CSV')}</button><a class="btn btn-r btn-s" href="#/">${T('Ke laman SA', 'To SA site')}</a></div></div></div>
      <div class="dbody"><div class="wrap" id="dash">${dashBody()}</div></div>`, { noFoot: true, noBar: true });
  }
  function dashBody() {
    const now = Date.now(), DAY = 864e5, all = allLeads();
    const inRange = all.filter(l => now - l.ts <= F.days * DAY);
    const rows = inRange.filter(l => F.src === 'all' || l.src === F.src);
    const hot = rows.filter(l => l.q === 'hot').length;
    const tds = rows.filter(l => ['td', 'booked', 'delivered'].includes(l.st)).length;
    const booked = rows.filter(l => ['booked', 'delivered'].includes(l.st)).length;
    const cpl = rows.length ? F.spend * F.days / 30 / rows.length : 0;
    const weeks = Math.ceil(F.days / 7), wk = Array.from({ length: weeks }, (_, i) => ({ i, n: 0 }));
    rows.forEach(l => { const k = weeks - 1 - Math.floor((now - l.ts) / (7 * DAY)); if (k >= 0 && k < weeks) wk[k].n++; });
    const bySrc = D.sources.map(s => ({ id: s.id, label: L(s), n: inRange.filter(l => l.src === s.id).length })).sort((a, b) => b.n - a.n);
    const selfUrl = location.origin + location.pathname;
    return `<div class="filters">
        <div class="fld"><label for="fD">${T('Tempoh', 'Period')}</label><select class="sel" id="fD" data-act="fD">${[[30, T('30 hari', '30 days')], [60, T('60 hari', '60 days')], [90, T('90 hari', '90 days')]].map(([d, t]) => `<option value="${d}" ${F.days === d ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="fld"><label for="fS">${T('Sumber', 'Source')}</label><select class="sel" id="fS" data-act="fS"><option value="all">${T('Semua sumber', 'All sources')}</option>${D.sources.map(s => `<option value="${s.id}" ${F.src === s.id ? 'selected' : ''}>${L(s)}</option>`).join('')}</select></div>
        <div class="fld"><label for="fA">SA</label><select class="sel" id="fA"><option>${esc(D.sa.name)} (pilot)</option><option disabled>+ 7 SA ${T('lagi (Fasa 2)', 'more (Phase 2)')}</option></select></div>
      </div>
      <div class="kpis">
        <div class="kpi"><small>${T('Jumlah lead', 'Total leads')}</small><b class="num">${rows.length}</b><span>${F.days} ${T('hari terakhir', 'days')}</span></div>
        <div class="kpi"><small>${T('Lead panas', 'Hot leads')}</small><b class="num">${hot}</b><span>${rows.length ? Math.round(hot / rows.length * 100) : 0}% · ${T('nak beli dalam 3 bulan', 'buying within 3 months')}</span></div>
        <div class="kpi"><small>Test drive</small><b class="num">${tds}</b><span>${T('termasuk yang dah booking', 'incl. those who booked')}</span></div>
        <div class="kpi"><small>${T('Booking / serah kunci', 'Bookings / delivered')}</small><b class="num">${booked}</b><span>${rows.length ? (booked / rows.length * 100).toFixed(1) : 0}% ${T('daripada lead', 'of leads')}</span></div>
        <div class="kpi"><small>${T('Kos setiap lead', 'Cost per lead')}</small><b class="num">${rm(cpl)}</b><span>${T('Bajet iklan', 'Ad budget')} RM <input class="inp num" type="number" min="0" step="50" value="${F.spend}" data-act="spend" aria-label="${T('Bajet iklan sebulan', 'Monthly ad budget')}">/${T('bln', 'mo')}</span></div>
      </div>
      <div class="charts">
        <div class="chart" id="chW"><h3>${T('Lead setiap minggu', 'Leads per week')}</h3><p class="sub">${F.src === 'all' ? T('Semua sumber', 'All sources') : L(D.sources.find(s => s.id === F.src))} · ${T('minggu terkini di kanan', 'latest week on the right')}</p>${weekChart(wk)}<div class="tip"></div></div>
        <div class="chart" id="chS"><h3>${T('Lead ikut sumber', 'Leads by source')}</h3><p class="sub">${T('Klik bar untuk tapis jadual', 'Click a bar to filter the table')}</p>${srcChart(bySrc)}<div class="tip"></div></div>
      </div>
      <div class="tbl-wrap"><div class="tbl-h"><h3>${T('Pautan penjejak', 'Tracking links')}</h3><span class="mute">${T('Letak pautan berbeza di setiap channel. Borang akan tahu lead datang dari mana.', 'Use a different link on each channel. The form then knows where each lead came from.')}</span></div>
        <div class="links">${[['tiktok', T('Bio TikTok & Live', 'TikTok bio & Live')], ['mudah', T('Balasan Mudah.my', 'Mudah.my replies')], ['facebook', T('Page Facebook / IG', 'Facebook / IG page')], ['google', 'Google Business']].map(([id, t]) => `<div><b>${t}</b><code>${esc(selfUrl)}?src=${id}</code><button data-act="copy" data-v="${esc(selfUrl)}?src=${id}">${T('Salin', 'Copy')}</button></div>`).join('')}</div></div>
      <div class="tbl-wrap"><div class="tbl-h"><h3>${T('Senarai lead', 'Lead list')} (${rows.length})</h3><span class="mute">${T('Tukar status bila SA follow up. Kualiti dikira dari jawapan borang.', 'Update the status as the SA follows up. Quality is scored from the form answers.')}</span></div>
        <table class="leads"><thead><tr><th>${T('Masa', 'Time')}</th><th>${T('Nama', 'Name')}</th><th>${T('Telefon', 'Phone')}</th><th>Model</th><th>${T('Sumber', 'Source')}</th><th>${T('Bayaran', 'Payment')}</th><th>${T('Kualiti', 'Quality')}</th><th>Status</th></tr></thead>
        <tbody>${rows.slice(0, 60).map(l => `<tr class="${l.mine ? 'new' : ''}"><td>${ago(l.ts)}</td><td><b>${esc(l.name)}</b>${l.mine ? ` <span class="you">${T('anda', 'you')}</span>` : ''}${l.area ? `<br><span class="mute">${esc(l.area)}</span>` : ''}</td><td>${esc(l.phone)}</td><td>${esc(M(l.m).name)}<br><span class="mute">${INTENT()[l.t][0]}</span></td><td>${esc(L(D.sources.find(s => s.id === l.src)))}</td><td>${PAY()[l.pay] ? PAY()[l.pay][0] : '–'}</td><td><span class="qtag ${l.q}">${QLAB()[l.q]}</span></td><td><select class="sel" data-act="st" data-id="${l.id}" aria-label="Status">${STATUS().map(([k, t]) => `<option value="${k}" ${l.st === k ? 'selected' : ''}>${t}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>
        ${rows.length > 60 ? `<p class="mute" style="padding:12px 20px;margin:0">${T('Menunjukkan 60 terkini. CSV ada semua.', 'Showing the latest 60. The CSV has all of them.')}</p>` : ''}</div>`;
  }
  function ago(ts) {
    const h = (Date.now() - ts) / 36e5;
    if (h < 1) return T('baru tadi', 'just now');
    if (h < 24) return Math.floor(h) + T(' jam lalu', 'h ago');
    return new Date(ts).toLocaleDateString(lang === 'en' ? 'en-GB' : 'ms-MY', { day: 'numeric', month: 'short' });
  }
  function weekChart(wk) {
    const W0 = 640, H0 = 250, pl = 34, pr = 8, pt = 14, pb = 28;
    const top = Math.ceil(Math.max(4, ...wk.map(w => w.n)) / 4) * 4;
    const cw = (W0 - pl - pr) / wk.length, bw = Math.min(34, cw - 6);
    const y = v => pt + (H0 - pt - pb) * (1 - v / top);
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = top * i / 4; g += `<line class="gl" x1="${pl}" x2="${W0 - pr}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`; }
    const bars = wk.map((w, i) => {
      const x = pl + i * cw + (cw - bw) / 2, h = (H0 - pt - pb) * w.n / top, yy = H0 - pb - h, r = Math.min(4, h / 2);
      const path = h > 0 ? `M${x},${H0 - pb}V${yy + r}Q${x},${yy} ${x + r},${yy}H${x + bw - r}Q${x + bw},${yy} ${x + bw},${yy + r}V${H0 - pb}Z` : '';
      const last = i === wk.length - 1;
      const lab = (last || i % 2 === (wk.length - 1) % 2) ? `<text class="ax" x="${x + bw / 2}" y="${H0 - pb + 17}" text-anchor="middle">${last ? T('Mgu ini', 'This wk') : '−' + (wk.length - 1 - i)}</text>` : '';
      return `<path class="bar" d="${path}"/>${last ? `<text class="vl" x="${x + bw / 2}" y="${yy - 6}" text-anchor="middle">${w.n}</text>` : ''}${lab}<rect class="hit" x="${pl + i * cw}" y="${pt}" width="${cw}" height="${H0 - pt - pb}" data-tip="${esc(last ? T('Minggu ini', 'This week') : (wk.length - 1 - i) + T(' minggu lalu', ' weeks ago'))}: <b>${w.n} lead</b>"/>`;
    }).join('');
    return `<svg viewBox="0 0 ${W0} ${H0}" role="img" aria-label="${T('Lead setiap minggu', 'Leads per week')}">${g}<line class="base" x1="${pl}" x2="${W0 - pr}" y1="${H0 - pb}" y2="${H0 - pb}"/>${bars}</svg>`;
  }
  function srcChart(rows) {
    const W0 = 440, rh = 40, pl = 132, pr = 40, H0 = rows.length * rh + 6;
    const max = Math.max(1, ...rows.map(r => r.n)), tot = rows.reduce((a, b) => a + b.n, 0) || 1;
    return `<svg viewBox="0 0 ${W0} ${H0}" role="img" aria-label="${T('Lead ikut sumber', 'Leads by source')}">${rows.map((r, i) => {
      const y = i * rh + 8, w = (W0 - pl - pr) * r.n / max, bh = 20, rr = Math.min(4, w / 2);
      const path = w > 0 ? `M${pl},${y}H${pl + w - rr}Q${pl + w},${y} ${pl + w},${y + rr}V${y + bh - rr}Q${pl + w},${y + bh} ${pl + w - rr},${y + bh}H${pl}Z` : '';
      return `<text class="ax" x="${pl - 10}" y="${y + 14}" text-anchor="end" style="fill:#14171c">${esc(r.label)}</text><path class="bar${F.src !== 'all' && F.src !== r.id ? ' dim' : ''}" d="${path}"/><text class="vl" x="${pl + w + 6}" y="${y + 15}">${r.n}</text><rect class="hit" x="0" y="${y - 8}" width="${W0}" height="${rh}" style="cursor:pointer" data-act="srcbar" data-id="${r.id}" data-tip="${esc(r.label)}: <b>${r.n} lead</b> (${Math.round(r.n / tot * 100)}%)"/>`;
    }).join('')}</svg>`;
  }
  function csv() {
    const head = ['ref', 'date', 'name', 'phone', 'area', 'need', 'model', 'payment', 'when', 'source', 'quality', 'status'];
    const lines = [head.join(',')].concat(allLeads().map(l => [l.id, new Date(l.ts).toISOString().slice(0, 10), l.name, l.phone, l.area || '', l.t, M(l.m).name, l.pay || '', l.when || '', l.src, l.q, l.st].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    a.download = 'leads-sa-pilot.csv'; document.body.appendChild(a); a.click(); a.remove();
    toast(T('CSV dimuat turun', 'CSV downloaded'));
  }

  function pageCredits() {
    return frame(`<div class="wrap" style="padding:56px 32px 90px"><h1 class="h3" style="font-size:48px">${T('Sumber gambar', 'Image sources')}</h1>
      <p class="mute">${T('Logo, gambar kereta dan gambar kempen dalam konsep ini diambil dari laman rasmi perodua.com.my untuk tujuan cadangan sahaja. Gambar "pelanggan" ialah gambar kempen Perodua sebagai contoh. Versi sebenar guna bahan yang dibenarkan dealer dan gambar serah kunci sebenar. Gambar SA diberi oleh pelanggan.', 'The logo, car images and campaign photos in this concept come from the official perodua.com.my site for proposal purposes only. The "customer" photos are Perodua campaign images used as samples. The live site will use dealer-approved material and real handover photos. The SA\'s photo was supplied by the client.')}</p>
      <table class="spec">${D.models.map(m => `<tr><th>Perodua ${esc(m.name)}</th><td><a href="${m.page}" target="_blank" rel="noopener">${esc(m.page)}</a></td></tr>`).join('')}</table></div>`);
  }

  /* ---------- router ---------- */
  const SECTIONS = ['tawaran', 'model', 'ansuran', 'proses', 'sa', 'pelanggan', 'soal', 'lokasi'];
  let cur = 0;
  function render() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const parts = path.split('/');
    let html, scrollTo = null; const key = parts[0] || '';
    if (key === 'kereta' && parts[1]) html = pageModel(parts[1]);
    else if (key === 'borang') html = pageForm(qs || '');
    else if (key === 'terima' && parts[1]) html = pageThanks(parts[1]);
    else if (key === 'pengurus') html = pageDash();
    else if (key === 'kredit') html = pageCredits();
    else { html = pageHome(); if (SECTIONS.includes(key)) scrollTo = key; }
    shell.innerHTML = html;
    moShown = null;
    $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
    document.title = (key === 'pengurus' ? T('Paparan pengurus', 'Manager view') + ' · ' : '') + D.sa.name + ' · Perodua Setia Alam';
    document.documentElement.lang = lang === 'en' ? 'en' : 'ms';
    if (scrollTo) { const el = document.getElementById(scrollTo); requestAnimationFrame(() => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 74, behavior: 'instant' })); }
    else window.scrollTo({ top: 0, behavior: 'instant' });
    if ($('#hero')) startHero();
    reveal(); bindCharts();
  }
  const HERO_MS = 4000;
  let hT = null, hAt = 0, hLeft = HERO_MS;
  function heroArm(ms) { clearTimeout(hT); hLeft = ms; hAt = Date.now(); hT = setTimeout(() => goSlide(cur + 1, 1), ms); }
  function heroPause(on) {
    const h = $('#hero'); if (!h || h.classList.contains('paused') === on) return;
    h.classList.toggle('paused', on);
    if (on) { clearTimeout(hT); hLeft = Math.max(600, hLeft - (Date.now() - hAt)); } else heroArm(hLeft);
  }
  function goSlide(i, dir) {
    const s = $$('.slide'), d = $$('.htabs button'); if (!s.length) return;
    const n = (i + s.length) % s.length, prev = s[cur], next = s[n];
    if (n !== cur) {
      if (!dir) dir = n > cur ? 1 : -1;
      clearTimeout(next._t); next.classList.remove('out');
      next.style.transition = 'none'; next.style.transform = `translateX(${dir * 100}%)`; void next.offsetWidth;
      next.style.transition = ''; next.style.transform = '';
      prev.classList.remove('on'); prev.classList.add('out'); prev.style.transform = `translateX(${-dir * 100}%)`;
      clearTimeout(prev._t); prev._t = setTimeout(() => { prev.classList.remove('out'); prev.style.transform = ''; }, 700);
    }
    cur = n; next.classList.add('on');
    d.forEach((el, k) => { el.classList.toggle('on', k === cur); const ii = el.firstElementChild; ii.style.animation = 'none'; void ii.offsetWidth; ii.style.animation = ''; });
    const on = d[cur], strip = on && on.parentNode;
    if (strip && strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: on.offsetLeft - 16, behavior: 'smooth' });
    const h = $('#hero');
    if (h && h.classList.contains('paused')) hLeft = HERO_MS; else heroArm(HERO_MS);
  }
  function startHero() {
    const h = $('#hero'), s = $$('.slide');
    s.forEach((el, k) => { clearTimeout(el._t); el.classList.remove('out'); el.style.transform = ''; el.classList.toggle('on', k === 0); });
    cur = 0; goSlide(0);
    // stop only while the pointer is on the offer text and its buttons, so nobody taps the wrong model
    if (window.matchMedia('(hover:hover)').matches) {
      h.addEventListener('mouseover', ev => heroPause(!!ev.target.closest('.tx')));
      h.addEventListener('mouseleave', () => heroPause(false));
    }
    h.addEventListener('scroll', () => { if (h.scrollLeft) h.scrollLeft = 0; });   // older browsers: off-screen slides must never scroll the hero sideways
    let tx = 0, ty = 0;
    h.addEventListener('touchstart', ev => { tx = ev.touches[0].clientX; ty = ev.touches[0].clientY; }, { passive: true });
    h.addEventListener('touchend', ev => {
      if (ev.target.closest('.htabs')) return;
      const dx = ev.changedTouches[0].clientX - tx, dy = ev.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) goSlide(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  function reveal() {
    const els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => io.observe(e));
  }
  function bindCharts() {
    $$('.chart').forEach(ch => {
      const tip = $('.tip', ch); if (!tip) return;
      ch.onmousemove = ev => {
        const h = ev.target.closest('[data-tip]');
        if (!h) { tip.style.display = 'none'; return; }
        const r = ch.getBoundingClientRect();
        tip.innerHTML = h.dataset.tip; tip.style.display = 'block';
        tip.style.left = (ev.clientX - r.left) + 'px'; tip.style.top = (ev.clientY - r.top - 8) + 'px';
        const hits = $$('.hit', ch), bars = $$('.bar', ch), bar = bars[hits.indexOf(h)];
        bars.forEach(b => { b.style.opacity = b !== bar && !b.classList.contains('dim') ? '.55' : ''; });
      };
      ch.onmouseleave = () => { tip.style.display = 'none'; $$('.bar', ch).forEach(b => b.style.opacity = ''); };
    });
  }
  function toast(t) { const el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }
  const keepScroll = fn => { const y = window.scrollY; fn(); window.scrollTo({ top: y, behavior: 'instant' }); };
  function reShow(mid, anim) {
    const box = $('#show'); if (!box) return;
    const full = !!($('.show', box) && $('.show', box).dataset.full);
    const draw = () => { box.innerHTML = showHTML(mid, full); };
    if (anim && $('.spin', box)) { $('.spin', box).classList.add('out'); setTimeout(() => { draw(); const n = $('.spin', box); n.classList.add('out'); requestAnimationFrame(() => requestAnimationFrame(() => n.classList.remove('out'))); }, 200); }
    else draw();
    $$('.mtabs button').forEach(b => b.classList.toggle('on', b.dataset.id === mid));
  }

  /* ---------- 360 spin (drag) ---------- */
  let SP = null;
  function setFrame(el, f) {
    f = ((f % 50) + 50) % 50; el.dataset.f = f;
    $('.spin-l', el).style.backgroundPosition = `${(f % 5) * 25}% ${Math.floor(f / 5) * 100 / 9}%`;
  }
  document.addEventListener('pointerdown', ev => {
    const el = ev.target.closest && ev.target.closest('.spin'); if (!el) return;
    const layer = $('.spin-l', el);
    SP = { el, x: ev.clientX, f: +el.dataset.f || 6, moved: false };
    if (!el.dataset.ok) {
      el.dataset.ok = 'loading'; el.classList.add('loading');
      const im = new Image();
      im.onload = () => { layer.style.backgroundImage = `url('${el.dataset.src}')`; setFrame(el, +el.dataset.f || 6); el.dataset.ok = '1'; el.classList.remove('loading'); el.classList.add('ready'); };
      im.src = el.dataset.src;
    }
  });
  document.addEventListener('pointermove', ev => {
    if (!SP) return;
    const dx = ev.clientX - SP.x;
    if (Math.abs(dx) > 4) SP.moved = true;
    if (SP.moved) { SP.el.classList.add('used'); setFrame(SP.el, SP.f - Math.round(dx / (SP.el.clientWidth / 44))); }
  });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { SP = null; }));

  /* ---------- events ---------- */
  window.addEventListener('scroll', () => { const h = $('#hdr'); if (h) h.classList.toggle('sc', window.scrollY > 10); }, { passive: true });
  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'lang') { lang = lang === 'bm' ? 'en' : 'bm'; localStorage.setItem('psa.lang', lang); keepScroll(render); }
    else if (act === 'burger') $('#nav').classList.toggle('open');
    else if (act === 'wa') { ev.preventDefault(); openWA(a.dataset.msg === 'promo' ? T(`Salam ${D.sa.name}, nak tanya stok dan promo Perodua terkini.`, `Hi ${D.sa.name}, I'd like to ask about current Perodua stock and deals.`) : T(`Salam ${D.sa.name}, saya nak tanya pasal kereta Perodua.`, `Hi ${D.sa.name}, I have a question about a Perodua.`)); }
    else if (act === 'slide') goSlide(+a.dataset.i);
    else if (act === 'show') { C.show = a.dataset.id; saveC(); reShow(C.show, true); }
    else if (act === 'svar') { const sh = a.closest('.show'), mid = sh.dataset.m; C.sv[mid] = +a.dataset.i; saveC(); if (sh.dataset.full) keepScroll(render); else reShow(mid); }
    else if (act === 'scol') { const mid = a.closest('.show').dataset.m; C.sc[mid] = +a.dataset.i; saveC(); reShow(mid); }
    else if (act === 'cY') { C.y = +a.dataset.y; refreshCalc(); }
    else if (act === 'qsend') submitQuick();
    else if (act === 'job') { C.job = a.dataset.id; saveC(); $('#docs').innerHTML = docsHTML(); }
    else if (act === 'toCalc') { C.m = a.dataset.m; C.v = +a.dataset.i; saveC(); }
    else if (act === 'tradego') { const c = $('#tiCar').value.trim(); location.hash = '#/borang?t=tradein' + (c ? '&tc=' + encodeURIComponent(c) : ''); }
    else if (act === 'faqc') { FQ.cat = a.dataset.id; $('#faqCats').innerHTML = faqCats(); $('#faqList').innerHTML = faqList(); }
    else if (act === 'ask') { const q = $('#askQ').value.trim(); if (!q) { $('#askQ').focus(); toast(T('Taip soalan dulu', 'Type your question first')); return; } openWA(T(`Salam ${D.sa.name}, soalan saya: ${q}`, `Hi ${D.sa.name}, my question: ${q}`)); }
    else if (act === 'w') {
      const k = a.dataset.k, v = a.dataset.v;
      if (k === 'v') W.v = +v;
      else if (['day', 'time', 'when', 'pay'].includes(k)) W[k] = W[k] === v ? '' : v;   // tap again to clear
      else W[k] = v;
      if (k === 'm') W.v = 0;
      $('#wizMain').innerHTML = formHTML(); $('#wizSide').innerHTML = wizSide();
    }
    else if (act === 'wmore') { W.more = true; $('#wizMain').innerHTML = formHTML(); }
    else if (act === 'wsend') submitForm();
    else if (act === 'srcbar') { F.src = F.src === a.dataset.id ? 'all' : a.dataset.id; $('#dash').innerHTML = dashBody(); bindCharts(); }
    else if (act === 'csv') csv();
    else if (act === 'copy') { (navigator.clipboard ? navigator.clipboard.writeText(a.dataset.v) : Promise.reject()).then(() => toast(T('Pautan disalin', 'Link copied')), () => toast(a.dataset.v)); }
  });
  document.addEventListener('input', ev => {
    const a = ev.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'cD') { C.dp = +a.value; liveCalc(); }
    else if (act === 'cR') { C.r = +a.value; liveCalc(); }
    else if (act === 'qinp') { Q[a.dataset.k] = a.value; if (Q.errs[a.dataset.k]) { delete Q.errs[a.dataset.k]; a.closest('.fld').classList.remove('bad'); } }
    else if (act === 'winp') { W[a.dataset.k] = a.value; if (W.errs[a.dataset.k]) { delete W.errs[a.dataset.k]; a.closest('.fld').classList.remove('bad'); } }
    else if (act === 'faqq') { FQ.q = a.value; $('#faqList').innerHTML = faqList(); }
    else if (act === 'spend') { F.spend = Math.max(0, +a.value || 0); save('psa.spend', F.spend); const v = a.value; $('#dash').innerHTML = dashBody(); bindCharts(); const n = $('[data-act=spend]'); n.focus(); n.value = v; }
  });
  document.addEventListener('change', ev => {
    const a = ev.target.closest('[data-act]'); if (!a) return;
    const act = a.dataset.act;
    if (act === 'cM') { C.m = a.value; C.v = 0; refreshCalc(); }
    else if (act === 'cV') { C.v = +a.value; refreshCalc(); }
    else if (act === 'wsel') { W[a.dataset.k] = a.value; }
    else if (act === 'fD') { F.days = +a.value; $('#dash').innerHTML = dashBody(); bindCharts(); }
    else if (act === 'fS') { F.src = a.value; $('#dash').innerHTML = dashBody(); bindCharts(); }
    else if (act === 'st') { const s = load('psa.status', {}); s[a.dataset.id] = a.value; save('psa.status', s); toast(T('Status dikemas kini', 'Status updated')); }
    else if (act === 'doc') { const job = C.job || 'gaji', k = 'psa.docs.' + job, d = load(k, []), i = +a.dataset.i; save(k, a.checked ? d.concat(i) : d.filter(x => x !== i)); $('#docs').innerHTML = docsHTML(); }
  });
  document.addEventListener('keydown', ev => {
    if ($('#hero') && !ev.target.closest('input,select,textarea,button')) { if (ev.key === 'ArrowRight') goSlide(cur + 1, 1); if (ev.key === 'ArrowLeft') goSlide(cur - 1, -1); }
  });
  window.addEventListener('hashchange', render);
  render();
})();
