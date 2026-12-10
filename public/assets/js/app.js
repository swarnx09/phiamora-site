/* =====================================================================
   PHIAMORA — site runtime
   • Content is published from /admin into Firestore (document site/live).
   • Every page load reads the latest version, and open pages re-check
     every 20 seconds (and whenever the tab is focused) — so published
     changes appear within seconds without a redeploy.
   • No secrets live here. The Firebase web config is public by design;
     who can CHANGE content is enforced by firestore.rules on Google's side.
   ===================================================================== */
(function () {
'use strict';
var CFG = window.FIREBASE_CONFIG || {};
var CONFIGURED = !!(CFG.projectId && CFG.apiKey && !/YOUR_|REPLACE/i.test(CFG.projectId + CFG.apiKey));
var PREVIEW = /[?&]preview=1(&|$)/.test(location.search);
var FORCE_PROMO = (location.search.match(/[?&]promo=([\w-]{1,80})/) || [])[1] || '';
var SAFE = window.PHI_SAFE || {};
var e = SAFE.e, url = SAFE.url, digits = SAFE.digits, imgSrc = SAFE.imgSrc;
var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
var LS = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (x) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} } };
var SS = { get: function (k) { try { return sessionStorage.getItem(k); } catch (x) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (x) {} } };
var SYNC_MS = 20000, CACHE = 'phi:live:v1';
if (PREVIEW) document.documentElement.classList.add('preview');

/* ---------------- Firestore (public read-only REST) ---------------- */
function fsUrl(path) { return 'https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(CFG.projectId) + '/databases/(default)/documents/' + path + '?key=' + encodeURIComponent(CFG.apiKey); }
function getJSON(u, ms) {
  return new Promise(function (res, rej) {
    var done = false, t = setTimeout(function () { if (!done) { done = true; rej(new Error('timeout')); } }, ms || 8000);
    fetch(u, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { if (!done) { done = true; clearTimeout(t); res(j); } }, function (er) { if (!done) { done = true; clearTimeout(t); rej(er); } });
  });
}
function loadLive(ms) {
  if (!CONFIGURED) return Promise.reject(new Error('Firebase is not configured'));
  return getJSON(fsUrl('site/live'), ms).then(function (d) {
    var f = d.fields || {};
    var site = JSON.parse(f.content.stringValue), jobs = JSON.parse(f.jobs.stringValue);
    if (!site || typeof site !== 'object' || !jobs || typeof jobs !== 'object') throw new Error('bad content');
    return { site: site, jobs: jobs, ver: String((f.version && (f.version.integerValue || f.version.doubleValue)) || d.updateTime || '') };
  });
}
var assetMem = {};
function loadAsset(id) {
  if (assetMem[id]) return assetMem[id];
  var c = LS.get('phi:asset:' + id);
  if (typeof c === 'string' && imgSrc(c)) return (assetMem[id] = Promise.resolve(c));
  assetMem[id] = getJSON(fsUrl('assets/' + encodeURIComponent(id)), 10000).then(function (d) {
    var v = d.fields && d.fields.data && d.fields.data.stringValue;
    if (!v || !/^data:image\//.test(v) || !imgSrc(v)) throw new Error('bad image');
    if (v.length < 450000) LS.set('phi:asset:' + id, v);
    return v;
  });
  return assetMem[id];
}
function setupImages(root) {
  root.querySelectorAll('img[data-fb]').forEach(function (im) {
    if (im.dataset.bound) return; im.dataset.bound = '1';
    im.addEventListener('error', function () { var f = im.getAttribute('data-fb'); if (f && im.getAttribute('src') !== f) { im.removeAttribute('data-fb'); im.src = f; } });
  });
  root.querySelectorAll('img[data-asset]').forEach(function (im) {
    var id = im.getAttribute('data-asset'); im.removeAttribute('data-asset');
    loadAsset(id).then(function (v) { im.src = v; }, function () { var f = im.getAttribute('data-fb'); if (f) im.src = f; });
  });
}

/* ---------------- intro ---------------- */
var introEnd = 0;
function intro(S) {
  var I = S.intro || {}, B = S.brand || {};
  if (PREVIEW || I.enabled === false || REDUCE) return 0;
  if (I.oncePerSession !== false) { if (SS.get('phi:intro')) return 0; SS.set('phi:intro', '1'); }
  var s = Math.max(1.5, Math.min(5, parseFloat(I.seconds) || 2.8)), el = document.createElement('div');
  el.id = 'intro'; el.setAttribute('aria-hidden', 'true'); el.style.setProperty('--hold', (s - 0.7) + 's');
  var ch = imgSrc(B.character) || '/assets/img/character.svg';
  el.innerHTML = '<div class="in"><div class="char-wrap"><div class="char-glow"></div><div class="char-plate">'
    + (/^asset:/.test(ch) ? '<img class="char-img" alt="" data-fb="/assets/img/character.svg" data-asset="' + e(ch.slice(6)) + '" src="/assets/img/character.svg">' : '<img class="char-img" alt="" data-fb="/assets/img/character.svg" src="' + e(ch) + '">')
    + '</div></div>' + (I.title ? '<div class="tag">' + e(I.title) + '</div>' : '') + (I.tagline ? '<div class="subtag">' + e(I.tagline) + '</div>' : '') + '<div class="bar"><i></i></div></div>';
  document.body.prepend(el); setupImages(el); document.documentElement.classList.add('intro-on');
  introEnd = Date.now() + s * 1000;
  setTimeout(function () { el.remove(); document.documentElement.classList.remove('intro-on'); }, s * 1000 + 150);
  return s * 1000;
}

/* ---------------- per-render behaviour ---------------- */
var timers = [], observers = [], fx = [], FX3D = false, cfLay = null, cfIdx = 0, tiltEl = null;
var FINE = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
function every(fn, ms) { timers.push(setInterval(fn, ms)); }
function cleanup() { timers.forEach(clearInterval); timers = []; observers.forEach(function (o) { o.disconnect(); }); observers = []; fx.forEach(function (f) { try { f.destroy(); } catch (x) {} }); fx = []; cfLay = null; tiltEl = null; }
function clocks() {
  var o = { hour: 'numeric', minute: '2-digit', hour12: true };
  function u() { try { var a = document.getElementById('clock-ny'), b = document.getElementById('clock-indore');
    if (a) a.textContent = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'America/New_York' }, o)).format(new Date());
    if (b) b.textContent = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: 'Asia/Kolkata' }, o)).format(new Date());
    document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: el.getAttribute('data-clock') === 'ny' ? 'America/New_York' : 'Asia/Kolkata' }, o)).format(new Date()); }); } catch (x) {} }
  u(); every(u, 15000);
}
function shiftTick() {
  function u() {
    var h = 0, m = 0; try { new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', hour12: false, timeZone: 'America/New_York' }).formatToParts(new Date()).forEach(function (x) { if (x.type === 'hour') h = +x.value % 24; if (x.type === 'minute') m = +x.value; }); } catch (x) {}
    var n = document.getElementById('now'), l = document.getElementById('now-label'); if (!n) return;
    var a = +n.dataset.start || 9, b = +n.dataset.end || 17; n.style.left = ((h + m / 60) / 24 * 100) + '%';
    if (l) { var on = h >= a && h < b; l.textContent = (on ? 'Pod is on shift now' : 'Next shift starts ' + (a % 12 || 12) + (a < 12 ? ' AM' : ' PM') + ' ET') + ' · ' + (h % 12 || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM') + ' ET'; }
  }
  u(); every(u, 30000);
}
function reviews(S) {
  var T = S.testimonials || {}, box = document.getElementById('hero-review'), items = T.items || [];
  if (!box || !items.length) return;
  var i = 0, paused = false, badge = T.badge;
  box.innerHTML = '<div class="hr-card"><div class="hr-av"></div><div class="hr-body"><div class="hr-top"><span class="hr-stars"></span>' + (badge ? '<span class="hr-badge"></span>' : '') + '</div><p class="hr-q"></p><div class="hr-who"></div></div></div><div class="hr-dots" role="group" aria-label="Choose review"></div>';
  var card = box.querySelector('.hr-card'), av = box.querySelector('.hr-av'), st = box.querySelector('.hr-stars'), q = box.querySelector('.hr-q'), who = box.querySelector('.hr-who'), dots = box.querySelector('.hr-dots');
  if (badge) box.querySelector('.hr-badge').textContent = badge;
  items.forEach(function (_, n) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show review ' + (n + 1)); b.addEventListener('click', function () { show(n); }); dots.appendChild(b); });
  function fill() { var t = items[i]; av.textContent = t.initials || ''; st.textContent = '★'.repeat(Math.max(1, Math.min(5, +t.rating || 5))); q.textContent = '“' + (t.short || t.quote || '') + '”'; who.textContent = [t.role, t.company].filter(Boolean).join(' · ');
    Array.prototype.forEach.call(dots.children, function (d, n) { d.classList.toggle('on', n === i); d.setAttribute('aria-pressed', n === i); }); }
  function show(n) { i = (n + items.length) % items.length; if (REDUCE) { fill(); return; } card.classList.add('swap'); setTimeout(function () { fill(); card.classList.remove('swap'); }, 260); }
  box.addEventListener('mouseenter', function () { paused = true; }); box.addEventListener('mouseleave', function () { paused = false; });
  fill(); if (!REDUCE) every(function () { if (!paused && !document.hidden) show(i + 1); }, 6000);
}
function reveal() {
  var els = document.querySelectorAll('section:not(#top) h2,section:not(#top) .pro-card:not(.cf-card):not(.tile3),.cf,.board3,.st3,#about blockquote,.mq,.shift');
  if (REDUCE || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: .12 }); observers.push(io);
  els.forEach(function (el) { el.classList.add('rv'); var sib = Array.prototype.indexOf.call(el.parentNode.children, el); el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms'; io.observe(el); });
  var co = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; co.unobserve(en.target);
    var el = en.target, t = el.textContent; if (!/\d/.test(t)) return; var t0 = performance.now();
    (function f(n) { var p = Math.min((n - t0) / 1400, 1), k = 1 - Math.pow(1 - p, 3); el.textContent = t.replace(/\d+/g, function (d) { return Math.round(d * k); }); if (p < 1) requestAnimationFrame(f); else el.textContent = t; })(t0); }); }, { threshold: .6 }); observers.push(co);
  document.querySelectorAll('#stats .st3-v').forEach(function (s) { co.observe(s); });
}

/* ---------------- popups & announcement bar ---------------- */
var popShown = false;
function promoOk(p, force) {
  if (!p || !p.id) return false; if (force) return true; if (!p.active) return false;
  var now = Date.now(); if (p.start && Date.parse(p.start) > now) return false; if (p.end && Date.parse(p.end) <= now) return false;
  if (PREVIEW) return p.type === 'bar';
  var k = 'phi:promo:' + p.id; if (p.frequency === 'once' && LS.get(k)) return false; if (p.frequency === 'session' && SS.get(k)) return false; return true;
}
function promoSeen(p) { if (PREVIEW) return; var k = 'phi:promo:' + p.id; if (p.frequency === 'once') LS.set(k, Date.now()); SS.set(k, '1'); }
var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function promos(S) {
  var old = document.getElementById('promo-bar'); if (old) old.remove(); document.documentElement.style.setProperty('--bar-h', '0px');
  var bar = null, pop = null;
  (S.promos || []).forEach(function (p) { var f = FORCE_PROMO && p.id === FORCE_PROMO; if (p.type === 'bar' && !bar && promoOk(p, f)) bar = p; if (p.type !== 'bar' && !pop && promoOk(p, f)) pop = p; });
  var head = document.getElementById('nav');
  if (bar) {
    var b = document.createElement('div'); b.className = 'promo-bar'; b.id = 'promo-bar'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Announcement');
    b.innerHTML = '<span>' + (bar.title ? '<b>' + e(bar.title) + '</b> ' : '') + e(bar.text) + '</span>' + (bar.ctaLabel ? '<a href="' + e(url(bar.ctaUrl)) + '">' + e(bar.ctaLabel) + '</a>' : '') + '<button class="x" type="button" aria-label="Dismiss announcement">' + X + '</button>';
    if (head) head.prepend(b);
    var setH = function () { var x = document.getElementById('promo-bar'); document.documentElement.style.setProperty('--bar-h', (x ? x.offsetHeight : 0) + 'px'); }; setH();
    b.querySelector('.x').addEventListener('click', function () { promoSeen(bar); b.remove(); setH(); });
  }
  if (pop && !popShown) { popShown = true; var delay = FORCE_PROMO ? 300 : Math.max(0, Math.min(60, +pop.delay || 0)) * 1000; setTimeout(function () { showPopup(pop); }, delay + Math.max(0, introEnd - Date.now())); }
}
function showPopup(p) {
  if (document.querySelector('.pop')) return;
  var prev = document.activeElement, ov = document.createElement('div'); ov.className = 'pop'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'pop-t');
  var im = imgSrc(p.image);
  ov.innerHTML = '<canvas class="fx" aria-hidden="true"></canvas><div class="pop-card"><button class="pop-x" type="button" aria-label="Close">' + X + '</button>'
    + (im ? (/^asset:/.test(im) ? '<img alt="" data-asset="' + e(im.slice(6)) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">' : '<img alt="" src="' + e(im) + '">') : '')
    + '<div class="pop-body"><span class="pop-tag">Announcement</span><h2 id="pop-t">' + e(p.title) + '</h2>' + (p.text ? '<p>' + e(p.text) + '</p>' : '')
    + (p.ctaLabel ? '<a class="btn-primary inline-block px-7 py-3 rounded-xl text-sm font-bold text-white" href="' + e(url(p.ctaUrl)) + '">' + e(p.ctaLabel) + ' →</a>' : '') + '</div></div>';
  document.body.appendChild(ov); setupImages(ov); promoSeen(p);
  requestAnimationFrame(function () { ov.classList.add('show'); });
  var stopFx = REDUCE ? null : effect(ov.querySelector('canvas'), p.effect);
  function close() { ov.classList.remove('show'); if (stopFx) stopFx(); document.removeEventListener('keydown', key); setTimeout(function () { ov.remove(); }, 400); if (prev && prev.focus) prev.focus(); }
  function key(ev) { if (ev.key === 'Escape') close(); if (ev.key === 'Tab') { var f = ov.querySelectorAll('button,a'), a = f[0], z = f[f.length - 1]; if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } } }
  ov.addEventListener('click', function (ev) { if (ev.target === ov || ev.target.closest('.pop-x') || ev.target.closest('.pop-body a')) close(); });
  document.addEventListener('keydown', key); setTimeout(function () { ov.querySelector('.pop-x').focus(); }, 50);
}
function effect(cv, kind) {
  if (!kind || kind === 'none') return null;
  var ctx = cv.getContext('2d'), W, H, dpr = Math.min(2, window.devicePixelRatio || 1), parts = [], raf, t0 = performance.now();
  W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  var C = ['#f1d3a8', '#d4a373', '#a4633e', '#f6ece2', '#e9b97f'];
  for (var i = 0; i < (kind === 'confetti' ? 140 : 90); i++) parts.push({ x: Math.random() * W, y: kind === 'lanterns' ? H + Math.random() * H : Math.random() * H - (kind === 'confetti' ? H : 0), r: Math.random(), v: .3 + Math.random(), a: Math.random() * 6.28, c: C[i % 5] });
  function f(now) {
    var t = (now - t0) / 1000; ctx.clearRect(0, 0, W, H); ctx.globalAlpha = Math.min(1, Math.max(0, (14 - t) / 2));
    parts.forEach(function (p) {
      if (kind === 'confetti') { p.y += 1.4 + p.v * 2; p.x += Math.sin(t * 2 + p.a) * .8; p.a += .05; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; } ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-4, -2, 8, 4 + p.r * 3); ctx.restore(); }
      else if (kind === 'snow') { p.y += .4 + p.v * .9; p.x += Math.sin(t + p.a) * .4; if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; } ctx.fillStyle = 'rgba(255,255,255,' + (.4 + p.r * .5) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, 1 + p.r * 2.2, 0, 7); ctx.fill(); }
      else if (kind === 'lanterns') { p.y -= .35 + p.v * .6; p.x += Math.sin(t * .6 + p.a) * .3; if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; } var rr = 3 + p.r * 5, g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr * 4); g.addColorStop(0, 'rgba(255,214,150,.95)'); g.addColorStop(.25, 'rgba(233,160,90,.45)'); g.addColorStop(1, 'rgba(164,99,62,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 4, 0, 7); ctx.fill(); }
      else { var tw = .5 + .5 * Math.sin(t * (1.5 + p.v * 2) + p.a), s = (1 + p.r * 2.4) * tw; p.y -= .15 * p.v; if (p.y < -5) p.y = H + 5; ctx.fillStyle = 'rgba(241,211,168,' + (.25 + tw * .75) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 2.4); ctx.lineTo(p.x + s * .6, p.y - s * .6); ctx.lineTo(p.x + s * 2.4, p.y); ctx.lineTo(p.x + s * .6, p.y + s * .6); ctx.lineTo(p.x, p.y + s * 2.4); ctx.lineTo(p.x - s * .6, p.y + s * .6); ctx.lineTo(p.x - s * 2.4, p.y); ctx.lineTo(p.x - s * .6, p.y - s * .6); ctx.fill(); }
    });
    if (t < 16) raf = requestAnimationFrame(f);
  }
  raf = requestAnimationFrame(f); return function () { cancelAnimationFrame(raf); };
}

/* ---------------- render ---------------- */
var current = '', liveVer = '';
function setMeta(S) {
  var seo = S.seo || {}, hd = document.head; document.title = seo.title || 'Phiamora';
  function m(attr, key, val) { if (!val) return; var el = hd.querySelector('meta[' + attr + '="' + key + '"]'); if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); hd.appendChild(el); } el.setAttribute('content', val); }
  var base = /^https:\/\/[^\s"'<>]+$/.test(seo.canonical || '') ? seo.canonical.replace(/\/+$/, '') : location.origin;
  m('name', 'description', seo.description); m('property', 'og:title', seo.title); m('property', 'og:description', seo.description); m('property', 'og:type', 'website'); m('property', 'og:url', base + '/');
  var og = imgSrc(seo.ogImage); if (og && !/^(asset:|data:)/.test(og)) m('property', 'og:image', /^https:/.test(og) ? og : base + '/' + og.replace(/^\/+/, ''));
  var ld = document.getElementById('ld'); if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld'; hd.appendChild(ld); }
  var I = S.info || {}; ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: (S.brand || {}).name || 'Phiamora', url: base + '/', email: I.email, address: I.address, sameAs: [I.linkedinUrl].filter(function (x) { return /^https:\/\//.test(x || ''); }) }).replace(/</g, '\\u003c');
}
/* ---------------- 3D effects ---------------- */
function effects3d() {
  var P = window.PhiFX; if (!P) return;
  var g = document.getElementById('globe3d'); if (g) fx.push(P.globe(g));
  if (FX3D) { var r = document.querySelector('.ring3'); if (r) fx.push(P.ring(r)); }
  coverflow();
}
function coverflow() {
  var box = document.querySelector('[data-cf]'); if (!box || !FX3D) return;
  var cards = Array.prototype.slice.call(box.querySelectorAll('.cf-card')), n = cards.length; if (n < 2) return;
  var nav = box.parentNode.querySelector('.cf-nav'), dots = nav.querySelector('.cf-dots'), i = Math.min(cfIdx, n - 1), sx = null, swiped = false;
  box.classList.add('on'); nav.hidden = false;
  function lay() {
    var mob = window.innerWidth < 768, far = n >= 5 && !mob;
    cards.forEach(function (c, k) {
      var d = k - i; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      var a = Math.abs(d), sg = d < 0 ? -1 : 1, show = a <= 1 || (a === 2 && far);
      var X = a === 0 ? 0 : a === 1 ? (mob ? 118 : 390) : 690, Z = a === 0 ? 40 : a === 1 ? -170 : -380, R = a === 0 ? 0 : a === 1 ? 24 : 38;
      if (!show) { X = 0; Z = -600; R = 0; }
      c.style.transform = 'translateX(' + (sg * X) + 'px) translateZ(' + Z + 'px) rotateY(' + (-sg * R) + 'deg)';
      c.style.opacity = show ? (a === 0 || !mob ? 1 : .35) : 0; c.style.filter = a === 0 || mob ? '' : 'brightness(' + (a === 1 ? .6 : .38) + ')';
      c.style.zIndex = String(10 - a); c.style.pointerEvents = show ? '' : 'none'; c.classList.toggle('front', a === 0);
    });
    Array.prototype.forEach.call(dots.children, function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    var on = dots.children[i]; if (on && dots.scrollWidth > dots.clientWidth) dots.scrollTo({ left: on.offsetLeft - (dots.clientWidth - on.offsetWidth) / 2, behavior: REDUCE ? 'auto' : 'smooth' });
  }
  function go(k) { i = ((k % n) + n) % n; cfIdx = i; lay(); }
  cards.forEach(function (c, k) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = (c.querySelector('h3') || {}).textContent || 'Service ' + (k + 1);
    b.addEventListener('click', function () { go(k); }); dots.appendChild(b);
    c.addEventListener('click', function () { if (swiped) { swiped = false; return; } if (k !== i) go(k); });
  });
  nav.querySelector('.cf-prev').addEventListener('click', function () { go(i - 1); });
  nav.querySelector('.cf-next').addEventListener('click', function () { go(i + 1); });
  box.addEventListener('pointerdown', function (e) { sx = e.clientX; swiped = false; });
  box.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 40) { swiped = true; go(i + (e.clientX < sx ? 1 : -1)); } sx = null; });
  cfLay = lay; lay();
}
window.addEventListener('resize', function () { if (cfLay) cfLay(); });
function render(data, why) {
  var sig = JSON.stringify([data.site, data.jobs]); if (sig === current) return; current = sig;
  var S = JSON.parse(JSON.stringify(data.site || {})), J = JSON.parse(JSON.stringify(data.jobs || {}));
  S.show = S.show || {}; window.__SITE = S;
  cleanup();
  var y = window.scrollY, app = document.getElementById('app');
  app.innerHTML = window.buildSite(S, J);
  document.body.classList.toggle('protect', !!(S.settings && S.settings.protectContent));
  FX3D = !(S.settings && S.settings.effects3d === false) && !REDUCE; document.body.classList.toggle('fx3d', FX3D);
  setMeta(S); setupImages(document);
  clocks(); shiftTick(); reviews(S); reveal(); effects3d(); promos(S);
  if (why === 'update') window.scrollTo(0, y);
  document.documentElement.setAttribute('data-ready', '1');
}
function unavailable() {
  if (current) return;
  document.getElementById('app').innerHTML = '<div class="unavail"><div><img src="/assets/img/logo.svg" alt="Phiamora" style="height:34px;margin:0 auto;background:#fff;padding:8px 14px;border-radius:10px"><h1>We’ll be right back</h1><p>The site is refreshing its content. Please reload in a moment.</p></div></div>';
}

/* ---------------- delegated events (bound once) ---------------- */
document.addEventListener('click', function (ev) {
  var t = ev.target.closest && ev.target.closest('.job-toggle');
  if (t) { var card = t.closest('.job'), more = card.querySelector('.job-more'), open = more.classList.toggle('hidden') === false;
    t.setAttribute('aria-expanded', open); t.firstElementChild.textContent = open ? 'Hide details' : 'View details'; t.lastElementChild.style.transform = open ? 'rotate(180deg)' : ''; return; }
  var b = ev.target.closest && ev.target.closest('.faq-btn');
  if (b) { var was = b.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('.faq-btn').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); if (x.nextElementSibling) x.nextElementSibling.classList.add('hidden'); var ic = x.querySelector('.faq-icon'); if (ic) ic.style.transform = ''; });
    if (!was) { b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.classList.remove('hidden'); var ic2 = b.querySelector('.faq-icon'); if (ic2) ic2.style.transform = 'rotate(180deg)'; } }
});
document.addEventListener('pointermove', function (ev) {
  var c = ev.target.closest && ev.target.closest('.pro-card'), r = c && c.getBoundingClientRect();
  if (c) { c.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); c.style.setProperty('--my', (ev.clientY - r.top) + 'px'); }
  if (!FX3D || !FINE) return;
  var t = c && !c.matches('.cf-card,.tile3,#form-card') ? c : null;
  if (tiltEl && tiltEl !== t) tiltEl.style.transform = '';
  if (t) { var x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5; t.style.transform = 'perspective(900px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateY(-3px)'; }
  tiltEl = t;
}, { passive: true });
document.addEventListener('contextmenu', function (ev) { if (document.body.classList.contains('protect') && !(ev.target.closest && ev.target.closest('input,textarea'))) ev.preventDefault(); });

/* contact form → Web3Forms (free). Bot traps + rate limit; nothing is stored on this site. */
var formStart = Date.now();
document.addEventListener('submit', function (ev) {
  var f = ev.target.closest && ev.target.closest('#enquiry'); if (!f) return; ev.preventDefault();
  var S = window.__SITE || {}, btn = document.getElementById('btn'), msg = document.getElementById('msg'), d = {};
  new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
  function say(ok, t) { msg.className = 'text-xs text-center font-medium min-h-[1rem] mt-2 ' + (ok ? 'form-msg-ok' : 'form-msg-err'); msg.textContent = t; }
  var bad = []; if (!d.name) bad.push('f-name'); if (!/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(d.email || '')) bad.push('f-em'); if (!d.message || d.message.length < 5) bad.push('f-msg');
  ['f-name', 'f-em', 'f-msg'].forEach(function (id) { var el = document.getElementById(id); if (el) el.setAttribute('aria-invalid', bad.indexOf(id) >= 0); });
  if (bad.length) { say(false, 'Please fill name, work email and requirement.'); document.getElementById(bad[0]).focus(); return; }
  if (d.botcheck || Date.now() - formStart < 2500) { say(true, '✓ Enquiry submitted successfully. We will reply within 24 hours.'); f.reset(); return; }
  var last = +(LS.get('phi:lastEnquiry') || 0); if (Date.now() - last < 60000) { say(false, 'You just sent an enquiry — please wait a minute before sending another.'); return; }
  var key = (S.info || {}).formKey; if (!key) { say(false, 'The form is not set up yet. Please email us directly.'); return; }
  var label = btn.textContent; btn.disabled = true; btn.textContent = 'Sending…'; msg.textContent = '';
  fetch('https://api.web3forms.com/submit', { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: key, subject: 'New Phiamora enquiry from ' + d.name.slice(0, 80), from_name: 'Phiamora Website', Name: d.name, Company: d.company, Email: d.email, Phone: d.phone, Service: d.service, Message: d.message, botcheck: '' }) })
    .then(function (r) { return r.json(); })
    .then(function (j) { if (j && j.success) { LS.set('phi:lastEnquiry', Date.now()); say(true, '✓ Enquiry submitted successfully. We will reply within 24 hours.'); f.reset(); } else say(false, 'Error sending: ' + ((j && j.message) || 'try again')); })
    .catch(function () { say(false, 'Network error. Please try again or email us directly.'); })
    .then(function () { btn.disabled = false; btn.textContent = label; });
});

/* ---------------- boot ---------------- */
function apply(live, why) { liveVer = live.ver; LS.set(CACHE, live); render(live, why); }
function sync() { if (document.hidden || PREVIEW) return; loadLive(8000).then(function (live) { if (live.ver !== liveVer) apply(live, 'update'); }, function () {}); }
function start() {
  if (typeof window.buildSite !== 'function') return setTimeout(start, 20);
  if (PREVIEW) {
    var D = null; try { D = (window.parent !== window && window.parent.__PHIAMORA_DRAFT__) || (window.opener && window.opener.__PHIAMORA_DRAFT__); } catch (x) {}
    window.PREVIEW_DRAFT = !!D; if (D) render(D, 'preview'); else unavailable(); return;
  }
  var cached = LS.get(CACHE);
  if (cached && cached.site) { liveVer = cached.ver; render(cached, 'cache'); intro(cached.site); }
  else intro({ intro: { enabled: true, seconds: 2.4, oncePerSession: true, title: 'Phiamora Global' } });
  loadLive(cached ? 8000 : 6000).then(function (live) { apply(live, current ? 'update' : 'live'); }, unavailable);
  every0(sync, SYNC_MS);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
}
function every0(fn, ms) { setInterval(fn, ms); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
