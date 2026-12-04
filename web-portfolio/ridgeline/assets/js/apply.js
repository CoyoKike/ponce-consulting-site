/* Application wizard */
(function () {
  "use strict";
  var RTC = window.RTC, esc = RTC.esc;
  var params = new URLSearchParams(location.search);
  var form = document.getElementById("appForm");
  var steps = Array.prototype.slice.call(form.querySelectorAll(".form-step"));
  var items = Array.prototype.slice.call(document.querySelectorAll("#stepper li"));
  var bar = document.getElementById("bar"), pct = document.getElementById("pct");
  var back = document.getElementById("back"), next = document.getElementById("next"), submit = document.getElementById("submit");
  var prog = document.getElementById("aProg");
  prog.insertAdjacentHTML("beforeend", RTC.programOptions(params.get("program")));
  var note = document.getElementById("aProgNote");
  function progNote() {
    var p = RTC.PROGRAMS.find(function (x) { return x.id === prog.value; });
    note.textContent = p ? p.cred + ", " + p.len.toLowerCase() + ". Starts " + p.starts.toLowerCase() + "." + (p.seats ? " Limited seats: priority deadline 03/01/2027." : "") : "";
  }
  prog.addEventListener("change", progNote); progNote();
  var yr = document.getElementById("aYear");
  for (var y = 2027; y >= 2000; y--) yr.insertAdjacentHTML("beforeend", "<option>" + y + "</option>");

  var cur = 0;
  function show(i, focus) {
    cur = i;
    steps.forEach(function (s, j) { s.hidden = j !== i; });
    items.forEach(function (li, j) {
      li.classList.toggle("done", j < i); li.classList.toggle("current", j === i);
      if (j === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    bar.style.width = (80 * i / (steps.length - 1)) + "%";
    pct.textContent = "Step " + (i + 1) + " of " + steps.length + ", " + Math.round(100 * i / steps.length) + "% complete";
    back.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    submit.hidden = i !== steps.length - 1;
    if (i === steps.length - 1) buildReview();
    if (focus) { steps[i].querySelector("h3").focus(); document.getElementById("appCard").scrollIntoView({ block: "start" }); }
  }
  function val(name) { var el = form.querySelector('[name="' + name + '"]:checked') || form.elements[name]; return el ? el.value : ""; }
  function buildReview() {
    var p = RTC.PROGRAMS.find(function (x) { return x.id === prog.value; });
    var aid = Array.prototype.map.call(form.querySelectorAll('[name="aid"]:checked'), function (c) { return c.value; }).join(", ") || "None";
    var rows = [
      ["Name", val("first") + " " + val("last")], ["Email", val("email")], ["Mobile", val("phone")], ["ZIP code", val("zip")], ["Applying as", val("type")],
      ["Program", p ? p.name : ""], ["Start term", val("term") + ", " + val("load").toLowerCase()],
      ["Education", val("ed") + ", " + val("school") + " (" + val("year") + ")"], ["FAFSA", val("fafsa")], ["Interested in", aid]
    ];
    document.getElementById("review").innerHTML = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
  }
  next.addEventListener("click", function () { if (RTC.validate(steps[cur])) show(cur + 1, true); });
  back.addEventListener("click", function () { show(cur - 1, true); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!RTC.validate(steps[cur])) return;
    var p = RTC.PROGRAMS.find(function (x) { return x.id === prog.value; });
    items.forEach(function (li) { li.classList.add("done"); li.classList.remove("current"); });
    bar.style.width = "80%"; pct.textContent = "Submitted";
    form.innerHTML = '<div class="success" role="status" tabindex="-1"><i class="ph-fill ph-check-circle" aria-hidden="true"></i><h3>Application received</h3>' +
      '<p>Thanks, ' + esc(val("first") || "") + '. Your application to ' + esc(p.name) + ' is in. Application number RTC-27-04182. A decision will reach your email within five business days.</p>' +
      '<ul class="ticks" style="margin-top:18px"><li><i class="ph-fill ph-check-circle" aria-hidden="true"></i>Next: ask your school to send your transcript to admissions@ridgeline.example</li><li><i class="ph-fill ph-check-circle" aria-hidden="true"></i>Then: file the FAFSA with school code 009999</li></ul>' +
      '<div class="btn-row" style="margin-top:20px"><a class="btn btn-ink" href="events.html?type=visit">Book a campus visit</a><a class="btn btn-outline" href="apply.html#costs">Review costs and aid</a></div>' +
      '<p class="muted" style="margin-top:14px;font-size:14px">This is a demo form; nothing was sent.</p></div>';
    form.querySelector(".success").focus();
  });
  // Allow jumping to a step for demos: apply.html?step=2
  var startStep = parseInt(params.get("step"), 10);
  show(startStep >= 1 && startStep <= 5 ? startStep - 1 : 0, false);
})();
