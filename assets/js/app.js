/* ظلال الحرمين — موقع الحجز */
(function () {
  'use strict';
  const C = window.ZH_CONFIG, RT = window.ZH_ROOM_TYPES;
  let HOTELS = window.ZH_HOTELS;
  const GUIDE = window.ZH_GUIDE || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const main = $('#main');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- helpers ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = sessionStorage.getItem('zh_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem('zh_' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const nightsBetween = (a, b) => (a && b) ? Math.round((parse(b) - parse(a)) / 864e5) : 0;
  const today = iso(new Date());
  const fmtDay = s => parse(s).toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
  const fmtHijri = s => { try { return parse(s).toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } };
  const persons = n => n === 1 ? 'فرد واحد' : n === 2 ? 'فردين' : (n > 2 && n < 11 ? `${n} أفراد` : `${n} فرد`);
  const nightsTxt = n => n === 1 ? 'ليلة واحدة' : n === 2 ? 'ليلتين' : (n > 2 && n < 11 ? `${n} ليالي` : `${n} ليلة`);
  const money = n => Math.round(n).toLocaleString('en-US') + ' ' + C.currency;
  const icon = n => { const i = window.BRAND_ICONS[n]; return i ? `<svg viewBox="${i[0]}" aria-hidden="true" focusable="false"><path d="${i[1]}"/></svg>` : ''; };
  const LINE = {
    photo: 'M4 7h3l2-2h6l2 2h3v12H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7',
    chat: 'M4 5h16v11H9l-5 4z M8.5 10.5l2.2 2.2 4.8-4.8',
    people: 'M9 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6 M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M16 5.3a3 3 0 0 1 0 5.4 M18 14.5c1.8.9 3 2.9 3 5.5',
    clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18 M12 7v5l3 2',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    back: 'M9 6l6 6-6 6',
    bed: 'M3 18V6 M3 14h18v4 M21 14v-2a3 3 0 0 0-3-3h-7v5 M7 11.5a1.5 1.5 0 1 0 0-3a1.5 1.5 0 0 0 0 3',
    play: 'M8 5v14l11-7z',
    pin: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5a2.5 2.5 0 0 0 0 5',
    car: 'M5 16h14 M4 16v-4l2-5h12l2 5v4 M4 16v2h3v-2 M17 16v2h3v-2 M7.5 13h.01 M16.5 13h.01',
    plane: 'M3 13l7-2 4-7h2l-2 7 6 1v2l-6 1 2 5h-2l-4-5-7-2z',
    bus: 'M5 4h14v12H5z M5 11h14 M7 19v-3 M17 19v-3 M8 14h.01 M16 14h.01',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z M4 21V5 M8 7h7',
    shield: 'M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z M9 12l2 2 4-4',
    menu: 'M4 7h16 M4 12h16 M4 17h16',
    grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z'
  };
  const line = n => `<svg class="li" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${LINE[n]}"/></svg>`;
  const photo = (h, n, small) => `assets/hotels/${h.id}/${n}${small ? '-s' : ''}.jpg`;
  const activeHotels = () => HOTELS.filter(h => h.active !== false);
  const hotelById = id => HOTELS.find(h => h.id === id && h.active !== false);
  const starsOf = h => { const b = (h.badges || []).join(' ').match(/(\d)\s*نجوم/); return b ? Number(b[1]) : 0; };
  const designList = h => Array.from({ length: h.designs || 0 }, (_, i) => `assets/hotels/${h.id}/design-${i + 1}.jpg`);
  const mapsUrl = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  const mapsEmbed = q => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
  const sectionHead = (t, p) => `<div class="sec-head"><img class="orn" src="assets/brand/favicon.png" alt="" width="36" height="36"><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</div>`;

  function waLink(text) { return `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`; }
  const WA_TEXT = {
    general: 'السلام عليكم، عندي استفسار عن حجز فندق مع ظلال الحرمين.',
    ramadan: 'السلام عليكم، عايز أستفسر عن حجوزات رمضان 1448 في فندق سنود الروضة.',
    b2b: 'السلام عليكم، إحنا شركة سياحة وعايزين أسعار الشركات وحصص الغرف. اسم الشركة: ',
    madinah: 'السلام عليكم، عايز سكن في المدينة المنورة. تاريخ الوصول: ، المغادرة: ، عدد الأفراد: ',
    snoodGroup: 'السلام عليكم، إحنا شركة سياحة وعايزين حصة غرف في فندق سنود الروضة.'
  };
  function bindWa(root = document) {
    $$('[data-wa]', root).forEach(a => {
      const k = a.getAttribute('data-wa');
      if (WA_TEXT[k]) a.href = waLink(WA_TEXT[k]);
      if (!a.dataset.bound) { a.dataset.bound = '1'; a.addEventListener('click', () => track('Contact', { content_name: k })); }
    });
  }
  function hydrateIcons(root = document) { $$('[data-icon]', root).forEach(s => { if (!s.firstChild) s.innerHTML = icon(s.dataset.icon); }); }

  /* ---------------- tracking (Meta Pixel, optional) ---------------- */
  function initPixel() {
    if (!C.metaPixelId) return;
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', C.metaPixelId); window.fbq('track', 'PageView');
  }
  function track(ev, data) { try { if (window.fbq) window.fbq('track', ev, data || {}); } catch (e) { /* ignore */ } }

  /* ---------------- prices ---------------- */
  function seasonFor(dateStr) { return (C.seasons || []).find(s => dateStr >= s.from && dateStr <= s.to) || null; }
  function nightPrice(h, type, dateStr) {
    const s = seasonFor(dateStr);
    if (s) { const p = h.prices[s.id]; return p && p[type] != null ? Number(p[type]) : null; }
    const p = h.prices.default; return p && p[type] != null ? Number(p[type]) : null;
  }
  function fromPrice(h) {
    const vals = []; Object.values(h.prices || {}).forEach(p => Object.values(p || {}).forEach(v => { if (v != null && v !== '') vals.push(Number(v)); }));
    return vals.length ? Math.min.apply(null, vals) : null;
  }
  function quote(h, checkin, checkout, rooms) {
    const n = nightsBetween(checkin, checkout);
    const res = { nights: n, lines: [], total: 0, complete: n > 0, seasons: new Set() };
    Object.entries(rooms).forEach(([type, qty]) => {
      if (!qty) return;
      let sub = 0, ok = true;
      for (let i = 0; i < n; i++) {
        const d = addDays(checkin, i); const s = seasonFor(d); if (s) res.seasons.add(s.name);
        const p = nightPrice(h, type, d); if (p == null) ok = false; else sub += p;
      }
      res.lines.push({ type, qty, sub: ok ? sub * qty : null });
      if (ok) res.total += sub * qty; else res.complete = false;
    });
    if (!res.lines.length) res.complete = false;
    return res;
  }
  function parseCsv(t) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell.trim()); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    row.push(cell.trim()); rows.push(row); return rows;
  }
  async function loadSheetPrices() {
    if (!C.pricesSheetCsv) return;
    try {
      const txt = await (await fetch(C.pricesSheetCsv, { cache: 'no-store' })).text();
      const rows = parseCsv(txt.trim());
      const head = rows.shift().map(h => h.toLowerCase());
      const col = k => head.indexOf(k);
      rows.forEach(r => {
        const h = HOTELS.find(x => x.id === r[col('hotel_id')]); if (!h) return;
        const season = r[col('season')] || 'default';
        h.prices[season] = h.prices[season] || {};
        ['single', 'double', 'triple', 'quad'].forEach(t => { const i = col(t); if (i < 0) return; const v = String(r[i] || '').replace(/[^\d.]/g, ''); h.prices[season][t] = v === '' ? null : Number(v); });
        const a = col('active'); if (a > -1 && r[a]) h.active = !/^(no|false|0|لا)$/i.test(r[a]);
      });
    } catch (e) { console.warn('prices sheet not loaded', e); }
  }

  /* ---------------- search state ---------------- */
  function defaultSearch() { return { city: 'makkah', checkin: addDays(today, 14), checkout: addDays(today, 18), guests: 2 }; }
  let search = Object.assign(defaultSearch(), store.get('search', {}));
  if (search.checkin < today) search = defaultSearch();
  let filt = { room: 'any', sort: 'default' };

  /* ---------------- shared bits ---------------- */
  function hotelCard(h) {
    const fp = fromPrice(h);
    return `<article class="h-card">
      <a class="h-media" href="#hotel-${h.id}" aria-label="${esc(h.name)}">
        <img src="${photo(h, '01', true)}" alt="${esc(h.photos[0][1])}" loading="lazy" width="640" height="480">
        ${h.badges.length ? `<span class="h-badge${h.owned ? ' own' : ''}">${esc(h.badges[0])}</span>` : ''}
        <span class="h-meta">${line('photo')}${h.photos.length}${h.video ? `<i></i>${line('play')}جولة فيديو` : ''}</span>
      </a>
      <div class="h-body">
        <h3><a href="#hotel-${h.id}">${esc(h.name)}</a></h3>
        <p class="h-area">${line('pin')}${h.city === 'makkah' ? 'مكة المكرمة' : 'المدينة المنورة'}</p>
        <p class="h-tag">${esc(h.tagline)}</p>
        <p class="h-rooms">${line('bed')}<span>${h.rooms.map(t => RT[t].short).join('، ')}</span></p>
        <div class="h-foot">
          <p class="h-price">${fp != null ? `<span>تبدأ من</span> <strong>${money(fp)}</strong> <span>/ الليلة</span>` : `<span>السعر حسب التاريخ، ونأكده معاك على واتساب</span>`}</p>
          <div class="h-btns"><a class="btn btn-gold" href="#hotel-${h.id}">شوف الغرف واحجز</a>${h.video ? `<button type="button" class="btn btn-line h-vid" data-vid="${h.id}">${line('play')}فيديو الجولة</button>` : ''}</div>
        </div>
      </div>
    </article>`;
  }

  function filteredHotels() {
    let hs = activeHotels().filter(h => h.city === 'makkah' && !h.owned);
    if (filt.room !== 'any') hs = hs.filter(h => h.rooms.includes(filt.room));
    if (filt.sort === 'price') hs = hs.slice().sort((a, b) => (fromPrice(a) ?? 1e9) - (fromPrice(b) ?? 1e9));
    if (filt.sort === 'stars') hs = hs.slice().sort((a, b) => starsOf(b) - starsOf(a));
    if (filt.sort === 'media') hs = hs.slice().sort((a, b) => (b.photos.length + (b.video ? 20 : 0)) - (a.photos.length + (a.video ? 20 : 0)));
    return hs;
  }
  function renderGrid() {
    const g = $('#h-grid'); if (!g) return;
    const hs = filteredHotels();
    g.innerHTML = hs.length ? hs.map(hotelCard).join('') : `<div class="empty"><p>مفيش فندق بالاختيارات دي دلوقتي.</p><button type="button" class="btn btn-navy" id="f-reset">اعرض كل الفنادق</button></div>`;
    $$('.h-vid', g).forEach(b => b.addEventListener('click', () => openVideo(hotelById(b.dataset.vid))));
  }
  function syncFilters() {
    $('#f-room').value = filt.room; $('#f-sort').value = filt.sort;
  }

  /* ---------------- views ---------------- */
  function ownSection(h) {
    const pick = ['04', '05', '06', '10'].map(n => h.photos.find(p => p[0] === n)).filter(Boolean);
    return `<section class="own" id="snood">
      <div class="wrap own-grid">
        <div class="own-copy">
          <p class="own-chip">${line('shield')}حصص غرف خاصة بظلال الحرمين</p>
          <h2>فندقنا: سنود الروضة</h2>
          <p class="own-lead">ده الفندق اللي عندنا فيه حصص غرف خاصة، يعني الغرف محجوزة باسمنا مسبقاً لعملائنا. عشان كده الحجز فيه أسرع، والسعر مباشر من غير وسيط.</p>
          <dl class="facts">${h.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>
          <ul class="ticks">
            <li>${line('check')}أغلب الغرف رباعية، ومناسبة للعائلات والمجموعات</li>
            <li>${line('check')}مطعم ومصلى ومواقف سيارات داخل الفندق</li>
            <li>${line('check')}باصات من الفندق للحرم</li>
          </ul>
          <div class="own-actions">
            <a class="btn btn-gold" href="#hotel-${h.id}">شوف الغرف واحجز</a>
            <a class="btn btn-line" data-wa="snoodGroup" href="#" target="_blank" rel="noopener">لشركات السياحة: اطلب حصة</a>
          </div>
        </div>
        <div class="own-media">
          ${h.video ? `<div class="vid-frame own-vid"><video src="assets/hotels/${h.id}/tour.mp4" poster="assets/hotels/${h.id}/tour.jpg" controls playsinline muted preload="none"></video></div>` : ''}
          <div class="own-photos">${pick.map(p => `<button type="button" class="own-ph" data-ownk="${h.photos.indexOf(p)}" aria-label="افتح صورة: ${esc(p[1])}"><img src="${photo(h, p[0], true)}" alt="${esc(p[1])}" loading="lazy"><span>${esc(p[1])}</span></button>`).join('')}</div>
        </div>
      </div>
    </section>`;
  }

  function home() {
    const hs = activeHotels();
    const slides = hs.map(h => `<figure class="slide" data-id="${h.id}"><img src="${photo(h, '01')}" alt="${esc(h.photos[0][1])}"></figure>`).join('');
    const ram = (C.seasons || [])[0];
    const days = ram ? nightsBetween(today, ram.from) : 0;
    const vids = hs.filter(h => h.video);
    const own = hs.find(h => h.owned);
    main.innerHTML = `
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <h1>مقام يليق<br>بالقاصدين</h1>
          <p class="lead">احجز في مكة المكرمة مباشرة من غير وسيط: حصص غرف خاصة بينا في فندق سنود الروضة، وفنادق شريكة تناسب كل ميزانية. وحجزك يوصلنا فوراً ونأكده معاك على واتساب.</p>
          <form class="search" id="search" novalidate>
            <div class="field f-city"><label for="s-city">المدينة</label>
              <select id="s-city"><option value="makkah">مكة المكرمة</option><option value="madinah">المدينة المنورة</option></select></div>
            <div class="field"><label for="s-g">عدد الأفراد</label><input type="number" id="s-g" min="1" max="200" value="${search.guests}" inputmode="numeric"></div>
            <div class="field"><label for="s-in">الوصول</label><input type="date" id="s-in" min="${today}" value="${search.checkin}" required><small class="hijri" data-for="s-in"></small></div>
            <div class="field"><label for="s-out">المغادرة</label><input type="date" id="s-out" min="${addDays(today, 1)}" value="${search.checkout}" required><small class="hijri" data-for="s-out"></small></div>
            <button class="btn btn-gold s-go" type="submit">اعرض الفنادق</button>
            <p class="form-err" role="alert" hidden></p>
          </form>
          <ul class="hero-points">
            <li>${line('play')}جولة فيديو لكل فندق</li>
            <li>${line('chat')}رقم حجز فوري وتأكيد على واتساب</li>
            <li>${line('shield')}مفيش دفع قبل التأكيد</li>
          </ul>
        </div>
        <div class="hero-arch">
          <div class="arch"><div class="slides">${slides}</div>
            <div class="h-bars">${hs.map((h, k) => `<button type="button" class="h-bar" data-k="${k}" aria-label="${esc(h.name)}"><i></i></button>`).join('')}</div>
            <a class="arch-cap" href="#hotel-${hs[0].id}"></a>
          </div>
          <figure class="hm-thumb" aria-hidden="true"><img src="" alt=""></figure>
        </div>
      </div>
    </section>

    ${own ? ownSection(own) : ''}

    <section class="sec" id="hotels">
      <div class="wrap">
        ${sectionHead('فنادقنا الشريكة في مكة', 'فنادق بنحجز فيها بالشراكة مع إداراتها، عشان يبقى عندك اختيارات لكل ميزانية. التوفر والسعر بيتأكدوا معاك وقت الحجز.')}
        <div class="h-grid" id="h-grid"></div>
      </div>
    </section>

    ${ram ? `<section class="ramadan" id="ramadan">
      <div class="wrap ram-grid">
        <div class="ram-count" aria-label="باقي ${days} يوم على رمضان">
          <strong>${Math.max(days, 0)}</strong><span>يوم على رمضان 1448</span>
        </div>
        <div class="ram-copy">
          <h2>احجز مكانك لرمضان في مكة</h2>
          <p>الغرف في رمضان بتخلص بدري، وخصوصاً العشر الأواخر. عندنا حصص غرف خاصة لرمضان في فندق سنود الروضة، وفنادقنا الشريكة متاحة حسب التوفر.</p>
          <div class="ram-actions">
            <a class="btn btn-gold" href="#hotel-snood-alrawda" data-season="ramadan">احجز في سنود لرمضان</a>
            <a class="btn btn-ghost-l" data-wa="ramadan" href="#" target="_blank" rel="noopener"><span class="ico" data-icon="whatsapp"></span>اسأل عن حصص رمضان</a>
          </div>
        </div>
      </div>
    </section>` : ''}

    <section class="sec sec-tint" id="more">
      <div class="wrap duo">
        <article class="panel duo-card" id="b2b">
          <h2>لشركات السياحة</h2>
          <p>حصص غرف لمجموعاتكم في فندق سنود الروضة بأسعار جملة، ومنها حصص رمضان، وتسكين إضافي في فنادقنا الشريكة حسب التوفر.</p>
          <a class="btn btn-wa" data-wa="b2b" href="#" target="_blank" rel="noopener"><span class="ico" data-icon="whatsapp"></span>اطلب أسعار الشركات</a>
        </article>
        <article class="panel duo-card" id="madinah">
          <h2>سكن في المدينة المنورة</h2>
          <p>قريباً حصص خاصة بظلال الحرمين في المدينة. ولحد ده الوقت بنسكّنك في فنادق شريكة حسب ميزانيتك وتواريخك.</p>
          <a class="btn btn-wa" data-wa="madinah" href="#" target="_blank" rel="noopener"><span class="ico" data-icon="whatsapp"></span>اطلب سكن في المدينة</a>
        </article>
      </div>
    </section>

    <section class="sec" id="faq">
      <div class="wrap faq-wrap">
        ${sectionHead('أسئلة متكررة', '')}
        <div class="faq">
          <details><summary>الحجز من الموقع بيتأكد على طول؟</summary><p>الحجز بيوصلنا فوراً برقم حجز. بعدها بنراجع التوفر في الفندق ونأكد معاك السعر النهائي على واتساب قبل أي دفع.</p></details>
          <details><summary>أدفع إزاي؟</summary><p>بعد ما نأكد التوفر، بنبعتلك طرق الدفع المتاحة وتختار الأنسب ليك. ومفيش دفع قبل التأكيد.</p></details>
          <details><summary>ليه بعض الفنادق مكتوب عليها إن السعر بيتأكد على واتساب؟</summary><p>أسعار فنادق مكة بتتغير حسب الموسم والتوفر، خصوصاً في رمضان. عشان كده بنأكدلك السعر المظبوط لتواريخك بدل ما نكتب سعر ممكن يتغير.</p></details>
          <details><summary>أقدر أشوف الغرفة قبل ما أحجز؟</summary><p>في صفحة كل فندق صور حقيقية وفيديو جولة من الواجهة للغرف والخدمات. ولو حابب فيديو لغرفة معينة، اطلبه مننا على واتساب.</p></details>
          <details><summary>مواعيد الدخول والخروج من الفندق إمتى؟</summary><p>بتختلف حسب كل فندق، وبنبلغك بيها مع تأكيد الحجز.</p></details>
          <details><summary>أقدر ألغي أو أعدّل الحجز؟</summary><p>سياسة الإلغاء والتعديل بتختلف حسب الفندق والموسم، وبنوضحهالك كاملة قبل الدفع.</p></details>
        </div>
      </div>
    </section>`;

    initHero(hs);
    initSearch();
    renderGrid();
    if (own) $$('.own-ph').forEach(b => b.addEventListener('click', () => openLightbox(own.photos.map(p => ({ src: photo(own, p[0]), cap: p[1] })), Number(b.dataset.ownk))));
  }

  function initHero(hs) {
    const slides = $$('.slide'); if (!slides.length) return;
    const cap = $('.arch-cap'), bars = $$('.h-bar'), th = $('.hm-thumb img'); let i = 0;
    const show = k => {
      i = k;
      slides.forEach((s, j) => s.classList.toggle('on', j === k));
      bars.forEach((b, j) => { b.classList.remove('on'); b.classList.toggle('done', j < k); });
      if (bars[k]) { void bars[k].offsetWidth; bars[k].classList.add('on'); }
      const h = hs[k]; cap.href = `#hotel-${h.id}`;
      cap.innerHTML = `<span class="cap-t"><strong>${esc(h.name)}</strong><span>${line('pin')}${h.owned ? 'فندقنا' : 'فندق شريك'} • مكة المكرمة</span></span><span class="cap-go">شوف الفندق</span>`;
      if (th) { const rp = Object.values(h.roomPhoto || {})[0] || (h.photos[3] || h.photos[1] || h.photos[0])[0]; th.src = photo(h, rp, true); th.parentNode.classList.remove('in'); void th.offsetWidth; th.parentNode.classList.add('in'); }
    };
    const tick = () => { if (!document.body.contains(slides[0])) return clearInterval(window.__zhHero); show((i + 1) % slides.length); };
    const start = () => { clearInterval(window.__zhHero); if (!reduceMotion && slides.length > 1) window.__zhHero = setInterval(tick, 5200); };
    bars.forEach(b => b.addEventListener('click', () => { show(Number(b.dataset.k)); start(); }));
    show(0); start();
  }

  function hijriHints(root) {
    $$('.hijri', root).forEach(el => { const inp = $('#' + el.dataset.for, root); const set = () => { el.textContent = inp.value ? fmtHijri(inp.value) : ''; }; inp.addEventListener('change', set); set(); });
  }
  function linkDates(inId, outId, root = document) {
    const a = $('#' + inId, root), b = $('#' + outId, root);
    a.addEventListener('change', () => { if (a.value) { b.min = addDays(a.value, 1); if (!b.value || b.value <= a.value) { b.value = addDays(a.value, 3); b.dispatchEvent(new Event('change')); } } });
  }
  function showErr(form, msg) { const e = $('.form-err', form); e.textContent = msg; e.hidden = !msg; }

  function initSearch() {
    const f = $('#search'); if (!f) return;
    $('#s-city').value = search.city;
    hijriHints(f); linkDates('s-in', 's-out', f);
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const s = { city: $('#s-city').value, checkin: $('#s-in').value, checkout: $('#s-out').value, guests: Math.max(1, parseInt($('#s-g').value, 10) || 1) };
      if (!s.checkin || !s.checkout || s.checkout <= s.checkin) return showErr(f, 'اختار تاريخ وصول وتاريخ مغادرة بعده.');
      showErr(f, ''); search = s; store.set('search', s);
      track('Search', { search_string: s.city });
      scrollToId(s.city === 'madinah' ? 'madinah' : 'hotels');
    });
  }

  function initReqForms() {
    linkDates('m-in', 'm-out');
    $('#madinah-form').addEventListener('submit', ev => {
      ev.preventDefault(); const f = ev.currentTarget;
      const d = { in: $('#m-in').value, out: $('#m-out').value, g: $('#m-g').value, b: $('#m-b').value, name: $('#m-name').value.trim() };
      if (!d.in || !d.out || d.out <= d.in) return showErr(f, 'اختار تاريخ وصول وتاريخ مغادرة بعده.');
      if (!d.name) return showErr(f, 'اكتب اسمك عشان نعرف نرد عليك.');
      showErr(f, '');
      const msg = `*طلب سكن في المدينة المنورة*\nالاسم: ${d.name}\nالوصول: ${fmtDay(d.in)}\nالمغادرة: ${fmtDay(d.out)} (${nightsTxt(nightsBetween(d.in, d.out))})\nعدد الأفراد: ${d.g}\nالفئة: ${d.b}`;
      logBooking({ type: 'madinah', name: d.name, checkin: d.in, checkout: d.out, guests: d.g, notes: d.b });
      track('Lead', { content_name: 'madinah' });
      openWa(msg, 'طلب سكن المدينة جاهز');
    });
    $('#b2b-form').addEventListener('submit', ev => {
      ev.preventDefault(); const f = ev.currentTarget;
      const d = { co: $('#b-co').value.trim(), country: $('#b-country').value.trim(), rooms: $('#b-rooms').value, season: $('#b-season').value.trim(), name: $('#b-name').value.trim() };
      if (!d.co || !d.name) return showErr(f, 'اكتب اسم الشركة واسم المسؤول.');
      showErr(f, '');
      const msg = `*طلب أسعار الشركات*\nالشركة: ${d.co}\nالبلد: ${d.country || '-'}\nعدد الغرف تقريباً: ${d.rooms || '-'}\nالموسم: ${d.season || '-'}\nالمسؤول: ${d.name}`;
      logBooking({ type: 'b2b', name: d.name, company: d.co, notes: `${d.country} | ${d.rooms} غرفة | ${d.season}` });
      track('Lead', { content_name: 'b2b' });
      openWa(msg, 'طلب أسعار الشركات جاهز');
    });
  }

  function openWa(msg, title, note) {
    const dlg = $('#confirm');
    dlg.innerHTML = `<div class="cf"><img src="assets/brand/logo-06.png" alt="" class="cf-logo"><h2 id="confirm-title">${esc(title || 'طلبك جاهز')}</h2>
      <pre class="cf-msg">${esc(msg.replace(/\*/g, ''))}</pre>
      <p class="cf-note">${esc(note || 'آخر خطوة: ابعت الطلب على واتساب، ونرد عليك بالاختيارات والأسعار.')}</p>
      <a class="btn btn-wa wide" href="${waLink(msg)}" target="_blank" rel="noopener"><span class="ico" data-icon="whatsapp"></span>ابعت الطلب على واتساب</a>
      <button type="button" class="cf-close">رجوع</button></div>`;
    hydrateIcons(dlg); $('.cf-close', dlg).addEventListener('click', () => dlg.close()); dlg.showModal();
  }

  /* ---------------- hotel page ---------------- */
  function hotelPage(id, opts) {
    const h = hotelById(id); if (!h) { location.hash = ''; return; }
    document.title = `فندق ${h.name} | ظلال الحرمين`;
    track('ViewContent', { content_name: h.name, content_ids: [h.id], content_type: 'hotel' });
    let ci = search.checkin, co = search.checkout;
    const ram = (C.seasons || [])[0];
    if (opts.season === 'ramadan' && ram) { ci = ram.from; co = addDays(ram.from, 5); }
    const g = search.guests || 2;
    const ph = h.photos, ds = designList(h);
    const gallery = ph.map(p => ({ src: photo(h, p[0]), cap: p[1] }));
    const tabs = [h.video && ['video', 'فيديو الجولة'], ['ov', 'نظرة عامة'], ['rooms', 'الغرف والأسعار'], ds.length && ['designs', 'من تصاميمنا'], ['location', 'الموقع']].filter(Boolean);
    const others = activeHotels().filter(x => x.id !== h.id && x.city === h.city).sort((a, b) => (b.owned ? 1 : 0) - (a.owned ? 1 : 0)).slice(0, 3);

    const gal = ph.length > 1
      ? `<div class="gallery g-${Math.min(ph.length, 5)}">${ph.slice(0, 5).map((p, k) => `<button type="button" class="g-item" data-k="${k}" aria-label="افتح صورة: ${esc(p[1])}"><img src="${photo(h, p[0], k > 0)}" alt="${esc(p[1])}" ${k ? 'loading="lazy"' : ''}>${k === 4 && ph.length > 5 ? `<span class="g-more">${line('grid')}كل الصور (${ph.length})</span>` : ''}</button>`).join('')}</div>`
      : `<div class="gallery g-1"><button type="button" class="g-item" data-k="0" aria-label="افتح الصورة"><img src="${photo(h, ph[0][0])}" alt="${esc(ph[0][1])}"></button></div><p class="muted g-note">صور الغرف والخدمات نبعتهالك على واتساب.</p>`;

    main.innerHTML = `
    <div class="wrap hp">
      <a class="back" href="#hotels">${line('back')}<span>كل الفنادق</span></a>
      <header class="hp-head">
        <div>
          <h1>فندق ${esc(h.name)}</h1>
          <p class="h-area">${line('pin')}${h.city === 'makkah' ? 'مكة المكرمة' : 'المدينة المنورة'} <button type="button" class="link-btn" data-jump="location">عرض على الخريطة</button></p>
        </div>
        ${h.badges.length ? `<ul class="chips">${h.badges.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
      </header>
      <p class="h-note ${h.owned ? 'own' : ''}">${line(h.owned ? 'shield' : 'chat')}${h.owned ? 'فندقنا: عندنا فيه حصص غرف خاصة بظلال الحرمين، فالتأكيد بيبقى أسرع.' : 'فندق شريك: بنحجزلك فيه بالشراكة مع إدارة الفندق، والتوفر والسعر بيتأكدوا معاك وقت الحجز.'}</p>
      <div class="gal-wrap">${gal}${h.video ? `<button type="button" class="gal-play" data-jump="video">${line('play')}شوف فيديو الجولة</button>` : ''}</div>
      <nav class="hp-tabs" aria-label="أقسام صفحة الفندق">${tabs.map(t => `<button type="button" data-jump="${t[0]}">${t[1]}</button>`).join('')}</nav>
      <div class="hp-grid">
        <div class="hp-info">
          ${h.video ? `<section id="video" class="vid-sec"><h2>فيديو الجولة</h2>
            <div class="vid-wrap"><div class="vid-frame"><video src="assets/hotels/${h.id}/tour.mp4" poster="assets/hotels/${h.id}/tour.jpg" controls playsinline muted preload="none"></video></div>
            <div><p>جولة كاملة جوه فندق ${esc(h.name)}: الواجهة والاستقبال والغرف والخدمات. صورناها وجهزناها في ظلال الحرمين عشان تشوف الفندق زي ما هو قبل ما تحجز.</p>
            <a class="btn btn-wa" data-wa-video="${h.id}" href="#" target="_blank" rel="noopener"><span class="ico" data-icon="whatsapp"></span>اطلب فيديو لغرفة معينة</a></div></div>
          </section>` : ''}
          <section id="ov"><h2>عن الفندق</h2><p>${esc(h.about)}</p>
            ${h.facts && h.facts.length ? `<dl class="facts">${h.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>` : ''}
            <h3 class="sub">الخدمات</h3><ul class="ticks cols">${h.features.map(x => `<li>${line('check')}${esc(x)}</li>`).join('')}</ul>
          </section>
          <section id="rooms"><h2>الغرف والأسعار</h2>
            <div class="rt-list">${h.rooms.map(t => { const p = (h.prices.default || {})[t]; const rp = (h.roomPhoto || {})[t]; return `<div class="rt">${rp ? `<img src="${photo(h, rp, true)}" alt="${RT[t].name}" loading="lazy">` : `<span class="rt-ph">${line('bed')}</span>`}<div class="rt-t"><span class="rt-n">${RT[t].name}</span><span class="rt-g">حتى ${persons(RT[t].guests)}</span></div><span class="rt-p">${p != null ? money(p) + '<small>/ الليلة</small>' : 'السعر حسب التاريخ'}</span><button type="button" class="btn btn-line" data-add="${t}">اختار</button></div>`; }).join('')}</div>
            <p class="muted small">أسعار المواسم (رمضان والعشر الأواخر) بتختلف، والسعر النهائي بيظهرلك في ملخص الحجز أو نأكده معاك على واتساب.</p>
          </section>
          ${ds.length ? `<section id="designs"><h2>من تصاميمنا</h2><p class="muted">تصاميم ظلال الحرمين لفندق ${esc(h.name)}، اللي بننشرها على صفحاتنا.</p>
            <div class="d-row">${ds.map((d, k) => `<button type="button" class="d-item" data-dk="${k}" aria-label="افتح التصميم ${k + 1}"><img src="${d}" alt="تصميم ظلال الحرمين لفندق ${esc(h.name)}" loading="lazy"></button>`).join('')}</div>
          </section>` : ''}
          <section id="location"><h2>الموقع</h2>
            <div class="map"><iframe title="خريطة فندق ${esc(h.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${mapsEmbed(h.map)}"></iframe></div>
            <p class="map-links"><a class="btn btn-navy" href="${mapsUrl(h.map)}" target="_blank" rel="noopener">${line('pin')}افتح الاتجاهات على خرائط جوجل</a></p>
          </section>
        </div>
        <aside class="book" id="book" aria-labelledby="book-title">
          <div class="panel" id="book-form">
            <h2 id="book-title">احجز في ${esc(h.name)}</h2>
            <p class="bk-lead">3 اختيارات بس، وبعدها نكمل معاك على واتساب.</p>
            <div class="bk-step"><span class="bk-n">1</span><span class="bk-q">إمتى؟</span></div>
            <div class="row2">
              <div class="field"><label for="b-in">الوصول</label><input type="date" id="b-in" min="${today}" value="${ci}"><small class="hijri" data-for="b-in"></small></div>
              <div class="field"><label for="b-out">المغادرة</label><input type="date" id="b-out" min="${addDays(today, 1)}" value="${co}"><small class="hijri" data-for="b-out"></small></div>
            </div>
            <div class="bk-step"><span class="bk-n">2</span><span class="bk-q">كام فرد؟</span></div>
            <div class="stepper bk-g"><span class="st-l">عدد الأفراد</span>
              <span class="st-c"><button type="button" class="st-b" data-d="1" aria-label="زوّد عدد الأفراد">+</button><output id="b-g" aria-live="polite">${g}</output><button type="button" class="st-b" data-d="-1" aria-label="قلّل عدد الأفراد">−</button></span></div>
            <div class="bk-step"><span class="bk-n">3</span><span class="bk-q">نوع الغرفة</span></div>
            <div class="chips-f bk-rt" role="group" aria-label="نوع الغرفة">
              <button type="button" class="chip-f" data-rt="auto" aria-pressed="true">اقترحوا عليّا</button>
              ${h.rooms.map(t => `<button type="button" class="chip-f" data-rt="${t}" aria-pressed="false">${RT[t].short}</button>`).join('')}
            </div>
            <div class="summary" aria-live="polite"></div>
            <a class="btn btn-wa wide bk-send" id="b-send" href="#" target="_blank" rel="noopener"><span class="ico" data-icon="whatsapp"></span>احجز على واتساب</a>
            <p class="muted small center">مفيش دفع دلوقتي ولا تسجيل. بنأكد معاك التوفر والسعر على واتساب الأول.</p>
          </div>
        </aside>
      </div>
      ${others.length ? `<section class="more-h"><h2>فنادق تانية ممكن تعجبك</h2><div class="h-grid">${others.map(hotelCard).join('')}</div></section>` : ''}
    </div>
    <div class="m-bar"><span class="m-bar-t"></span><button type="button" class="btn btn-gold" data-jump="book">احجز الآن</button></div>`;

    const f = $('#book-form');
    hijriHints(f); linkDates('b-in', 'b-out', f);
    hydrateIcons(f);
    const st = { g, rt: 'auto' };
    const upd = () => renderBooking(h, st);
    $('.bk-g').addEventListener('click', e => { const b = e.target.closest('.st-b'); if (!b) return; st.g = Math.max(1, Math.min(200, st.g + Number(b.dataset.d))); $('#b-g').textContent = st.g; upd(); });
    const pick = t => { st.rt = t; $$('.bk-rt .chip-f').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.rt === t))); upd(); };
    $$('.bk-rt .chip-f').forEach(c => c.addEventListener('click', () => pick(c.dataset.rt)));
    $$('[data-add]').forEach(b => b.addEventListener('click', () => { pick(b.dataset.add); jump('book'); }));
    ['b-in', 'b-out'].forEach(x => $('#' + x).addEventListener('change', upd));
    $$('[data-jump]').forEach(b => b.addEventListener('click', () => jump(b.dataset.jump)));
    const wv = $('[data-wa-video]'); if (wv) wv.href = waLink(`السلام عليكم، ممكن فيديو لغرفة في فندق ${h.name}؟`);
    upd();
    $$('.g-item').forEach(b => b.addEventListener('click', () => openLightbox(gallery, Number(b.dataset.k))));
    $$('.d-item').forEach(b => b.addEventListener('click', () => openLightbox(ds.map((s, i) => ({ src: s, cap: `تصميم ${i + 1} من ${ds.length}` })), Number(b.dataset.dk))));
    let started = false;
    f.addEventListener('click', () => { if (!started) { started = true; track('InitiateCheckout', { content_name: h.name }); } });
    $('#b-send').addEventListener('click', () => sendBooking(h, st));
    window.scrollTo(0, 0);
  }
  function jump(id) {
    const el = $('#' + id); if (!el) return;
    scrollToEl(el);
  }

  function planRooms(h, st) {
    if (st.rt !== 'auto') return { [st.rt]: Math.max(1, Math.ceil(st.g / RT[st.rt].guests)) };
    const fit = h.rooms.slice().reverse().find(t => RT[t].guests <= st.g) || h.rooms[0];
    return { [fit]: Math.max(1, Math.ceil(st.g / RT[fit].guests)) };
  }
  function bookingData(h, st) {
    const ci = $('#b-in').value, co = $('#b-out').value;
    const dated = ci && co && co > ci;
    const rooms = planRooms(h, st), q = dated ? quote(h, ci, co, rooms) : null;
    const roomsTxt = Object.entries(rooms).map(([t, k]) => `${k} ${RT[t].short}`).join('، ');
    return { ci, co, dated, rooms, q, roomsTxt, n: dated ? q.nights : 0 };
  }
  function renderBooking(h, st) {
    const d = bookingData(h, st), box = $('.summary');
    const rtTxt = st.rt === 'auto' ? `اقتراحنا: ${d.roomsTxt}` : d.roomsTxt;
    box.innerHTML = `
      <p class="sum-n">${d.dated ? `${nightsTxt(d.n)}، من ${fmtDay(d.ci)} لـ ${fmtDay(d.co)}` : 'لسه مختارتش التاريخ؟ عادي، ابعت ونحدده سوا.'}</p>
      ${d.q && d.q.seasons.size ? `<p class="sum-season">تواريخك فيها ليالي من موسم ${[...d.q.seasons].join(' و')}</p>` : ''}
      <p>${persons(st.g)} • ${esc(rtTxt)}</p>
      ${d.q && d.q.complete ? `<p class="sum-total"><span>الإجمالي التقديري</span><strong>${money(d.q.total)}</strong></p>` : '<p class="sum-ask">السعر بنأكده معاك على واتساب.</p>'}`;
    $('.m-bar-t').textContent = d.q && d.q.complete ? money(d.q.total) : (d.dated ? nightsTxt(d.n) : '');
    $('#b-send').href = waLink(bookingMsg(h, st, d, currentRef(h)));
  }
  let pendingRef = null;
  function currentRef() { return pendingRef || (pendingRef = makeRef('ZH')); }
  function bookingMsg(h, st, d, ref) {
    return [
      'السلام عليكم، عايز أحجز من موقع ظلال الحرمين',
      `رقم الطلب: ${ref}`,
      `الفندق: ${h.name}`,
      d.dated ? `الوصول: ${fmtDay(d.ci)} / ${fmtHijri(d.ci)}` : 'التاريخ: لسه هحدده معاكم',
      d.dated ? `المغادرة: ${fmtDay(d.co)} / ${fmtHijri(d.co)} (${nightsTxt(d.n)})` : '',
      `عدد الأفراد: ${st.g}`,
      `الغرف: ${st.rt === 'auto' ? 'اقترحوا عليّا (' + d.roomsTxt + ')' : d.roomsTxt}`,
      d.q && d.q.complete ? `الإجمالي التقديري: ${money(d.q.total)}` : ''
    ].filter(Boolean).join('\n');
  }

  function makeRef(p) { const d = new Date(); return `${p || 'ZH'}-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; }

  function sendBooking(h, st) {
    const d = bookingData(h, st), ref = currentRef();
    logBooking({ type: 'hotel', ref, hotel: h.name, checkin: d.dated ? d.ci : '', checkout: d.dated ? d.co : '', nights: d.n, rooms: d.roomsTxt, guests: st.g, total: d.q && d.q.complete ? d.q.total : '', name: '', phone: '', notes: st.rt === 'auto' ? 'اقترحوا عليّا' : '' });
    track('Lead', { content_name: h.name, value: d.q && d.q.complete ? d.q.total : 0, currency: 'SAR' });
    if (d.dated) store.set('search', Object.assign(search, { checkin: d.ci, checkout: d.co, guests: st.g }));
    pendingRef = null;
    setTimeout(() => renderBooking(h, st), 300);
  }

  function logBooking(data) {
    if (!C.bookingsWebhook) return;
    const payload = Object.assign({ created: new Date().toISOString(), page: location.href }, data);
    try { fetch(C.bookingsWebhook, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) }); } catch (e) { /* ignore */ }
  }

  /* ---------------- about page ---------------- */
  function aboutPage() {
    document.title = 'من نحن | ظلال الحرمين';
    const hs = activeHotels();
    main.innerHTML = `
    <section class="page-hero"><div class="wrap">
      <h1>من نحن</h1>
      <p>ظلال الحرمين.. مقام يليق بالقاصدين.</p>
    </div></section>
    <div class="wrap about">
      <section class="ab-story">
        <div>
          <h2>قصتنا</h2>
          <p>ظلال الحرمين شركة أونلاين متخصصة في حجوزات الفنادق في مكة المكرمة والمدينة المنورة. وراها خبرة طويلة في الميدان، وعلاقات مباشرة مع إدارات الفنادق في السعودية.</p>
          <p>بدأنا من سؤال بسيط بيسأله كل معتمر: «هل الفندق شكله زي الصور؟». عشان كده بنصوّر فنادقنا ونعرضها لك بالفيديو والصور الحقيقية، وبنقولك المعلومة زي ما هي.</p>
        </div>
        <img src="assets/brand/logo-04.png" alt="شعار ظلال الحرمين" class="ab-logo" width="320" height="270">
      </section>
      <section>
        <h2>وعدنا ليك</h2>
        <ul class="promise">
          <li>${line('play')}<h3>اللي تشوفه هو اللي تلاقيه</h3><p>صور وفيديو حقيقي لكل فندق، من الواجهة للغرفة.</p></li>
          <li>${line('shield')}<h3>وضوح قبل الدفع</h3><p>السعر والتفاصيل وسياسة الإلغاء بنأكدهم معاك قبل ما تدفع أي حاجة.</p></li>
          <li>${line('chat')}<h3>تواصل مباشر</h3><p>بتكلم فريق الحجوزات نفسه على واتساب، من غير وسطاء.</p></li>
          <li>${line('star')}<h3>حصص خاصة وشراكات</h3><p>حصص غرف خاصة بينا في فندق سنود الروضة، وشراكات مع فنادق تانية في مكة.</p></li>
        </ul>
      </section>
      <section class="ab-who">
        <div class="panel"><h3>للمعتمر والعائلة</h3><p>اختار فندقك وغرفتك وتاريخك من الموقع، وإحنا نتابع معاك لحد ما توصل.</p><a class="btn btn-gold" href="#hotels">اختار فندقك</a></div>
        <div class="panel"><h3>لشركات السياحة</h3><p>حصص غرف لمجموعاتكم في فندق سنود الروضة بأسعار جملة، وتأكيدات سريعة، وتواصل مباشر مع فريق الحجوزات.</p><a class="btn btn-navy" href="#b2b">اطلب أسعار الشركات</a></div>
      </section>
      <section>
        <h2>فنادقنا</h2>
        <ul class="hotel-chips">${hs.map(h => `<li><a href="#hotel-${h.id}"><img src="${photo(h, '01', true)}" alt="" loading="lazy"><span>${esc(h.name)}</span></a></li>`).join('')}</ul>
      </section>
    </div>`;
    window.scrollTo(0, 0);
  }

  /* ---------------- guide list ---------------- */
  function guideCard(a) {
    return `<a class="g-card" href="guide/${a.slug}.html"><img src="${a.cover}" alt="" loading="lazy"><span class="g-c-b"><strong>${esc(a.title)}</strong><span>${esc(a.excerpt)}</span><em>${a.minutes} دقايق قراءة</em></span></a>`;
  }
  function guidePage() {
    document.title = 'دليل المعتمر | ظلال الحرمين';
    main.innerHTML = `
    <section class="page-hero"><div class="wrap">
      <h1>دليل المعتمر</h1>
      <p>مقالات قصيرة تساعدك تجهّز لعمرتك، وتختار فندقك، وتعرف تتحرك في مكة والمدينة.</p>
    </div></section>
    <div class="wrap sec"><div class="g-cards">${GUIDE.map(guideCard).join('')}</div></div>`;
    window.scrollTo(0, 0);
  }

  /* ---------------- video + lightbox ---------------- */
  const vd = $('#vidbox');
  function openVideo(h) {
    if (!h) return;
    $('.vb-title', vd).textContent = `جولة فندق ${h.name}`;
    const v = $('video', vd); v.src = `assets/hotels/${h.id}/tour.mp4`; v.poster = `assets/hotels/${h.id}/tour.jpg`;
    $('.vb-go', vd).href = `#hotel-${h.id}`;
    vd.showModal(); try { v.play().catch(() => { }); } catch (e) { /* ignore */ }
    track('ViewContent', { content_name: h.name + ' video' });
  }
  vd.addEventListener('close', () => { const v = $('video', vd); v.pause(); v.removeAttribute('src'); v.load(); });
  $('.vb-close', vd).addEventListener('click', () => vd.close());
  $('.vb-go', vd).addEventListener('click', () => vd.close());
  vd.addEventListener('click', e => { if (e.target === vd) vd.close(); });

  const lb = $('#lightbox'); let lbList = [], lbK = 0;
  function openLightbox(list, k) { lbList = list; lbK = k; lbShow(); lb.showModal(); }
  function lbShow() {
    const p = lbList[lbK];
    $('img', lb).src = p.src; $('img', lb).alt = p.cap;
    $('figcaption', lb).textContent = `${p.cap}  ${lbK + 1} / ${lbList.length}`;
    $$('.lb-nav', lb).forEach(b => { b.hidden = lbList.length < 2; });
  }
  const lbStep = d => { lbK = (lbK + d + lbList.length) % lbList.length; lbShow(); };
  $('.lb-close', lb).addEventListener('click', () => lb.close());
  $('.lb-prev', lb).addEventListener('click', () => lbStep(-1));
  $('.lb-next', lb).addEventListener('click', () => lbStep(1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') lbStep(1); if (e.key === 'ArrowRight') lbStep(-1); });
  let tx = null;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) lbStep(dx > 0 ? 1 : -1); tx = null; });
  $('#confirm').addEventListener('click', e => { if (e.target.id === 'confirm') e.target.close(); });

  /* ---------------- routing ---------------- */
  const HOME_SECTIONS = ['snood', 'hotels', 'ramadan', 'more', 'madinah', 'b2b', 'faq'];
  const PAGES = { about: aboutPage, guide: guidePage };
  let view = null;
  function scrollToEl(el) { const y = el.getBoundingClientRect().top + window.scrollY - 84; window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' }); }
  function scrollToId(id) { const el = $('#' + id); if (el) scrollToEl(el); }
  function route() {
    const hsh = (location.hash || '').slice(1);
    const m = hsh.match(/^hotel-([\w-]+)$/);
    closeMenu();
    if (m) { view = 'hotel-' + m[1]; hotelPage(m[1], { season: route.season }); }
    else if (PAGES[hsh]) { view = hsh; PAGES[hsh](); }
    else {
      if (view !== 'home') { view = 'home'; document.title = 'ظلال الحرمين | احجز فندقك في مكة المكرمة والمدينة المنورة'; home(); if (!HOME_SECTIONS.includes(hsh)) window.scrollTo(0, 0); }
      if (HOME_SECTIONS.includes(hsh)) requestAnimationFrame(() => scrollToId(hsh));
      else if (hsh === 'top-home') window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    route.season = null;
    $$('.main-nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + hsh));
    bindWa(main); hydrateIcons(main);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    if (a.dataset.season) route.season = a.dataset.season;
    if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
  });
  window.addEventListener('hashchange', route);

  /* ---------------- mobile menu ---------------- */
  const menuBtn = $('.menu-btn'), nav = $('.main-nav');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => { const o = !nav.classList.contains('open'); nav.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', String(o)); });

  /* ---------------- boot ---------------- */
  (async function boot() {
    $('#year').textContent = new Date().getFullYear();
    $$('.wa-display').forEach(s => { s.textContent = C.whatsappDisplay; });
    $('#socials').innerHTML = Object.entries(C.social).map(([k, url]) => `<a href="${url}" target="_blank" rel="noopener" aria-label="${k}">${icon(k)}</a>`).join('');
    menuBtn.innerHTML = line('menu');
    hydrateIcons(); bindWa(); initPixel();
    await loadSheetPrices();
    HOTELS = window.ZH_HOTELS;
    route();
  })();
})();
