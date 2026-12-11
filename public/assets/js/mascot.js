// spark (site mascot)
(function () {
'use strict';
var SVG = '';
var svgReady = fetch('/assets/img/spark.svg').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { SVG = t; }).catch(function () {});
var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
var n = 0;
function make(cls) {
  n++; var s = SVG.replace(/id="([a-z]+)"/g, 'id="$1-sp' + n + '"').replace(/url\(#([a-z]+)\)/g, 'url(#$1-sp' + n + ')');
  var d = document.createElement('div'); d.className = 'sp ' + (cls || ''); d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<div class="sp-bub" hidden></div><div class="sp-fig">' + s + '</div>';
  d.dataset.pose = 'wrench'; d.dataset.eyes = 'open'; d.dataset.mouth = 'smirk'; return d;
}
var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
function Bot(el, opts) {
  this.el = el; this.t = []; this.opts = opts || {};
  var self = this;
  if (!REDUCE) this.blink();
}
Bot.prototype.set = function (pose, eyes, mouth) { var d = this.el.dataset; if (pose) d.pose = pose; if (eyes) d.eyes = eyes; if (mouth) d.mouth = mouth; };
Bot.prototype.later = function (fn, ms) { var id = setTimeout(fn, ms); this.t.push(id); return id; };
Bot.prototype.say = function (txt, ms) {
  var b = this.el.querySelector('.sp-bub'); if (!b) return;
  b.textContent = txt; b.hidden = false; b.classList.remove('out'); void b.offsetWidth; b.classList.add('in');
  clearTimeout(this.sayT); var self = this;
  this.sayT = setTimeout(function () { b.classList.remove('in'); b.classList.add('out'); setTimeout(function () { b.hidden = true; }, 260); }, ms || 2200);
};
Bot.prototype.act = function (name, ms) {
  var el = this.el; el.classList.remove('act-' + this.lastAct); void el.offsetWidth;
  if (REDUCE) return; el.classList.add('act-' + name); this.lastAct = name;
  this.later(function () { el.classList.remove('act-' + name); }, ms || 900);
};
Bot.prototype.blink = function () {
  var self = this;
  (function loop() { self.later(function () { if (self.el.dataset.eyes === 'open') { self.el.dataset.eyes = 'shut'; setTimeout(function () { if (self.el.dataset.eyes === 'shut' && !self.sleeping) self.el.dataset.eyes = 'open'; }, 140); } loop(); }, 2600 + Math.random() * 3200); })();
};
Bot.prototype.mood = function (pose, eyes, mouth, ms, back) {
  var self = this; this.set(pose, eyes, mouth); clearTimeout(this.moodT);
  this.moodT = setTimeout(function () { if (!self.sleeping) self.set(back || 'wrench', 'open', 'smirk'); }, ms || 1800);
};
Bot.prototype.destroy = function () { this.t.forEach(clearTimeout); clearTimeout(this.moodT); clearTimeout(this.sayT); if (this.el.parentNode) this.el.parentNode.removeChild(this.el); };

var floatBot = null, footBot = null, idleT = 0, lastSec = '', enabled = true;
function roomy() { var content = Math.max(0, (window.innerWidth - 1280) / 2) + 24; return content >= 104 && window.innerHeight >= 560; }
function hiddenByUser() { return LS.get('phi:spark') === 'off'; }
function mountFloat() {
  if (floatBot || !enabled || hiddenByUser() || !roomy()) return;
  if (document.getElementById('intro')) { clearTimeout(mountFloat.w); mountFloat.w = setTimeout(mountFloat, 400); return; }
  var el = make('sp-float'); var x = document.createElement('button'); x.type = 'button'; x.className = 'sp-x'; x.setAttribute('aria-label', 'Hide Spark'); x.textContent = '×';
  el.removeAttribute('aria-hidden'); el.setAttribute('role', 'presentation'); el.querySelector('.sp-fig').setAttribute('aria-hidden', 'true'); el.appendChild(x);
  document.body.appendChild(el); floatBot = new Bot(el);
  x.addEventListener('click', function (e) { e.stopPropagation(); LS.set('phi:spark', 'off'); floatBot.say('Bye! 👋', 900); floatBot.act('leave', 700); setTimeout(unmountFloat, 650); });
  el.querySelector('.sp-fig').addEventListener('click', function () {
    var r = Math.random(); if (sleepy()) return wake();
    if (r < .34) { floatBot.mood('thumbs', 'wink', 'smirk', 1600); floatBot.say('Hehe 😜', 1400); floatBot.act('hop', 700); }
    else if (r < .67) { floatBot.act('twirl', 900); floatBot.say('Fixing it!', 1300); }
    else { floatBot.mood('wave', 'open', 'o', 1500); floatBot.say('Hi again!', 1300); }
  });
  if (FINE) el.querySelector('.sp-fig').addEventListener('mouseenter', function () { if (!sleepy()) { floatBot.set(null, 'wink'); setTimeout(function () { if (floatBot && !sleepy()) floatBot.set(null, 'open'); }, 700); } });

  el.classList.add('enter');
  floatBot.later(function () { floatBot.mood('wave', 'open', 'o', 2400); floatBot.say('Hi! 👋', 2300); }, REDUCE ? 0 : 700);
  poke();
}
function unmountFloat() { if (floatBot) { floatBot.destroy(); floatBot = null; } }
function sleepy() { return floatBot && floatBot.sleeping; }
function wake() { if (!floatBot || !floatBot.sleeping) return; floatBot.sleeping = false; floatBot.el.classList.remove('sleep'); floatBot.set('wrench', 'open', 'o'); floatBot.act('hop', 700); floatBot.say('I’m up!', 1100); setTimeout(function () { if (floatBot) floatBot.set(null, null, 'smirk'); }, 900); }
function poke() {
  clearTimeout(idleT); if (!floatBot) return; if (floatBot.sleeping) wake();
  idleT = setTimeout(function () { if (!floatBot) return; floatBot.sleeping = true; floatBot.set('rest', 'shut', 'smirk'); floatBot.el.classList.add('sleep'); }, 15000);
}

var raf = 0, px = 0, py = 0;
function look() { raf = 0; if (!floatBot || floatBot.sleeping) return; var r = floatBot.el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .4, dx = px - cx, dy = py - cy, d = Math.max(1, Math.hypot(dx, dy)); floatBot.el.style.setProperty('--lx', (dx / d * 2.6).toFixed(2) + 'px'); floatBot.el.style.setProperty('--ly', (dy / d * 2.2).toFixed(2) + 'px'); }
window.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; poke(); if (!raf && !REDUCE) raf = requestAnimationFrame(look); }, { passive: true });
window.addEventListener('keydown', poke, { passive: true });

var lastY = 0, scrollT = 0;
window.addEventListener('scroll', function () {
  poke(); if (!floatBot) return;
  var y = window.scrollY; if (Math.abs(y - lastY) > 900 && !REDUCE) { floatBot.act('hop', 650); lastY = y; }
  clearTimeout(scrollT);
  scrollT = setTimeout(function () {
    if (!floatBot || floatBot.sleeping) return;
    var secs = document.querySelectorAll('main section[id]'), cur = '';
    for (var i = 0; i < secs.length; i++) { var r = secs[i].getBoundingClientRect(); if (r.top < innerHeight * .45 && r.bottom > innerHeight * .45) { cur = secs[i].id; break; } }
    if (cur && cur !== lastSec) { lastSec = cur; var lines = { services: 'Services!', 'why-us': 'Why us?', testimonials: 'Happy clients!', careers: 'Join us!', faq: 'Questions?', contact: 'Say hello!', about: 'About us' };
      if (lines[cur]) { floatBot.mood('point', 'open', 'smirk', 1900); floatBot.say(lines[cur], 1900); } }
  }, 260);
}, { passive: true });
window.addEventListener('resize', function () { if (roomy()) mountFloat(); else unmountFloat(); });

function mountFoot() {
  if (footBot) { footBot.destroy(); footBot = null; }
  var slot = document.querySelector('[data-spark-foot]'); if (!slot || !enabled) return;
  var el = make('sp-inline'); slot.appendChild(el); footBot = new Bot(el);
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting && footBot) { footBot.mood('wave', 'open', 'o', 2600); footBot.say('Thanks for visiting!', 2600); } }, { threshold: .6 }); io.observe(el); }
}
function celebrate() {
  if (!SVG) return;
  if (floatBot) { floatBot.mood('thumbs', 'wink', 'o', 3200); floatBot.say('Sent! 🎉', 3000); floatBot.act('jump', 900); }
  var msg = document.getElementById('msg'); if (!msg || !enabled || floatBot) return;
  var old = document.querySelector('.sp-sent'); if (old) old.parentNode.removeChild(old);
  var el = make('sp-inline sp-sent'); msg.parentNode.insertBefore(el, msg.nextSibling); var b = new Bot(el); b.set('thumbs', 'wink', 'o'); b.act('jump', 900); b.say('Sent! 🎉', 4000);
  setTimeout(function () { b.destroy(); }, 7000);
}
window.addEventListener('phi:sent', celebrate);
window.addEventListener('phi:rendered', function (e) {
  svgReady.then(function () { setup(e); });
});
function setup(e) {
  if (!SVG) return;
  var S = (e.detail && e.detail.site) || {};
  enabled = !(S.settings && S.settings.mascot === false);
  if (!enabled) { unmountFloat(); if (footBot) { footBot.destroy(); footBot = null; } return; }
  mountFoot(); if (roomy()) mountFloat();
}
})();
