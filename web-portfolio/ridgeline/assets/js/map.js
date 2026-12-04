/* Campus map: simplified SVG (8 buildings + 2 lots), keyboard selection, program lookup */
(function () {
  "use strict";
  var RTC = window.RTC, esc = RTC.esc;
  /* type: "acad" (academic) or "svc" (student services). r = [x, y, w, h] in a 1000 x 620 viewBox. */
  var B = [
    { id: "health", type: "acad", name: "Health Sciences", full: "Health Sciences Building", r: [130, 115, 200, 100], img: "assets/img/nursing.jpg", hours: "Mon to Thu, 7 AM to 9 PM", park: "Lot A", svc: ["Eight-bed simulation hospital", "Clinical skills lab"] },
    { id: "tech", type: "acad", name: "Technology Hall", full: "Technology Hall", r: [400, 115, 200, 100], img: "assets/img/cyber.jpg", hours: "Mon to Fri, 7 AM to 10 PM", park: "Lot A", svc: ["Cyber range and server room", "CAD studio", "Library and Tutoring Center"] },
    { id: "mfg", type: "acad", name: "Manufacturing Center", full: "Manufacturing Center", r: [670, 115, 200, 100], img: "assets/img/lab-cnc.jpg", hours: "Mon to Thu, 7 AM to 9 PM", park: "Lot B", svc: ["CNC lab with 22 mills and lathes", "40-booth welding lab", "Robotics cell"] },
    { id: "commons", type: "svc", name: "Student Commons", full: "Student Commons", r: [130, 265, 200, 100], img: "assets/img/cyber-lab.jpg", hours: "Mon to Fri, 7 AM to 9 PM", park: "Lot A", svc: ["Financial aid, registrar, and housing office", "Career Services", "Bookstore, dining, and gym"] },
    { id: "transport", type: "acad", name: "Transportation Center", full: "Transportation Center", r: [400, 265, 200, 100], img: "assets/img/diesel.jpg", hours: "Mon to Thu, 6:30 AM to 4 PM", park: "Lot B", svc: ["24-bay diesel shop and 20-bay auto shop", "Aviation hangar wing", "CDL range and equipment yard out back"] },
    { id: "trades", type: "acad", name: "Building Trades", full: "Building Trades Center", r: [670, 265, 200, 100], img: "assets/img/trades.jpg", hours: "Mon to Thu, 7 AM to 4 PM", park: "Lot B", svc: ["HVAC and electrical labs", "Power plant control room simulator", "Lineworker pole yard out back"] },
    { id: "welcome", type: "svc", name: "Welcome Center", full: "Welcome Center", r: [130, 415, 200, 80], img: "assets/img/campus.jpg", hours: "Mon to Fri, 8 AM to 5 PM, plus Saturday Visit Days", park: "Lot A, next door", svc: ["Admissions office", "Campus tours at 10:00 AM and 2:00 PM"] },
    { id: "venue", type: "svc", name: "The Ridge", full: "The Ridge", r: [670, 415, 200, 80], img: "assets/img/venue-range.jpg", hours: "Daily, 11 AM to 10 PM", park: "Lot B", svc: ["Cinema, driving range, and golf simulators", "Grill"], link: ["Book at The Ridge", "venue.html"] }
  ];
  var LOTS = [{ name: "Lot A", sub: "Visitors", r: [370, 415, 105, 80] }, { name: "Lot B", sub: "", r: [525, 415, 105, 80] }];
  var byId = {}; B.forEach(function (b) { byId[b.id] = b; b.programs = RTC.PROGRAMS.filter(function (p) { return p.bldg === b.id; }); });

  /* ---- SVG ---- */
  var FONT = "Figtree, system-ui, sans-serif";
  var svg = '<svg viewBox="0 0 1000 620" role="group" aria-label="Campus map. Press Tab to move between buildings and Enter to select one." xmlns="http://www.w3.org/2000/svg">' +
    '<rect width="1000" height="620" fill="#f1f4f1"/>' +
    // one road loop + entrance road
    '<rect x="70" y="60" width="860" height="480" rx="48" fill="none" stroke="#d6dbdf" stroke-width="26"/>' +
    '<rect x="487" y="540" width="26" height="80" fill="#d6dbdf"/>' +
    '<g aria-hidden="true"><path d="M500 566 l-12 16 h24 z" fill="#12171d"/><text x="526" y="590" font-family="' + FONT + '" font-size="18" font-weight="700" fill="#12171d">Main entrance</text></g>';
  LOTS.forEach(function (l) {
    var r = l.r, cx = r[0] + r[2] / 2;
    svg += '<g aria-hidden="true"><rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="10" fill="#d9dde1"/>' +
      '<text x="' + cx + '" y="' + (r[1] + r[3] / 2 + (l.sub ? 0 : 7)) + '" text-anchor="middle" font-family="' + FONT + '" font-size="19" font-weight="800" fill="#26313c">' + l.name + '</text>' +
      (l.sub ? '<text x="' + cx + '" y="' + (r[1] + r[3] / 2 + 20) + '" text-anchor="middle" font-family="' + FONT + '" font-size="14" fill="#3a4651">' + l.sub + '</text>' : "") + '</g>';
  });
  B.forEach(function (b) {
    var r = b.r, words = b.name.split(" "), lines = words.length > 1 ? [words.slice(0, -1).join(" "), words[words.length - 1]] : [b.name];
    if (b.name === "The Ridge") lines = ["The Ridge"];
    var cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2 - (lines.length - 1) * 12 + 7;
    svg += '<g class="bldg ' + b.type + '" id="b-' + b.id + '" data-id="' + b.id + '" tabindex="0" role="button" aria-pressed="false" aria-label="' + esc(b.full) + (b.programs.length ? ", " + b.programs.length + " programs" : "") + '">' +
      '<rect class="shape" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="12"/>' +
      '<text class="lbl" text-anchor="middle">' + lines.map(function (l, j) { return '<tspan x="' + cx + '" y="' + (cy + j * 24) + '">' + esc(l) + '</tspan>'; }).join("") + '</text></g>';
  });
  svg += '</svg>';
  document.getElementById("mapFrame").innerHTML = svg;

  /* ---- Side panel ---- */
  var panel = document.getElementById("mapPanel");
  function show(id) {
    var b = byId[id]; if (!b) return;
    document.querySelectorAll(".bldg").forEach(function (g) { var on = g.dataset.id === id; g.classList.toggle("sel", on); g.setAttribute("aria-pressed", String(on)); });
    panel.innerHTML = '<img src="' + b.img + '" alt="" loading="lazy">' +
      '<div class="mp-body"><h2>' + esc(b.full) + '</h2>' +
      (b.programs.length ? '<div class="mp-sec"><h3>Programs here</h3><p class="mp-progs">' + b.programs.map(function (p) { var n = p.name.split(" (")[0]; return '<a href="programs.html?q=' + encodeURIComponent(n) + '">' + esc(n) + '</a>'; }).join(", ") + '</p></div>' : "") +
      '<div class="mp-sec"><h3>Inside</h3><ul>' + b.svc.map(function (s) { return '<li><i class="ph-bold ph-check" aria-hidden="true"></i>' + esc(s) + '</li>'; }).join("") + '</ul></div>' +
      '<dl class="mp-meta"><div><dt>Hours</dt><dd>' + esc(b.hours) + '</dd></div><div><dt>Parking</dt><dd>' + esc(b.park) + '</dd></div></dl>' +
      '<div class="btn-row">' + (b.link ? '<a class="btn btn-signal btn-sm" href="' + b.link[1] + '">' + b.link[0] + '</a>' : '<a class="btn btn-signal btn-sm" href="events.html?type=visit">Tour this building</a>') + '</div>' +
      '</div>';
    var url = new URL(location.href); url.searchParams.set("b", id); history.replaceState(null, "", url);
  }

  /* ---- Interactions ---- */
  var frame = document.getElementById("mapFrame");
  frame.addEventListener("click", function (e) { var g = e.target.closest(".bldg"); if (g) show(g.dataset.id); });
  frame.addEventListener("keydown", function (e) {
    var g = e.target.closest(".bldg"); if (!g) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(g.dataset.id); }
  });
  var find = document.getElementById("progFind");
  find.insertAdjacentHTML("beforeend", RTC.programOptions());
  find.addEventListener("change", function () {
    var p = RTC.PROGRAMS.find(function (x) { return x.id === find.value; });
    if (p && byId[p.bldg]) show(p.bldg);
  });

  var start = new URLSearchParams(location.search).get("b");
  show(start && byId[start] ? start : "welcome");
})();
