/* The Ridge venue: booking mock (movies, range bays, simulators, food) with a shared cart */
(function () {
  "use strict";
  var RTC = window.RTC, esc = RTC.esc;
  var money = function (n) { return "$" + n.toFixed(2); };
  var DAYS = (function () {
    var out = [], d = new Date(2026, 11, 4), names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (var i = 0; i < 6; i++) { var x = new Date(d.getTime() + i * 864e5); out.push({ key: i, dow: i === 0 ? "Today" : names[x.getDay()], md: String(x.getMonth() + 1).padStart(2, "0") + "/" + String(x.getDate()).padStart(2, "0") }); }
    return out;
  })();
  function seeded(n) { var x = Math.sin(n) * 10000; return x - Math.floor(x); }
  function dayRow(group, sel) {
    return '<div class="day-row" role="group" aria-label="Choose a date">' + DAYS.map(function (d) { return '<button type="button" class="day-btn" data-group="' + group + '" data-day="' + d.key + '" aria-pressed="' + (d.key === sel) + '">' + d.dow + '<small>' + d.md + '/2026</small></button>'; }).join("") + '</div>';
  }
  function slots(group, day, list, booked) {
    return '<div class="slot-grid" role="group" aria-label="Choose a start time">' + list.map(function (t, i) { var taken = seeded(day * 31 + i * 7 + group.length) < booked; return '<button type="button" class="slot" data-group="' + group + '" data-slot="' + t + '" aria-pressed="false"' + (taken ? ' disabled aria-label="' + t + ', booked"' : "") + '>' + t + '</button>'; }).join("") + '</div>';
  }

  /* ---------- Cart ---------- */
  var cart = [];
  var cartBody = document.getElementById("cartBody");
  function renderCart() {
    if (!cart.length) {
      cartBody.innerHTML = '<p class="cart-empty">Nothing here yet. Pick a showtime, a bay, or some food to start your order.</p><button class="btn btn-signal" type="button" disabled>Check out</button><p class="fine">Students, staff, and alumni: show your Ridgeline ID at the door for 25% off.</p>';
      return;
    }
    var total = cart.reduce(function (s, c) { return s + c.price; }, 0);
    cartBody.innerHTML = '<ul class="cart-list">' + cart.map(function (c, i) { return '<li><span>' + esc(c.label) + '<small>' + esc(c.detail) + '</small></span><span class="price" style="color:#e6eaee">' + money(c.price) + '</span><button class="rm" type="button" data-rm="' + i + '" aria-label="Remove ' + esc(c.label) + '"><i class="ph ph-trash" aria-hidden="true"></i></button></li>'; }).join("") + '</ul>' +
      '<div class="cart-total"><span>Total</span><span>' + money(total) + '</span></div>' +
      '<button class="btn btn-signal" type="button" id="checkout">Check out</button><p class="fine">Demo booking. No payment is taken.</p>';
  }
  cartBody.addEventListener("click", function (e) {
    var r = e.target.closest("[data-rm]"); if (r) { cart.splice(+r.dataset.rm, 1); renderCart(); return; }
    if (e.target.closest("#checkout")) {
      var total = cart.reduce(function (s, c) { return s + c.price; }, 0);
      document.getElementById("coBody").innerHTML = '<div class="success" role="status" tabindex="-1"><i class="ph-fill ph-check-circle" aria-hidden="true"></i><h3>Your order is held for 10 minutes</h3><p>' + cart.length + ' item' + (cart.length > 1 ? "s" : "") + ', ' + money(total) + '. On the live site this step hands off to the college payment processor and emails your tickets and receipts. This is a demo; nothing was charged.</p></div>';
      dlg.showModal(); dlg.querySelector(".success").focus();
    }
  });
  var dlg = document.getElementById("checkoutDialog");
  document.getElementById("coClose").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  function add(item, focusBack) { cart.push(item); renderCart(); var t = document.getElementById("cartTitle"); t.setAttribute("tabindex", "-1"); if (focusBack) focusBack.focus(); }

  /* ---------- Movies ---------- */
  var FILMS = [
    { id: "f1", title: "Northbound Freight", rating: "PG-13", len: "1 hr 58 min", genre: "Drama", times: ["1:15 PM", "4:30 PM", "7:15 PM", "9:45 PM"], bg: "linear-gradient(160deg,#26313c 0%,#12171d 60%,#b4420a 140%)" },
    { id: "f2", title: "The Long Field", rating: "PG", len: "1 hr 41 min", genre: "Family", times: ["12:30 PM", "3:00 PM", "5:45 PM"], bg: "linear-gradient(200deg,#3a4651 0%,#1b232c 70%)" },
    { id: "f3", title: "Signal Fire", rating: "R", len: "2 hr 06 min", genre: "Thriller", times: ["6:40 PM", "9:20 PM"], bg: "linear-gradient(170deg,#b4420a 0%,#12171d 75%)" }
  ];
  var mv = { day: 0, film: null, time: null, seats: [] };
  var ROWS = "ABCDEFGH".split("");
  function renderMovies() {
    var el = document.getElementById("vp-movies");
    el.innerHTML = '<h2>Movie tickets</h2><p>$9 per seat. Reserved seating. Students, staff, and alumni save 25% with ID.</p>' +
      '<div class="book-sec"><h3>Date</h3>' + dayRow("mv", mv.day) + '</div>' +
      '<div class="book-sec"><h3>Showtimes</h3>' + FILMS.map(function (f) {
        return '<div class="film"><div class="poster" style="background:' + f.bg + '" aria-hidden="true">' + f.title + '<small>' + f.genre + '</small></div><div><h3>' + f.title + '</h3><p class="fmeta">' + f.rating + ', ' + f.len + ', ' + f.genre + '</p><div class="times" role="group" aria-label="Showtimes for ' + f.title + '">' +
          f.times.map(function (t) { var on = mv.film === f.id && mv.time === t; return '<button type="button" class="slot" data-film="' + f.id + '" data-time="' + t + '" aria-pressed="' + on + '">' + t + '</button>'; }).join("") + '</div></div></div>';
      }).join("") + '</div>' +
      (mv.film ? seatMap() : "");
  }
  function seatMap() {
    var f = FILMS.find(function (x) { return x.id === mv.film; }), cells = "";
    ROWS.forEach(function (r, ri) {
      for (var c = 1; c <= 14; c++) {
        if (c === 4 || c === 11) { cells += '<span class="seat gap" aria-hidden="true"></span>'; continue; }
        var id = r + c, taken = seeded(ri * 17 + c * 3 + mv.day * 5 + f.times.indexOf(mv.time)) < 0.32, on = mv.seats.indexOf(id) > -1;
        cells += '<button type="button" class="seat" data-seat="' + id + '" aria-pressed="' + on + '" aria-label="Row ' + r + ', seat ' + c + (taken ? ", taken" : "") + '"' + (taken ? " disabled" : "") + '></button>';
      }
    });
    return '<div class="book-sec" id="seatSec"><h3>Choose seats for ' + f.title + ', ' + DAYS[mv.day].md + '/2026 at ' + mv.time + '</h3><div class="seatmap"><div class="screen" aria-hidden="true"></div><p class="screen-lbl">Screen</p><div class="seats">' + cells + '</div>' +
      '<div class="seat-legend"><span><i style="background:#c3cad1"></i>Open</span><span><i style="background:#ff6b1a"></i>Your seats</span><span><i style="background:#39444f"></i>Taken</span></div></div>' +
      '<div class="add-bar"><p class="sum">' + (mv.seats.length ? mv.seats.length + " seat" + (mv.seats.length > 1 ? "s" : "") + ": " + mv.seats.join(", ") : "No seats selected") + '<small>' + money(mv.seats.length * 9) + '</small></p><button class="btn btn-ink" type="button" id="mvAdd"' + (mv.seats.length ? "" : " disabled") + '>Add tickets to order</button></div></div>';
  }
  document.getElementById("vp-movies").addEventListener("click", function (e) {
    var d = e.target.closest("[data-group='mv']"), s = e.target.closest("[data-film]"), seat = e.target.closest("[data-seat]");
    if (d) { mv.day = +d.dataset.day; mv.seats = []; renderMovies(); document.querySelector("#vp-movies [data-day='" + mv.day + "']").focus(); }
    else if (s) { mv.film = s.dataset.film; mv.time = s.dataset.time; mv.seats = []; renderMovies(); document.querySelector('#vp-movies [data-film="' + mv.film + '"][data-time="' + mv.time + '"]').focus(); }
    else if (seat) { var id = seat.dataset.seat, i = mv.seats.indexOf(id); if (i > -1) mv.seats.splice(i, 1); else mv.seats.push(id); renderMovies(); document.querySelector('#vp-movies [data-seat="' + id + '"]').focus(); }
    else if (e.target.closest("#mvAdd")) {
      var f = FILMS.find(function (x) { return x.id === mv.film; });
      add({ label: f.title + " x" + mv.seats.length, detail: DAYS[mv.day].md + "/2026, " + mv.time + ", seats " + mv.seats.join(", "), price: mv.seats.length * 9 });
      mv.seats = []; renderMovies();
    }
  });

  /* ---------- Range + simulators (shared slot booking) ---------- */
  var TIMES = ["11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"];
  var CFG = {
    range: { title: "Driving range bays", intro: "Bays hold up to four players. Balls are included.", kinds: [["Standard bay", 18, "Covered, unheated"], ["Heated bay", 26, "Heaters and ball tracking screen"]], extra: null, booked: 0.35 },
    sim: { title: "Golf simulator suites", intro: "Private suites with 40 courses, a lounge, and food service.", kinds: [["Suite for up to 4", 40, "One simulator bay"], ["Suite for up to 8", 60, "Two simulator bays side by side"]], extra: ["Course", ["Prairie Links", "Bluff Creek", "Lakeside Ridge", "Practice range mode"]], booked: 0.45 }
  };
  var st = { range: { day: 0, kind: 1, dur: 1, time: null }, sim: { day: 0, kind: 0, dur: 1, time: null, extra: "Prairie Links" } };
  function renderSlots(k) {
    var c = CFG[k], s = st[k], el = document.getElementById("vp-" + k), rate = c.kinds[s.kind][1];
    el.innerHTML = '<h2>' + c.title + '</h2><p>' + c.intro + '</p>' +
      '<div class="book-sec"><h3>Date</h3>' + dayRow(k, s.day) + '</div>' +
      '<div class="book-sec"><h3 id="' + k + 'KindLbl">Type</h3><div class="opt-row" role="radiogroup" aria-labelledby="' + k + 'KindLbl">' + c.kinds.map(function (x, i) { return '<label class="opt"><input type="radio" name="' + k + 'Kind" value="' + i + '"' + (i === s.kind ? " checked" : "") + '><span>' + x[0] + ', $' + x[1] + '/hour<small>' + x[2] + '</small></span></label>'; }).join("") + '</div></div>' +
      '<div class="book-sec grid-2"><div class="field"><label for="' + k + 'Dur">How long</label><select id="' + k + 'Dur">' + [1, 1.5, 2, 3].map(function (h) { return '<option value="' + h + '"' + (h === s.dur ? " selected" : "") + '>' + (h === 1 ? "1 hour" : h + " hours") + '</option>'; }).join("") + '</select></div>' +
        (c.extra ? '<div class="field"><label for="' + k + 'Extra">' + c.extra[0] + '</label><select id="' + k + 'Extra">' + c.extra[1].map(function (o) { return '<option' + (o === s.extra ? " selected" : "") + '>' + o + '</option>'; }).join("") + '</select></div>' : "") + '</div>' +
      '<div class="book-sec"><h3>Start time</h3>' + slots(k, s.day, TIMES, c.booked) + '</div>' +
      '<div class="add-bar"><p class="sum">' + (s.time ? c.kinds[s.kind][0] + ", " + DAYS[s.day].md + "/2026 at " + s.time : "Choose a start time") + '<small>' + money(rate * s.dur) + ' for ' + (s.dur === 1 ? "1 hour" : s.dur + " hours") + '</small></p><button class="btn btn-ink" type="button" data-add="' + k + '"' + (s.time ? "" : " disabled") + '>Add to order</button></div>';
    if (s.time) { var b = el.querySelector('[data-slot="' + s.time + '"]'); if (b && !b.disabled) b.setAttribute("aria-pressed", "true"); }
  }
  ["range", "sim"].forEach(function (k) {
    var el = document.getElementById("vp-" + k), s = st[k];
    el.addEventListener("click", function (e) {
      var d = e.target.closest("[data-day]"), t = e.target.closest("[data-slot]"), a = e.target.closest("[data-add]");
      if (d) { s.day = +d.dataset.day; s.time = null; renderSlots(k); el.querySelector("[data-day='" + s.day + "']").focus(); }
      else if (t && !t.disabled) { s.time = t.dataset.slot; renderSlots(k); el.querySelector('[data-slot="' + s.time + '"]').focus(); }
      else if (a) {
        var c = CFG[k];
        add({ label: c.kinds[s.kind][0], detail: DAYS[s.day].md + "/2026, " + s.time + ", " + (s.dur === 1 ? "1 hour" : s.dur + " hours") + (s.extra && k === "sim" ? ", " + s.extra : ""), price: c.kinds[s.kind][1] * s.dur });
        s.time = null; renderSlots(k);
      }
    });
    el.addEventListener("change", function (e) {
      if (e.target.name === k + "Kind") s.kind = +e.target.value;
      if (e.target.id === k + "Dur") s.dur = +e.target.value;
      if (e.target.id === k + "Extra") s.extra = e.target.value;
      var id = e.target.id || null, nm = e.target.name, val = e.target.value;
      renderSlots(k);
      var back = id ? document.getElementById(id) : el.querySelector('input[name="' + nm + '"][value="' + val + '"]'); if (back) back.focus();
    });
  });

  /* ---------- Food ---------- */
  var MENU = [
    ["Grill", [["f-burger", "Ridge burger", "Half-pound burger, cheddar, fries", 12.5], ["f-wrap", "Grilled chicken wrap", "With chips or fruit", 10.5], ["f-veg", "Black bean burger", "With fries", 11]]],
    ["Snacks", [["f-pop", "Popcorn, large", "Free refill during your movie", 6], ["f-pretzel", "Pretzel bites", "With beer cheese", 7.5], ["f-nachos", "Loaded nachos", "Serves two", 9.5]]],
    ["Drinks", [["f-soda", "Fountain drink", "Refills included", 3.5], ["f-coffee", "Coffee or hot cocoa", "Local roaster", 3]]]
  ];
  var qty = {}, pickup = "Ready as soon as possible";
  function renderFood() {
    var el = document.getElementById("vp-food"), count = 0, sum = 0;
    MENU.forEach(function (c) { c[1].forEach(function (m) { var q = qty[m[0]] || 0; count += q; sum += q * m[3]; }); });
    el.innerHTML = '<h2>Food and drinks</h2><p>Order ahead and pick up at the counter, or have it brought to your bay or suite.</p>' +
      MENU.map(function (c) {
        return '<div class="menu-cat"><h3>' + c[0] + '</h3>' + c[1].map(function (m) {
          var q = qty[m[0]] || 0;
          return '<div class="menu-item"><div><b>' + m[1] + '</b><span>' + m[2] + '</span></div><div class="qty"><span class="price">' + money(m[3]) + '</span><button type="button" data-dec="' + m[0] + '" aria-label="Remove one ' + m[1] + '"' + (q ? "" : " disabled") + '><i class="ph-bold ph-minus" aria-hidden="true"></i></button><output aria-label="' + m[1] + ' quantity">' + q + '</output><button type="button" data-inc="' + m[0] + '" aria-label="Add one ' + m[1] + '"><i class="ph-bold ph-plus" aria-hidden="true"></i></button></div></div>';
        }).join("") + '</div>';
      }).join("") +
      '<div class="book-sec field" style="max-width:360px"><label for="pickup">When</label><select id="pickup">' + ["Ready as soon as possible", "At my movie start time", "Bring it to my bay or suite"].map(function (o) { return '<option' + (o === pickup ? " selected" : "") + '>' + o + '</option>'; }).join("") + '</select></div>' +
      '<div class="add-bar"><p class="sum">' + (count ? count + " item" + (count > 1 ? "s" : "") : "No items yet") + '<small>' + money(sum) + '</small></p><button class="btn btn-ink" type="button" id="foodAdd"' + (count ? "" : " disabled") + '>Add food to order</button></div>';
  }
  var foodEl = document.getElementById("vp-food");
  foodEl.addEventListener("click", function (e) {
    var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) { qty[inc.dataset.inc] = (qty[inc.dataset.inc] || 0) + 1; renderFood(); foodEl.querySelector('[data-inc="' + inc.dataset.inc + '"]').focus(); }
    else if (dec) { qty[dec.dataset.dec] = Math.max(0, (qty[dec.dataset.dec] || 0) - 1); renderFood(); var b = foodEl.querySelector('[data-dec="' + dec.dataset.dec + '"]'); (b.disabled ? foodEl.querySelector('[data-inc="' + dec.dataset.dec + '"]') : b).focus(); }
    else if (e.target.closest("#foodAdd")) {
      MENU.forEach(function (c) { c[1].forEach(function (m) { var q = qty[m[0]] || 0; if (q) add({ label: m[1] + " x" + q, detail: pickup, price: q * m[3] }); }); });
      qty = {}; renderFood();
    }
  });
  foodEl.addEventListener("change", function (e) { if (e.target.id === "pickup") pickup = e.target.value; });

  /* ---------- Tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".venue-tab"));
  function select(k, focus) {
    tabs.forEach(function (t) { var on = t.dataset.tab === k; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute("aria-controls")).hidden = !on; if (on && focus) t.focus(); });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t.dataset.tab); });
    t.addEventListener("keydown", function (e) {
      var n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
      if (n !== null) { e.preventDefault(); select(tabs[n].dataset.tab, true); }
    });
  });
  document.querySelectorAll("[data-goto]").forEach(function (a) { a.addEventListener("click", function () { select(a.dataset.goto); }); });

  // Demo state so the page opens with a showtime and seats picked: venue.html?demo=1 (also used for screenshots)
  var params = new URLSearchParams(location.search);
  if (params.get("demo") === "1" || RTC.STATIC) { mv.film = "f1"; mv.time = "7:15 PM"; mv.seats = ["E7", "E8"]; cart.push({ label: "Heated bay", detail: DAYS[1].md + "/2026, 6:00 PM, 1 hour", price: 26 }, { label: "Popcorn, large x2", detail: "At my movie start time", price: 12 }); }
  renderMovies(); renderSlots("range"); renderSlots("sim"); renderFood(); renderCart();
  if (params.get("tab") && CFG[params.get("tab")] || params.get("tab") === "food") select(params.get("tab"));
})();
