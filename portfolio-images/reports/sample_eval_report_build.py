"""Sample evaluation report (Bodmando roster application). Explicit Letter pages, inline SVG charts and maps."""
import json, math, asyncio, shutil
from pathlib import Path
from playwright.async_api import async_playwright

D = Path(r"C:\Users\eponce\Downloads\bodmando_eval")
IMG = Path(r"C:\Users\eponce\AiHub\portfolio_images")
OUT = D / "Enrique-Ponce-Sample-Evaluation-Report-Home-Care-Digital-Transformation.pdf"
for f in ("pa_consent_creole.jpg", "pa_hiv_disclosure.jpg"):
    shutil.copy(IMG / f, D / f)

INK, MUTED, RULE, BG = "#1d1b18", "#5b554d", "#e4ddd1", "#faf8f4"
GREEN, DEEP, RUST, GRAY = "#1f6b5a", "#14322a", "#a63f22", "#a9a196"
SEQ = ["#e4efe9", "#b8d5c7", "#7fb29c", "#3f8770", "#1c5646"]
GOOD, WARN, CRIT = "#2f7d4f", "#b7791f", "#b42318"

# ---------------- map geometry ----------------
G = json.load(open(r"C:\Users\eponce\AiHub\Protective Services\boston_neighborhoods.geojson"))
FEATS = [f for f in G["features"] if f["properties"]["name"] != "Harbor Islands"]
def rings(f):
    g = f["geometry"]
    polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    return [r for p in polys for r in p[:1]]
allpts = [pt for f in FEATS for r in rings(f) for pt in r]
K = math.cos(math.radians(42.32))
minx = min(p[0] for p in allpts) * K; maxx = max(p[0] for p in allpts) * K
miny = min(p[1] for p in allpts); maxy = max(p[1] for p in allpts)

def proj(W, H, pad=6):
    s = min((W - 2 * pad) / (maxx - minx), (H - 2 * pad) / (maxy - miny))
    ox = (W - s * (maxx - minx)) / 2; oy = (H - s * (maxy - miny)) / 2
    return lambda lon, lat: (ox + (lon * K - minx) * s, oy + (maxy - lat) * s)

def centroid(f):
    best = max(rings(f), key=len); A = cx = cy = 0
    for (x0, y0), (x1, y1) in zip(best, best[1:]):
        c = x0 * y1 - x1 * y0; A += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c
    return (cx / (3 * A), cy / (3 * A)) if A else best[0]

# Illustrative 7-day post-discharge follow-up rates by neighborhood (baseline, endline)
FU = {"Roxbury": (34, 81), "Dorchester": (37, 82), "Mattapan": (31, 79), "East Boston": (33, 80), "Chinatown": (35, 84),
      "Hyde Park": (40, 83), "Jamaica Plain": (44, 86), "Mission Hill": (39, 82), "South End": (42, 85), "Roslindale": (45, 85),
      "West Roxbury": (49, 88), "Brighton": (46, 86), "Allston": (43, 84), "Charlestown": (47, 87), "South Boston": (44, 85),
      "Back Bay": (52, 89), "Beacon Hill": (51, 88), "North End": (48, 87), "West End": (50, 88), "Fenway": (45, 84),
      "Downtown": (47, 86), "Bay Village": (50, 88), "Leather District": (49, 87), "Longwood": (46, 85), "South Boston Waterfront": (48, 86)}
DAYS = {"Roxbury": 7, "Dorchester": 6, "Mattapan": 8, "East Boston": 7, "Chinatown": 6, "Hyde Park": 6, "Jamaica Plain": 5,
        "Mission Hill": 6, "South End": 5, "Roslindale": 5, "West Roxbury": 4, "Brighton": 5, "Allston": 5, "Charlestown": 4,
        "South Boston": 5, "Back Bay": 4, "Beacon Hill": 4, "North End": 4, "West End": 4, "Fenway": 5, "Downtown": 4,
        "Bay Village": 4, "Leather District": 4, "Longwood": 5, "South Boston Waterfront": 4}
LABEL = {"Roxbury", "Dorchester", "Mattapan", "East Boston", "Hyde Park", "Jamaica Plain", "Roslindale", "West Roxbury",
         "Brighton", "Charlestown", "South Boston", "South End", "Allston", "Back Bay"}

def bin_of(v, edges):
    for i, e in enumerate(edges):
        if v < e: return i
    return len(edges)

def map_svg(W, H, values, edges, title_ticks, fmt, labels=True, dark=False, rev=False):
    P = proj(W, H); out = [f'<svg viewBox="0 0 {W} {H}" width="100%" xmlns="http://www.w3.org/2000/svg">']
    for f in FEATS:
        n = f["properties"]["name"]
        d = "".join("M" + "L".join(f"{P(*pt)[0]:.1f},{P(*pt)[1]:.1f}" for pt in r) + "Z" for r in rings(f))
        if values is None:
            fill, stroke = ("#1d4a3d", "#5f9d88") if dark else ("#e9e4da", "#fff")
        else:
            b = bin_of(values[n], edges); b = (len(SEQ) - 1 - b) if rev else b
            fill, stroke = SEQ[b], "#fff"
        out.append(f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{0.6 if dark else 1.1}" stroke-linejoin="round"/>')
    if labels and values is not None:
        for f in FEATS:
            n = f["properties"]["name"]
            if n not in LABEL: continue
            x, y = P(*centroid(f))
            out.append(f'<text x="{x:.1f}" y="{y - 2:.1f}" text-anchor="middle" class="ml">{n}</text>'
                       f'<text x="{x:.1f}" y="{y + 9:.1f}" text-anchor="middle" class="mv">{fmt(values[n])}</text>')
    out.append("</svg>"); return "".join(out)

def legend(edges, fmt, rev=False, note=""):
    cells = []
    labs = [f"&lt; {fmt(edges[0])}"] + [f"{fmt(a)}–{fmt(b)}" for a, b in zip(edges, edges[1:])] + [f"{fmt(edges[-1])}+"]
    for i, l in enumerate(labs):
        c = SEQ[(len(SEQ) - 1 - i) if rev else i]
        cells.append(f'<span class="lg"><i style="background:{c}"></i>{l}</span>')
    return f'<div class="legend">{"".join(cells)}<span class="lgn">{note}</span></div>'

# ---------------- charts ----------------
def dumbbell(rows, W=640, lab=230, rowh=30):
    H = 26 + rowh * len(rows); x0, x1 = lab + 10, W - 40
    X = lambda v: x0 + (x1 - x0) * v / 100
    s = [f'<svg viewBox="0 0 {W} {H}" width="100%">']
    for t in range(0, 101, 25):
        s.append(f'<line x1="{X(t)}" x2="{X(t)}" y1="14" y2="{H - 4}" stroke="{RULE}" stroke-width="1"/>'
                 f'<text x="{X(t)}" y="10" class="ax" text-anchor="middle">{t}%</text>')
    for i, (name, a, b) in enumerate(rows):
        y = 30 + i * rowh
        s.append(f'<text x="0" y="{y + 4}" class="tl">{name}</text>'
                 f'<line x1="{X(a)}" x2="{X(b)}" y1="{y}" y2="{y}" stroke="#c9d9d1" stroke-width="5" stroke-linecap="round"/>'
                 f'<circle cx="{X(a)}" cy="{y}" r="6" fill="{GRAY}" stroke="#fff" stroke-width="2"/>'
                 f'<circle cx="{X(b)}" cy="{y}" r="7" fill="{GREEN}" stroke="#fff" stroke-width="2"/>'
                 f'<text x="{X(a) - 11}" y="{y + 4}" class="vl" text-anchor="end">{a}%</text>'
                 f'<text x="{X(b) + 12}" y="{y + 4}" class="vb">{b}%</text>')
    s.append("</svg>"); return "".join(s)

def line_chart(vals, labels, W=640, H=220, ymax=18, unit="", marks=(), target=None, pct=False):
    l, r, t, b = 34, 14, 14, 30; n = len(vals)
    X = lambda i: l + (W - l - r) * i / (n - 1); Y = lambda v: t + (H - t - b) * (1 - v / ymax)
    s = [f'<svg viewBox="0 0 {W} {H}" width="100%">']
    step = ymax // 4 if not pct else 25
    for v in range(0, ymax + 1, step):
        s.append(f'<line x1="{l}" x2="{W - r}" y1="{Y(v)}" y2="{Y(v)}" stroke="{RULE}"/>'
                 f'<text x="{l - 6}" y="{Y(v) + 3}" class="ax" text-anchor="end">{v}{unit}</text>')
    for i, lab in enumerate(labels):
        if lab: s.append(f'<text x="{X(i)}" y="{H - 10}" class="ax" text-anchor="middle">{lab}</text>')
    for i, txt in marks:
        s.append(f'<line x1="{X(i)}" x2="{X(i)}" y1="{t}" y2="{H - b}" stroke="{RUST}" stroke-dasharray="3 3"/>'
                 f'<text x="{X(i) + 4}" y="{t + 9}" class="an">{txt}</text>')
    if target is not None:
        s.append(f'<line x1="{l}" x2="{W - r}" y1="{Y(target)}" y2="{Y(target)}" stroke="{DEEP}" stroke-dasharray="1 3" stroke-width="1.5"/>'
                 f'<text x="{l + 4}" y="{Y(target) + 11}" class="an" style="fill:{DEEP}">Target {target}{unit}</text>')
    pts = " ".join(f"{X(i):.1f},{Y(v):.1f}" for i, v in enumerate(vals))
    area = f"{X(0)},{Y(0)} " + pts + f" {X(n - 1)},{Y(0)}"
    s.append(f'<polygon points="{area}" fill="{GREEN}" opacity=".08"/><polyline points="{pts}" fill="none" stroke="{GREEN}" stroke-width="2.2" stroke-linejoin="round"/>')
    for i in (0, n - 1):
        s.append(f'<circle cx="{X(i)}" cy="{Y(vals[i])}" r="4.5" fill="{GREEN}" stroke="#fff" stroke-width="2"/>'
                 f'<text x="{X(i) + (8 if i == 0 else -8)}" y="{Y(vals[i]) - 8}" class="vb" text-anchor="{"start" if i == 0 else "end"}">{vals[i]}{unit}</text>')
    s.append("</svg>"); return "".join(s)

def paired_bars(rows, W=640, lab=200, rowh=34, unit=" min", vmax=40):
    H = 14 + rowh * len(rows); x0, x1 = lab + 8, W - 50
    X = lambda v: (x1 - x0) * v / vmax
    s = [f'<svg viewBox="0 0 {W} {H}" width="100%">']
    for i, (name, a, b) in enumerate(rows):
        y = 8 + i * rowh
        s.append(f'<text x="0" y="{y + 13}" class="tl">{name}</text>'
                 f'<rect x="{x0}" y="{y}" width="{X(a):.1f}" height="11" rx="2" fill="{GRAY}"/>'
                 f'<text x="{x0 + X(a) + 5}" y="{y + 9.5}" class="vl">{a}{unit}</text>'
                 f'<rect x="{x0}" y="{y + 13}" width="{X(b):.1f}" height="11" rx="2" fill="{GREEN}"/>'
                 f'<text x="{x0 + X(b) + 5}" y="{y + 22.5}" class="vb">{b}{unit}</text>')
    s.append("</svg>"); return "".join(s)

def funnel(steps, W=640):
    H = 40 * len(steps) + 4; top = steps[0][1]; s = [f'<svg viewBox="0 0 {W} {H}" width="100%">']
    for i, (name, v) in enumerate(steps):
        w = (W - 250) * v / top; y = 4 + i * 40; c = SEQ[min(4, 1 + i)] if i else DEEP
        s.append(f'<rect x="0" y="{y}" width="{w:.1f}" height="30" rx="3" fill="{c}"/>'
                 f'<text x="{w + 10:.1f}" y="{y + 13}" class="vb">{v:,}  <tspan class="vl">({v * 100 // top}%)</tspan></text>'
                 f'<text x="{w + 10:.1f}" y="{y + 26}" class="vl">{name}</text>')
    s.append("</svg>"); return "".join(s)

def toc_diagram():
    cols = [("Inputs", ["Care managers, RNs, intake staff", "Power Apps + SharePoint", "HL7 ADT feed + FHIR API", "HIPAA policies"]),
            ("Activities", ["Digital intake and consent forms", "e-signature in the home", "Discharge alerts routed to staff", "AI review of journal notes"]),
            ("Outputs", ["Forms completed in the home", "Follow-up tasks within 1 day", "Closure checklists completed", "Staff trained (3 languages)"]),
            ("Outcomes", ["Faster first home visit", "Complete, compliant records", "Follow-up within 7 days of discharge", "Less time on paperwork"]),
            ("Impact", ["Older adults stay safely at home", "Fewer avoidable readmissions"])]
    W, H = 700, 250; cw = 126; gap = (W - 5 * cw) / 4; s = [f'<svg viewBox="0 0 {W} {H}" width="100%">']
    for i, (h, items) in enumerate(cols):
        x = i * (cw + gap); fill = DEEP if i == 4 else ("#eef4f0" if i < 4 else DEEP)
        s.append(f'<rect x="{x}" y="0" width="{cw}" height="26" rx="4" fill="{DEEP if i < 4 else RUST}"/>'
                 f'<text x="{x + cw / 2}" y="17" text-anchor="middle" class="th">{h}</text>')
        for j, it in enumerate(items):
            y = 34 + j * 53
            s.append(f'<rect x="{x}" y="{y}" width="{cw}" height="46" rx="4" fill="#eef4f0" stroke="#c9d9d1"/>')
            words, lines, cur = it.split(), [], ""
            for w_ in words:
                if len(cur + " " + w_) > 21: lines.append(cur); cur = w_
                else: cur = (cur + " " + w_).strip()
            lines.append(cur)
            for k, ln in enumerate(lines):
                s.append(f'<text x="{x + cw / 2}" y="{y + 23 - 6 * (len(lines) - 1) + k * 12}" text-anchor="middle" class="bx">{ln}</text>')
        if i < 4:
            ax = x + cw + 3
            s.append(f'<path d="M{ax},{H / 2} L{ax + gap - 8},{H / 2}" stroke="{RUST}" stroke-width="2" marker-end="url(#ar)"/>')
    s.insert(1, f'<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="{RUST}"/></marker></defs>')
    s.append("</svg>"); return "".join(s)

def status(st):
    m = {"Met": (GOOD, "&#10003;"), "Partial": (WARN, "&#9680;"), "Not met": (CRIT, "&#10005;")}[st]
    return f'<span class="st" style="color:{m[0]}"><b>{m[1]}</b> {st}</span>'

# ---------------- content ----------------
months = ["Jan 25", "", "", "Apr 25", "", "", "Jul 25", "", "", "Oct 25", "", "", "Jan 26", "", "", "Apr 26", "", "Jun 26"]
days = [15, 14, 16, 14, 15, 13, 11, 9, 8, 8, 7, 7, 6, 6, 6, 5, 6, 6]
assess = [58, 57, 59, 60, 61, 63, 66, 70, 74, 77, 80, 82, 84, 85, 87, 88, 88, 89]

kpis = [("6 days", "median from referral to first home visit", "was 14"), ("92%", "of forms completed digitally in the home", "was 0%"),
        ("83%", "of hospital discharges followed up within 7 days", "was 41%"), ("89%", "of clinical assessments current", "was 58%"),
        ("95%", "of case closures fully documented", "was 64%"), ("5.5 hrs", "saved per care manager each week", "on paperwork")]

dumb = [("Visits within 10 days of referral", 38, 81), ("Forms completed digitally", 0, 92), ("Consent signed before services", 71, 98),
        ("Clinical assessments current (12 mo.)", 58, 89), ("Case closures fully documented", 64, 95), ("Discharge follow-up within 7 days", 41, 83)]

forms = [("Intake", 38, 14), ("Consent and disclosure", 12, 3), ("HIV status disclosure", 10, 3), ("Interpreter consent", 8, 2),
         ("Fall risk assessment", 15, 7), ("Financial assessment", 22, 9)]

closure = [("Closure reason documented", 78, 99), ("Written notice to client", 61, 96), ("Final care plan closed", 70, 97),
           ("Services ended in every vendor system", 52, 93), ("File closed within 30 days", 58, 91)]

hipaa = [("Role-based access to client records", "Partial", "Met"), ("Multi-factor sign-in", "Met", "Met"),
         ("Audit log of who viewed each record", "Not met", "Met"), ("Encryption at rest and in transit", "Partial", "Met"),
         ("Minimum necessary data on each form", "Partial", "Met"), ("Consent captured before any disclosure", "Partial", "Met"),
         ("Business associate agreements on file", "Met", "Met"), ("Client data kept on-premises for AI tools", "Not met", "Met"),
         ("Paper forms stored and shredded per policy", "Partial", "Met"), ("Annual HIPAA training completed", "Partial", "Partial")]

lang = [("English", 46, 85), ("Spanish", 35, 84), ("Haitian Creole", 30, 80), ("Chinese", 33, 81), ("Vietnamese", 36, 79), ("Portuguese", 38, 82)]

recs = [("1", "Extend discharge alerts to emergency-room visits, not only inpatient discharges", "High", "0–3 months"),
        ("2", "Add Vietnamese and Portuguese form versions; Haitian Creole and Spanish are live", "High", "0–3 months"),
        ("3", "Close the gap in Mattapan, Roxbury and East Boston with a dedicated follow-up queue", "High", "3–6 months"),
        ("4", "Make HIPAA training a blocking task before system access renews each year", "Medium", "3–6 months"),
        ("5", "Automate service end-dates in vendor systems at case closure", "Medium", "6–9 months"),
        ("6", "Repeat this evaluation at 12 months with a client survey on experience of care", "Medium", "12 months")]

matrix = [("EQ1 Effectiveness", "Did the program shorten the time to a first home visit?", "Median days referral → first visit; % within 10 days", "Case management records (all referrals)", "Interrupted time series"),
          ("EQ2 Efficiency", "Did digital forms reduce staff time and errors?", "Minutes per form; % incomplete forms; signature turnaround", "Form logs; time-motion observation (24 visits)", "Before/after comparison"),
          ("EQ3 Compliance", "Are HIPAA, assessment and closure rules followed?", "Controls met; % assessments current; % closures complete", "Policy review; record audit (n=1,200)", "Checklist audit, stratified sample"),
          ("EQ4 Effectiveness", "Are clients followed up after a hospital discharge?", "% followed up ≤ 7 days; % care plans updated", "HL7 ADT notifications; visit records", "Cohort tracking"),
          ("EQ3b Compliance", "Do journal notes explain reschedules and delays in enough detail?", "% of notes with each required detail", "All journal notes, reviewed by local Qwen models; 300-note validation set", "AI-assisted review, supervisor-checked"),
          ("EQ5 Equity", "Do results hold across languages and neighborhoods?", "EQ4 indicator by language and neighborhood", "Records joined to client language and ZIP", "Disaggregated analysis"),
          ("EQ6 Sustainability", "Can staff keep the system running without outside help?", "Staff confidence; admin tasks done in-house", "18 interviews; 3 focus groups (n=21)", "Thematic analysis")]

fu_b = {k: v[0] for k, v in FU.items()}; fu_e = {k: v[1] for k, v in FU.items()}
pct = lambda v: f"{v}%"
cover_map = map_svg(700, 640, None, None, None, None, labels=False, dark=True)
m_base = map_svg(330, 300, fu_b, [40, 55, 70, 80], None, pct, labels=False)
m_end = map_svg(330, 300, fu_e, [40, 55, 70, 80], None, pct, labels=False)
m_days = map_svg(640, 520, DAYS, [5, 6, 7, 8], None, lambda v: f"{v} d", rev=True)

NOTE = ("This sample report is based on evaluation and improvement work the author led at a Boston home care agency and an "
        "academic medical center. Organization names are withheld and all figures are illustrative, because client data is "
        "confidential and protected under HIPAA.")

PN=[1]
def page(body, cls="", num=None, sec=""):
    if num: PN[0]+=1; num=PN[0]
    foot = f'<div class="foot"><span>Home Care Digital Transformation · Sample Evaluation Report</span><span>{sec}</span><span>{num}</span></div>' if num else ""
    return f'<section class="page {cls}">{body}</section>'

P = []
P.append(page(f"""
<div class="cv-map">{cover_map}</div>
<div class="cv-top">SAMPLE EVALUATION REPORT</div>
<div class="cv-body">
  <div class="cv-kick">Final evaluation · Boston, Massachusetts · 2025–2026</div>
  <h1 class="cv-h">Home Care Digital Transformation</h1>
  <p class="cv-sub">Home visits, digital forms, HIPAA compliance, case closures, clinical assessments and follow-up after hospital discharge</p>
  <div class="cv-by"><b>Enrique Ponce</b>, Lead Evaluator<br>Ponce Consulting · ponceconsulting.org · 12/2026</div>
  <p class="cv-note">{NOTE}</p>
</div>""", "cover"))

P.append(page(f"""
<div class="eyebrow">Executive summary</div>
<h2>Faster visits, complete records, and no discharge left without a call</h2>
<p class="lead">Between January 2025 and June 2026 a Boston home care agency serving about 4,800 older adults replaced paper forms with digital forms signed in the home, checked every journal note with local AI models, routed hospital discharge alerts to care managers, and added tracking for clinical assessments and case closures. This evaluation asked whether those changes worked, for whom, and whether they will last.</p>
<div class="kpis">{''.join(f'<div class="kpi"><div class="kv">{v}</div><div class="kl">{l}</div><div class="kb">{b}</div></div>' for v, l, b in kpis)}</div>
<h3>Baseline (January 2025) vs. endline (June 2026)</h3>
<div class="key"><span><i style="background:{GRAY}"></i>Baseline</span><span><i style="background:{GREEN}"></i>Endline</span></div>
{dumbbell(dumb)}
<div class="callout"><b>Overall rating: highly effective.</b> All six indicators improved by 30 points or more. Gaps remain in Mattapan, Roxbury and East Boston, and among Vietnamese- and Haitian Creole-speaking clients, where follow-up rates are 3–6 points below the agency average.</div>
""", num=2, sec="Summary"))

P.append(page(f"""
<div class="eyebrow">1 · Program and evaluation design</div>
<h2>How the program was expected to work</h2>
<p>Before the program, care managers carried paper packets to each home visit, typed them up back at the office, and waited days for signatures. Hospital discharges reached the agency late or not at all, and clinical assessments and case closures were tracked in spreadsheets. The program set out to fix each of these with one connected system.</p>
<div class="fig">{toc_diagram()}</div>
<p class="cap">Theory of change, agreed with program leadership at the inception workshop.</p>
<h3>Evaluation questions and criteria</h3>
<p>The evaluation followed the OECD-DAC criteria. The full evaluation matrix (questions, indicators, data sources and methods) is in Annex A.</p>
<table><thead><tr><th style="width:22%">Criterion</th><th>Question</th></tr></thead>
{''.join(f'<tr><td><b>{m[0]}</b></td><td>{m[1]}</td></tr>' for m in matrix)}
</table>
""", num=3, sec="Design"))

P.append(page(f"""
<div class="eyebrow">2 · Methodology</div>
<h2>Mixed methods, built on the agency's own records</h2>
<div class="meth">
 <div><div class="mv2">1,200</div><div class="ml2">client records audited, stratified by program and neighborhood</div></div>
 <div><div class="mv2">8,400</div><div class="ml2">HL7 ADT hospital notifications tracked to follow-up</div></div>
 <div><div class="mv2">24</div><div class="ml2">home visits observed for time-motion study</div></div>
 <div><div class="mv2">18 + 21</div><div class="ml2">staff interviews and focus group participants</div></div>
</div>
<table><thead><tr><th style="width:24%">Method</th><th>What was done</th></tr></thead>
<tr><td><b>Administrative data</b></td><td>Referral, visit, assessment and closure dates pulled from the case management system with SQL; 18 months of monthly data for interrupted time-series analysis around each go-live date.</td></tr>
<tr><td><b>Hospital data</b></td><td>Discharge, admission and ER notifications received as HL7 ADT messages and through a FHIR API, matched to active clients and followed to the first contact and visit.</td></tr>
<tr><td><b>Record audit</b></td><td>A checklist audit of HIPAA, assessment and closure requirements on a stratified random sample; two reviewers, 10% double-reviewed.</td></tr>
<tr><td><b>Observation</b></td><td>Time-motion study of 24 home visits before and after digital forms, in four languages.</td></tr>
<tr><td><b>Interviews and focus groups</b></td><td>Care managers, nurses, intake staff and supervisors; coded thematically against the evaluation questions.</td></tr>
<tr><td><b>Document review</b></td><td>Policies, state program rules, training records, business associate agreements and system access lists.</td></tr>
</table>
<div class="two">
<div><h3>Data quality assurance</h3><ul>
<li>Automated completeness and range checks on every extract</li>
<li>Back-checks on 10% of audited records; inter-rater agreement κ = 0.91</li>
<li>Monthly figures reconciled to state program reports</li>
<li>One documented definition for every indicator</li></ul></div>
<div><h3>Ethics and privacy</h3><ul>
<li>Analysis on a de-identified dataset; no client names left the agency</li>
<li>All processing on agency systems, under HIPAA</li>
<li>Verbal consent for every interview; staff could decline</li>
<li>Results reported in aggregate; no cell smaller than 11</li></ul></div>
</div>
<h3>Limitations</h3>
<p>No comparison group was available, so the time-series design cannot rule out outside events. Client experience was measured only through staff accounts; a client survey is recommended for the next round.</p>
""", num=4, sec="Methodology"))

P.append(page(f"""
<div class="eyebrow">3 · Findings · Home visits</div>
<h2>The first home visit now happens in 6 days, down from 14</h2>
<p>Median days from referral to first home visit fell after digital intake went live in July 2025, and again when discharge alerts started routing to care managers in October 2025. The gain held for the rest of the period.</p>
<div class="fig">{line_chart(days, months, ymax=16, unit="", marks=[(6, "Digital forms go live"), (9, "Discharge alerts")], target=7)}</div>
<p class="cap">Median days from referral to first home visit, by month.</p>
<h3>Median days to first visit by neighborhood, endline</h3>
<div class="fig map">{m_days}</div>
{legend([5, 6, 7, 8], lambda v: f"{v} days", rev=True, note="Darker = faster")}
<p class="cap">Mattapan, Roxbury and East Boston are slowest: longer travel times and more clients needing an interpreter.</p>
""", num=5, sec="Findings"))

P.append(page(f"""
<div class="eyebrow">3 · Findings · Digital forms</div>
<h2>Forms take a third of the time, and are signed before the visit ends</h2>
<p>Staff now fill in intake, consent and assessment forms on a tablet in the client's home, in the client's language, with the client's signature captured on the spot. Fields fill from the client's record, so nothing is typed twice.</p>
<div class="key"><span><i style="background:{GRAY}"></i>Paper</span><span><i style="background:{GREEN}"></i>Digital</span></div>
{paired_bars(forms)}
<p class="cap">Average minutes to complete each form, from time-motion observation of 24 home visits.</p>
<div class="minis"><div><div class="mv2">6.2 → 0.4</div><div class="ml2">days from visit to signed form</div></div><div><div class="mv2">17% → 2%</div><div class="ml2">forms returned incomplete</div></div><div><div class="mv2">4</div><div class="ml2">languages on every form</div></div></div>
<figure><img src="pa_consent_creole.jpg"><figcaption>The consent and disclosure form in Haitian Creole: the client picks a language, then chooses what may be shared and with whom.</figcaption></figure>
""", num=6, sec="Findings"))

P.append(page(f"""
<div class="eyebrow">3 · Findings · Compliance</div>
<h2>HIPAA controls are in place, and records are complete</h2>
<div class="two">
<div><h3>HIPAA controls, baseline vs. endline</h3>
<table class="tight"><thead><tr><th>Control</th><th>2025</th><th>2026</th></tr></thead>
{''.join(f'<tr><td>{c}</td><td>{status(a)}</td><td>{status(b)}</td></tr>' for c, a, b in hipaa)}
</table>
<p class="small">9 of 10 controls met, up from 2. Training is the one gap: 84% of staff completed it on time.</p></div>
<div><h3>Clinical assessments current within 12 months</h3>
{line_chart(assess, ["Jan 25","","","","","","Jul 25","","","","","","Jan 26","","","","","Jun 26"], W=330, H=200, ymax=100, unit="%", pct=True, target=90)}
<p class="small">Each nurse now sees a list of clients whose assessment is due in the next 30 days.</p></div>
</div>
<h3>Case closures: share of closed cases meeting each requirement</h3>
<div class="key"><span><i style="background:{GRAY}"></i>Baseline</span><span><i style="background:{GREEN}"></i>Endline</span></div>
{dumbbell(closure, lab=250)}
<p class="cap">A closure checklist now blocks a case from closing until each step is done. The biggest gain was ending services in every vendor system, which stops payments for services after a client leaves.</p>
""", num=7, sec="Findings"))

notes = [("Reason for the reschedule or delay stated", 54, 94), ("Who asked for the change (client, family, staff)", 47, 92),
         ("New visit date recorded", 61, 96), ("Client or family told, and how", 43, 90), ("Risk to the client noted when service is late", 29, 85)]
P.append(page(f"""
<div class="eyebrow">3 · Findings · Journal note quality</div>
<h2>Every journal note is now reviewed, by local AI, not a 5% sample</h2>
<p>State program rules say a journal note must explain any rescheduled or delayed visit in enough detail: why it happened, who asked for it, the new date, how the client was told, and any risk to the client. Before the program, supervisors checked a small sample of notes by hand.</p>
<p>The agency now runs Qwen language models on its own server, so client information never leaves the building. Every new note is checked against the documentation rules, and notes missing a required detail go back to the care manager with the specific gap named. A supervisor reviews every flagged note before it is returned, and the model never changes a note on its own.</p>
<div class="flow">{''.join(f'<div class="fs"><b>{a}</b><span>{b}</span></div>' + ('<div class="fa">&#8594;</div>' if i<4 else '') for i,(a,b) in enumerate([("Note saved","Care manager writes the journal note"),("Local Qwen model","Checks it against each rule, on-premises"),("Gap flagged","Names the missing detail"),("Supervisor review","Confirms before it is returned"),("Note completed","Care manager adds the detail")]))}</div>
<div class="minis"><div><div class="mv2">5% → 100%</div><div class="ml2">of journal notes reviewed</div></div><div><div class="mv2">13,000+</div><div class="ml2">client records checked against program policy</div></div><div><div class="mv2">~200 hrs</div><div class="ml2">of manual chart review saved each review cycle</div></div></div>
<h3>Notes about rescheduled or delayed visits that include each required detail</h3>
<div class="key"><span><i style="background:{GRAY}"></i>Baseline (hand-checked sample)</span><span><i style="background:{GREEN}"></i>Endline (all notes)</span></div>
{dumbbell(notes, lab=270)}
<p class="cap">The model agreed with supervisors on 93% of a 300-note validation set; disagreements were reviewed and the rules were reworded where they were unclear.</p>
""", num=1, sec="Findings"))

P.append(page(f"""
<div class="eyebrow">3 · Findings · Follow-up after hospital discharge</div>
<h2>83% of clients now hear from us within 7 days of leaving the hospital</h2>
<p>Hospital notifications arrive as HL7 ADT messages and through a FHIR API. Each discharge now creates a follow-up task for the client's care manager the same day. January–June 2026:</p>
{funnel([("Discharge notifications for active clients", 1240), ("Task created for care manager the same day", 1226), ("Phone contact within 2 business days", 1118), ("Visit or reassessment within 7 days", 1029), ("Care plan updated", 968)])}
<h3>Follow-up within 7 days, by neighborhood</h3>
<div class="pair"><div><div class="ph">January 2025 · 41%</div>{m_base}</div><div><div class="ph">June 2026 · 83%</div>{m_end}</div></div>
{legend([40, 55, 70, 80], pct, note="Same scale on both maps")}
""", num=8, sec="Findings"))

P.append(page(f"""
<div class="eyebrow">3 · Findings · Equity</div>
<h2>Every language group improved, but not equally</h2>
<p>Follow-up within 7 days of discharge, by the client's preferred language. Spanish-speaking clients gained the most, after the forms and the follow-up call script were translated. Vietnamese and Haitian Creole remain below the average of 83%.</p>
<div class="key"><span><i style="background:{GRAY}"></i>Baseline</span><span><i style="background:{GREEN}"></i>Endline</span></div>
{dumbbell(lang, lab=150)}
<h3>What staff told us</h3>
<table><thead><tr><th style="width:34%">Theme</th><th>What we heard</th><th class="n" style="width:14%">Interviews</th></tr></thead>
<tr><td><b>Less time on paperwork</b></td><td>Care managers finish notes in the home and spend the time saved on calls and visits.</td><td class="n">16 of 18</td></tr>
<tr><td><b>Discharge alerts change the day</b></td><td>Staff learn of a hospital stay the same day instead of weeks later from the family.</td><td class="n">14 of 18</td></tr>
<tr><td><b>Interpreter scheduling is the bottleneck</b></td><td>Follow-up waits for an interpreter for less common languages.</td><td class="n">9 of 18</td></tr>
<tr><td><b>Tablets in low-signal buildings</b></td><td>Forms save offline and sync later, but staff want this to be clearer on screen.</td><td class="n">6 of 18</td></tr>
</table>
""", num=9, sec="Equity"))

P.append(page(f"""
<div class="eyebrow">4 · Conclusions and recommendations</div>
<h2>Keep it, extend it, and close the language gap</h2>
<table><thead><tr><th style="width:22%">Criterion</th><th>Conclusion</th><th style="width:15%">Rating</th></tr></thead>
<tr><td><b>Relevance</b></td><td>Fixed the agency's largest documented compliance and timeliness problems.</td><td>{status("Met").replace("Met","High")}</td></tr>
<tr><td><b>Effectiveness</b></td><td>All six outcome indicators improved by 30+ points.</td><td>{status("Met").replace("Met","High")}</td></tr>
<tr><td><b>Efficiency</b></td><td>About 5.5 staff hours saved per care manager each week, on existing licenses.</td><td>{status("Met").replace("Met","High")}</td></tr>
<tr><td><b>Equity</b></td><td>Gains for every group; gaps remain for two languages and three neighborhoods.</td><td>{status("Partial").replace("Partial","Moderate")}</td></tr>
<tr><td><b>Sustainability</b></td><td>Staff run forms and alerts in-house; reports still depend on one analyst.</td><td>{status("Partial").replace("Partial","Moderate")}</td></tr>
</table>
<h3>Recommendations</h3>
<table><thead><tr><th style="width:5%">#</th><th>Recommendation</th><th style="width:12%">Priority</th><th style="width:15%">Timeframe</th></tr></thead>
{''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in recs)}
</table>
<h3>Lessons learned</h3>
<ul><li>Build forms with the staff who fill them in; the first drafts were cut by a third after two field tests.</li>
<li>Translate the follow-up call script, not only the forms. Language gains came after both were done.</li>
<li>Agree on indicator definitions before go-live, so baseline and endline measure the same thing.</li></ul>
""", num=10, sec="Conclusions"))

P.append(page(f"""
<div class="eyebrow">Annex A</div>
<h2>Evaluation matrix</h2>
<table class="tight"><thead><tr><th style="width:15%">Criterion</th><th style="width:22%">Question</th><th>Indicators</th><th>Sources</th><th style="width:15%">Method</th></tr></thead>
{''.join(f'<tr><td><b>{a}</b></td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in matrix)}
</table>
<h2 style="margin-top:18pt">About the evaluator</h2>
<p><b>Enrique Ponce</b> leads Ponce Consulting and has 10+ years working with data in health, housing and human services. He has led evaluation, data and systems work for a Boston home care agency, an academic medical center and community development organizations, including HL7 and FHIR hospital data, HIPAA-compliant systems, and dashboards for funders and leadership. He is a Salesforce Certified Administrator and a Certified Associate in Project Management (CAPM), is completing a Ph.D. in Artificial Intelligence, and works in English and Spanish.</p>
<p class="small" style="margin-top:14pt">{NOTE}</p>
""", num=11, sec="Annex"))

CSS = f"""
@page {{ size: Letter; margin: 0; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; font: 10pt/1.42 "Segoe UI", Arial, sans-serif; color: {INK}; -webkit-print-color-adjust: exact; }}
.page {{ width: 8.5in; height: 11in; padding: 0.6in 0.7in 0.75in; position: relative; overflow: hidden; page-break-after: always; background: #fff; }}
.foot {{ position: absolute; left: .7in; right: .7in; bottom: .38in; display: flex; justify-content: space-between; font-size: 7.5pt; color: {MUTED}; border-top: .75pt solid {RULE}; padding-top: 5pt; letter-spacing: .02em; }}
.eyebrow {{ font-size: 8pt; letter-spacing: .14em; text-transform: uppercase; color: {RUST}; font-weight: 600; margin-bottom: 4pt; }}
h2 {{ font: 600 19pt/1.18 Georgia, serif; color: {DEEP}; margin: 0 0 9pt; }}
h3 {{ font: 600 10pt "Segoe UI", Arial, sans-serif; color: {DEEP}; margin: 11pt 0 5pt; }}
p {{ margin: 0 0 6pt; }} .lead {{ font-size: 11pt; color: #34302b; }}
.small {{ font-size: 8.5pt; color: {MUTED}; }} .cap {{ font-size: 8.5pt; color: {MUTED}; margin-top: 2pt; }}
ul {{ margin: 0 0 6pt; padding-left: 14pt; }} li {{ margin-bottom: 2pt; }}
table {{ width: 100%; border-collapse: collapse; font-size: 9pt; margin: 3pt 0 8pt; }}
th {{ background: {DEEP}; color: #fff; text-align: left; padding: 4pt 6pt; font-weight: 600; }}
td {{ border-bottom: .75pt solid {RULE}; padding: 3.5pt 6pt; vertical-align: top; }}
table.tight td, table.tight th {{ padding: 2.6pt 5pt; font-size: 8.4pt; }}
td.n, th.n {{ text-align: right; }}
svg text {{ font-family: "Segoe UI", Arial, sans-serif; }}
.ax {{ font-size: 9px; fill: {MUTED}; }} .tl {{ font-size: 11px; fill: {INK}; }} .vl {{ font-size: 10px; fill: {MUTED}; }}
.vb {{ font-size: 11px; fill: {INK}; font-weight: 700; }} .an {{ font-size: 9.5px; fill: {RUST}; font-weight: 600; }}
.th {{ font-size: 11px; fill: #fff; font-weight: 700; letter-spacing: .04em; }} .bx {{ font-size: 9.6px; fill: {INK}; }}
.ml {{ font-size: 8.5px; fill: {INK}; font-weight: 600; paint-order: stroke; stroke: #fff; stroke-width: 2.6px; }}
.mv {{ font-size: 8.5px; fill: {INK}; paint-order: stroke; stroke: #fff; stroke-width: 2.6px; }}
.key {{ display: flex; gap: 14pt; font-size: 8.5pt; color: {MUTED}; margin: 0 0 2pt; }} .key i, .lg i {{ display: inline-block; width: 9pt; height: 9pt; border-radius: 50%; margin-right: 4pt; vertical-align: -1pt; }}
.legend {{ display: flex; gap: 10pt; font-size: 8pt; color: {MUTED}; align-items: center; margin: 2pt 0 3pt; }} .lg i {{ border-radius: 2pt; }} .lgn {{ margin-left: auto; font-style: italic; }}
.kpis {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 8pt; margin: 10pt 0 6pt; }}
.kpi {{ background: {BG}; border-top: 2.5pt solid {GREEN}; padding: 8pt 10pt 9pt; }}
.kv {{ font: 600 22pt/1 Georgia, serif; color: {DEEP}; }} .kl {{ font-size: 8.6pt; margin-top: 4pt; line-height: 1.3; }} .kb {{ font-size: 8pt; color: {MUTED}; margin-top: 3pt; }}
.callout {{ background: #eef4f0; border-left: 3pt solid {GREEN}; padding: 8pt 11pt; font-size: 9.4pt; margin-top: 8pt; }}
.fig {{ margin: 4pt 0 2pt; }} .fig.map {{ width: 70%; margin: 0 auto; }}
.meth, .minis {{ display: grid; grid-template-columns: repeat(4, 1fr); gap: 8pt; margin: 4pt 0 10pt; }} .minis {{ grid-template-columns: repeat(3, 1fr); margin: 8pt 0 10pt; }}
.meth > div, .minis > div {{ background: {BG}; padding: 8pt 9pt; border-top: 2.5pt solid {RUST}; }}
.mv2 {{ font: 600 17pt/1 Georgia, serif; color: {DEEP}; }} .ml2 {{ font-size: 8.3pt; margin-top: 4pt; line-height: 1.3; color: #34302b; }}
.two {{ display: grid; grid-template-columns: 1fr 1fr; gap: 18pt; }}
.pair {{ display: grid; grid-template-columns: 1fr 1fr; gap: 14pt; }} .ph {{ font: 600 10pt Georgia, serif; color: {DEEP}; text-align: center; margin-bottom: 2pt; }}
figure {{ margin: 6pt 0 0; }} figure img {{ width: 100%; border: .75pt solid {RULE}; display: block; }} figcaption {{ font-size: 8.5pt; color: {MUTED}; margin-top: 3pt; }}
.flow {{ display: flex; align-items: stretch; gap: 4pt; margin: 8pt 0 6pt; }} .fs {{ flex: 1; background: #eef4f0; border: .75pt solid #c9d9d1; border-radius: 4pt; padding: 6pt; font-size: 8.2pt; line-height: 1.3; }} .fs b {{ display: block; color: {DEEP}; font-size: 8.8pt; margin-bottom: 2pt; }} .fa {{ align-self: center; color: {RUST}; font-weight: 700; }}
.st {{ white-space: nowrap; font-size: 8.4pt; }}
.cover {{ background: {DEEP}; color: #fff; padding: 0; }}
.cv-map {{ position: absolute; right: -0.9in; top: 0.5in; width: 7.6in; opacity: .9; }}
.cv-top {{ position: absolute; left: .75in; top: .7in; font-size: 9pt; letter-spacing: .3em; color: #e9b9a6; font-weight: 600; }}
.cv-body {{ position: absolute; left: .75in; right: .75in; bottom: .8in; }}
.cv-kick {{ font-size: 9.5pt; letter-spacing: .08em; color: #b9d6c8; text-transform: uppercase; margin-bottom: 8pt; }}
.cv-h {{ font: 600 40pt/1.05 Georgia, serif; margin: 0 0 12pt; max-width: 6in; }}
.cv-sub {{ font-size: 12.5pt; line-height: 1.4; color: #dfe9e3; max-width: 5.6in; margin-bottom: 22pt; }}
.cv-by {{ font-size: 10pt; line-height: 1.5; border-top: 1pt solid #e9b9a6; padding-top: 10pt; width: 3.6in; margin-bottom: 18pt; }}
.cv-note {{ font-size: 8pt; color: #a9c4b8; max-width: 5.8in; line-height: 1.4; }}
"""
html = f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Sample Evaluation Report</title><style>{CSS}</style></head><body>{"".join(P)}</body></html>'
(D / "report.html").write_text(html, encoding="utf-8")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="msedge"); pg = await b.new_page()
        await pg.goto((D / "report.html").as_uri()); await pg.wait_for_timeout(500)
        await pg.pdf(path=str(OUT), width="8.5in", height="11in", print_background=True, margin={"top": "0", "bottom": "0", "left": "0", "right": "0"})
        await b.close()
asyncio.run(main())

import pymupdf
from PIL import Image
d = pymupdf.open(str(OUT)); print("pages", len(d))
ims = []
for pg in d:
    pm = pg.get_pixmap(dpi=60); ims.append(Image.frombytes("RGB", (pm.width, pm.height), pm.samples))
W, H = ims[0].size; cols = 4; rows = math.ceil(len(ims) / cols)
s = Image.new("RGB", (W * cols, H * rows), "white")
for k, im in enumerate(ims): s.paste(im, ((k % cols) * W, (k // cols) * H))
s.save(D / "sheet.png")
