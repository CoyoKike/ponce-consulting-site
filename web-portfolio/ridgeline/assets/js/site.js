/* Ridgeline Technical College: shared chrome + interactions (fictional sample site) */
(function () {
  "use strict";

  var params = new URLSearchParams(location.search);
  var STATIC = params.get("static") === "1";
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  if (!STATIC && !REDUCED) root.classList.add("anim");
  if (STATIC) root.classList.add("static");

  /* ---------- Shared data ---------- */
  var AREAS = [
    { id: "energy", name: "Energy & Utilities", img: "assets/img/hero-lineworkers.jpg" },
    { id: "transport", name: "Transportation", img: "assets/img/diesel.jpg" },
    { id: "mfg", name: "Manufacturing & Welding", img: "assets/img/machining.jpg" },
    { id: "health", name: "Health Sciences", img: "assets/img/nursing.jpg" },
    { id: "construction", name: "Construction & Building Trades", img: "assets/img/trades.jpg" },
    { id: "it", name: "Information Technology", img: "assets/img/cyber.jpg" }
  ];
  var PROGRAMS = [
    { id: "lineworker", name: "Electrical Distribution Systems (Lineworker)", area: "energy", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "trades", img: "assets/img/hero-lineworkers.jpg", seats: "Limited seats", jobs: "Apprentice lineworker, line technician, meter technician", desc: "Climb, set poles, and build overhead and underground lines in the pole yard behind the Building Trades Center." },
    { id: "powerplant", name: "Power Plant Technology", area: "energy", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "trades", img: "assets/img/lab-cnc.jpg", jobs: "Plant operator, auxiliary operator, control room technician", desc: "Run boilers, turbines, and control systems in a full-scale control room simulator." },
    { id: "solar", name: "Solar & Wind Technician", area: "energy", cred: "Certificate", len: "1 year", starts: "Fall, Spring", bldg: "trades", img: "assets/img/trades.jpg", jobs: "Solar installer, wind technician, battery storage technician", desc: "Install and service solar arrays, inverters, and battery storage on the campus test yard." },
    { id: "diesel", name: "Diesel Technology", area: "transport", cred: "AAS degree", len: "2 years", starts: "Fall, Spring", bldg: "transport", img: "assets/img/diesel.jpg", jobs: "Diesel technician, fleet mechanic, ag equipment technician", desc: "Rebuild engines, diagnose electronic controls, and service hydraulics on trucks and farm equipment." },
    { id: "auto", name: "Automotive Technology", area: "transport", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "transport", img: "assets/img/diesel.jpg", jobs: "Automotive technician, service writer, EV technician", desc: "Train on current vehicles, including hybrid and electric drive systems, in a 20-bay shop." },
    { id: "aviation", name: "Aviation Maintenance Technology", area: "transport", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "transport", img: "assets/img/aviation.jpg", seats: "Limited seats", jobs: "Airframe and powerplant mechanic, avionics technician", desc: "Prepare for FAA airframe and powerplant certification in the hangar wing of the Transportation Center." },
    { id: "cdl", name: "Commercial Driver's License (CDL-A)", area: "transport", cred: "Short-term training", len: "Under 1 year", starts: "Monthly", bldg: "transport", img: "assets/img/hero-excavator.jpg", jobs: "Regional driver, local delivery driver, equipment hauler", desc: "A four-week course with range and road time that prepares you for the CDL-A skills test." },
    { id: "machining", name: "Precision Machining", area: "mfg", cred: "AAS degree", len: "2 years", starts: "Fall, Spring", bldg: "mfg", img: "assets/img/machining.jpg", jobs: "CNC machinist, CNC programmer, quality inspector", desc: "Program and run CNC mills and lathes, read blueprints, and hold tolerances to a thousandth of an inch." },
    { id: "welding", name: "Welding Technology", area: "mfg", cred: "Certificate", len: "1 year", starts: "Fall, Spring", bldg: "mfg", img: "assets/img/welding.jpg", jobs: "Structural welder, pipe welder, fabricator", desc: "Weld in a 40-booth lab and test for American Welding Society certifications before you graduate." },
    { id: "mechatronics", name: "Industrial Maintenance & Mechatronics", area: "mfg", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "mfg", img: "assets/img/lab-cnc.jpg", jobs: "Maintenance technician, automation technician, robotics technician", desc: "Troubleshoot PLCs, robots, motors, and pneumatics on the same equipment used in local plants." },
    { id: "pn", name: "Practical Nursing (PN)", area: "health", cred: "Certificate", len: "1 year", starts: "Fall", bldg: "health", img: "assets/img/nursing.jpg", seats: "Limited seats", jobs: "Licensed practical nurse in clinics, long-term care, and hospitals", desc: "Twelve months of classroom, simulation lab, and clinical rotations that prepare you for the NCLEX-PN." },
    { id: "pta", name: "Physical Therapist Assistant", area: "health", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "health", img: "assets/img/nursing.jpg", jobs: "Physical therapist assistant in clinics, schools, and rehab centers", desc: "Learn therapeutic exercise and patient care with clinical placements across the region." },
    { id: "ma", name: "Medical Assistant", area: "health", cred: "Certificate", len: "Under 1 year", starts: "Fall, Spring", bldg: "health", img: "assets/img/nursing.jpg", jobs: "Medical assistant, phlebotomist, clinic coordinator", desc: "Nine months of clinical and front-office skills, including a supervised clinic externship." },
    { id: "hvac", name: "HVAC & Refrigeration", area: "construction", cred: "Certificate", len: "1 year", starts: "Fall, Spring", bldg: "trades", img: "assets/img/trades.jpg", jobs: "HVAC technician, refrigeration technician, installer", desc: "Install and service furnaces, heat pumps, and commercial refrigeration. Earn EPA 608 certification." },
    { id: "electrical", name: "Electrical Technology", area: "construction", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "trades", img: "assets/img/trades.jpg", jobs: "Electrician apprentice, controls technician, estimator", desc: "Wire residential and commercial projects to code, from service entrance to motor controls." },
    { id: "heavyops", name: "Heavy Equipment Operations", area: "construction", cred: "Certificate", len: "Under 1 year", starts: "Spring", bldg: "transport", img: "assets/img/hero-excavator.jpg", jobs: "Equipment operator, grade checker, site laborer", desc: "Ten months of seat time on excavators, dozers, and loaders on an 80-acre dig site." },
    { id: "heavytech", name: "Heavy Equipment Technology", area: "construction", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "transport", img: "assets/img/hero-excavator.jpg", jobs: "Heavy equipment technician, field service technician", desc: "Service and repair construction and mining equipment with dealer-sponsored training." },
    { id: "cyber", name: "Cybersecurity", area: "it", cred: "AAS degree", len: "2 years", starts: "Fall, Spring", bldg: "tech", img: "assets/img/cyber.jpg", jobs: "Security analyst, SOC technician, IT support specialist", desc: "Defend real networks in a closed cyber range and prepare for CompTIA Security+." },
    { id: "networking", name: "Networking & Systems Administration", area: "it", cred: "AAS degree", len: "2 years", starts: "Fall", bldg: "tech", img: "assets/img/cyber.jpg", jobs: "Network technician, systems administrator, help desk lead", desc: "Build and manage switches, routers, servers, and cloud services in a working server room." },
    { id: "cad", name: "Drafting & Design (CAD)", area: "it", cred: "Certificate", len: "1 year", starts: "Fall", bldg: "tech", img: "assets/img/lab-cnc.jpg", jobs: "CAD drafter, design technician", desc: "Produce 2D drawings and 3D models for manufacturing and construction with industry software." }
  ];
  var FAQS = [
    { q: "How much is tuition?", k: "cost tuition price money credit hour expensive afford", a: "Tuition for 2026-27 is $162 per credit hour in-district and $214 out-of-district. Most full-time students take 15 credit hours a semester. See <a href=\"apply.html#costs\">costs and aid</a>." },
    { q: "Is there an application fee?", k: "application fee free cost apply", a: "No. Applying to Ridgeline is free and takes about 15 minutes. <a href=\"apply.html\">Start your application</a>." },
    { q: "When is the application deadline?", k: "deadline date when due late apply", a: "Most programs accept students until classes are full. Electrical Distribution Systems, Aviation Maintenance, and Practical Nursing have limited seats and a priority deadline of 03/01/2027 for fall." },
    { q: "How do I apply for financial aid?", k: "financial aid fafsa grant pell pay money help", a: "File the FAFSA at studentaid.gov and list Ridgeline's school code, 009999. Our financial aid office runs free FAFSA help sessions. See <a href=\"events.html\">events</a>." },
    { q: "Do you offer scholarships?", k: "scholarship scholarships foundation award money", a: "Yes. The Ridgeline Foundation awards about 400 scholarships a year, including tool scholarships. One application on the student portal puts you in the running for all of them." },
    { q: "Is there on-campus housing?", k: "housing dorm dorms residence hall live room roommate", a: "Yes. North Hall and South Hall house about 600 students in two-person rooms. You can apply for housing once you are accepted." },
    { q: "Do I need to buy my own tools?", k: "tools tool kit buy equipment supplies", a: "Many programs require a tool kit, bought through the college at a discount. Costs range from about $600 for Welding to $2,400 for Diesel. Financial aid can often cover tools." },
    { q: "Can I visit campus?", k: "visit tour tours campus see open house", a: "Yes. Tours leave the Welcome Center every weekday at 10:00 AM and 2:00 PM, and we hold Saturday Visit Days. <a href=\"events.html?type=visit\">Pick a date</a>." },
    { q: "Will my credits transfer?", k: "transfer credit credits transcript college", a: "Ridgeline accepts transfer credit from accredited colleges. Send your transcripts to admissions and the registrar will review them within two weeks." },
    { q: "Do you help graduates find jobs?", k: "job jobs career placement employer work hire hiring", a: "Yes. Career Services runs two career fairs a year, posts openings from more than 300 employer partners, and helps with resumes and interviews." },
    { q: "Can high school students take classes?", k: "high school dual credit enrollment junior senior", a: "Yes. Juniors and seniors can earn college credit through dual credit and dual enrollment. Ask your school counselor or request info from admissions." },
    { q: "Do you accept veterans benefits?", k: "veteran veterans military gi bill benefits", a: "Yes. Ridgeline is approved for GI Bill benefits. Veterans Services is in the Student Commons, Room 114." },
    { q: "What are class times?", k: "schedule class classes time times hours day evening night", a: "Most programs meet Monday through Thursday, 7:30 AM to 3:30 PM, with Friday open lab. Some programs offer evening sections." },
    { q: "Where are the labs and buildings?", k: "where map building buildings lab labs find parking directions", a: "Use the <a href=\"campus-map.html\">interactive campus map</a> to find any program's building, lab, and the closest parking." },
    { q: "Do I need the ACT or SAT?", k: "act sat test placement score exam", a: "No. Ridgeline does not require the ACT or SAT. Some programs use a free placement test or your high school GPA to place you in math and English." }
  ];
  window.RTC = { AREAS: AREAS, PROGRAMS: PROGRAMS, FAQS: FAQS, STATIC: STATIC, REDUCED: REDUCED, areaName: function (id) { var a = AREAS.find(function (x) { return x.id === id; }); return a ? a.name : id; } };

  var MARK = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><rect width="48" height="48" rx="10" fill="#ff6b1a"/><path d="M7 32 L17 20 L23 26 L32 13 L41 25" fill="none" stroke="#12171d" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 38 H40" stroke="#12171d" stroke-width="3.5" stroke-linecap="round"/></svg>';
  window.RTC.MARK = MARK;
  var LOGO = '<a class="logo" href="index.html" aria-label="Ridgeline Technical College, home">' + MARK + '<span class="logo-word" aria-hidden="true"><b>Ridgeline</b><span>Technical College</span></span></a>';

  var AUD = [["prospective", "Prospective students"], ["current", "Current students"], ["parents", "Parents & families"], ["alumni", "Alumni"], ["employers", "Employers"]];

  function areaLinks() {
    return AREAS.map(function (a) { return '<a href="programs.html?area=' + a.id + '"><b>' + a.name + '</b><span>' + PROGRAMS.filter(function (p) { return p.area === a.id; }).length + ' programs</span></a>'; }).join("");
  }

  var page = document.body.getAttribute("data-page") || "";
  function cur(p) { return page === p ? ' aria-current="page"' : ""; }

  /* ---------- Header ---------- */
  var headerHTML =
    '<header class="site-header" id="siteHeader">' +
      '<div class="utility"><div class="wrap">' +
        '<nav aria-label="Information for"><span class="u-label">Info for:</span>' + AUD.map(function (a) { return '<a href="index.html?aud=' + a[0] + '#audience">' + a[1] + '</a>'; }).join("") + '</nav>' +
        '<nav aria-label="Utility"><a href="events.html">Events</a><a href="campus-map.html">Campus map</a><a href="venue.html">The Ridge venue</a><a href="#" class="give" data-open="give"><i class="ph-fill ph-hand-heart" aria-hidden="true"></i>Give</a></nav>' +
      '</div></div>' +
      '<div class="mainbar"><div class="wrap">' + LOGO +
        '<nav class="primary-nav" aria-label="Main"><ul>' +
          '<li class="nav-item"><button class="nav-link" aria-expanded="false" aria-controls="np-programs"' + (page === "programs" ? ' aria-current="page"' : "") + '>Programs <i class="ph-bold ph-caret-down" aria-hidden="true"></i></button>' +
            '<div class="nav-panel wide" id="np-programs">' + areaLinks() + '<div class="panel-foot"><a href="programs.html"><b>Program finder</b><span>Filter all ' + PROGRAMS.length + ' programs by area, length, and credential</span></a></div></div></li>' +
          '<li class="nav-item"><button class="nav-link" aria-expanded="false" aria-controls="np-adm"' + (page === "apply" ? ' aria-current="page"' : "") + '>Admissions <i class="ph-bold ph-caret-down" aria-hidden="true"></i></button>' +
            '<div class="nav-panel" id="np-adm"><a href="apply.html"><b>Apply now</b><span>Free application, about 15 minutes</span></a><a href="apply.html#steps"><b>Steps to enroll</b><span>From application to first day</span></a><a href="apply.html#costs"><b>Costs and financial aid</b><span>Tuition, fees, tools, and aid</span></a><a href="events.html?type=visit"><b>Visit campus</b><span>Weekday tours and Saturday Visit Days</span></a><a href="#" data-open="rfi"><b>Request information</b><span>Get program details by email or text</span></a></div></li>' +
          '<li class="nav-item"><button class="nav-link" aria-expanded="false" aria-controls="np-life"' + (page === "map" || page === "venue" ? ' aria-current="page"' : "") + '>Campus life <i class="ph-bold ph-caret-down" aria-hidden="true"></i></button>' +
            '<div class="nav-panel" id="np-life"><a href="campus-map.html"><b>Campus map</b><span>Find buildings, labs, and parking</span></a><a href="events.html"><b>Events</b><span>Visit days, career fairs, and more</span></a><a href="venue.html"><b>The Ridge venue</b><span>Movies, driving range, simulators, grill</span></a><a href="index.html#social"><b>Social and news</b><span>What is happening on campus</span></a></div></li>' +
          '<li class="nav-item"><a class="nav-link" href="events.html"' + cur("events") + '>Events</a></li>' +
          '<li class="nav-item"><a class="nav-link" href="index.html#news">News</a></li>' +
        '</ul></nav>' +
        '<div class="header-ctas">' +
          '<a class="btn btn-outline btn-sm hide-md" href="events.html?type=visit">Visit</a>' +
          '<button class="btn btn-outline btn-sm" type="button" data-open="rfi">Request info</button>' +
          '<a class="btn btn-signal btn-sm keep" href="apply.html">Apply</a>' +
          '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="drawer"><i class="ph ph-list" aria-hidden="true"></i><span>Menu</span></button>' +
        '</div>' +
      '</div></div>' +
    '</header>';

  var drawerHTML =
    '<div class="scrim" id="scrim"></div>' +
    '<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Site menu">' +
      '<div class="drawer-head">' + LOGO + '<button class="icon-btn" type="button" data-close="drawer" aria-label="Close menu"><i class="ph ph-x" aria-hidden="true"></i></button></div>' +
      '<nav aria-label="Site menu">' +
        '<div class="drawer-group"><button type="button" aria-expanded="false" aria-controls="dg1">Programs <i class="ph ph-plus" aria-hidden="true"></i></button><div class="drawer-sub" id="dg1"><a href="programs.html">Program finder</a>' + AREAS.map(function (a) { return '<a href="programs.html?area=' + a.id + '">' + a.name + '</a>'; }).join("") + '</div></div>' +
        '<div class="drawer-group"><button type="button" aria-expanded="false" aria-controls="dg2">Admissions <i class="ph ph-plus" aria-hidden="true"></i></button><div class="drawer-sub" id="dg2"><a href="apply.html">Apply now</a><a href="apply.html#steps">Steps to enroll</a><a href="apply.html#costs">Costs and financial aid</a><a href="events.html?type=visit">Visit campus</a></div></div>' +
        '<div class="drawer-group"><button type="button" aria-expanded="false" aria-controls="dg3">Campus life <i class="ph ph-plus" aria-hidden="true"></i></button><div class="drawer-sub" id="dg3"><a href="campus-map.html">Campus map</a><a href="events.html">Events</a><a href="venue.html">The Ridge venue</a><a href="index.html#social">Social and news</a></div></div>' +
        '<div class="drawer-group"><a href="events.html">Events</a></div>' +
        '<div class="drawer-group"><a href="index.html#news">News</a></div>' +
      '</nav>' +
      '<div class="drawer-aud"><p>Info for</p><div>' + AUD.map(function (a) { return '<a href="index.html?aud=' + a[0] + '#audience">' + a[1] + '</a>'; }).join("") + '</div></div>' +
      '<div class="drawer-ctas"><a class="btn btn-signal" href="apply.html">Apply</a><a class="btn btn-glass" href="events.html?type=visit">Visit</a><button class="btn btn-glass" type="button" data-open="rfi">Request info</button><button class="btn btn-glass" type="button" data-open="give"><i class="ph-fill ph-hand-heart" aria-hidden="true"></i>Give</button></div>' +
    '</div>';

  var footerHTML =
    '<footer class="footer on-dark"><div class="wrap">' +
      '<div class="foot-top">' +
        '<div class="foot-brand">' + LOGO +
          '<address>1400 Quarry Road<br>Cedar Bluff, IA 52000<br><a href="tel:+13195550142">(319) 555-0142</a></address>' +
          '<button class="btn btn-signal" type="button" data-open="give"><i class="ph-fill ph-hand-heart" aria-hidden="true"></i>Give to Ridgeline</button>' +
          '<div class="social">' +
            '<a href="#social" aria-label="Ridgeline on Facebook"><i class="ph ph-facebook-logo" aria-hidden="true"></i></a>' +
            '<a href="#social" aria-label="Ridgeline on Instagram"><i class="ph ph-instagram-logo" aria-hidden="true"></i></a>' +
            '<a href="#social" aria-label="Ridgeline on YouTube"><i class="ph ph-youtube-logo" aria-hidden="true"></i></a>' +
            '<a href="#social" aria-label="Ridgeline on LinkedIn"><i class="ph ph-linkedin-logo" aria-hidden="true"></i></a>' +
            '<a href="#social" aria-label="Ridgeline on TikTok"><i class="ph ph-tiktok-logo" aria-hidden="true"></i></a>' +
          '</div>' +
        '</div>' +
        '<div><h2>Get started</h2><ul><li><a href="apply.html">Apply</a></li><li><a href="events.html?type=visit">Visit campus</a></li><li><a href="#" data-open="rfi">Request info</a></li><li><a href="apply.html#costs">Costs and aid</a></li></ul></div>' +
        '<div><h2>Explore</h2><ul><li><a href="programs.html">Programs</a></li><li><a href="events.html">Events</a></li><li><a href="campus-map.html">Campus map</a></li><li><a href="venue.html">The Ridge venue</a></li></ul></div>' +
        '<div><h2>College staff</h2><ul><li><a href="analytics.html">Enrollment analytics</a></li><li><a href="index.html#news">News</a></li><li><a href="index.html?aud=employers#audience">Hire our graduates</a></li><li><a href="index.html?aud=alumni#audience">Alumni</a></li></ul></div>' +
      '</div>' +
      '<div class="foot-bottom"><p>&copy; 2026 Ridgeline Technical College. A fictional college created as a website design sample.</p><nav aria-label="Legal"><a href="#">Accessibility</a><a href="#">Privacy</a><a href="#">Nondiscrimination</a><a href="#">Consumer information</a></nav></div>' +
    '</div></footer>';

  var mbarHTML =
    '<nav class="mbar" aria-label="Quick actions">' +
      '<a class="mbar-apply" href="apply.html"><i class="ph-bold ph-pencil-simple-line" aria-hidden="true"></i>Apply</a>' +
      '<a href="events.html?type=visit"><i class="ph ph-map-pin" aria-hidden="true"></i>Visit</a>' +
      '<button type="button" data-open="rfi"><i class="ph ph-envelope-simple" aria-hidden="true"></i>Request info</button>' +
      '<button type="button" data-open="ask"><i class="ph ph-chat-circle-dots" aria-hidden="true"></i>Ask</button>' +
    '</nav>';

  var askHTML =
    '<button class="ask-fab" type="button" data-open="ask" aria-expanded="false" aria-controls="askPanel"><i class="ph-fill ph-chat-circle-dots" aria-hidden="true"></i>Ask Ridgeline</button>' +
    '<section class="ask-panel" id="askPanel" role="dialog" aria-modal="false" aria-labelledby="askTitle">' +
      '<div class="ask-head"><span class="post-av">' + MARK + '</span><div><b id="askTitle">Ask Ridgeline</b><span>Answers from the admissions FAQ</span></div><button class="icon-btn" type="button" data-close="ask" aria-label="Close Ask Ridgeline"><i class="ph ph-x" aria-hidden="true"></i></button></div>' +
      '<div class="ask-log" id="askLog" role="log" aria-live="polite"></div>' +
      '<ul class="ask-sugg" id="askSugg" aria-label="Matching questions"></ul>' +
      '<form class="ask-form" id="askForm" role="search"><label class="vh" for="askInput">Search questions</label><input id="askInput" type="search" autocomplete="off" placeholder="Type a question, like housing or tuition"><button type="submit" aria-label="Ask"><i class="ph-bold ph-paper-plane-right" aria-hidden="true"></i></button></form>' +
      '<p class="ask-note">Not finding it? Call admissions at (319) 555-0142, Monday to Friday, 8 AM to 5 PM.</p>' +
    '</section>';

  function programOptions(selected) {
    return AREAS.map(function (a) {
      return '<optgroup label="' + a.name + '">' + PROGRAMS.filter(function (p) { return p.area === a.id; }).map(function (p) { return '<option value="' + p.id + '"' + (p.id === selected ? " selected" : "") + '>' + p.name + '</option>'; }).join("") + '</optgroup>';
    }).join("");
  }
  window.RTC.programOptions = programOptions;

  var rfiHTML =
    '<dialog class="modal" id="rfiDialog" aria-labelledby="rfiTitle">' +
      '<div class="modal-head"><div><h2 id="rfiTitle">Request information</h2><p class="muted" style="margin-top:6px">We will send program details, costs, and visit dates. No spam.</p></div><button class="icon-btn" type="button" data-close="rfi" aria-label="Close"><i class="ph ph-x" aria-hidden="true"></i></button></div>' +
      '<div class="modal-body"><form id="rfiForm" novalidate>' +
        '<div class="grid-2"><div class="field"><label for="rfiFirst">First name</label><input id="rfiFirst" name="first" required autocomplete="given-name"><p class="err" id="rfiFirstErr">Enter your first name.</p></div>' +
        '<div class="field"><label for="rfiLast">Last name</label><input id="rfiLast" name="last" required autocomplete="family-name"><p class="err" id="rfiLastErr">Enter your last name.</p></div></div>' +
        '<div class="grid-2"><div class="field"><label for="rfiEmail">Email</label><input id="rfiEmail" name="email" type="email" required autocomplete="email"><p class="err" id="rfiEmailErr">Enter an email address like name@example.com.</p></div>' +
        '<div class="field"><label for="rfiPhone">Mobile phone <span class="muted">(optional)</span></label><input id="rfiPhone" name="phone" type="tel" autocomplete="tel"></div></div>' +
        '<div class="grid-2"><div class="field"><label for="rfiAud">I am a</label><select id="rfiAud" name="aud"><option>High school student</option><option>Adult learner</option><option>Parent or family member</option><option>Transfer student</option><option>Veteran</option></select></div>' +
        '<div class="field"><label for="rfiTerm">Planned start</label><select id="rfiTerm" name="term"><option>Spring 2027</option><option>Summer 2027</option><option selected>Fall 2027</option><option>Not sure yet</option></select></div></div>' +
        '<div class="field"><label for="rfiProg">Program of interest</label><select id="rfiProg" name="program" required><option value="">Choose a program</option>' + programOptions() + '</select><p class="err" id="rfiProgErr">Choose a program, or pick the closest one.</p></div>' +
        '<label class="check"><input type="checkbox" name="sms"> Text me reminders about deadlines and visit days. Message rates may apply.</label>' +
        '<button class="btn btn-signal btn-lg" type="submit">Send my info</button>' +
      '</form></div>' +
    '</dialog>';

  var giveHTML =
    '<dialog class="modal" id="giveDialog" aria-labelledby="giveTitle">' +
      '<div class="modal-head"><div><h2 id="giveTitle">Give to Ridgeline</h2><p class="muted" style="margin-top:6px">Gifts to the Ridgeline Foundation pay for tools, tuition gaps, and emergency grants.</p></div><button class="icon-btn" type="button" data-close="give" aria-label="Close"><i class="ph ph-x" aria-hidden="true"></i></button></div>' +
      '<div class="modal-body"><form id="giveForm" novalidate>' +
        '<fieldset class="field" style="border:0;padding:0;margin:0"><legend class="label" style="margin-bottom:8px">Amount</legend><div class="chips" id="giveAmts">' + [25, 50, 150, 500].map(function (v, i) { return '<button type="button" class="chip" aria-pressed="' + (i === 2) + '" data-amt="' + v + '">$' + v + '</button>'; }).join("") + '</div></fieldset>' +
        '<div class="grid-2"><div class="field"><label for="giveOther">Other amount ($)</label><input id="giveOther" inputmode="numeric" pattern="[0-9]*"></div>' +
        '<div class="field"><label for="giveFund">Fund</label><select id="giveFund"><option>Where it is needed most</option><option>Student Emergency Fund</option><option>Tool Scholarship Fund</option><option>Lineworker Program Fund</option><option>Nursing Simulation Lab</option></select></div></div>' +
        '<fieldset style="border:0;padding:0;margin:0"><legend class="label" style="font-weight:700;margin-bottom:8px">Frequency</legend><div class="grid-2"><label class="opt"><input type="radio" name="freq" checked> One time</label><label class="opt"><input type="radio" name="freq"> Monthly</label></div></fieldset>' +
        '<button class="btn btn-signal btn-lg" type="submit">Continue to secure giving</button>' +
      '</form></div>' +
    '</dialog>';

  function mount(id, html) {
    var el = document.getElementById(id);
    if (el) el.outerHTML = html; else document.body.insertAdjacentHTML("beforeend", html);
  }
  mount("site-header", headerHTML);
  document.body.insertAdjacentHTML("beforeend", drawerHTML);
  var ctaHTML = document.body.hasAttribute("data-nocta") ? "" :
    '<section class="cta-band" aria-labelledby="ctaTitle">' +
      '<div class="band-media"><img src="' + (document.body.getAttribute("data-cta") || "assets/img/linemen-truck.jpg") + '" alt="" loading="lazy"></div>' +
      '<div class="wrap cta-inner reveal">' +
        '<h2 id="ctaTitle">Your first day in the lab is <em>closer than you think.</em></h2>' +
        '<p>Applying is free and takes about 15 minutes. Spring classes start 01/19/2027. Fall classes start 08/23/2027.</p>' +
        '<div class="btn-row"><a class="btn btn-signal" href="apply.html">Apply <i class="ph-bold ph-arrow-right" aria-hidden="true"></i></a><a class="btn btn-glass" href="events.html?type=visit">Visit</a><button class="btn btn-glass" type="button" data-open="rfi">Request info</button></div>' +
      '</div>' +
    '</section>';
  mount("site-footer", ctaHTML + footerHTML);
  document.body.insertAdjacentHTML("beforeend", mbarHTML + askHTML + rfiHTML + giveHTML);

  var header = document.getElementById("siteHeader");
  var overHero = document.body.hasAttribute("data-over");

  /* ---------- Header state (transparent over hero, compact after scroll) ---------- */
  var sentinel = document.createElement("div");
  sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none;";
  sentinel.setAttribute("aria-hidden", "true");
  document.body.prepend(sentinel);
  function setTop(atTop) {
    header.classList.toggle("over", overHero && atTop);
    header.classList.toggle("compact", !atTop);
  }
  setTop(true);
  new IntersectionObserver(function (entries) { setTop(entries[0].isIntersecting); }).observe(sentinel);

  /* ---------- Dropdown menus ---------- */
  var toggles = Array.prototype.slice.call(header.querySelectorAll(".nav-link[aria-controls]"));
  function closeAll(except) {
    toggles.forEach(function (t) {
      if (t === except) return;
      t.setAttribute("aria-expanded", "false");
      document.getElementById(t.getAttribute("aria-controls")).classList.remove("open");
    });
  }
  toggles.forEach(function (t) {
    var panel = document.getElementById(t.getAttribute("aria-controls"));
    t.addEventListener("click", function () {
      var open = t.getAttribute("aria-expanded") === "true";
      closeAll(t);
      t.setAttribute("aria-expanded", String(!open));
      panel.classList.toggle("open", !open);
    });
    t.parentElement.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && t.getAttribute("aria-expanded") === "true") { closeAll(); t.focus(); }
    });
    t.parentElement.addEventListener("focusout", function (e) {
      if (!t.parentElement.contains(e.relatedTarget)) { t.setAttribute("aria-expanded", "false"); panel.classList.remove("open"); }
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nav-item")) closeAll(); });

  /* ---------- Drawer ---------- */
  var drawer = document.getElementById("drawer"), scrim = document.getElementById("scrim");
  var menuBtn = header.querySelector(".menu-btn");
  var inertTargets = function () { return [header, document.getElementById("main"), document.querySelector(".footer"), document.querySelector(".mbar")].filter(Boolean); };
  function openDrawer() {
    drawer.classList.add("open"); scrim.classList.add("show"); menuBtn.setAttribute("aria-expanded", "true");
    inertTargets().forEach(function (el) { el.inert = true; });
    setTimeout(function () { drawer.querySelector(".drawer-group button, .drawer-group a").focus(); }, 60);
  }
  function closeDrawer() {
    drawer.classList.remove("open"); scrim.classList.remove("show"); menuBtn.setAttribute("aria-expanded", "false");
    inertTargets().forEach(function (el) { el.inert = false; });
    menuBtn.focus();
  }
  menuBtn.addEventListener("click", openDrawer);
  scrim.addEventListener("click", closeDrawer);
  drawer.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });
  drawer.querySelectorAll(".drawer-group > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", String(!open));
      document.getElementById(b.getAttribute("aria-controls")).classList.toggle("open", !open);
    });
  });
  drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { if (a.getAttribute("href").indexOf("#") > -1) closeDrawer(); }); });

  /* ---------- Dialogs + open/close delegation ---------- */
  var rfi = document.getElementById("rfiDialog"), give = document.getElementById("giveDialog");
  var lastOpener = null;
  function openDialog(d) { if (drawer.classList.contains("open")) closeDrawer(); d.showModal(); }
  window.RTC.openRFI = function (programId) {
    if (programId) document.getElementById("rfiProg").value = programId;
    openDialog(rfi);
  };
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]");
    if (o) {
      e.preventDefault(); lastOpener = o;
      var w = o.getAttribute("data-open");
      if (w === "rfi") window.RTC.openRFI(o.getAttribute("data-program"));
      else if (w === "give") openDialog(give);
      else if (w === "ask") openAsk();
      return;
    }
    var c = e.target.closest("[data-close]");
    if (c) {
      var w2 = c.getAttribute("data-close");
      if (w2 === "rfi") rfi.close(); else if (w2 === "give") give.close(); else if (w2 === "ask") closeAsk(); else if (w2 === "drawer") closeDrawer();
    }
  });
  [rfi, give].forEach(function (d) {
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    d.addEventListener("close", function () { if (lastOpener && document.contains(lastOpener)) lastOpener.focus(); });
  });

  /* Form validation helper (shared) */
  function validate(form) {
    var firstBad = null;
    form.querySelectorAll("[required]").forEach(function (inp) {
      var f = inp.closest(".field"); if (!f) return;
      var ok = inp.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()) : (inp.type === "checkbox" ? inp.checked : inp.value.trim() !== "");
      f.classList.toggle("invalid", !ok);
      var err = f.querySelector(".err");
      if (err) { if (!err.id) err.id = inp.id + "Err"; inp.setAttribute("aria-describedby", err.id); }
      inp.setAttribute("aria-invalid", String(!ok));
      if (!ok && !firstBad) firstBad = inp;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  window.RTC.validate = validate;
  function success(container, title, body) {
    container.innerHTML = '<div class="success" role="status" tabindex="-1"><i class="ph-fill ph-check-circle" aria-hidden="true"></i><h3>' + title + '</h3><p>' + body + '</p></div>';
    container.querySelector(".success").focus();
  }
  window.RTC.success = success;

  document.getElementById("rfiForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate(this)) return;
    var name = document.getElementById("rfiFirst").value.trim();
    var prog = PROGRAMS.find(function (p) { return p.id === document.getElementById("rfiProg").value; });
    success(this.parentElement, "Thanks, " + escapeHTML(name) + ".", "Details on " + prog.name + " are on the way to your inbox. An admissions advisor will follow up within one business day. This is a demo form; nothing was sent.");
  });
  var giveAmts = document.getElementById("giveAmts");
  giveAmts.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    giveAmts.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    document.getElementById("giveOther").value = "";
  });
  document.getElementById("giveForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var other = document.getElementById("giveOther").value.trim();
    var sel = giveAmts.querySelector('[aria-pressed="true"]');
    var amt = other ? other : (sel ? sel.getAttribute("data-amt") : "150");
    success(this.parentElement, "Thank you.", "Your $" + escapeHTML(amt) + " gift to the " + escapeHTML(document.getElementById("giveFund").value) + " would continue to the Ridgeline Foundation's secure payment page. This is a demo; no payment is taken.");
  });
  window.RTC.presetGive = function (amt) {
    giveAmts.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-amt") === String(amt))); });
    openDialog(give);
  };

  function escapeHTML(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  window.RTC.esc = escapeHTML;

  /* ---------- Ask widget ---------- */
  var askPanel = document.getElementById("askPanel"), askLog = document.getElementById("askLog"), askSugg = document.getElementById("askSugg");
  var askInput = document.getElementById("askInput"), askFab = document.querySelector(".ask-fab");
  var askStarted = false;
  function botSay(html, topics) {
    var m = document.createElement("div"); m.className = "msg bot"; m.innerHTML = html;
    if (topics) {
      var t = document.createElement("div"); t.className = "ask-topics";
      topics.forEach(function (q) { var b = document.createElement("button"); b.type = "button"; b.textContent = q[0]; b.addEventListener("click", function () { ask(q[1]); }); t.appendChild(b); });
      m.appendChild(t);
    }
    askLog.appendChild(m); askLog.scrollTop = askLog.scrollHeight;
  }
  function meSay(text) { var m = document.createElement("div"); m.className = "msg me"; m.textContent = text; askLog.appendChild(m); }
  function score(query, f) {
    var words = query.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2 && ["the", "and", "for", "you", "your", "are", "can", "how", "what", "does", "much", "with", "need", "there"].indexOf(w) < 0; });
    var hay = (f.q + " " + f.k).toLowerCase();
    return words.reduce(function (s, w) { return s + (hay.indexOf(w) > -1 ? 1 : 0) + (f.k.split(" ").indexOf(w) > -1 ? 1 : 0); }, 0);
  }
  function matches(query) {
    return FAQS.map(function (f) { return { f: f, s: score(query, f) }; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });
  }
  var TOPICS = [["Tuition", "How much is tuition?"], ["Financial aid", "How do I apply for financial aid?"], ["Housing", "Is there on-campus housing?"], ["Deadlines", "When is the application deadline?"], ["Tours", "Can I visit campus?"], ["Tools", "Do I need to buy my own tools?"]];
  var GREET = /^(hi+|hello+|hey+|hiya|howdy|yo|hola|buenas|buenos dias|buenas tardes|buenas noches|good (morning|afternoon|evening|day)|greetings|sup|what'?s up)( there| ridgeline)?[\s!.,?]*$/i;
  var THANKS = /^(thanks?( you)?( so much| very much| a lot)?|thank u|thx|ty|gracias|much appreciated|appreciate it)[\s!.,?]*$/i;
  function ask(text) {
    meSay(text);
    var t = text.trim();
    if (GREET.test(t)) botSay("Hi! What would you like to know?", TOPICS);
    else if (THANKS.test(t)) botSay("You're welcome! Anything else?", TOPICS);
    else {
      var m = matches(t);
      if (m.length) botSay(m[0].f.a);
      else botSay("I do not have an answer for that yet. Call admissions at (319) 555-0142 or <a href=\"#\" data-open=\"rfi\">request info</a> and an advisor will reply within one business day. Or pick a topic:", TOPICS);
    }
    askInput.value = ""; askSugg.innerHTML = "";
  }
  function openAsk() {
    askPanel.classList.add("open"); askFab.setAttribute("aria-expanded", "true");
    if (!askStarted) {
      askStarted = true;
      botSay("Hi. Ask about programs, costs, housing, visits, or applying. Pick a topic or type a question.", TOPICS);
    }
    setTimeout(function () { askInput.focus(); }, 30);
  }
  function closeAsk() { askPanel.classList.remove("open"); askFab.setAttribute("aria-expanded", "false"); if (window.innerWidth > 900) askFab.focus(); }
  window.RTC.openAsk = openAsk;
  askPanel.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAsk(); });
  askInput.addEventListener("input", function () {
    var v = askInput.value.trim();
    askSugg.innerHTML = "";
    if (v.length < 2 || GREET.test(v) || THANKS.test(v)) return;
    matches(v).slice(0, 5).forEach(function (x) {
      var li = document.createElement("li"); var b = document.createElement("button"); b.type = "button";
      b.innerHTML = '<i class="ph ph-question" aria-hidden="true"></i>' + escapeHTML(x.f.q);
      b.addEventListener("click", function () { ask(x.f.q); askInput.focus(); });
      li.appendChild(b); askSugg.appendChild(li);
    });
  });
  askInput.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" && askSugg.querySelector("button")) { e.preventDefault(); askSugg.querySelector("button").focus(); }
  });
  askSugg.addEventListener("keydown", function (e) {
    var btns = Array.prototype.slice.call(askSugg.querySelectorAll("button")); var i = btns.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && i < btns.length - 1) { e.preventDefault(); btns[i + 1].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? btns[i - 1] : askInput).focus(); }
  });
  document.getElementById("askForm").addEventListener("submit", function (e) { e.preventDefault(); var v = askInput.value.trim(); if (v) ask(v); });

  /* ---------- Reveal on scroll ---------- */
  var io = root.classList.contains("anim") ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  window.RTC.reveal = function (scope) {
    (scope || document).querySelectorAll(".reveal:not(.in)").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); });
  };
  // Page scripts render content after this file runs, so scan again once the DOM is complete.
  window.RTC.reveal();
  document.addEventListener("DOMContentLoaded", function () { window.RTC.reveal(); });

  /* ---------- Count-up numbers ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function runCount(el) {
    var target = parseFloat(el.getAttribute("data-count")), dec = (el.getAttribute("data-count").split(".")[1] || "").length;
    if (!root.classList.contains("anim")) { el.textContent = target.toLocaleString("en-US", { minimumFractionDigits: dec }); return; }
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts; var p = Math.min((ts - t0) / 1400, 1); var e = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * e).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    var cio = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); } }); }, { threshold: 0.4 });
    counters.forEach(function (c) { if (STATIC) runCount(c); else cio.observe(c); });
  }

  /* Open Ask from URL for demos: ?ask=1 */
  if (params.get("ask") === "1") openAsk();
})();
