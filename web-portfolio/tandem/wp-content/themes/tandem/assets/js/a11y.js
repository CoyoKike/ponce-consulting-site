/* Accessibility menu: a round button that is always on screen, and a panel of display tools.
   Settings are kept in localStorage so they stay on every page and visit. */
(function(){
  var KEY = 'tandemA11y', SIZES = [1, 1.25, 1.5, 1.75];
  var st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  var html = document.documentElement;

  var ICON = {
    person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2"/><path d="M4 7.6c2.7.8 5.3 1.2 8 1.2s5.3-.4 8-1.2l.5 1.9c-2.1.7-4.2 1.1-6.3 1.3v3.4l2.3 7.6-1.9.6-2.6-6.9-2.6 6.9-1.9-.6 2.3-7.6v-3.4c-2.1-.2-4.2-.6-6.3-1.3z"/></svg>',
    size: '<svg viewBox="0 0 24 24"><path d="M3 6V4h11v2M8.5 4v15M6 19h5M13 11v-1.5h8V11M17 9.5V19M15 19h4"/></svg>',
    line: '<svg viewBox="0 0 24 24"><path d="M10 5h11M10 12h11M10 19h11M4 8l2-3 2 3M4 16l2 3 2-3M6 5v14"/></svg>',
    align: '<svg viewBox="0 0 24 24"><path d="M3 5h18M3 10h12M3 15h18M3 20h12"/></svg>',
    font: '<svg viewBox="0 0 24 24"><path d="M3 19l5-14 5 14M5 14h6M15 13.5c.6-1.3 1.7-2 3-2 1.9 0 3 1.1 3 3V19M21 16.2c-.9-.6-2-.8-3-.8-1.5 0-2.7.8-2.7 2.1 0 1.1.9 1.8 2.1 1.8 1.6 0 2.8-1 3.6-2.4"/></svg>',
    contrast: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" class="fill"/></svg>',
    gray: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z" class="fill"/></svg>',
    img: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6M3 3l18 18"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3M3 3l18 18"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
    mask: '<svg viewBox="0 0 24 24"><path d="M3 4h18M3 20h18"/><rect x="5" y="9" width="14" height="6" rx="1.5"/></svg>',
    focus: '<svg viewBox="0 0 24 24"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><circle cx="12" cy="12" r="1.6" class="fill"/></svg>',
    struct: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var GROUPS = [
    ['Text', [['size', 'Text size'], ['line', 'Line height'], ['align', 'Text align'], ['font', 'Readable font']]],
    ['Visual', [['contrast', 'Contrast'], ['gray', 'Grayscale'], ['img', 'Hide images'], ['pause', 'Pause animations']]],
    ['Orientation', [['link', 'Highlight links'], ['mask', 'Reading mask'], ['focus', 'Outline focus'], ['struct', 'Page structure']]]
  ];

  var btn = document.createElement('button');
  btn.className = 'a11y-btn'; btn.type = 'button';
  btn.setAttribute('aria-label', 'Accessibility options'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11yPanel');
  btn.innerHTML = ICON.person;

  var panel = document.createElement('div');
  panel.className = 'a11y-panel'; panel.id = 'a11yPanel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Accessibility');
  var h = '<div class="a11y-head"><span class="a11y-title">' + ICON.person + 'Accessibility</span>' +
          '<button type="button" class="a11y-icon" data-act="reset" aria-label="Reset all settings">' + ICON.reset + '</button>' +
          '<button type="button" class="a11y-icon" data-act="close" aria-label="Close">' + ICON.close + '</button></div><div class="a11y-body">';
  GROUPS.forEach(function(g){
    h += '<section class="a11y-group"><h2>' + g[0] + '</h2><div class="a11y-grid">';
    g[1].forEach(function(t){
      h += '<button type="button" class="a11y-tool" data-k="' + t[0] + '" aria-pressed="false"><span class="a11y-ico">' + ICON[t[0]] + '</span><span class="a11y-lbl">' + t[1] +
           (t[0] === 'size' ? '<span class="a11y-steps"><i></i><i></i><i></i></span>' : '') + '</span></button>';
    });
    h += '</div></section>';
  });
  h += '<nav class="a11y-struct" hidden aria-label="Page structure"></nav></div>';
  panel.innerHTML = h;
  var mask = document.createElement('div'); mask.className = 'a11y-mask'; mask.hidden = true;
  mask.innerHTML = '<div></div><div></div>';
  document.body.append(btn, panel, mask);

  /* text size: scale each text element from its own starting size */
  var sized = [];
  function applySize(f){
    if (!sized.length) document.querySelectorAll('main *, .site-foot *, .modal *').forEach(function(el){
      if (el.closest('.a11y-panel')) return;
      for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.textContent.trim()) { sized.push([el, parseFloat(getComputedStyle(el).fontSize)]); break; }
    });
    sized.forEach(function(s){ s[0].style.fontSize = f === 1 ? '' : (s[1] * f) + 'px'; });
    if (f === 1) sized = [];
  }
  function moveMask(y){ var a = mask.children[0], b = mask.children[1]; a.style.height = Math.max(0, y - 60) + 'px'; b.style.top = (y + 60) + 'px'; }
  addEventListener('mousemove', function(e){ if (!mask.hidden) moveMask(e.clientY); });
  addEventListener('touchmove', function(e){ if (!mask.hidden) moveMask(e.touches[0].clientY); }, { passive: true });

  function buildStruct(){
    var nav = panel.querySelector('.a11y-struct'), out = '';
    document.querySelectorAll('main h1, main h2, main h3').forEach(function(hd, i){
      if (!hd.offsetParent || !hd.textContent.trim()) return;
      if (!hd.id) hd.id = 'a11y-h' + i;
      out += '<a href="#' + hd.id + '" class="lv' + hd.tagName[1] + '">' + hd.textContent.trim() + '</a>';
    });
    nav.innerHTML = '<h2>Page structure</h2>' + out;
  }

  function apply(){
    var f = SIZES[st.size || 0];
    applySize(f);
    ['line', 'align', 'font', 'contrast', 'gray', 'img', 'pause', 'link', 'focus'].forEach(function(k){ html.classList.toggle('a11y-' + k, !!st[k]); });
    mask.hidden = !st.mask; if (st.mask) moveMask(innerHeight / 2);
    var sn = panel.querySelector('.a11y-struct'); sn.hidden = !st.struct; if (st.struct) buildStruct();
    panel.querySelectorAll('.a11y-tool').forEach(function(b){
      var k = b.dataset.k, on = k === 'size' ? (st.size || 0) > 0 : !!st[k];
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      if (k === 'size') {
        b.querySelector('.a11y-lbl').firstChild.textContent = on ? 'Text size ' + f.toFixed(2) + 'x' : 'Text size';
        b.querySelectorAll('.a11y-steps i').forEach(function(s, n){ s.classList.toggle('on', n < (st.size || 0)); });
      }
    });
    if (st.pause) document.querySelectorAll('video').forEach(function(v){ v.pause(); });
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  function open(on){
    panel.hidden = !on; btn.setAttribute('aria-expanded', on);
    if (on) panel.querySelector('.a11y-tool').focus(); else btn.focus();
  }
  btn.addEventListener('click', function(){ open(panel.hidden); });
  panel.addEventListener('click', function(e){
    var t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.act === 'close') return open(false);
    if (t.dataset.act === 'reset') { st = {}; return apply(); }
    if (t.dataset.k === 'size') st.size = ((st.size || 0) + 1) % SIZES.length;
    else if (t.dataset.k) st[t.dataset.k] = !st[t.dataset.k];
    else if (t.tagName === 'A') { e.preventDefault(); var to = document.querySelector(t.getAttribute('href')); if (to) to.scrollIntoView({ block: 'start' }); return; }
    apply();
  });
  addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) open(false); });

  if (Object.keys(st).length) addEventListener('load', apply); else apply();
})();
