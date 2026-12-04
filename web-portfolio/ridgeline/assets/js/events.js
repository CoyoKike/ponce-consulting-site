/* Events: filters, photo tiles, .ics downloads, RSVP dialog */
(function () {
  "use strict";
  var RTC = window.RTC, esc = RTC.esc;
  var CATS = { visit: "Visit days", admissions: "Admissions & aid", career: "Career fairs", community: "Community" };
  var CAT1 = { visit: "Visit day", admissions: "Admissions", career: "Career fair", community: "Community" };
  var EVENTS = [
    { id: "ev-fafsa", cat: "admissions", title: "FAFSA Help Night", date: "2026-12-09", start: "18:00", end: "19:30", loc: "Student Commons, Room 120", img: "assets/img/cyber-lab.jpg", desc: "Financial aid staff walk families through the FAFSA one question at a time. Bring last year's tax information." },
    { id: "ev-visit-dec", cat: "visit", title: "Saturday Visit Day", date: "2026-12-12", start: "09:00", end: "12:00", loc: "Welcome Center", img: "assets/img/campus.jpg", desc: "Tour the labs for the programs you pick, meet instructors, and get admissions questions answered on the spot." },
    { id: "ev-lineday", cat: "community", title: "Lineworker Climbing Demonstration", date: "2026-12-15", start: "10:00", end: "14:00", loc: "Pole yard behind the Building Trades Center", img: "assets/img/linemen-truck.jpg", desc: "Second-year students climb, set crossarms, and run a bucket-truck rescue drill. Bleachers and hot cocoa provided." },
    { id: "ev-openhouse", cat: "visit", title: "Winter Open House", date: "2027-01-16", start: "09:00", end: "13:00", loc: "All campus, start at the Welcome Center", img: "assets/img/lab-cnc.jpg", featured: true, desc: "Every lab open and every instructor on hand. Apply on the spot with no fee and leave with an admission decision. Lunch is on us." },
    { id: "ev-applynight", cat: "admissions", title: "Apply Night", date: "2027-01-21", start: "16:00", end: "18:00", loc: "Student Commons, Room 120", img: "assets/img/cyber.jpg", desc: "Bring a laptop or use ours. Staff help you finish your application, FAFSA, and housing form in one visit." },
    { id: "ev-careerfair", cat: "career", title: "Spring Career Fair", date: "2027-02-04", start: "10:00", end: "14:00", loc: "Student Commons Gym", img: "assets/img/trades.jpg", desc: "More than 80 employers hiring for full-time jobs and paid internships. Dress for an interview and bring a resume." },
    { id: "ev-women", cat: "visit", title: "Women in Trades Day", date: "2027-02-13", start: "09:00", end: "12:00", loc: "Advanced Manufacturing Center", img: "assets/img/welding.jpg", desc: "Hands-on stations in welding, machining, HVAC, and diesel, led by women instructors and graduates." },
    { id: "ev-family", cat: "admissions", title: "Parent and Family Info Session", date: "2027-02-25", start: "18:00", end: "19:00", loc: "Online, link sent after you RSVP", img: "assets/img/nursing.jpg", desc: "One hour on costs, financial aid, housing, and how students get hired. Live questions at the end." },
    { id: "ev-rodeo", cat: "community", title: "Heavy Equipment Rodeo", date: "2027-03-06", start: "10:00", end: "14:00", loc: "Equipment yard behind the Transportation Center", img: "assets/img/hero-excavator.jpg", desc: "Student and alumni teams compete in precision digging and loader events. Free and open to families." },
    { id: "ev-movie", cat: "community", title: "Student Movie Night at The Ridge", date: "2027-03-18", start: "18:30", end: "21:00", loc: "The Ridge venue, Screen 1", img: "assets/img/venue-cinema.jpg", desc: "Free screening and popcorn for students with ID. Guests pay $5 at the door." }
  ];
  var DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function parts(e) { var d = e.date.split("-"); return { y: d[0], m: d[1], d: d[2], dow: DOW[new Date(+d[0], +d[1] - 1, +d[2]).getDay()] }; }
  function t12(t) { var h = +t.split(":")[0], m = t.split(":")[1]; return ((h + 11) % 12 + 1) + ":" + m + " " + (h < 12 ? "AM" : "PM"); }
  function mdY(e) { var p = parts(e); return p.m + "/" + p.d + "/" + p.y; }
  function whenLine(e) { return parts(e).dow + ", " + mdY(e) + ", " + t12(e.start) + " to " + t12(e.end); }

  /* .ics */
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function vevent(e) {
    var d = e.date.replace(/-/g, "");
    return ["BEGIN:VEVENT", "UID:" + e.id + "@ridgeline.example", "DTSTAMP:20261203T120000Z",
      "DTSTART:" + d + "T" + e.start.replace(":", "") + "00", "DTEND:" + d + "T" + e.end.replace(":", "") + "00",
      "SUMMARY:" + icsEsc(e.title + " (Ridgeline Technical College)"), "LOCATION:" + icsEsc(e.loc + ", 1400 Quarry Road, Cedar Bluff, IA"),
      "DESCRIPTION:" + icsEsc(e.desc), "END:VEVENT"].join("\r\n");
  }
  function download(name, events) {
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ridgeline Technical College//Events//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"].concat(events.map(vevent)).concat(["END:VCALENDAR"]).join("\r\n") + "\r\n";
    var url = URL.createObjectURL(new Blob([body], { type: "text/calendar;charset=utf-8" }));
    var a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast("Calendar file downloaded: " + name);
  }
  var toastEl = document.getElementById("toast"), tt;
  function toast(msg) { toastEl.querySelector("span").textContent = msg; toastEl.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toastEl.classList.remove("show"); }, 3200); }

  /* Featured */
  var F = EVENTS.find(function (e) { return e.featured; }), fp = parts(F);
  document.getElementById("featBody").innerHTML =
    '<p class="reveal" style="font-weight:700;color:var(--signal);font-size:15px">Featured event</p>' +
    '<p class="reveal big-date" style="font-size:clamp(3.6rem,7vw,6.4rem);font-weight:800;font-stretch:125%;letter-spacing:-.045em;line-height:.9;color:var(--signal);margin-top:14px">' + fp.m + '/' + fp.d + '</p>' +
    '<p class="reveal" style="font-family:var(--mono);color:#b9c2ca;margin-top:10px">' + fp.dow + ', ' + fp.y + '</p>' +
    '<h2 class="sec-title reveal" id="featTitle" style="margin-top:22px">' + F.title + '</h2>' +
    '<p class="lede reveal" style="margin-top:18px">' + F.desc + '</p>' +
    '<p class="reveal" style="margin-top:18px;color:#dfe5ea;display:grid;gap:6px"><span><i class="ph ph-clock" aria-hidden="true" style="color:var(--signal)"></i> ' + t12(F.start) + ' to ' + t12(F.end) + '</span><span><i class="ph ph-map-pin" aria-hidden="true" style="color:var(--signal)"></i> ' + F.loc + '</span></p>' +
    '<div class="btn-row reveal" style="margin-top:30px"><button class="btn btn-signal btn-lg" type="button" data-rsvp="' + F.id + '">RSVP</button><button class="btn btn-glass btn-lg" type="button" data-ics="' + F.id + '"><i class="ph ph-calendar-plus" aria-hidden="true"></i>Add to calendar</button></div>';

  /* Tiles */
  var grid = document.getElementById("evGrid");
  grid.innerHTML = EVENTS.filter(function (e) { return !e.featured; }).map(function (e, i) {
    var p = parts(e);
    return '<article class="evt reveal" id="' + e.id + '" data-cat="' + e.cat + '" style="--d:' + (i % 3) + '" aria-labelledby="' + e.id + '-t">' +
      '<div class="evt-img"><img src="' + e.img + '" alt="" loading="lazy"><span class="evt-cat">' + CAT1[e.cat] + '</span><span class="evt-date"><b>' + p.m + '/' + p.d + '</b><span>' + p.dow + ' ' + p.y + '</span></span></div>' +
      '<div class="evt-body"><h3 id="' + e.id + '-t">' + e.title + '</h3>' +
        '<p class="when"><span><i class="ph ph-clock" aria-hidden="true"></i>' + t12(e.start) + ' to ' + t12(e.end) + '</span><span><i class="ph ph-map-pin" aria-hidden="true"></i>' + e.loc + '</span></p>' +
        '<p class="desc">' + e.desc + '</p>' +
        '<div class="evt-actions"><button class="btn btn-outline btn-sm" type="button" data-ics="' + e.id + '" aria-label="Add ' + esc(e.title) + ' to calendar"><i class="ph ph-calendar-plus" aria-hidden="true"></i>Add to calendar</button><button class="btn btn-ink btn-sm" type="button" data-rsvp="' + e.id + '" aria-label="RSVP for ' + esc(e.title) + '">RSVP</button></div>' +
      '</div></article>';
  }).join("");

  /* Filters */
  var params = new URLSearchParams(location.search);
  var filterEl = document.getElementById("evFilter"), countEl = document.getElementById("evCount"), emptyEl = document.getElementById("evEmpty");
  var cur = CATS[params.get("type")] ? params.get("type") : "all";
  filterEl.innerHTML = '<button class="chip" type="button" data-f="all">All events</button>' + Object.keys(CATS).map(function (k) { return '<button class="chip" type="button" data-f="' + k + '">' + CATS[k] + '</button>'; }).join("");
  function apply(f) {
    cur = f; var n = 0;
    filterEl.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.f === f)); });
    grid.querySelectorAll(".evt").forEach(function (c) { var show = f === "all" || c.dataset.cat === f; c.hidden = !show; if (show) { n++; c.classList.add("in"); } });
    emptyEl.hidden = n > 0;
    countEl.textContent = "Showing " + n + " events";
  }
  filterEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) apply(b.dataset.f); });
  apply(cur);
  if (params.get("type") === "visit" && !location.hash) {
    // Arriving from a "Visit" button: jump to the visit listings
    setTimeout(function () { document.getElementById("listTitle").scrollIntoView({ block: "start" }); }, RTC.STATIC ? 0 : 400);
  }

  /* Downloads */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ics]"); if (!b) return;
    var ev = EVENTS.find(function (x) { return x.id === b.dataset.ics; });
    download(ev.id.replace("ev-", "ridgeline-") + ".ics", [ev]);
  });
  document.getElementById("subscribe").addEventListener("click", function () { download("ridgeline-events.ics", EVENTS); });

  /* RSVP dialog */
  var dlg = document.getElementById("rsvpDialog"), body = document.getElementById("rsvpBody"), opener = null;
  function openRSVP(id) {
    var tour = id === "tour", ev = tour ? null : EVENTS.find(function (x) { return x.id === id; });
    document.getElementById("rsvpTitle").textContent = tour ? "Book a weekday campus tour" : "RSVP: " + ev.title;
    document.getElementById("rsvpWhen").textContent = tour ? "Monday to Friday, 10:00 AM or 2:00 PM" : whenLine(ev);
    body.innerHTML = '<form id="rsvpForm" novalidate>' +
      '<div class="grid-2"><div class="field"><label for="rvFirst">First name</label><input id="rvFirst" required autocomplete="given-name"><p class="err">Enter your first name.</p></div>' +
      '<div class="field"><label for="rvLast">Last name</label><input id="rvLast" required autocomplete="family-name"><p class="err">Enter your last name.</p></div></div>' +
      '<div class="field"><label for="rvEmail">Email</label><input id="rvEmail" type="email" required autocomplete="email"><p class="err">Enter an email address like name@example.com.</p></div>' +
      (tour ? '<div class="grid-2"><div class="field"><label for="rvDate">Tour date</label><input id="rvDate" type="date" min="2026-12-04" required><p class="err">Choose a weekday date.</p></div><div class="field"><label for="rvTime">Tour time</label><select id="rvTime"><option>10:00 AM</option><option>2:00 PM</option></select></div></div>' : "") +
      '<div class="grid-2"><div class="field"><label for="rvGuests">People coming, including you</label><select id="rvGuests"><option>1</option><option>2</option><option>3</option><option>4</option><option>5 or more</option></select></div>' +
      '<div class="field"><label for="rvProg">Program of interest <span class="muted">(optional)</span></label><select id="rvProg"><option value="">Not sure yet</option>' + RTC.programOptions() + '</select></div></div>' +
      '<div class="field"><label for="rvNeeds">Accessibility needs <span class="muted">(optional)</span></label><textarea id="rvNeeds" placeholder="For example: wheelchair route, ASL interpreter, or large print"></textarea></div>' +
      '<button class="btn btn-signal btn-lg" type="submit">' + (tour ? "Book my tour" : "Save my spot") + '</button></form>';
    dlg.showModal();
    body.querySelector("form").addEventListener("submit", function (e2) {
      e2.preventDefault();
      if (!RTC.validate(this)) return;
      var name = document.getElementById("rvFirst").value.trim();
      body.innerHTML = '<div class="success" role="status" tabindex="-1"><i class="ph-fill ph-check-circle" aria-hidden="true"></i><h3>You are on the list, ' + esc(name) + '.</h3><p>A confirmation with parking directions is on its way to your inbox. This is a demo form; nothing was sent.</p>' +
        (ev ? '<div class="btn-row" style="margin-top:18px"><button class="btn btn-ink" type="button" data-ics="' + ev.id + '"><i class="ph ph-calendar-plus" aria-hidden="true"></i>Add to calendar</button><a class="btn btn-outline" href="campus-map.html">Open the campus map</a></div>' : '<div class="btn-row" style="margin-top:18px"><a class="btn btn-ink" href="campus-map.html?b=welcome">Find the Welcome Center</a></div>') + '</div>';
      body.querySelector(".success").focus();
    });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-rsvp]"); if (!b) return; opener = b; openRSVP(b.dataset.rsvp); });
  document.getElementById("rsvpClose").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { if (opener) opener.focus(); });
})();
