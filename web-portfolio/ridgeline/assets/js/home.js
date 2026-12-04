/* Homepage: hero slideshow, audience switcher, social wall */
(function () {
  "use strict";
  var RTC = window.RTC;
  var params = new URLSearchParams(location.search);

  /* ---------- Hero slideshow ---------- */
  var hero = document.getElementById("hero");
  var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
  var dots = document.getElementById("heroDots"), cap = document.getElementById("heroCap"), pauseBtn = document.getElementById("heroPause");
  var idx = 0, timer = null, playing = !(RTC.STATIC || RTC.REDUCED), visible = true;
  slides.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", "Photo " + (i + 1) + " of " + slides.length + ": " + s.getAttribute("data-title"));
    b.innerHTML = "<span></span>";
    b.addEventListener("click", function () { go(i); restart(); });
    dots.appendChild(b);
  });
  function go(i) {
    idx = (i + slides.length) % slides.length;
    slides.forEach(function (s, j) {
      s.classList.toggle("active", j === idx);
      var img = s.querySelector("img");
      if (j === idx) { img.style.animation = "none"; void img.offsetWidth; img.style.animation = ""; }
    });
    Array.prototype.forEach.call(dots.children, function (d, j) {
      d.setAttribute("aria-current", String(j === idx));
      var sp = d.querySelector("span"); sp.style.display = "none"; void sp.offsetWidth; sp.style.display = "";
    });
    cap.innerHTML = "<b>" + slides[idx].getAttribute("data-title") + "</b>" + slides[idx].getAttribute("data-where");
  }
  function restart() { clearInterval(timer); if (playing && visible && !document.hidden) timer = setInterval(function () { go(idx + 1); }, 7000); }
  function setPlaying(p) {
    playing = p;
    hero.classList.toggle("paused", !p);
    pauseBtn.setAttribute("aria-label", p ? "Pause slideshow" : "Play slideshow");
    pauseBtn.innerHTML = p ? '<i class="ph-fill ph-pause" aria-hidden="true"></i>' : '<i class="ph-fill ph-play" aria-hidden="true"></i>';
    restart();
  }
  pauseBtn.addEventListener("click", function () { setPlaying(!playing); });
  new IntersectionObserver(function (en) { visible = en[0].isIntersecting; restart(); }).observe(hero);
  document.addEventListener("visibilitychange", restart);
  go(0); setPlaying(playing);

  /* ---------- Audience switcher ---------- */
  var AUD = {
    prospective: {
      links: [
        ["ph-compass", "Find a program", "Filter 20 programs by area and length", "programs.html"],
        ["ph-pencil-simple-line", "Apply in 15 minutes", "Free application, no essay", "apply.html"],
        ["ph-currency-dollar", "Costs and aid", "Tuition, tools, and scholarships", "apply.html#costs"],
        ["ph-map-pin", "Visit campus", "Weekday tours and Visit Days", "events.html?type=visit"],
        ["ph-map-trifold", "Campus map", "See where each program trains", "campus-map.html"],
        ["ph-chat-circle-dots", "Ask a question", "Instant answers from admissions", "#ask"]
      ],
      feature: { img: "assets/img/campus.jpg", kicker: "Saturday, 01/16/2027", title: "Winter Open House", text: "Tour every lab, meet instructors, and apply on the spot. Lunch is on us.", cta: "Save my spot", href: "events.html#ev-openhouse" }
    },
    current: {
      links: [
        ["ph-identification-card", "Student portal", "Grades, schedule, and bills", "#audience"],
        ["ph-calendar-check", "Register for spring", "Opens 12/07/2026", "#audience"],
        ["ph-books", "Tutoring and library", "Technology Hall, first floor", "campus-map.html?b=tech"],
        ["ph-briefcase", "Career Services", "Resumes, interviews, job board", "campus-map.html?b=commons"],
        ["ph-calendar-dots", "Campus events", "Career fairs and student life", "events.html"],
        ["ph-film-strip", "The Ridge venue", "Student pricing on movies and bays", "venue.html"]
      ],
      feature: { img: "assets/img/cyber-lab.jpg", kicker: "Thursday, 02/04/2027", title: "Spring Career Fair", text: "More than 80 employers hiring for full-time jobs and paid internships. Bring a resume.", cta: "See the event", href: "events.html#ev-careerfair" }
    },
    parents: {
      links: [
        ["ph-currency-dollar", "Costs and aid", "What a year at Ridgeline costs", "apply.html#costs"],
        ["ph-house-line", "Housing", "Two residence halls on campus", "campus-map.html?b=commons"],
        ["ph-shield-check", "Campus safety", "24/7 security and alerts", "#audience"],
        ["ph-map-trifold", "Campus map", "Buildings, labs, and parking", "campus-map.html"],
        ["ph-users-three", "Family info session", "Online, 02/25/2027", "events.html#ev-family"],
        ["ph-chat-circle-dots", "Ask a question", "Instant answers from admissions", "#ask"]
      ],
      feature: { img: "assets/img/nursing.jpg", kicker: "Online, 02/25/2027", title: "Parent and Family Info Session", text: "One hour on costs, financial aid, housing, and how students get hired. Bring your questions.", cta: "Register", href: "events.html#ev-family" }
    },
    alumni: {
      links: [
        ["ph-user-circle", "Update your info", "Stay on the alumni list", "#audience"],
        ["ph-file-text", "Request a transcript", "Official and unofficial copies", "#audience"],
        ["ph-handshake", "Mentor a student", "One hour a month", "#audience"],
        ["ph-calendar-dots", "Alumni events", "Come back to campus", "events.html"],
        ["ph-film-strip", "The Ridge venue", "Alumni pricing on bays and movies", "venue.html"],
        ["ph-hand-heart", "Give back", "Fund tools and scholarships", "#give-dialog"]
      ],
      feature: { img: "assets/img/hero-excavator.jpg", kicker: "Saturday, 03/06/2027", title: "Heavy Equipment Rodeo", text: "Alumni teams compete against current students on the range. Families welcome.", cta: "See the event", href: "events.html#ev-rodeo" }
    },
    employers: {
      links: [
        ["ph-megaphone", "Post a job", "Free for regional employers", "#audience"],
        ["ph-storefront", "Career fair tables", "Two fairs a year", "events.html#ev-careerfair"],
        ["ph-graduation-cap", "Sponsor a student", "Grow your own technicians", "#audience"],
        ["ph-chalkboard-teacher", "Custom training", "Upskill your current team", "#audience"],
        ["ph-users-four", "Advisory committees", "Shape what we teach", "#audience"],
        ["ph-wrench", "Donate equipment", "Tax-deductible gifts in kind", "#give-dialog"]
      ],
      feature: { img: "assets/img/lab-cnc.jpg", kicker: "More than 300 employer partners", title: "Hire Ridgeline graduates", text: "Post openings for free, meet students at two career fairs, and sponsor students in your field.", cta: "Book a career fair table", href: "events.html#ev-careerfair" }
    }
  };
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".aud-tab"));
  var panels = document.getElementById("audPanels"), media = document.getElementById("audMedia");
  panels.innerHTML = Object.keys(AUD).map(function (k) {
    return '<div class="aud-panel" role="tabpanel" id="panel-' + k + '" aria-labelledby="tab-' + k + '" hidden><ul class="aud-links">' + AUD[k].links.map(function (l) {
      var attrs = l[3] === "#ask" ? 'href="#" data-open="ask"' : (l[3] === "#give-dialog" ? 'href="#" data-open="give"' : 'href="' + l[3] + '"');
      return '<li><a ' + attrs + '><span>' + l[1] + '<small>' + l[2] + '</small></span><i class="ph-bold ph-arrow-right" aria-hidden="true"></i></a></li>';
    }).join("") + '</ul></div>';
  }).join("");
  media.innerHTML = Object.keys(AUD).map(function (k) { return '<img src="' + AUD[k].feature.img + '" alt="" data-aud="' + k + '">'; }).join("") +
    Object.keys(AUD).map(function (k) { var f = AUD[k].feature; return '<a class="aud-card" data-aud="' + k + '" href="' + f.href + '" hidden><p class="k">' + f.kicker + '</p><h3>' + f.title + '</h3><p>' + f.text + '</p><span class="btn btn-signal btn-sm">' + f.cta + ' <i class="ph-bold ph-arrow-right" aria-hidden="true"></i></span></a>'; }).join("");
  function store(k) { try { localStorage.setItem("rtc-aud", k); } catch (e) { /* storage blocked */ } }
  function stored() { try { return localStorage.getItem("rtc-aud"); } catch (e) { return null; } }
  function select(k, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-aud") === k;
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      if (on && focus) t.focus();
    });
    media.querySelectorAll("img").forEach(function (im) { im.classList.toggle("on", im.getAttribute("data-aud") === k); });
    media.querySelectorAll(".aud-card").forEach(function (c) { c.hidden = c.getAttribute("data-aud") !== k; });
    store(k);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t.getAttribute("data-aud")); });
    t.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(tabs[n].getAttribute("data-aud"), true); }
    });
  });
  var start = params.get("aud") || stored() || "prospective";
  if (!AUD[start]) start = "prospective";
  select(start);

  /* ---------- Social wall (photo bento) ---------- */
  var POSTS = [
    { t: "instagram", size: "big", img: "assets/img/welding.jpg", alt: "A welding student in a helmet works at a booth as sparks fly", text: "First week in the welding lab. Forty booths, forty new welders.", meta: "Instagram, 11/30/2026, 412 likes" },
    { t: "announce", size: "", tone: "", title: "FAFSA help night is 12/09/2026", text: "Bring last year's tax information. Staff help with every question.", link: ["See the event", "events.html#ev-fafsa"] },
    { t: "instagram", size: "tall", img: "assets/img/diesel.jpg", alt: "A diesel student works on an engine", text: "Second-year Diesel Technology, engine teardown week.", meta: "Instagram, 11/22/2026, 236 likes" },
    { t: "instagram", size: "", img: "assets/img/machining.jpg", alt: "A cutting tool shapes a steel rod on a lathe", text: "Holding one thousandth of an inch.", meta: "Instagram, 11/20/2026" },
    { t: "youtube", size: "wide", img: "assets/img/linemen-truck.jpg", alt: "Video: lineworker students in bucket trucks at the top of a pole", text: "First climb: lineworker students go up the pole in week two. (3:42)", meta: "YouTube, 11/26/2026, 2.1K views" },
    { t: "facebook", size: "", tone: "dark", title: "Career fair tables are open", text: "Spring Career Fair is 02/04/2027. Advisory partners attend free.", link: ["Reserve a table", "events.html#ev-careerfair"], note: true },
    { t: "instagram", size: "", img: "assets/img/nursing.jpg", alt: "Nursing students practice care on a simulation manikin", text: "Simulation lab before clinical rotations.", meta: "Instagram, 11/17/2026" },
    { t: "youtube", size: "wide", img: "assets/img/aviation.jpg", alt: "Video: a student inspects the underside of an aircraft wing", text: "Inside the Aviation Hangar with second-year students. (2:15)", meta: "YouTube, 11/12/2026, 1.4K views" },
    { t: "facebook", size: "", img: "assets/img/story-electrician.jpg", alt: "An electrical student tests a panel with a meter", text: "Electrical Technology students test their first commercial panel.", meta: "Facebook, 11/10/2026, 188 reactions" },
    { t: "announce", size: "", tone: "dark", title: "The Ridge winter hours start 12/05/2026", text: "Heated bays open until 10 PM.", link: ["Book a bay", "venue.html"] }
  ];
  var ICON = { instagram: "ph-instagram-logo", facebook: "ph-facebook-logo", youtube: "ph-youtube-logo", announce: "ph-megaphone-simple" };
  var NAME = { instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", announce: "Announcement" };
  var wall = document.getElementById("wall");
  wall.innerHTML = POSTS.map(function (p, i) {
    var cls = "sp reveal" + (p.size ? " " + p.size : "");
    if (!p.img) {
      return '<a class="' + cls + ' note' + (p.tone ? " " + p.tone : "") + '" data-t="' + p.t + '" href="' + p.link[1] + '" style="--d:' + (i % 4) + '"><p class="k"><i class="ph ' + ICON[p.t] + '" aria-hidden="true"></i>' + NAME[p.t] + '</p><div><h3>' + p.title + '</h3><p style="margin-top:8px">' + p.text + '</p></div><span class="go">' + p.link[0] + ' <i class="ph-bold ph-arrow-right" aria-hidden="true"></i></span></a>';
    }
    return '<a class="' + cls + ' photo" data-t="' + p.t + '" href="#social" style="--d:' + (i % 4) + '"><img src="' + p.img + '" alt="' + p.alt + '" loading="lazy">' +
      '<span class="plat" aria-hidden="true"><i class="ph ' + ICON[p.t] + '"></i></span>' +
      (p.t === "youtube" ? '<span class="play" aria-hidden="true"><span><i class="ph-fill ph-play"></i></span></span>' : "") +
      '<span class="cap">' + p.text + '<small>' + p.meta + '</small></span></a>';
  }).join("");
  if (!document.documentElement.classList.contains("anim")) wall.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.05 });
    wall.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  }
  var filter = document.getElementById("wallFilter"), count = document.getElementById("wallCount");
  filter.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var f = b.getAttribute("data-f");
    filter.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    var n = 0;
    wall.querySelectorAll(".sp").forEach(function (p) { var show = f === "all" || p.getAttribute("data-t") === f; p.hidden = !show; if (show) { n++; p.classList.add("in"); } });
    count.textContent = "Showing " + n + " posts";
  });

  /* ---------- Labs scroller ---------- */
  var track = document.getElementById("labsTrack"), prev = document.getElementById("labsPrev"), nxt = document.getElementById("labsNext");
  function step() { var c = track.querySelector(".lab"); return c ? c.getBoundingClientRect().width + 18 : 400; }
  function edges() { prev.disabled = track.scrollLeft < 8; nxt.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8; }
  prev.addEventListener("click", function () { track.scrollBy({ left: -step() * 2, behavior: RTC.REDUCED ? "auto" : "smooth" }); });
  nxt.addEventListener("click", function () { track.scrollBy({ left: step() * 2, behavior: RTC.REDUCED ? "auto" : "smooth" }); });
  track.addEventListener("scroll", function () { window.requestAnimationFrame(edges); }, { passive: true });
  edges();
})();
