/* Program finder: filters, search, sort, detail dialog */
(function () {
  "use strict";
  var RTC = window.RTC, P = RTC.PROGRAMS, esc = RTC.esc;
  var BLDG = { welcome: "Welcome Center", commons: "Student Commons", health: "Health Sciences Building", tech: "Technology Hall", mfg: "Manufacturing Center", transport: "Transportation Center", trades: "Building Trades Center", venue: "The Ridge" };
  var LENS = ["Under 1 year", "1 year", "2 years"];
  var CREDS = ["Short-term training", "Certificate", "AAS degree"];
  var LEN_ORDER = { "Under 1 year": 0, "1 year": 1, "2 years": 2 };
  var params = new URLSearchParams(location.search);
  var state = { area: [], len: [], cred: [], q: params.get("q") || "", sort: "az" };
  if (params.get("area")) state.area = params.get("area").split(",");

  function boxes(fs, key, items, label) {
    var el = document.getElementById(fs);
    items.forEach(function (it) {
      var val = typeof it === "string" ? it : it.id, txt = typeof it === "string" ? it : it.name;
      var n = P.filter(function (p) { return p[label] === val; }).length;
      var id = key + "-" + val.replace(/\W+/g, "");
      el.insertAdjacentHTML("beforeend", '<label class="fcheck" for="' + id + '"><input type="checkbox" id="' + id + '" data-key="' + key + '" value="' + esc(val) + '"' + (state[key].indexOf(val) > -1 ? " checked" : "") + '><span>' + esc(txt) + '</span><span class="n" aria-label="' + n + ' programs">' + n + '</span></label>');
    });
  }
  boxes("fArea", "area", RTC.AREAS, "area");
  boxes("fLen", "len", LENS, "len");
  boxes("fCred", "cred", CREDS, "cred");

  var grid = document.getElementById("grid"), count = document.getElementById("count"), empty = document.getElementById("empty"), chips = document.getElementById("activeChips");
  var q = document.getElementById("q"), sort = document.getElementById("sort");
  q.value = state.q;

  function card(p) {
    return '<article class="ptile">' +
      '<img src="' + p.img + '" alt="" loading="lazy">' +
      '<div class="ptile-body">' +
        '<p class="area">' + esc(RTC.areaName(p.area)) + '</p>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<div class="pmeta"><span><i class="ph ph-certificate" aria-hidden="true"></i>' + p.cred + '</span><span><i class="ph ph-clock" aria-hidden="true"></i>' + p.len + '</span>' + (p.seats ? '<span class="tag signal">' + p.seats + '</span>' : "") + '</div>' +
        '<p class="desc">' + esc(p.desc) + '</p>' +
        '<div class="ptile-actions"><button class="btn btn-white btn-sm" type="button" data-detail="' + p.id + '">Program details</button><a class="btn btn-signal btn-sm" href="apply.html?program=' + p.id + '" aria-label="Apply to ' + esc(p.name) + '">Apply</a></div>' +
      '</div></article>';
  }

  /* Career-area strip: photo tiles that toggle the area filter */
  var strip = document.getElementById("areaStrip");
  strip.innerHTML = RTC.AREAS.map(function (a) {
    var n = P.filter(function (p) { return p.area === a.id; }).length;
    return '<button class="tile" type="button" data-area="' + a.id + '" aria-pressed="false"><img src="' + a.img + '" alt="" loading="lazy"><span class="tile-body"><span><b class="t">' + a.name + '</b><span class="count">' + n + ' programs</span></span><span class="arrow" aria-hidden="true"><i class="ph-bold ph-plus"></i></span></span></button>';
  }).join("");
  function syncStrip() { strip.querySelectorAll("[data-area]").forEach(function (b) { var on = state.area.indexOf(b.dataset.area) > -1; b.setAttribute("aria-pressed", String(on)); b.querySelector(".arrow i").className = "ph-bold " + (on ? "ph-check" : "ph-plus"); }); }
  strip.addEventListener("click", function (e) {
    var b = e.target.closest("[data-area]"); if (!b) return;
    var id = b.dataset.area, i = state.area.indexOf(id);
    if (i > -1) state.area.splice(i, 1); else state.area.push(id);
    var cb = document.querySelector('#filters input[data-key="area"][value="' + id + '"]'); if (cb) cb.checked = i < 0;
    render();
  });

  function render() {
    var words = state.q.toLowerCase().trim();
    var list = P.filter(function (p) {
      if (state.area.length && state.area.indexOf(p.area) < 0) return false;
      if (state.len.length && state.len.indexOf(p.len) < 0) return false;
      if (state.cred.length && state.cred.indexOf(p.cred) < 0) return false;
      if (words && (p.name + " " + p.desc + " " + p.jobs + " " + RTC.areaName(p.area)).toLowerCase().indexOf(words) < 0) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === "short") return LEN_ORDER[a.len] - LEN_ORDER[b.len] || a.name.localeCompare(b.name);
      if (state.sort === "area") return RTC.areaName(a.area).localeCompare(RTC.areaName(b.area)) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
    grid.innerHTML = list.map(card).join("");
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;
    count.textContent = list.length + (list.length === 1 ? " program" : " programs");
    var act = [];
    state.area.forEach(function (v) { act.push(["area", v, RTC.areaName(v)]); });
    state.len.forEach(function (v) { act.push(["len", v, v]); });
    state.cred.forEach(function (v) { act.push(["cred", v, v]); });
    if (state.q) act.push(["q", state.q, '"' + state.q + '"']);
    chips.innerHTML = act.map(function (a) { return '<button class="active-chip" type="button" data-rm="' + a[0] + '" data-v="' + esc(a[1]) + '" aria-label="Remove filter ' + esc(a[2]) + '">' + esc(a[2]) + '<i class="ph-bold ph-x" aria-hidden="true"></i></button>'; }).join("");
    var url = new URL(location.href);
    if (state.area.length) url.searchParams.set("area", state.area.join(",")); else url.searchParams.delete("area");
    if (state.q) url.searchParams.set("q", state.q); else url.searchParams.delete("q");
    history.replaceState(null, "", url);
    syncStrip();
  }

  document.getElementById("filters").addEventListener("change", function (e) {
    var cb = e.target; if (!cb.dataset.key) return;
    var arr = state[cb.dataset.key];
    if (cb.checked) arr.push(cb.value); else arr.splice(arr.indexOf(cb.value), 1);
    render();
  });
  var t; q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { state.q = q.value.trim(); render(); }, 150); });
  sort.addEventListener("change", function () { state.sort = sort.value; render(); });
  function clearAll() {
    state.area = []; state.len = []; state.cred = []; state.q = ""; q.value = "";
    document.querySelectorAll("#filters input").forEach(function (c) { c.checked = false; });
    render();
  }
  document.getElementById("clearFilters").addEventListener("click", clearAll);
  document.getElementById("emptyClear").addEventListener("click", function () { clearAll(); q.focus(); });
  chips.addEventListener("click", function (e) {
    var b = e.target.closest("[data-rm]"); if (!b) return;
    var k = b.dataset.rm, v = b.dataset.v;
    if (k === "q") { state.q = ""; q.value = ""; }
    else { state[k].splice(state[k].indexOf(v), 1); var cb = document.querySelector('#filters input[data-key="' + k + '"][value="' + v + '"]'); if (cb) cb.checked = false; }
    render(); q.focus();
  });
  var ft = document.getElementById("filtersToggle"), fp = document.getElementById("filters");
  ft.addEventListener("click", function () { var o = ft.getAttribute("aria-expanded") === "true"; ft.setAttribute("aria-expanded", String(!o)); fp.classList.toggle("open", !o); });

  /* Detail dialog */
  var dlg = document.getElementById("progDialog"), opener = null;
  grid.addEventListener("click", function (e) {
    var b = e.target.closest("[data-detail]"); if (!b) return;
    opener = b;
    var p = P.find(function (x) { return x.id === b.dataset.detail; });
    document.getElementById("pdArea").textContent = RTC.areaName(p.area);
    document.getElementById("pdTitle").textContent = p.name;
    document.getElementById("pdBody").innerHTML =
      '<img class="pdlg-img" src="' + p.img + '" alt="">' +
      '<p>' + esc(p.desc) + '</p>' +
      '<dl class="facts"><div><dt>Credential</dt><dd>' + p.cred + '</dd></div><div><dt>Length</dt><dd>' + p.len + '</dd></div><div><dt>Starts</dt><dd>' + p.starts + '</dd></div></dl>' +
      '<div class="stack" style="--gap:14px">' +
        '<p><b>Where you train:</b> ' + BLDG[p.bldg] + '. <a class="link-arrow" href="campus-map.html?b=' + p.bldg + '">See it on the campus map <i class="ph-bold ph-arrow-right" aria-hidden="true"></i></a></p>' +
        '<p><b>Jobs graduates get:</b> ' + esc(p.jobs) + '.</p>' +
        (p.seats ? '<p><b>Limited seats.</b> Apply by 03/01/2027 for priority consideration for fall.</p>' : '') +
      '</div>' +
      '<div class="btn-row" style="margin-top:22px"><a class="btn btn-signal" href="apply.html?program=' + p.id + '">Apply to this program</a><button class="btn btn-outline" type="button" data-open="rfi" data-program="' + p.id + '">Request info</button></div>';
    dlg.showModal();
  });
  document.getElementById("pdClose").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { if (opener) opener.focus(); });
  document.getElementById("pdBody").addEventListener("click", function (e) { if (e.target.closest("[data-open]")) dlg.close(); });

  render();
})();
