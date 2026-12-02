/* Visit Tolliver: progressive enhancement. All content is in the HTML; this adds filters, the day-by-day trip builder,
   Leaflet maps, forms and motion. Data for maps and the planner comes from js/geo.js. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.TOLLIVER || { items: {}, towns: [], exits: [] };
  const ITEMS = G.items;
  const KEY = 'tolliver-trip-v2';
  const DAYS = ['fri', 'sat', 'sun'];
  const DAYNAME = { fri: 'Friday', sat: 'Saturday', sun: 'Sunday', '': 'No day yet' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- storage (never required) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep in memory only */ } }
  };
  let trip = store.get(KEY, null);
  if (!Array.isArray(trip)) {
    const old = store.get('tolliver-trip-v1', []);
    trip = Array.isArray(old) ? old.filter(t => t && ITEMS[t.id]).map(t => ({ id: t.id, day: '' })) : [];
  }
  trip = trip.filter(t => t && ITEMS[t.id] && (DAYS.includes(t.day) || t.day === ''));

  /* ---------- toast ---------- */
  const toastEl = $('[data-toast]');
  let toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 4200);
  }

  /* ---------- menu ---------- */
  const menuBtn = $('[data-menu-btn]'), menu = $('#mainnav');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') !== 'true';
      menuBtn.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { menuBtn.click(); menuBtn.focus(); } });
  }

  /* ---------- home: nav turns solid after the hero starts scrolling ---------- */
  const topBar = $('.top');
  if (topBar && document.body.dataset.page === 'home') { const solid = () => topBar.classList.toggle('is-solid', window.scrollY > 40 || (menu && menu.classList.contains('is-open'))); window.addEventListener('scroll', solid, { passive: true }); document.addEventListener('click', () => setTimeout(solid, 0)); solid(); }

  /* ---------- trip model: [{id, day}] in order ---------- */
  const has = id => trip.some(t => t.id === id);
  const dayOf = id => (trip.find(t => t.id === id) || {}).day;
  const title = id => (ITEMS[id] || {}).title || 'this stop';
  function save() { store.set(KEY, trip); syncAll(); }
  function addTo(id, day) {
    if (!ITEMS[id]) return;
    trip = trip.filter(t => t.id !== id);
    trip.push({ id, day });
    save();
  }
  function removeId(id) { trip = trip.filter(t => t.id !== id); save(); }
  function moveWithin(id, dir) {
    const d = dayOf(id);
    const idx = trip.findIndex(t => t.id === id);
    const same = trip.map((t, i) => [t, i]).filter(([t]) => t.day === d).map(([, i]) => i);
    const pos = same.indexOf(idx), to = same[pos + dir];
    if (to === undefined) return;
    [trip[idx], trip[to]] = [trip[to], trip[idx]];
    save();
  }
  const dayList = d => trip.filter(t => t.day === d);

  /* ---------- hearts + day picker ---------- */
  const pick = document.createElement('div');
  pick.className = 'daypick'; pick.hidden = true;
  pick.setAttribute('role', 'dialog');
  pick.innerHTML = '<p class="daypick__t"></p><div class="daypick__row"><button type="button" data-pick="fri">Fri</button><button type="button" data-pick="sat">Sat</button><button type="button" data-pick="sun">Sun</button></div><button type="button" class="daypick__none" data-pick="">Save without a day</button>';
  document.body.appendChild(pick);
  let pickFor = null, pickBtn = null;
  function openPick(btn, id) {
    pickFor = id; pickBtn = btn;
    $('.daypick__t', pick).textContent = 'Add ' + title(id) + ' to:';
    pick.setAttribute('aria-label', 'Choose a day for ' + title(id));
    pick.hidden = false;
    const r = btn.getBoundingClientRect(), w = pick.offsetWidth, h = pick.offsetHeight;
    let left = r.right - w + window.scrollX; left = Math.max(8 + window.scrollX, Math.min(left, window.scrollX + document.documentElement.clientWidth - w - 8));
    let top = r.top + window.scrollY - h - 8; if (r.top - h - 8 < 70) top = r.bottom + window.scrollY + 8;
    pick.style.left = left + 'px'; pick.style.top = top + 'px';
    $('button', pick).focus();
  }
  function closePick(back = true) { if (pick.hidden) return; pick.hidden = true; if (back && pickBtn && document.contains(pickBtn)) pickBtn.focus(); pickFor = null; }
  pick.addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b || !pickFor) return;
    const id = pickFor, d = b.dataset.pick;
    addTo(id, d); closePick();
    toast(d ? `Added ${title(id)} to ${DAYNAME[d]}.` : `Saved ${title(id)}. Pick a day on the Plan page.`);
  });
  pick.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); closePick(); }
    if (e.key === 'Tab') { const f = $$('button', pick); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  });
  document.addEventListener('click', e => { if (!pick.hidden && !pick.contains(e.target) && !e.target.closest('[data-save]')) closePick(false); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-save]');
    if (!b) return;
    const id = b.dataset.save;
    if (has(id)) { removeId(id); toast('Removed ' + title(id) + ' from My Trip.'); b.focus(); return; }
    openPick(b, id);
  });
  $$('[data-save-all]').forEach(btn => btn.addEventListener('click', () => {
    const list = JSON.parse(btn.dataset.saveAll);
    let n = 0;
    list.forEach(x => { const [id, d] = Array.isArray(x) ? x : [x, '']; if (ITEMS[id]) { trip = trip.filter(t => t.id !== id); trip.push({ id, day: DAYS.includes(d) ? d : '' }); n++; } });
    save();
    toast(`Saved ${n} stops to My Trip, each on its day.`);
  }));

  function syncHearts(root = document) {
    $$('[data-save]', root).forEach(b => {
      const id = b.dataset.save, on = has(id), d = dayOf(id);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? `Remove ${title(id)} from My Trip (saved for ${DAYNAME[d] || 'no day yet'})` : `Save ${title(id)} to My Trip`);
      b.dataset.savedDay = on ? (d || 'none') : '';
      const lbl = b.querySelector('.heart__lbl'); if (lbl) lbl.textContent = on ? (d ? 'Saved \u00b7 ' + DAYNAME[d].slice(0, 3) : 'Saved') : 'Save';
    });
    $$('[data-trip-count]').forEach(n => n.textContent = trip.length);
  }

  /* ---------- shared stop row (drawer + planner) ---------- */
  function daySelect(id) {
    const s = document.createElement('select');
    s.setAttribute('aria-label', 'Move ' + title(id) + ' to another day');
    ['fri', 'sat', 'sun', ''].forEach(d => { const o = document.createElement('option'); o.value = d; o.textContent = d ? 'Move to ' + DAYNAME[d] : 'No day yet'; if (dayOf(id) === d) o.selected = true; s.appendChild(o); });
    s.addEventListener('change', () => { addTo(id, s.value); toast(`Moved ${title(id)} to ${DAYNAME[s.value]}.`); });
    return s;
  }
  function row(id, n, withOrder) {
    const it = ITEMS[id];
    const li = document.createElement('li');
    li.className = 'slot'; li.dataset.id = id;
    li.innerHTML = `<span class="slot__open"${document.querySelector('[data-info-dlg]') ? ` role="button" tabindex="-1" data-info="${id}"` : ''}><img src="assets/img/${it.img}-1280.webp" alt=""></span><div class="slot__b">${n ? `<span class="slot__when">${n}</span>` : ''}${document.querySelector('[data-info-dlg]') ? `<button type="button" class="slot__name" data-info="${id}">${esc(it.title)}</button>` : `<a class="slot__name" href="${it.href}">${esc(it.title)}</a>`}<div class="slot__ctl"></div></div>`;
    const ctl = $('.slot__ctl', li);
    ctl.appendChild(daySelect(id));
    const x = document.createElement('button'); x.type = 'button'; x.className = 'slot__x'; x.textContent = 'Remove'; x.setAttribute('aria-label', 'Remove ' + it.title);
    x.addEventListener('click', () => { removeId(id); toast('Removed ' + it.title + '.'); });
    ctl.appendChild(x);
    if (withOrder) {
      const more = document.createElement('details'); more.className = 'slot__more';
      more.innerHTML = `<summary aria-label="Change the order of ${esc(it.title)}">&middot;&middot;&middot;</summary><div class="slot__menu"><button type="button" data-dir="-1">Move earlier</button><button type="button" data-dir="1">Move later</button></div>`;
      $$('[data-dir]', more).forEach(b => b.addEventListener('click', () => {
        moveWithin(id, Number(b.dataset.dir));
        const again = $(`ol[data-day] [data-id="${id}"] .slot__more`); if (again) { again.open = true; $(`[data-dir="${b.dataset.dir}"]`, again).focus(); }
      }));
      ctl.appendChild(more);
    }
    return li;
  }

  /* ---------- My Trip drawer ---------- */
  const drawer = $('[data-trip-drawer]');
  let lastFocus = null;
  function renderDrawer() {
    const list = $('[data-trip-list]'), empty = $('[data-trip-empty]');
    if (!list) return;
    list.innerHTML = '';
    ['fri', 'sat', 'sun', ''].forEach(d => {
      const items = dayList(d); if (!items.length) return;
      const h = document.createElement('li'); h.className = 'drawer__day'; h.textContent = DAYNAME[d]; list.appendChild(h);
      items.forEach(t => list.appendChild(row(t.id, 0, false)));
    });
    empty.hidden = trip.length > 0;
  }
  function openDrawer() { if (!drawer) return; lastFocus = document.activeElement; drawer.hidden = false; document.body.style.overflow = 'hidden'; $('.drawer__panel', drawer).focus(); }
  function closeDrawer() { if (!drawer || drawer.hidden) return; drawer.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  $$('[data-trip-open]').forEach(b => b.addEventListener('click', openDrawer));
  $$('[data-trip-close]').forEach(b => b.addEventListener('click', closeDrawer));
  $('[data-trip-clear]')?.addEventListener('click', () => { trip = []; save(); toast('My Trip is empty.'); });
  function trap(e, box) {
    const f = $$('a[href], button:not([disabled]), select, input', box).filter(el => el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
  document.addEventListener('keydown', e => {
    if (!drawer || drawer.hidden) return;
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab') trap(e, drawer);
  });

  /* ---------- plan page: days, picker, share ---------- */
  const planner = $('[data-planner]');
  if (planner) {
    const q = new URLSearchParams(location.search).get('trip');
    if (q) {
      trip = q.split(',').map(p => { const [id, d = ''] = p.split('~'); return { id, day: DAYS.includes(d) ? d : '' }; }).filter(t => ITEMS[t.id]);
      store.set(KEY, trip);
      history.replaceState(null, '', location.pathname + '#builder');
      setTimeout(() => toast('Loaded a shared plan with ' + trip.length + ' stops.'), 300);
    }
  }
  function renderPlan() {
    if (planner) {
      DAYS.forEach(d => {
        const ol = $(`ol[data-day="${d}"]`, planner); ol.innerHTML = '';
        const items = dayList(d);
        const hints = d === 'fri' ? ['Afternoon', 'Evening', 'Late evening'] : ['Morning', 'Midday', 'Afternoon', 'Evening', 'Night'];
        items.forEach((t, i) => ol.appendChild(row(t.id, ITEMS[t.id].kind === 'stay' && i === items.length - 1 && items.length > 1 ? 'Overnight' : hints[Math.min(i, hints.length - 1)], true)));
        if (!items.length) { const li = document.createElement('li'); li.className = 'day__empty'; li.textContent = 'No stops yet.'; ol.appendChild(li); }
        const cnt = $(`[data-day-n="${d}"]`, planner); if (cnt) cnt.textContent = items.length ? `${items.length} ${items.length === 1 ? 'stop' : 'stops'}` : '';
      });
      const un = dayList(''), box = $('[data-unplanned]', planner), ol = $('ol[data-day=""]', planner);
      ol.innerHTML = ''; un.forEach(t => ol.appendChild(row(t.id, 0, false))); box.hidden = !un.length;
      $$('[data-pick-card]', planner).forEach(c => c.classList.toggle('is-added', has(c.dataset.id)));
    }
    $$('[data-add-day]').forEach(b => {
      const id = b.dataset.id, d = b.dataset.addDay, on = dayOf(id) === d, short = DAYNAME[d].slice(0, 3);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? `\u2713 ${short}` : `+ ${short}`;
      b.setAttribute('aria-label', on ? `${title(id)} is on ${DAYNAME[d]}. Tap to remove it.` : `Add ${title(id)} to ${DAYNAME[d]}`);
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add-day]'); if (!b) return;
    const id = b.dataset.id, d = b.dataset.addDay;
    if (dayOf(id) === d) { removeId(id); toast(`Removed ${title(id)} from ${DAYNAME[d]}.`); }
    else { const was = dayOf(id); addTo(id, d); toast(was ? `Moved ${title(id)} to ${DAYNAME[d]}.` : `Added ${title(id)} to ${DAYNAME[d]}.`); }
    const scope = b.closest('[data-info-body]') || document;
    const again = $(`[data-add-day="${d}"][data-id="${id}"]`, scope); if (again) again.focus();
  });
  if (planner) {
    $$('[data-pick-type]', planner).forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.pickType;
      $$('[data-pick-type]', planner).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $$('[data-pick-card]', planner).forEach(c => { c.hidden = !(k === 'all' || c.dataset.kind === k); });
    }));
  }

  /* ---------- activity pop-up ---------- */
  const infoDlg = $('[data-info-dlg]');
  let infoFrom = null, infoMap = null;
  const KIND = { do: 'Thing to do', eat: 'Eat & drink', stay: 'Stay', event: 'Event' };
  function openInfo(id, from) {
    const it = ITEMS[id]; if (!it || !infoDlg) return;
    infoFrom = from;
    const link = it.kind === 'event'
      ? `<a class="btn btn--line btn--sm" href="${it.href}">Event details</a>`
      : `<a class="btn btn--line btn--sm" href="${it.site}">${esc(it.out)}</a>`;
    $('[data-info-body]', infoDlg).innerHTML = `
      <img class="info__img" src="assets/img/${it.img}.webp" alt="${esc(it.alt)}">
      <div class="info__txt">
        <p class="info__meta">${esc(KIND[it.kind])} &middot; ${esc(it.town)}</p>
        <h2 id="info-t">${esc(it.title)}</h2>
        <p class="info__desc">${esc(it.blurb || '')}</p>
        <dl class="info__facts">
          <dt>${it.kind === 'event' ? 'When' : 'Hours'}</dt><dd>${esc(it.hours)}</dd>
          ${it.price ? `<dt>Cost</dt><dd>${esc(it.price)}</dd>` : ''}
          <dt>Address</dt><dd>${esc(it.address || it.town)}</dd>
        </dl>
        <div class="info__map" aria-label="Map showing where ${esc(it.title)} is" role="img"></div>
        <p class="info__add">Add to your weekend</p>
        <div class="pcard__btns info__btns" role="group" aria-label="Add ${esc(it.title)} to a day">
          <button type="button" class="dayadd" data-add-day="fri" data-id="${id}">+ Fri</button><button type="button" class="dayadd" data-add-day="sat" data-id="${id}">+ Sat</button><button type="button" class="dayadd" data-add-day="sun" data-id="${id}">+ Sun</button>
        </div>
        <p class="info__link">${link}</p>
      </div>`;
    infoDlg.hidden = false; document.body.style.overflow = 'hidden';
    renderPlan();
    $('.info__panel', infoDlg).scrollTop = 0;
    $('.info__panel', infoDlg).focus();
    if (window.L) {
      const el = $('.info__map', infoDlg);
      infoMap = baseMap(el);
      if (infoMap) {
        infoMap.dragging.disable(); infoMap.touchZoom.disable(); infoMap.doubleClickZoom.disable(); infoMap.boxZoom.disable(); infoMap.keyboard.disable();
        infoMap.removeControl(infoMap.zoomControl);
        el.removeAttribute('tabindex');
        infoMap.setView([it.lat, it.lng], 14);
        L.marker([it.lat, it.lng], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'mkwrap', html: `<span class="mk mk--${it.kind}"></span>`, iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(infoMap);
        setTimeout(() => infoMap && infoMap.invalidateSize(), 60);
      }
    }
  }
  function closeInfo() {
    if (!infoDlg || infoDlg.hidden) return;
    infoDlg.hidden = true; document.body.style.overflow = '';
    if (infoMap) { infoMap.remove(); infoMap = null; }
    if (infoFrom && document.contains(infoFrom)) infoFrom.focus();
    else { const again = infoFrom && infoFrom.dataset && $(`[data-info="${infoFrom.dataset.info}"]`); if (again) again.focus(); }
  }
  if (infoDlg) {
    $$('[data-info-close]', infoDlg).forEach(b => b.addEventListener('click', closeInfo));
    infoDlg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeInfo(); } if (e.key === 'Tab') trap(e, infoDlg); });
    const wideP = () => window.matchMedia('(min-width: 1100px)').matches;
    const planRec = () => { const el = $('.lmap[data-map="plan"]'); return el && mapRecs.get(el); };
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-info]'); if (!t) return;
      const inCard = t.closest('[data-pick-card], .slot');
      if (inCard && wideP() && planRec()) { planRec().preview(t.dataset.info, { fly: true, popup: true }); markSel(t.dataset.info); return; }
      openInfo(t.dataset.info, t);
    });
    function markSel(id) { $$('[data-pick-card]').forEach(c => c.classList.toggle('is-sel', c.dataset.id === id)); }
    if (planner) {
      // whole card selects the place on the map (desktop); hover previews it
      planner.addEventListener('click', e => {
        const c = e.target.closest('[data-pick-card]'); if (!c || e.target.closest('button, a, select')) return;
        if (wideP() && planRec()) { planRec().preview(c.dataset.id, { fly: true, popup: true }); markSel(c.dataset.id); }
        else openInfo(c.dataset.id, $('[data-info]', c));
      });
      // no text selection on double-click in the list
      planner.addEventListener('mousedown', e => { if (e.detail > 1 && e.target.closest('[data-pick-card], .slot, .dayadd')) e.preventDefault(); });
    }
  }
  $('[data-plan-sample]')?.addEventListener('click', () => {
    const sample = [['lake-cabins', 'fri'], ['ferry-landing-grill', 'fri'], ['hatties', 'sat'], ['saturday-market', 'sat'], ['main-street-walk', 'sat'], ['mill-town-brewing', 'sat'], ['paddle-co', 'sun'], ['ash-ferry-beach', 'sun']];
    sample.forEach(([id, d]) => { trip = trip.filter(t => t.id !== id); trip.push({ id, day: d }); });
    save(); toast('Loaded a sample weekend. Change days, reorder or remove any stop.');
  });
  $('[data-trip-share]')?.addEventListener('click', async () => {
    const url = location.origin + location.pathname + '?trip=' + trip.map(t => t.id + (t.day ? '~' + t.day : '')).join(',');
    try { await navigator.clipboard.writeText(url); toast('Link copied. Anyone with it sees this plan.'); }
    catch (e) { toast('Copy this link: ' + url); }
  });
  $('[data-trip-print]')?.addEventListener('click', () => window.print());

  /* ---------- Leaflet maps ---------- */
  // Basemap: OpenFreeMap vector tiles (no key) drawn with MapLibre, every label layer removed so no real place names show.
  // If WebGL is missing, a plain label-free raster base is used instead.
  const MAPS = [];
  let lastKeyAt = 0;
  document.addEventListener('keydown', () => { lastKeyAt = Date.now(); }, true);
  let glReady = null, styleReady = null;
  function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function loadGL() {
    if (glReady) return glReady;
    const probe = document.createElement('canvas');
    const webgl = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
    if (!webgl) return (glReady = Promise.resolve(false));
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'assets/vendor/maplibre/maplibre-gl.css'; document.head.appendChild(css);
    glReady = loadScript('assets/vendor/maplibre/maplibre-gl.js').then(() => loadScript('assets/vendor/maplibre/leaflet-maplibre-gl.js')).then(() => true).catch(() => false);
    return glReady;
  }
  function loadStyle() {
    if (styleReady) return styleReady;
    styleReady = fetch('https://tiles.openfreemap.org/styles/liberty').then(r => r.json()).then(st => {
      st.layers = st.layers.filter(l => l.type !== 'symbol');
      return st;
    });
    return styleReady;
  }
  const ATTR = '&copy; <a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
  function baseMap(el) {
    if (!window.L) return null;
    const map = L.map(el, { scrollWheelZoom: false, keyboard: true, zoomSnap: 0.25, attributionControl: true, maxZoom: 17 });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    Promise.all([loadGL(), loadStyle().catch(() => null)]).then(([gl, style]) => {
      if (gl && style && L.maplibreGL) {
        L.maplibreGL({ style, interactive: false, attribution: ATTR }).addTo(map);
      } else {
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 16, attribution: 'Tiles &copy; <a href="https://www.esri.com">Esri</a>, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
      }
    });
    map.on('click focus', () => map.scrollWheelZoom.enable());
    map.on('mouseout blur', () => map.scrollWheelZoom.disable());
    return map;
  }
  function addContext(map, opts = {}) {
    const { towns = true, exits = true, lake = true, quietTowns = false } = opts;
    if (lake && G.lake) L.marker([G.lake.lat, G.lake.lng], { interactive: false, keyboard: false, icon: L.divIcon({ className: 'mk-lake', html: esc(G.lake.name), iconSize: [120, 18], iconAnchor: [60, 9] }) }).addTo(map);
    if (exits) G.exits.forEach(x => L.marker([x.lat, x.lng], { interactive: false, keyboard: false, zIndexOffset: -200, icon: L.divIcon({ className: 'mk-exitwrap', html: `<span class="mk-exit" title="Exit ${x.n}">${x.n}</span>`, iconSize: [30, 18], iconAnchor: [15, 9] }) }).addTo(map));
    const out = {};
    if (towns) G.towns.forEach(t => {
      const m = L.marker([t.lat, t.lng], { title: t.name, alt: t.name, keyboard: !quietTowns, interactive: !quietTowns, zIndexOffset: -100,
        icon: L.divIcon({ className: 'mk-townwrap', html: `<span class="mk-town"><i></i>${esc(t.name)}</span>`, iconSize: null, iconAnchor: [5, 11] }) }).addTo(map);
      if (!quietTowns) m.bindPopup(`<div class="pop pop--town"><h3>${esc(t.name)}</h3><p>${esc(t.line)}</p><a class="more" href="${t.href}">See ${esc(t.name)}</a></div>`, { maxWidth: 260 });
      out[t.id] = m;
    });
    return out;
  }
  function popupHtml(id) {
    const it = ITEMS[id];
    const act = it.kind === 'event'
      ? `<a class="btn btn--out btn--sm" href="${it.href}">Event details</a>`
      : `<a class="btn btn--out btn--sm" href="${it.site}">${esc(it.out)}</a>`;
    return `<div class="pop"><img src="assets/img/${it.img}-1280.webp" alt="${esc(it.alt)}"><div class="pop__b"><p class="pop__meta">${esc(it.town)} &middot; ${esc(it.kind === 'event' ? 'Event' : it.cat)}</p><h3><a href="${it.href}">${esc(it.title)}</a></h3><p class="pop__h">${esc(it.hours)}</p><div class="pop__act">${document.querySelector('[data-info-dlg]') ? `<button type="button" class="btn btn--line btn--sm" data-info="${id}">More details</button>` : ''}${act}<button type="button" class="heart heart--sm" data-save="${id}" aria-pressed="false" aria-label="Save ${esc(it.title)} to My Trip"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2Z"/></svg><span class="heart__lbl">Save</span></button></div></div></div>`;
  }
  function itemMarker(id, opts = {}) {
    const it = ITEMS[id]; if (!it) return null;
    const cls = 'mk mk--' + (opts.day || it.kind);
    const m = L.marker([it.lat, it.lng], { title: it.title, alt: it.title, keyboard: true, riseOnHover: true,
      icon: L.divIcon({ className: 'mkwrap', html: `<span class="${cls}"></span>`, iconSize: [18, 18], iconAnchor: [9, 9], popupAnchor: [0, -9] }) });
    m.bindPopup(() => popupHtml(id), { maxWidth: 260, minWidth: 200, autoPan: true, autoPanPaddingTopLeft: [56, 16], autoPanPaddingBottomRight: [16, 16], keepInView: true });
    m.on('popupopen', ev => { const map = m._map; if (!map) return; const w = map.getSize().x; const p = ev.popup; const mx = Math.max(160, Math.min(260, w - 48)); if (p.options.maxWidth !== mx) { p.options.maxWidth = mx; p.options.minWidth = Math.min(200, mx); p.update(); } map.getPane('tooltipPane').style.display = 'none'; });
    m.on('popupclose', () => { if (m._map) m._map.getPane('tooltipPane').style.display = ''; });
    m.bindTooltip(esc(it.title), { direction: 'top', offset: [0, -10], className: 'tt-item' });
    m.on('popupopen', ev => {
      m.closeTooltip();
      const box = ev.popup.getElement();
      syncHearts(box);
      const first = box && box.querySelector('.pop h3 a');
      if (first && opts.focus !== false && Date.now() - lastKeyAt < 600) setTimeout(() => first.focus({ preventScroll: true }), 50);
    });
    return m;
  }
  // keep pins from sitting on top of each other: nudge close ones apart on screen at the current zoom
  function declutter(rec) {
    const list = Object.values(rec.markers).filter(m => rec.map.hasLayer(m) && m.getElement());
    const pts = list.map(m => rec.map.latLngToLayerPoint(m.getLatLng()));
    const used = new Array(list.length).fill(false);
    list.forEach(m => { const s = m.getElement().firstChild; if (s) s.style.transform = ''; });
    for (let i = 0; i < list.length; i++) {
      if (used[i]) continue;
      const group = [i];
      for (let j = i + 1; j < list.length; j++) if (!used[j] && pts[i].distanceTo(pts[j]) < 26) { group.push(j); used[j] = true; }
      if (group.length < 2) { const p = pts[i], s = list[i].getElement().firstChild; (G.exits || []).forEach(x => { const q = rec.map.latLngToLayerPoint([x.lat, x.lng]); const dx = p.x - q.x, dy = p.y - q.y, dd = Math.hypot(dx, dy); if (dd < 24 && s) { const k = dd < 1 ? 0 : 1 / dd; s.style.transform = `translate(${Math.round((dd < 1 ? 0 : dx * k) * (26 - dd))}px, ${Math.round((dd < 1 ? -1 : dy * k) * (26 - dd))}px)`; } }); continue; }
      const r = 13 + group.length * 2;
      group.forEach((k, n) => {
        const a = (2 * Math.PI * n) / group.length - Math.PI / 2;
        const s = list[k].getElement().firstChild;
        let rr = r; const ex = (G.exits || []).map(e => rec.map.latLngToLayerPoint([e.lat, e.lng]));
        for (let tries = 0; tries < 4 && ex.some(q => Math.hypot(pts[k].x + Math.cos(a) * rr - q.x, pts[k].y + Math.sin(a) * rr - q.y) < 22); tries++) rr += 12;
        if (s) s.style.transform = `translate(${Math.round(Math.cos(a) * rr)}px, ${Math.round(Math.sin(a) * rr)}px)`;
      });
    }
  }
  function fit(map, latlngs, maxZoom = 15) {
    if (!latlngs.length) return;
    map.fitBounds(L.latLngBounds(latlngs).pad(0.18), { maxZoom, animate: false });
  }

  function initMap(el) {
    const map = baseMap(el); if (!map) return;
    const mode = el.dataset.map, ids = (el.dataset.ids || '').split(',').filter(id => ITEMS[id]);
    const rec = { el, map, mode, markers: {} };
    MAPS.push(rec);
    map.on('zoomend', () => declutter(rec));
    if (mode === 'towns') {
      rec.towns = addContext(map);
      fit(map, G.towns.map(t => [t.lat, t.lng]), 12);
    } else if (mode === 'explore') {
      addContext(map, { towns: false });
      if (!ids.length) Object.keys(ITEMS).filter(id => ITEMS[id].kind !== 'event').forEach(id => ids.push(id));
      ids.forEach(id => { const m = itemMarker(id); m.addTo(map); rec.markers[id] = m; });
      fit(map, ids.map(id => [ITEMS[id].lat, ITEMS[id].lng]), 13);
      rec.setVisible = vis => {
        rec.vis = vis;
        if (!el.offsetWidth) return;
        const pts = [];
        Object.entries(rec.markers).forEach(([id, m]) => { if (vis.has(id)) { m.addTo(map); pts.push(m.getLatLng()); } else m.remove(); });
        if (pts.length) fit(map, pts, 15);
        declutter(rec);
      };
    } else if (mode === 'pins') {
      addContext(map, { towns: false });
      ids.forEach(id => { const m = itemMarker(id); m.addTo(map); rec.markers[id] = m; });
      fit(map, ids.map(id => [ITEMS[id].lat, ITEMS[id].lng]), 16);
    } else if (mode === 'plan') {
      addContext(map, { towns: false });
      rec.layer = L.layerGroup().addTo(map);
      rec.render = () => {
        rec.layer.clearLayers(); rec.markers = {};
        const all = [];
        [...DAYS, ''].forEach(d => dayList(d).forEach(t => {
          const m = itemMarker(t.id, { day: d || 'none', focus: false });
          m.addTo(rec.layer); rec.markers[t.id] = m; all.push([ITEMS[t.id].lat, ITEMS[t.id].lng]);
        }));
        if (all.length) fit(map, all, 15); else fit(map, G.towns.map(t => [t.lat, t.lng]), 12);
        setTimeout(() => declutter(rec), 0);
      };
      rec.selLayer = L.layerGroup().addTo(map);
      rec.preview = (id, o = {}) => {
        const it = ITEMS[id]; if (!it) return;
        rec.selLayer.clearLayers();
        const ring = L.marker([it.lat, it.lng], { interactive: false, keyboard: false, zIndexOffset: 900,
          icon: L.divIcon({ className: 'mk-selwrap', html: '<span class="mk-sel"></span>', iconSize: [44, 44], iconAnchor: [22, 22] }) }).addTo(rec.selLayer);
        let m = rec.markers[id];
        if (!m) { m = itemMarker(id, { focus: false }); m.setZIndexOffset(1000); m.addTo(rec.selLayer); }
        const ll = L.latLng(it.lat, it.lng);
        if (o.fly) {
          const z = Math.max(map.getZoom(), 13);
          map.flyTo(ll, z, { duration: reduce ? 0 : 0.6 });
          if (o.popup) setTimeout(() => m.openPopup(), reduce ? 30 : 700);
        } else if (!map.getBounds().pad(-0.1).contains(ll)) {
          map.panTo(ll, { animate: !reduce });
        }
      };
      rec.render();
    }
    setTimeout(() => declutter(rec), 0);
    return rec;
  }
  const mapEls = $$('.lmap');
  const mapRecs = new Map();
  if (window.L && mapEls.length) {
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && !mapRecs.has(en.target)) { mapRecs.set(en.target, initMap(en.target)); io.unobserve(en.target); } }), { rootMargin: '300px' }) : null;
    mapEls.forEach(el => { if (io && el.dataset.map !== 'explore' && el.dataset.map !== 'plan') io.observe(el); else mapRecs.set(el, initMap(el)); });
  } else {
    $$('.lmapwrap').forEach(w => w.hidden = true);
  }

  /* ---------- home: town cards light up their town on the map ---------- */
  $$('[data-town-card]').forEach(card => {
    const id = card.dataset.townCard;
    const on = v => { card.classList.toggle('is-on', v); };
    card.addEventListener('mouseenter', () => on(true)); card.addEventListener('mouseleave', () => on(false));
    card.addEventListener('focusin', () => on(true)); card.addEventListener('focusout', () => on(false));
  });

  /* ---------- explore filters + map ---------- */
  const fbar = $('[data-filters]');
  if (fbar) {
    const cards = $$('[data-item]'), lists = $$('[data-list]');
    const st = { type: 'all', town: '', cat: '', free: false };
    const fromHash = location.hash.replace('#', '');
    if (['do', 'eat', 'stay'].includes(fromHash)) st.type = fromHash;
    const tb = $$('[data-type-btn]');
    const exploreWrap = $('.explore');
    const exploreMap = () => { const el = $('.lmap[data-map="explore"]'); return el && mapRecs.get(el); };
    function apply() {
      let n = 0; const vis = new Set();
      cards.forEach(c => {
        const ok = (st.type === 'all' || c.dataset.type === st.type) && (!st.town || c.dataset.town === st.town) && (!st.cat || c.dataset.cat === st.cat) && (!st.free || c.dataset.free === 'true');
        c.classList.toggle('is-hidden', !ok);
        if (ok) { n++; vis.add(c.id.slice(2)); }
      });
      lists.forEach(l => {
        const v = $$('[data-item]:not(.is-hidden)', l).length;
        l.classList.toggle('is-empty', v === 0);
        $('[data-list-n]', l).textContent = v;
      });
      tb.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.typeBtn === st.type)));
      $$('#mainnav a').forEach(a => { const m = a.getAttribute('href').match(/explore\.html#(\w+)/); if (m) { if (m[1] === (st.type === 'all' ? 'do' : st.type)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
      $('[data-count]').textContent = n === cards.length ? `Showing all ${n} places` : `Showing ${n} of ${cards.length} places`;
      $('[data-empty]').hidden = n > 0;
      const r = exploreMap(); if (r && r.setVisible) r.setVisible(vis);
    }
    tb.forEach(b => b.addEventListener('click', () => { st.type = b.dataset.typeBtn; apply(); }));
    $('[data-f-town]').addEventListener('change', e => { st.town = e.target.value; apply(); });
    $('[data-f-cat]').addEventListener('change', e => { st.cat = e.target.value; apply(); });
    $('[data-f-free]').addEventListener('change', e => { st.free = e.target.checked; apply(); });
    $('[data-reset]').addEventListener('click', () => {
      Object.assign(st, { type: 'all', town: '', cat: '', free: false });
      $('[data-f-town]').value = ''; $('[data-f-cat]').value = ''; $('[data-f-free]').checked = false; apply();
    });
    const wide = () => window.matchMedia('(min-width: 1100px)').matches;
    function setView(v) {
      exploreWrap.classList.toggle('is-map', v === 'map');
      $$('[data-view]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.view === v)));
      const r = exploreMap(); if (r) setTimeout(() => { r.map.invalidateSize(); if (r.vis) r.setVisible(r.vis); }, 30);
    }
    $$('[data-view]').forEach(b => b.addEventListener('click', () => { setView(b.dataset.view); if (b.dataset.view === 'map') window.scrollTo({ top: exploreWrap.getBoundingClientRect().top + window.scrollY - fbar.offsetHeight - 80 }); }));
    function flyTo(id) {
      const r = exploreMap(); if (!r) return;
      if (!wide()) { setView('map'); window.scrollTo({ top: exploreWrap.getBoundingClientRect().top + window.scrollY - fbar.offsetHeight - 80 }); }
      const m = r.markers[id]; if (!m) return;
      if (!r.map.hasLayer(m)) m.addTo(r.map);
      setTimeout(() => { r.map.invalidateSize(); r.map.flyTo(m.getLatLng(), 15, { duration: reduce ? 0 : 0.8 }); r.map.once('moveend', () => m.openPopup()); }, 60);
    }
    document.addEventListener('click', e => {
      const f = e.target.closest('[data-fly]');
      if (f) { flyTo(f.dataset.fly); return; }
      const c = e.target.closest('.explore [data-item]');
      if (c && !e.target.closest('a, button, select, input') && wide()) flyTo(c.id.slice(2));
    });
    window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['do', 'eat', 'stay'].includes(h)) { st.type = h; apply(); } });
    setTimeout(apply, 0);
    if (st.type !== 'all') setTimeout(() => fbar.scrollIntoView({ block: 'start' }), 50);
  }
  if (location.hash.startsWith('#l-')) {
    const c = document.getElementById(location.hash.slice(1));
    if (c) { c.classList.add('is-flash'); setTimeout(() => c.classList.remove('is-flash'), 2200); }
  }

  function syncAll() {
    syncHearts();
    renderDrawer();
    renderPlan();
    MAPS.forEach(r => r.render && r.render());
  }

  /* ---------- events: hide past, filters ---------- */
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tIso = iso(today);
  const evCards = $$('[data-event]');
  let past = 0;
  evCards.forEach(c => { if (c.dataset.end < tIso) { c.classList.add('is-past'); c.setAttribute('aria-hidden', 'true'); past++; } });
  const pastNote = $('[data-past-note]');
  if (pastNote && past) { pastNote.hidden = false; pastNote.textContent = `${past} past ${past === 1 ? 'event was' : 'events were'} removed from this list automatically after ${past === 1 ? 'it' : 'they'} ended.`; }
  const evf = $('[data-ev-filters]');
  if (evf) {
    const s = { when: '', town: '', cat: '', free: false };
    function within(c) {
      if (!s.when) return true;
      const start = c.dataset.start, end = c.dataset.end;
      let from = tIso, to;
      if (s.when === 'weekend') {
        const dow = today.getDay(), off = dow === 6 ? -1 : dow === 0 ? -2 : 5 - dow;
        const fri = new Date(today); fri.setDate(today.getDate() + off);
        const sun = new Date(fri); sun.setDate(fri.getDate() + 2);
        from = iso(fri); to = iso(sun);
      } else { const d = new Date(today); d.setDate(d.getDate() + Number(s.when)); to = iso(d); }
      return start <= to && end >= from;
    }
    function applyEv() {
      let n = 0;
      evCards.forEach(c => {
        if (c.classList.contains('is-past')) return;
        const ok = within(c) && (!s.town || c.dataset.town === s.town) && (!s.cat || c.dataset.cat === s.cat) && (!s.free || c.dataset.free === 'true');
        c.hidden = !ok; if (ok) n++;
      });
      $('[data-ev-count]').textContent = `${n} upcoming ${n === 1 ? 'event' : 'events'}`;
      $('[data-ev-empty]').hidden = n > 0;
    }
    $('[data-ev-when]').addEventListener('change', e => { s.when = e.target.value; applyEv(); });
    $('[data-ev-town]').addEventListener('change', e => { s.town = e.target.value; applyEv(); });
    $('[data-ev-cat]').addEventListener('change', e => { s.cat = e.target.value; applyEv(); });
    $('[data-ev-free]').addEventListener('change', e => { s.free = e.target.checked; applyEv(); });
    applyEv();
  }

  /* ---------- add to calendar (.ics) ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ics]');
    if (!b) return;
    const d = b.dataset, compact = s => s.replace(/-/g, '');
    const endPlus = (() => { const x = new Date(d.icsEnd + 'T12:00:00'); x.setDate(x.getDate() + 1); return iso(x).replace(/-/g, ''); })();
    const esc = s => s.replace(/([,;\\])/g, '\\$1');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Visit Tolliver//Events//EN', 'BEGIN:VEVENT',
      `UID:${compact(d.icsStart)}-${d.icsTitle.replace(/\W+/g, '-').toLowerCase()}@visittolliver.example`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(d.icsStart)}`, `DTEND;VALUE=DATE:${endPlus}`,
      `SUMMARY:${esc(d.icsTitle)}`, `LOCATION:${esc(d.icsLoc)}`, `DESCRIPTION:${esc(d.icsDesc)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = document.createElement('a');
    a.href = url; a.download = d.icsTitle.replace(/[^\w]+/g, '-').replace(/-+$/, '') + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Calendar file downloaded. Open it to add ' + d.icsTitle + ' to your calendar.');
  });

  /* ---------- forms ---------- */
  function validate(form) {
    let first = null;
    $$('input, select, textarea', form).forEach(el => {
      const f = el.closest('.fld, .chk');
      const bad = !el.checkValidity();
      f?.classList.toggle('is-bad', bad);
      el.setAttribute('aria-invalid', String(bad));
      if (bad && !first) first = el;
    });
    const err = $('[data-form-err]', form);
    if (first) { err.textContent = 'Please fill in the highlighted fields.'; first.focus(); return false; }
    err.textContent = ''; return true;
  }
  const sub = $('[data-submit-form]');
  if (sub) {
    sub.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate(sub)) return;
      const fd = new FormData(sub), done = $('[data-submit-done]');
      const fmt = v => v ? v.split('-').slice(1).concat(v.split('-')[0]).join('/') : '';
      $('[data-done-email]').textContent = fd.get('email');
      const town = sub.querySelector('[name=town]').selectedOptions[0].textContent;
      const rows = [['Event', fd.get('title')], ['Dates', fmt(fd.get('start')) + (fd.get('end') ? ' to ' + fmt(fd.get('end')) : '')], ['Repeats', fd.get('recurring')], ['Where', fd.get('venue') + ', ' + town], ['Category', fd.get('cat')], ['Cost', fd.get('cost') || 'Not given'], ['Status', 'Waiting for review']];
      const dl = $('[data-done-sum]'); dl.innerHTML = '';
      rows.forEach(([k, v]) => { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; dl.append(dt, dd); });
      sub.hidden = true; done.hidden = false; done.focus();
    });
    $('[data-submit-again]').addEventListener('click', () => { sub.reset(); sub.hidden = false; $('[data-submit-done]').hidden = true; sub.querySelector('input').focus(); });
  }
  [['[data-block-form]', '[data-block-done]'], ['[data-suggest-form]', '[data-suggest-done]'], ['[data-book-form]', '[data-book-done]']].forEach(([fs, ds]) => {
    const f = $(fs); if (!f) return;
    f.addEventListener('submit', e => { e.preventDefault(); if (!validate(f)) return; const d = $(ds, f); d.hidden = false; d.focus(); $('button[type=submit]', f).disabled = true; });
  });
  const login = $('[data-login-form]');
  if (login) {
    const dash = $('[data-dash]');
    login.addEventListener('submit', e => { e.preventDefault(); if (!validate(login)) return; login.hidden = true; dash.hidden = false; dash.focus(); });
    $('[data-logout]').addEventListener('click', () => { login.reset(); dash.hidden = true; login.hidden = false; login.querySelector('input').focus(); });
  }
  $$('[data-news]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('input', f), msg = $('[data-news-msg]', f);
    if (!inp.checkValidity()) { msg.textContent = 'Please enter a valid email address.'; inp.focus(); return; }
    msg.textContent = 'You are signed up. The next email goes out on the first Thursday of the month.'; f.reset();
  }));

  syncAll();

  /* ---------- motion ---------- */
  window.addEventListener('load', () => {
    if (reduce || !window.gsap) { $$('.rv').forEach(el => el.classList.remove('rv')); return; }
    const { gsap } = window;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);
    if (window.Lenis) {
      const lenis = new window.Lenis({ lerp: .12 });
      lenis.on('scroll', () => window.ScrollTrigger && window.ScrollTrigger.update());
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
      document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1 && !a.closest('[data-pin]')) { const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -90 }); } } });
    }
    const hero = $('[data-hero-media] img');
    // parallax: big photos move slower than the page; small card photos drift a little (desktop only)
    const phone = window.matchMedia('(max-width: 700px)').matches;
    if (hero) gsap.fromTo(hero, { yPercent: 0 }, { yPercent: phone ? 10 : 22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    $$('.pagehead__media img').forEach(img => {
      gsap.set(img, { scale: 1.12, transformOrigin: '50% 50%' });
      gsap.fromTo(img, { yPercent: -4 }, { yPercent: phone ? 4 : 9, ease: 'none', scrollTrigger: { trigger: img.closest('.pagehead'), start: 'top top', end: 'bottom top', scrub: true } });
    });
    if (!phone) {
      $$('.card__img img, .trip img, .story img, .town figure img, .split__img img, .townrow figure img, .stop__img img, .scard figure img, .itin figure img, .article__fig img, .ev__img img, .inline img, .comeback figure img').forEach(img => {
        if (img.closest('.lmap, .leaflet-container')) return;
        gsap.set(img, { scale: 1.14, transformOrigin: '50% 50%' });
        gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }
    const ht = $('[data-split]');
    if (ht) {
      const words = ht.textContent.trim().split(/\s+/);
      ht.setAttribute('aria-label', ht.textContent.trim());
      ht.innerHTML = words.map(w => `<span class="word" aria-hidden="true">${w}</span>`).join(' ');
      gsap.from($$('.word', ht), { yPercent: 40, opacity: 0, duration: .8, ease: 'power3.out', stagger: .05, delay: .1 });
      gsap.from('.hero__sub, .hero__cta, .hero__kicker', { y: 16, opacity: 0, duration: .7, ease: 'power2.out', delay: .45, stagger: .08 });
    }
    $$('.sh, .card, .ev, .trip, .town, .story, .split__img, .split__txt, .itin, .qs, .scard, .local, .townrow, .stop').forEach(el => {
      gsap.from(el, { y: 26, opacity: 0, duration: .7, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
  });
})();
