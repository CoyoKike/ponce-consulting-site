/* Enrollment funnel analytics dashboard. ALL DATA IS SAMPLE DATA for a fictional college. */
(function () {
  "use strict";
  var RTC = window.RTC;
  var BLUE = "#257de0", INK = "#12171d", GRID = "#e7e9ec", AXIS = "#c2c7cc";
  /* Categorical order validated with the dataviz palette script (light mode, adjacent pairs pass). */
  var SRC = [
    { id: "organic", name: "Organic search", color: "#257de0", sessions: 17840, time: 245, rfi: 1121, apps: 553, enr: 176, wave: 0.0, trend: 0.10 },
    { id: "ads", name: "Google Ads", color: "#f47230", sessions: 12960, time: 177, rfi: 812, apps: 285, enr: 85, wave: 1.3, trend: 0.25 },
    { id: "social", name: "Social", color: "#00b894", sessions: 8420, time: 106, rfi: 340, apps: 93, enr: 24, wave: 2.1, trend: 0.05 },
    { id: "email", name: "Email", color: "#f2a600", sessions: 5130, time: 291, rfi: 452, apps: 251, enr: 79, wave: 3.4, trend: 0.35 },
    { id: "ip", name: "IP targeting", color: "#ee7fac", sessions: 3862, time: 218, rfi: 221, apps: 136, enr: 48, wave: 4.2, trend: 0.45 }
  ];
  var PROG_RATE = { lineworker: 9.8, pn: 8.9, diesel: 7.4, welding: 7.1, aviation: 6.6, hvac: 6.2, machining: 5.8, heavyops: 5.5, cyber: 4.1, cdl: 3.9, auto: 4.6, powerplant: 5.1, solar: 3.6, mechatronics: 4.9, pta: 6.0, ma: 4.4, electrical: 5.2, heavytech: 4.8, networking: 3.3, cad: 3.0 };
  var CAMPAIGNS = [
    { name: "Lineworker spring search", ch: "Google Ads", area: "energy", sessions: 4820, rfi: 386, apps: 162, enr: 51, spend: 6240 },
    { name: "Open House 01/16/2027 invite", ch: "Email", area: "all", sessions: 2310, rfi: 248, apps: 121, enr: 38, spend: 410 },
    { name: "High school senior geofence", ch: "IP targeting", area: "all", sessions: 3862, rfi: 214, apps: 88, enr: 27, spend: 5150 },
    { name: "Diesel and heavy equipment", ch: "Google Ads", area: "transport construction", sessions: 3610, rfi: 241, apps: 97, enr: 30, spend: 4330 },
    { name: "Health careers video", ch: "Social", area: "health", sessions: 3940, rfi: 152, apps: 49, enr: 14, spend: 2880 },
    { name: "Adult learner retargeting", ch: "Social", area: "all", sessions: 2140, rfi: 118, apps: 52, enr: 19, spend: 1960 }
  ];
  var RANGE = { 30: { f: 0.34, weeks: 5, label: "11/01/2026 to 11/30/2026", d: [9.1, 14.2, 6.8, 4.9, 3.2] }, 90: { f: 1, weeks: 13, label: "09/02/2026 to 11/30/2026", d: [12.4, 18.1, 9.6, 6.2, 7.0] }, 180: { f: 1.86, weeks: 26, label: "06/04/2026 to 11/30/2026", d: [15.8, 21.4, 13.2, 10.5, 8.3] } };
  var AREA = { all: [1, 1], energy: [0.19, 1.25], transport: [0.23, 1.05], mfg: [0.18, 1.0], health: [0.16, 1.15], construction: [0.14, 0.95], it: [0.10, 0.75] };

  var fRange = document.getElementById("fRange"), fArea = document.getElementById("fArea");
  RTC.AREAS.forEach(function (a) { fArea.insertAdjacentHTML("beforeend", '<option value="' + a.id + '">' + a.name + '</option>'); });

  var fmt = function (n) { return Math.round(n).toLocaleString("en-US"); };
  var compact = function (n) { return n >= 10000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : fmt(n); };
  var pct = function (n, d) { return d ? (100 * n / d) : 0; };
  var mmss = function (s) { s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function el(tag, attrs, text) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function svgEl(w, h, label) { var s = el("svg", { viewBox: "0 0 " + w + " " + h, role: "img", "aria-label": label }); return s; }
  function roundedBar(x, y, w, h, fill) {
    // square at the baseline (left), 4px rounded data end (right)
    var r = Math.min(4, w / 2, h / 2);
    return el("path", { class: "bar", fill: fill, d: "M" + x + "," + y + "h" + Math.max(0, w - r) + "a" + r + "," + r + " 0 0 1 " + r + "," + r + "v" + (h - 2 * r) + "a" + r + "," + r + " 0 0 1 -" + r + "," + r + "h-" + Math.max(0, w - r) + "z" });
  }
  function table(head, rows) {
    return '<table class="data"><thead><tr>' + head.map(function (h) { return "<th scope=\"col\">" + h + "</th>"; }).join("") + '</tr></thead><tbody>' + rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return i === 0 ? '<th scope="row" style="font-weight:600;color:var(--ink);font-size:14px">' + c + "</th>" : "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table>';
  }

  /* Tooltip */
  var tip = document.getElementById("tip");
  function showTip(head, rows, x, y) {
    tip.textContent = "";
    var h = document.createElement("div"); h.className = "t-head"; h.textContent = head; tip.appendChild(h);
    rows.forEach(function (r) {
      var d = document.createElement("div"); d.className = "row";
      if (r.color) { var k = document.createElement("i"); k.className = "k"; k.style.background = r.color; d.appendChild(k); }
      var b = document.createElement("b"); b.textContent = r.value; d.appendChild(b);
      var s = document.createElement("span"); s.textContent = r.label; d.appendChild(s);
      tip.appendChild(d);
    });
    tip.style.display = "block";
    var tw = tip.offsetWidth, th = tip.offsetHeight;
    tip.style.left = Math.min(window.innerWidth - tw - 12, x + 14) + "px";
    tip.style.top = Math.max(8, y - th - 12) + "px";
  }
  function hideTip() { tip.style.display = "none"; }
  function bindMark(g, getTip) {
    g.setAttribute("tabindex", "0");
    g.addEventListener("pointermove", function (e) { var t = getTip(); showTip(t[0], t[1], e.clientX, e.clientY); });
    g.addEventListener("pointerleave", hideTip);
    g.addEventListener("focus", function () { var r = g.getBoundingClientRect(), t = getTip(); showTip(t[0], t[1], r.left + r.width / 2, r.top); });
    g.addEventListener("blur", hideTip);
  }

  /* Horizontal bar chart (single series) */
  function hbar(container, items, opt) {
    var W = opt.w || 600, rowH = opt.rowH || 40, labelW = opt.labelW || 170, valW = 62, H = items.length * rowH + 8;
    var max = opt.max || Math.max.apply(null, items.map(function (d) { return d.v; }));
    var s = svgEl(W, H, opt.aria);
    items.forEach(function (d, i) {
      var y = i * rowH + 4, bw = Math.max(3, (W - labelW - valW) * d.v / max), bh = Math.min(22, rowH - 14), by = y + (rowH - bh) / 2;
      var g = el("g", { class: "mark", role: "img", "aria-label": d.name + ": " + d.text });
      g.appendChild(el("rect", { class: "hit", x: 0, y: y, width: W, height: rowH }));
      g.appendChild(el("text", { x: 0, y: by + bh / 2 + 4, class: "lbl-strong" }, d.name));
      g.appendChild(roundedBar(labelW, by, bw, bh, d.color || BLUE));
      g.appendChild(el("text", { x: labelW + bw + 8, y: by + bh / 2 + 4, class: "lbl-strong" }, d.text));
      bindMark(g, function () { return [d.name, d.tip]; });
      s.appendChild(g);
    });
    s.appendChild(el("line", { x1: labelW, x2: labelW, y1: 0, y2: H, stroke: AXIS, "stroke-width": 1 }));
    container.textContent = ""; container.appendChild(s);
  }

  function data() {
    var r = RANGE[fRange.value], a = AREA[fArea.value];
    return SRC.map(function (s) {
      var k = r.f * a[0], c = k * a[1];
      return { id: s.id, name: s.name, color: s.color, sessions: s.sessions * k, time: s.time * (fArea.value === "it" ? 1.08 : 1), rfi: s.rfi * c, apps: s.apps * c, enr: s.enr * c, wave: s.wave, trend: s.trend };
    });
  }

  function render() {
    var dash = document.getElementById("dash"); dash.classList.add("loading");
    var r = RANGE[fRange.value], D = data();
    var tot = D.reduce(function (t, s) { t.sessions += s.sessions; t.rfi += s.rfi; t.apps += s.apps; t.enr += s.enr; t.time += s.time * s.sessions; return t; }, { sessions: 0, rfi: 0, apps: 0, enr: 0, time: 0 });
    var avgTime = tot.time / tot.sessions;
    document.getElementById("stamp").textContent = r.label;

    /* KPI tiles with sparklines */
    var weeks = r.weeks;
    function spark(seed) {
      var pts = [], n = 12; for (var i = 0; i < n; i++) pts.push(1 + 0.18 * Math.sin(i / 1.6 + seed) + 0.03 * i);
      var mn = Math.min.apply(null, pts), mx = Math.max.apply(null, pts);
      var path = pts.map(function (p, i) { return (i ? "L" : "M") + (i * 100 / (n - 1)).toFixed(1) + "," + (26 - 22 * (p - mn) / (mx - mn)).toFixed(1); }).join("");
      var last = pts[n - 1];
      return '<svg viewBox="0 0 104 30" aria-hidden="true" preserveAspectRatio="none"><path d="' + path + '" fill="none" stroke="#aab3bb" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="100" cy="' + (26 - 22 * (last - mn) / (mx - mn)).toFixed(1) + '" r="3.5" fill="' + BLUE + '" stroke="#fff" stroke-width="2"/></svg>';
    }
    var K = [["Website sessions", fmt(tot.sessions), r.d[0], true], ["Requests for info", fmt(tot.rfi), r.d[1]], ["Applications", fmt(tot.apps), r.d[2]], ["Enrolled", fmt(tot.enr), r.d[3]], ["Avg. time on site", mmss(avgTime), r.d[4]]];
    document.getElementById("kpis").innerHTML = K.map(function (k, i) {
      return '<div class="card kpi"><p class="label">' + k[0] + '</p><p class="value' + (k[3] ? " lead" : "") + '">' + k[1] + '</p><p class="delta"><i class="ph-bold ph-arrow-up-right" aria-hidden="true"></i>+' + k[2].toFixed(1) + '% <span>vs. prior period</span></p>' + spark(i * 1.7) + '</div>';
    }).join("");

    /* Funnel: each bar is the share of the previous stage that moved forward */
    var stages = [["Website visits", tot.sessions, null], ["Requested info", tot.rfi, tot.sessions], ["Applied", tot.apps, tot.rfi], ["Enrolled", tot.enr, tot.apps]];
    var W = 660, rowH = 78, labelW = 200, H = stages.length * rowH + 30, s = svgEl(W, H, "Enrollment funnel");
    [0, 25, 50, 75, 100].forEach(function (t) { var x = labelW + (W - labelW - 70) * t / 100; s.appendChild(el("line", { x1: x, x2: x, y1: 0, y2: H - 24, stroke: GRID })); s.appendChild(el("text", { x: x, y: H - 6, "text-anchor": "middle" }, t + "%")); });
    stages.forEach(function (st, i) {
      var y = i * rowH, rate = st[2] == null ? 100 : pct(st[1], st[2]), bw = Math.max(3, (W - labelW - 70) * rate / 100), bh = 24, by = y + 30;
      var g = el("g", { class: "mark", role: "img", "aria-label": st[0] + ": " + fmt(st[1]) + (st[2] == null ? "" : ", " + rate.toFixed(1) + "% of the previous stage") });
      g.appendChild(el("rect", { class: "hit", x: 0, y: y + 8, width: W, height: rowH - 8 }));
      g.appendChild(el("text", { x: 0, y: y + 30 }, st[0]));
      g.appendChild(el("text", { x: 0, y: y + 56, class: "lbl-strong", style: "font-size:24px;font-weight:800" }, fmt(st[1])));
      g.appendChild(roundedBar(labelW, by, bw, bh, BLUE));
      if (st[2] == null) g.appendChild(el("text", { x: labelW + bw - 10, y: by + 17, "text-anchor": "end", style: "fill:#fff;font-weight:700;font-size:13px" }, "All sessions"));
      else g.appendChild(el("text", { x: labelW + bw + 10, y: by + 17, class: "lbl-strong" }, rate.toFixed(1) + "%"));
      bindMark(g, function () { return [st[0], [{ value: fmt(st[1]), label: "people" }].concat(st[2] == null ? [] : [{ value: rate.toFixed(1) + "%", label: "of the previous stage" }, { value: pct(st[1], tot.sessions).toFixed(2) + "%", label: "of all visitors" }])]; });
      s.appendChild(g);
    });
    s.appendChild(el("line", { x1: labelW, x2: labelW, y1: 0, y2: H - 24, stroke: AXIS }));
    var fc = document.getElementById("funnel"); fc.textContent = ""; fc.appendChild(s);
    fc.insertAdjacentHTML("beforeend", '<p class="sub" style="margin-top:6px"><b style="color:var(--ink)">' + pct(tot.enr, tot.sessions).toFixed(2) + '%</b> of visitors enrolled. Bars show the share of the previous stage that moved forward.</p>');
    document.getElementById("funnelTbl").innerHTML = table(["Stage", "People", "Of previous stage", "Of all visitors"], stages.map(function (st) { return [st[0], fmt(st[1]), st[2] == null ? "" : pct(st[1], st[2]).toFixed(1) + "%", pct(st[1], tot.sessions).toFixed(2) + "%"]; }));

    /* Visitors by source */
    var bySess = D.slice().sort(function (a, b) { return b.sessions - a.sessions; });
    hbar(document.getElementById("sources"), bySess.map(function (d) { return { name: d.name, v: d.sessions, text: compact(d.sessions), tip: [{ value: fmt(d.sessions), label: "sessions" }, { value: pct(d.sessions, tot.sessions).toFixed(1) + "%", label: "of all sessions" }, { value: fmt(d.apps), label: "applications" }] }; }), { aria: "Website sessions by source", rowH: 52, labelW: 128, w: 470 });
    document.getElementById("sourcesTbl").innerHTML = table(["Source", "Sessions", "Share", "Requests", "Applications"], bySess.map(function (d) { return [d.name, fmt(d.sessions), pct(d.sessions, tot.sessions).toFixed(1) + "%", fmt(d.rfi), fmt(d.apps)]; }));

    /* Weekly sessions by source: multi-line with crosshair */
    var n = weeks, series = D.map(function (d) {
      var w = []; for (var i = 0; i < n; i++) w.push(1 + 0.22 * Math.sin(i / 1.7 + d.wave) + d.trend * i / n + (i === n - 3 ? 0.18 : 0));
      var sum = w.reduce(function (a, b) { return a + b; }, 0); return w.map(function (x) { return d.sessions * x / sum; });
    });
    var end = new Date(2026, 10, 30), labels = []; for (var i = 0; i < n; i++) { var dt = new Date(end.getTime() - (n - 1 - i) * 7 * 864e5); labels.push(String(dt.getMonth() + 1).padStart(2, "0") + "/" + String(dt.getDate()).padStart(2, "0")); }
    var TW = 1200, TH = 320, pl = 56, pr = 24, pt = 12, pb = 34, maxV = Math.max.apply(null, series.map(function (a) { return Math.max.apply(null, a); }));
    var step = maxV > 2000 ? 500 : maxV > 800 ? 200 : maxV > 400 ? 100 : 50, top = Math.ceil(maxV / step) * step;
    var X = function (i) { return pl + (TW - pl - pr) * (n === 1 ? 0 : i / (n - 1)); }, Y = function (v) { return pt + (TH - pt - pb) * (1 - v / top); };
    var ts = svgEl(TW, TH, "Weekly sessions by source, " + labels[0] + " to " + labels[n - 1]);
    for (var t = 0; t <= top; t += step) { ts.appendChild(el("line", { x1: pl, x2: TW - pr, y1: Y(t), y2: Y(t), stroke: t === 0 ? AXIS : GRID })); ts.appendChild(el("text", { x: pl - 10, y: Y(t) + 4, "text-anchor": "end" }, fmt(t))); }
    var every = n > 14 ? 3 : 1;
    labels.forEach(function (l, i) { if (i % every === 0 || i === n - 1) ts.appendChild(el("text", { x: X(i), y: TH - 10, "text-anchor": "middle" }, l)); });
    series.forEach(function (arr, si) {
      ts.appendChild(el("path", { d: arr.map(function (v, i) { return (i ? "L" : "M") + X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(""), fill: "none", stroke: D[si].color, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
      ts.appendChild(el("circle", { cx: X(n - 1), cy: Y(arr[n - 1]), r: 4, fill: D[si].color, stroke: "#fff", "stroke-width": 2 }));
    });
    var cross = el("line", { x1: 0, x2: 0, y1: pt, y2: TH - pb, stroke: "#8a949d", "stroke-width": 1, visibility: "hidden" }); ts.appendChild(cross);
    var dots = series.map(function (arr, si) { var c = el("circle", { r: 4.5, fill: D[si].color, stroke: "#fff", "stroke-width": 2, visibility: "hidden" }); ts.appendChild(c); return c; });
    var overlay = el("rect", { x: pl, y: pt, width: TW - pl - pr, height: TH - pt - pb, fill: "transparent", tabindex: "0", role: "slider", "aria-label": "Week selector. Use left and right arrow keys to read each week.", "aria-valuemin": "1", "aria-valuemax": String(n), "aria-valuenow": String(n) });
    ts.appendChild(overlay);
    var curI = n - 1;
    function at(i, cx, cy) {
      curI = Math.max(0, Math.min(n - 1, i)); overlay.setAttribute("aria-valuenow", String(curI + 1)); overlay.setAttribute("aria-valuetext", "Week ending " + labels[curI]);
      cross.setAttribute("x1", X(curI)); cross.setAttribute("x2", X(curI)); cross.setAttribute("visibility", "visible");
      dots.forEach(function (d, si) { d.setAttribute("cx", X(curI)); d.setAttribute("cy", Y(series[si][curI])); d.setAttribute("visibility", "visible"); });
      var rows = D.map(function (d, si) { return { color: d.color, value: fmt(series[si][curI]), label: d.name, v: series[si][curI] }; }).sort(function (a, b) { return b.v - a.v; });
      showTip("Week ending " + labels[curI] + "/2026", rows, cx, cy);
    }
    overlay.addEventListener("pointermove", function (e) {
      var r = ts.getBoundingClientRect(), x = (e.clientX - r.left) * TW / r.width;
      at(Math.round((x - pl) / ((TW - pl - pr) / Math.max(1, n - 1))), e.clientX, e.clientY);
    });
    function off() { cross.setAttribute("visibility", "hidden"); dots.forEach(function (d) { d.setAttribute("visibility", "hidden"); }); hideTip(); }
    overlay.addEventListener("pointerleave", off); overlay.addEventListener("blur", off);
    overlay.addEventListener("focus", function () { var r = ts.getBoundingClientRect(); at(curI, r.left + r.width * X(curI) / TW, r.top + 40); });
    overlay.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault();
      var r = ts.getBoundingClientRect(), ni = curI + (e.key === "ArrowRight" ? 1 : -1); at(ni, r.left + r.width * X(Math.max(0, Math.min(n - 1, ni))) / TW, r.top + 40);
    });
    var tc = document.getElementById("trend"); tc.textContent = ""; tc.appendChild(ts);
    document.getElementById("trendLegend").innerHTML = D.map(function (d) { return '<span><i style="background:' + d.color + '" aria-hidden="true"></i>' + d.name + '</span>'; }).join("");
    document.getElementById("trendTbl").innerHTML = table(["Week ending"].concat(D.map(function (d) { return d.name; })), labels.map(function (l, i) { return [l + "/2026"].concat(series.map(function (a) { return fmt(a[i]); })); }));

    /* Application rate by program (top 10, or the selected area) */
    var progs = RTC.PROGRAMS.filter(function (p) { return fArea.value === "all" || p.area === fArea.value; }).map(function (p) { return { name: p.name.replace(" (Lineworker)", "").replace("Commercial Driver's License ", "CDL ").replace("Industrial Maintenance & ", ""), v: PROG_RATE[p.id] * (fRange.value === "30" ? 0.94 : fRange.value === "180" ? 1.03 : 1) }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 10);
    hbar(document.getElementById("programs"), progs.map(function (p) { return { name: p.name, v: p.v, text: p.v.toFixed(1) + "%", tip: [{ value: p.v.toFixed(1), label: "applications per 100 visitors" }] }; }), { aria: "Application rate by program", rowH: 38, labelW: 238, max: 10, w: 560 });
    document.getElementById("programsTbl").innerHTML = table(["Program", "Applications per 100 visitors"], progs.map(function (p) { return [p.name, p.v.toFixed(1)]; }));

    /* Time on site by source */
    var byTime = D.slice().sort(function (a, b) { return b.time - a.time; });
    hbar(document.getElementById("time"), byTime.map(function (d) { return { name: d.name, v: d.time, text: mmss(d.time), tip: [{ value: mmss(d.time), label: "average engaged time" }, { value: (d.apps / d.sessions * 100).toFixed(1), label: "applications per 100 sessions" }] }; }), { aria: "Average time on site by source", rowH: 52, labelW: 128, w: 560 });
    document.getElementById("timeTbl").innerHTML = table(["Source", "Avg. time (min:sec)", "Applications per 100 sessions"], byTime.map(function (d) { return [d.name, mmss(d.time), (d.apps / d.sessions * 100).toFixed(1)]; }));

    /* Campaign table */
    var camps = CAMPAIGNS.filter(function (c) { return fArea.value === "all" || c.area === "all" || c.area.indexOf(fArea.value) > -1; }).map(function (c) { var f = r.f; return { name: c.name, ch: c.ch, sessions: c.sessions * f, rfi: c.rfi * f, apps: c.apps * f, enr: c.enr * f, spend: c.spend * f }; }).sort(function (a, b) { return (b.apps / b.sessions) - (a.apps / a.sessions); });
    var maxRate = Math.max.apply(null, camps.map(function (c) { return c.apps / c.sessions; }));
    document.getElementById("campaigns").innerHTML = '<table class="data"><thead><tr><th scope="col">Campaign</th><th scope="col">Sessions</th><th scope="col">Requests</th><th scope="col">Applications</th><th scope="col">Enrolled</th><th scope="col">Spend</th><th scope="col">Cost per application</th><th scope="col">Application rate</th></tr></thead><tbody>' +
      camps.map(function (c) { var rate = c.apps / c.sessions; return '<tr><th scope="row" class="camp-name" style="text-align:left"><b>' + c.name + '</b><span>' + c.ch + '</span></th><td>' + fmt(c.sessions) + '</td><td>' + fmt(c.rfi) + '</td><td>' + fmt(c.apps) + '</td><td>' + fmt(c.enr) + '</td><td>$' + fmt(c.spend) + '</td><td>$' + (c.spend / c.apps).toFixed(2) + '</td><td><span class="inbar"><i style="width:' + Math.round(90 * rate / maxRate) + 'px" aria-hidden="true"></i>' + (rate * 100).toFixed(1) + '%</span></td></tr>'; }).join("") + '</tbody></table>';

    setTimeout(function () { dash.classList.remove("loading"); }, 120);
  }
  fRange.addEventListener("change", render);
  fArea.addEventListener("change", render);
  window.addEventListener("scroll", hideTip, { passive: true });
  render();
})();
