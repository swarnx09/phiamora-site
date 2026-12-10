/* =====================================================================
   PHIAMORA ADMIN PORTAL  (Firebase Auth + Firestore)
   - Sign-in: Google (recommended) or Firebase email/password.
     Access: verified email listed in /admins/{email}. No credentials are
     stored by this page — Google/Firebase handle sign-in.
   - Content: Firestore site/live (published) ; drafts live in this browser.
   - Images: compressed in the browser and stored in Firestore /assets.
   - History: every publish is copied to /history for one-click rollback.
   Security is enforced by firestore.rules — this page only offers the UI.
   ===================================================================== */
const SDK = 'https://www.gstatic.com/firebasejs/13.2.0';
const CFG = window.FIREBASE_CONFIG || {};
const CONFIGURED = !!(CFG.projectId && CFG.apiKey && !/YOUR_|REPLACE/i.test(CFG.projectId + CFG.apiKey));
const DEF = window.PHI_DEFAULTS || { site: {}, jobs: {} };

/* ------------------------------------------------------------------ utils */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clone = o => JSON.parse(JSON.stringify(o));
const J = o => JSON.stringify(o);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const k in props) { const v = props[k]; if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k === 'text') el.textContent = v;
    else if (k === 'value') el.value = v; else if (k === 'checked') el.checked = !!v;
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(9)) { if (c == null || c === false) continue; el.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return el;
}
const getP = (o, p) => p.split('.').reduce((a, k) => a == null ? undefined : a[k], o);
function setP(o, p, v) { const ks = p.split('.'); let a = o; for (let i = 0; i < ks.length - 1; i++) { if (a[ks[i]] == null || typeof a[ks[i]] !== 'object') a[ks[i]] = {}; a = a[ks[i]]; } a[ks[ks.length - 1]] = v; }
function debounce(f, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; }
function slug(s) { return String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 40); }
function rid(n = 6) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); }
function ago(t) { if (!t) return ''; const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return new Date(t).toLocaleString(); }
const tsMs = x => x ? (x.toMillis ? x.toMillis() : (x.toDate ? x.toDate().getTime() : +new Date(x))) : 0;
function toast(msg, kind) { const t = h('div', { class: 'tst ' + (kind || ''), role: kind === 'bad' ? 'alert' : 'status' }, msg); $('#toast').append(t); setTimeout(() => t.remove(), kind === 'bad' ? 7000 : 3400); }
function download(name, text, type) { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: type || 'application/json' })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
function fill(t, d) { for (const k in d) { if (t[k] === undefined) t[k] = clone(d[k]); else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && t[k] && typeof t[k] === 'object') fill(t[k], d[k]); } return t; }
const norm = d => ({ site: fill(d.site || {}, DEF.site), jobs: fill(d.jobs || {}, DEF.jobs) });

/* ------------------------------------------------------------------ icons */
const IP = { headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="6" rx="1.5"/><rect x="17.5" y="13" width="4" height="6" rx="1.5"/><path d="M19.5 19c0 1.7-1.8 2.5-4 2.5H13"/>', cart:'<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h2.6l2.4 12h11.3l2.2-8.5H6.2"/>', gem:'<path d="M6 3.5h12l3.5 5.5L12 21 2.5 9z"/><path d="M2.5 9h19M9 3.5 7.5 9 12 21l4.5-12L15 3.5"/>', code:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M2.5 8.5h19M9.5 12.5 7.5 14.5l2 2M14.5 12.5l2 2-2 2"/>', spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="2.2"/>', building:'<path d="M4 21V5.5L12 3v18M12 8.5l8 2.5v10M2.5 21h19M7 8h2M7 11.5h2M7 15h2M15 13.5h2M15 17h2"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17.5 14c2.4 0 4 1.7 4 4.5"/>', scale: '<path d="M12 3v18M6 21h12M4 7h16"/><path d="M4 7l-2.5 7a3 3 0 005 0L4 7zM20 7l-2.5 7a3 3 0 005 0L20 7z"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>', bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>', megaphone: '<path d="M3 10v4a1 1 0 001 1h3l6 4V5L7 9H4a1 1 0 00-1 1z"/><path d="M17 9a4 4 0 010 6"/>', link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>', coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5"/>', trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', chat: '<path d="M21 12a8 8 0 01-11.5 7.2L3 21l1.8-6A8 8 0 1121 12z"/>', pin: '<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>' };
const SITE_ICONS = Object.keys(IP);
Object.assign(IP, { home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>', refresh: '<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>', external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="M9 6l6 6-6 6"/>', layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .6-1.5 1.2-1.5 2.5M12 17h.01"/>', cloud: '<path d="M7 18a5 5 0 01-.6-10A6 6 0 0118 9a4.5 4.5 0 01-.5 9H7z"/>', menu: '<path d="M4 6h16M4 12h16M4 18h10"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>' });
const ico = (n, size) => h('span', { class: 'ico', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '') + '>' + (IP[n] || '') + '</svg>' });
const fillIcons = r => $$('[data-i]', r).forEach(el => el.replaceWith(ico(el.dataset.i)));

/* ------------------------------------------------------------------ images (compressed in the browser) */
const ASSETS = {}; // id -> data URL
async function prepareImage(file) {
  if (file.size > 12 * 1024 * 1024) throw new Error('That file is over 12 MB. Please choose a smaller image.');
  const type = (file.type || '').toLowerCase();
  if (type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
    const txt = await file.text();
    if (/<script|\son\w+\s*=|javascript:|<foreignObject|<iframe|<embed|<object|xlink:href\s*=\s*["']?(?!#)/i.test(txt)) throw new Error('This SVG contains scripts or external links, which are not allowed. Export it again as a plain SVG or PNG.');
    const b = new TextEncoder().encode(txt); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    const url = 'data:image/svg+xml;base64,' + btoa(s); if (url.length > 880000) throw new Error('SVG is too large (max ~600 KB).'); return { url, type: 'image/svg+xml' };
  }
  if (!/^image\/(png|jpe?g|webp|gif)$/.test(type)) throw new Error('Please upload a PNG, JPG, WebP, GIF or SVG image.');
  if (type === 'image/gif' && file.size < 600 * 1024) { const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); }); return { url, type }; }
  const bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Could not read that image.')); im.src = URL.createObjectURL(file); });
  for (const [max, q] of [[1600, .86], [1400, .8], [1100, .74], [900, .7]]) {
    const sc = Math.min(1, max / Math.max(bmp.naturalWidth, bmp.naturalHeight)), w = Math.round(bmp.naturalWidth * sc), hh = Math.round(bmp.naturalHeight * sc);
    const c = document.createElement('canvas'); c.width = w; c.height = hh; c.getContext('2d').drawImage(bmp, 0, 0, w, hh);
    let url = c.toDataURL('image/webp', q); let t = 'image/webp';
    if (!/^data:image\/webp/.test(url)) { url = c.toDataURL('image/jpeg', q); t = 'image/jpeg'; }
    if (url.length < 880000) { URL.revokeObjectURL(bmp.src); return { url, type: t }; }
  }
  throw new Error('Could not compress the image enough. Try a smaller one.');
}

/* ------------------------------------------------------------------ backends */
let B = null, ME = null;
const firebaseBackend = async () => {
  const A = await import(SDK + '/firebase-app.js'), U = await import(SDK + '/firebase-auth.js'), F = await import(SDK + '/firebase-firestore.js');
  const app = A.initializeApp(CFG), auth = U.getAuth(app), db = F.getFirestore(app);
  return {
    demo: false,
    onUser: cb => U.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, email: (u.email || '').toLowerCase(), verified: !!u.emailVerified, raw: u } : null)),
    async signInGoogle(remember) { await U.setPersistence(auth, remember ? U.browserLocalPersistence : U.browserSessionPersistence); const pv = new U.GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' }); await U.signInWithPopup(auth, pv); },
    sendVerify: () => U.sendEmailVerification(auth.currentUser),
    async refresh() { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); const u = auth.currentUser; return { uid: u.uid, email: (u.email || '').toLowerCase(), verified: !!u.emailVerified }; },
    async signIn(email, pw, remember) { await U.setPersistence(auth, remember ? U.browserLocalPersistence : U.browserSessionPersistence); await U.signInWithEmailAndPassword(auth, email, pw); },
    signOut: () => U.signOut(auth),
    reset: email => U.sendPasswordResetEmail(auth, email),
    async isAdmin(email) { try { return (await F.getDoc(F.doc(db, 'admins', email))).exists(); } catch (e) { if (e.code === 'permission-denied') return false; throw e; } },
    async load() { const s = await F.getDoc(F.doc(db, 'site', 'live')); if (!s.exists()) return null; const d = s.data();
      return { site: JSON.parse(d.content), jobs: JSON.parse(d.jobs), version: d.version || 0, at: tsMs(d.updatedAt), by: d.updatedBy }; },
    async publish(site, jobs, note, base, force) {
      const ref = F.doc(db, 'site', 'live'), hist = F.doc(F.collection(db, 'history')), content = J(site), js = J(jobs);
      return F.runTransaction(db, async tx => {
        const cur = await tx.get(ref), cv = cur.exists() ? (cur.data().version || 0) : 0;
        if (!force && cv !== base) { const er = new Error('conflict'); er.code = 'conflict'; er.by = cur.exists() ? cur.data().updatedBy : ''; throw er; }
        const v = cv + 1, ts = F.serverTimestamp();
        tx.set(ref, { content, jobs: js, version: v, updatedAt: ts, updatedBy: ME.email });
        tx.set(hist, { content, jobs: js, version: v, note: String(note || '').slice(0, 200), at: ts, by: ME.email });
        return v;
      });
    },
    async history() { const q = F.query(F.collection(db, 'history'), F.orderBy('at', 'desc'), F.limit(30)); const r = await F.getDocs(q); return r.docs.map(d => { const x = d.data(); return { id: d.id, version: x.version, note: x.note, by: x.by, at: tsMs(x.at), content: x.content, jobs: x.jobs }; }); },
    async upload(file) { const { url, type } = await prepareImage(file); const id = (slug(file.name.replace(/\.[^.]+$/, '')) || 'image') + '-' + rid(6);
      await F.setDoc(F.doc(db, 'assets', id), { data: url, name: file.name.slice(0, 120), type, size: url.length, at: F.serverTimestamp(), by: ME.email }); ASSETS[id] = url; return 'asset:' + id; },
    async asset(id) { if (ASSETS[id]) return ASSETS[id]; const s = await F.getDoc(F.doc(db, 'assets', id)); if (!s.exists()) throw new Error('Image not found'); return (ASSETS[id] = s.data().data); },
    async admins() { const r = await F.getDocs(F.collection(db, 'admins')); return r.docs.map(d => Object.assign({ email: d.id }, d.data(), { addedAt: tsMs(d.data().addedAt) })); },
    addAdmin: email => F.setDoc(F.doc(db, 'admins', email), { email, addedBy: ME.email, addedAt: F.serverTimestamp() }),
    removeAdmin: email => F.deleteDoc(F.doc(db, 'admins', email))
  };
};
const demoBackend = () => {
  const K = 'phiamora-demo:', g = k => store.get(K + k), s = (k, v) => store.set(K + k, v);
  let cb = null;
  return {
    demo: true,
    onUser(f) { cb = f; setTimeout(() => f({ uid: 'demo-user', email: 'demo@phiamora.local', verified: true }), 0); return () => {}; },
    async signIn() {}, async signInGoogle() {}, async signOut() { location.reload(); }, async reset() {}, async sendVerify() {}, async refresh() { return ME; },
    async isAdmin() { return true; },
    async load() { return g('live'); },
    async publish(site, jobs, note, base, force) { const cur = g('live'); const cv = cur ? cur.version : 0; if (!force && cv !== base) { const er = new Error('conflict'); er.code = 'conflict'; throw er; }
      const v = cv + 1; s('live', { site, jobs, version: v, at: Date.now(), by: ME.email }); const hist = g('history') || []; hist.unshift({ id: 'h' + Date.now(), version: v, note, by: ME.email, at: Date.now(), content: J(site), jobs: J(jobs) }); s('history', hist.slice(0, 15)); return v; },
    async history() { return g('history') || []; },
    async upload(file) { const { url } = await prepareImage(file); const id = (slug(file.name.replace(/\.[^.]+$/, '')) || 'image') + '-' + rid(6); ASSETS[id] = url; const a = g('assets') || {}; a[id] = url; if (!s('assets', a)) throw new Error('Browser storage is full (demo mode).'); return 'asset:' + id; },
    async asset(id) { if (ASSETS[id]) return ASSETS[id]; const a = g('assets') || {}; if (!a[id]) throw new Error('Image not found'); return (ASSETS[id] = a[id]); },
    async admins() { return [{ email: 'demo@phiamora.local', addedAt: Date.now() }]; },
    async addAdmin() { throw new Error('Not available in demo mode.'); }, async removeAdmin() { throw new Error('Not available in demo mode.'); }
  };
};

/* ------------------------------------------------------------------ state */
let D = null, O = null, VER = 0, LIVE_META = null, NEEDS_INIT = false;
let current = 'overview', restoreOffer = null;
const draftKey = () => 'phiamora-admin-draft:' + (B && B.demo ? 'demo' : (CFG.projectId + ':' + (ME ? ME.uid : '')));
const saveDraft = debounce(() => { if (!D) return; if (J(D) === J(O)) store.del(draftKey()); else store.set(draftKey(), { data: D, base: VER, at: Date.now() }); }, 350);
const isDirty = root => root ? J(getP(D, root)) !== J(getP(O, root)) : (J(D) !== J(O) || NEEDS_INIT);
function changed() { saveDraft(); updateDirty(); schedulePreview(); }

/* ------------------------------------------------------------------ validation */
const VAL = {
  email: v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'This doesn’t look like an email address.',
  emailReq: v => !v ? 'Required.' : VAL.email(v),
  digits: v => !v || /^\d{8,15}$/.test(v) ? '' : 'Digits only, including country code (e.g. 919770273736).',
  digitsReq: v => !v ? 'Required.' : VAL.digits(v),
  url: v => !v || /^https:\/\/\S+$/.test(v) ? '' : 'Use a full link starting with https://',
  req: v => String(v == null ? '' : v).trim() ? '' : 'Required.',
  href: v => !v || /^(#[\w-]*|https?:\/\/\S+|mailto:\S+|tel:[\d+\- ]+|\/(?!\/)\S*)$/.test(v) ? '' : 'Use a section like #contact, or a full https:// link.'
};

/* ------------------------------------------------------------------ schema */
const H24 = Array.from({ length: 25 }, (_, i) => [i, (i % 24 % 12 || 12) + (i % 24 < 12 ? ' AM' : ' PM') + ' ET' + (i === 24 ? ' (midnight)' : '')]);
const ANCHORS = ['#top', '#about', '#services', '#why-us', '#testimonials', '#careers', '#hours', '#faq', '#contact'];
const iconF = { k: 'icon', t: 'icon', label: 'Icon' };
function promoState(p) { if (!p.active) return ['Off', 'n']; const n = Date.now(); if (p.start && Date.parse(p.start) > n) return ['Scheduled', 'b']; if (p.end && Date.parse(p.end) <= n) return ['Ended', 'w']; return ['Live', 'g']; }
const PROMO_TEMPLATES = [
  { label: 'Diwali', make: () => ({ type: 'popup', title: 'Happy Diwali from Phiamora', text: 'May this festival of lights bring prosperity to you and your team. Our pods remain fully on shift through the U.S. business week.', ctaLabel: 'Talk to us', ctaUrl: '#contact', effect: 'lanterns', frequency: 'once', delay: 3 }) },
  { label: 'Christmas & New Year', make: () => ({ type: 'popup', title: 'Season’s greetings', text: 'Thank you for a wonderful year. Plan your Q1 capacity with us — pods available from January 2.', ctaLabel: 'Plan Q1', ctaUrl: '#contact', effect: 'snow', frequency: 'once', delay: 3 }) },
  { label: 'Holiday hours bar', make: () => ({ type: 'bar', title: 'Holiday hours:', text: 'Our pods follow U.S. federal holidays. Replies may take one extra business day.', ctaLabel: '', ctaUrl: '', effect: 'none', frequency: 'session', delay: 0 }) },
  { label: 'Hiring bar', make: () => ({ type: 'bar', title: '', text: 'We’re hiring in Indore — US shift roles open now.', ctaLabel: 'View roles', ctaUrl: '#careers', effect: 'none', frequency: 'session', delay: 0 }) }
];
const newPromo = (extra) => Object.assign({ id: 'promo-' + Date.now().toString(36) + '-' + rid(3), active: false, type: 'popup', title: '', text: '', image: '', ctaLabel: '', ctaUrl: '#contact', start: '', end: '', frequency: 'once', delay: 3, effect: 'sparkle' }, extra || {});
const P = [
{ id: 'overview', group: 'Website', title: 'Overview', icon: 'home' },
{ id: 'promos', title: 'Popups & announcements', icon: 'spark', roots: ['site.promos'], desc: 'Festive greetings, offers, notices — as a popup window or a slim bar across the top of the site. Schedule them and they switch on and off by themselves.', sections: [
  { fields: [
    { k: 'site.promos', t: 'repeat', label: 'Campaigns', addLabel: 'New blank campaign', templates: PROMO_TEMPLATES,
      summary: i => i.title || i.text, sub: i => (i.type === 'bar' ? 'Top bar' : 'Popup') + (i.start || i.end ? ' · ' + [i.start && ('from ' + new Date(i.start).toLocaleDateString()), i.end && ('until ' + new Date(i.end).toLocaleDateString())].filter(Boolean).join(' ') : ''),
      badge: promoState, blank: () => newPromo(), dup: i => { i.id = 'promo-' + Date.now().toString(36) + '-' + rid(3); i.active = false; i.title = (i.title || '') + ' (copy)'; },
      item: [
        { k: 'active', t: 'toggle', label: 'Show on the website', help: 'Off = saved but hidden. Dates below can limit it further.' },
        { k: 'type', t: 'select', label: 'Style', opts: [['popup', 'Popup window'], ['bar', 'Top announcement bar']], half: 1 },
        { k: 'effect', t: 'select', label: 'Animation (popups)', opts: [['none', 'None'], ['sparkle', 'Gold sparkles'], ['lanterns', 'Floating lanterns (Diwali)'], ['confetti', 'Confetti'], ['snow', 'Snow']], half: 1 },
        { k: 'title', t: 'text', label: 'Heading', max: 80 },
        { k: 'text', t: 'textarea', label: 'Message', rows: 3, max: 300 },
        { k: 'image', t: 'image', label: 'Image (popups, optional)', help: 'Shown at the top of the popup. Wide images (e.g. 1200×600) look best.' },
        { k: 'ctaLabel', t: 'text', label: 'Button text', half: 1, help: 'Leave empty for no button.' },
        { k: 'ctaUrl', t: 'text', label: 'Button goes to', half: 1, list: ANCHORS, v: 'href' },
        { k: 'start', t: 'datetime', label: 'Start showing (optional)', half: 1 },
        { k: 'end', t: 'datetime', label: 'Stop showing (optional)', half: 1, check: (v, d, it) => v && it && it.start && Date.parse(v) <= Date.parse(it.start) ? 'Must be after the start.' : '' },
        { k: 'frequency', t: 'select', label: 'How often a visitor sees it', opts: [['once', 'Once per visitor'], ['session', 'Once per visit'], ['always', 'Every page load']], half: 1 },
        { k: 'delay', t: 'number', label: 'Delay before popup (seconds)', min: 0, max: 60, step: 1, half: 1 },
        { k: 'id', t: 'promoActions', label: '' }] }] }] },
{ id: 'general', title: 'General & contact', icon: 'mail', anchor: 'contact', roots: ['site.seo', 'site.info'], desc: 'Contact details used everywhere on the site, and how the site appears in Google and when shared.', sections: [
  { title: 'Contact details', desc: 'Shown in the contact section, footer, mobile menu and floating dock.', fields: [
    { k: 'site.info.email', t: 'text', label: 'Email', v: 'emailReq', half: 1 }, { k: 'site.info.address', t: 'text', label: 'Address', half: 1 },
    { k: 'site.info.whatsappNumber', t: 'text', label: 'WhatsApp number (for links)', v: 'digitsReq', help: 'Digits only with country code — no +, spaces or dashes.', half: 1, mono: 1 },
    { k: 'site.info.whatsappDisplay', t: 'text', label: 'WhatsApp number (as displayed)', half: 1 },
    { k: 'site.info.linkedinUrl', t: 'text', label: 'LinkedIn link', v: 'url', half: 1 }, { k: 'site.info.linkedinLabel', t: 'text', label: 'LinkedIn text', half: 1 }] },
  { title: 'Enquiry form (Web3Forms — free)', desc: 'The contact form emails enquiries to you through Web3Forms.', fields: [
    { k: 'site.info.formKey', t: 'text', label: 'Web3Forms access key', mono: 1, v: 'req', help: 'Create or manage keys at web3forms.com — enquiries go to the email the key was created with.' }] },
  { title: 'Search engines & sharing', fields: [
    { k: 'site.seo.title', t: 'text', label: 'Page title', max: 65 },
    { k: 'site.seo.description', t: 'textarea', label: 'Description', max: 160, rows: 3 },
    { k: 'site.seo.canonical', t: 'text', label: 'Website address', v: 'url', help: 'Your main address, e.g. https://phiamora.com — used for Google and link previews.' },
    { k: 'site.seo.ogImage', t: 'image', label: 'Share image', help: 'Shown when the site is shared on WhatsApp, LinkedIn etc. 1200×630 works best. Use a file path for best results (uploaded images aren’t visible to social networks).' }] }] },
{ id: 'brand', title: 'Brand & welcome screen', icon: 'image', anchor: 'top', roots: ['site.brand', 'site.intro'], desc: 'Logo, mascot and the short welcome animation.', sections: [
  { title: 'Brand', fields: [
    { k: 'site.brand.name', t: 'text', label: 'Company name', v: 'req' },
    { k: 'site.brand.logo', t: 'image', label: 'Logo', help: 'Shown on a white plate in the header and footer. SVG or transparent PNG works best.' },
    { k: 'site.brand.character', t: 'image', label: 'Mascot / icon', help: 'Welcome screen and floating contact dock.' }] },
  { title: 'Welcome screen', fields: [
    { k: 'site.intro.enabled', t: 'toggle', label: 'Show the welcome screen' },
    { k: 'site.intro.oncePerSession', t: 'toggle', label: 'Only once per visit', help: 'Off = shown on every page load.' },
    { k: 'site.intro.seconds', t: 'number', label: 'Seconds on screen', min: 1.5, max: 5, step: .1, half: 1 },
    { k: 'site.intro.title', t: 'text', label: 'Heading', half: 1 }, { k: 'site.intro.tagline', t: 'text', label: 'Tagline' }] }] },
{ id: 'layout', title: 'Menu, sections & settings', icon: 'layers', anchor: 'top', roots: ['site.show', 'site.nav', 'site.dock', 'site.settings', 'jobs.showSection'], desc: 'Choose which sections appear, edit the menu and floating contact buttons.', sections: [
  { title: 'Sections on the page', desc: 'Hidden sections disappear from the page and the menu. Nothing is deleted.', toggles: 1, fields: [
    { k: 'site.show.heroReviews', t: 'toggle', label: 'Rotating review in the hero' }, { k: 'site.show.stats', t: 'toggle', label: 'Stats strip' }, { k: 'site.show.tools', t: 'toggle', label: 'Tools (scrolling strip)' },
    { k: 'site.show.hours', t: 'toggle', label: 'Working hours' }, { k: 'site.show.about', t: 'toggle', label: 'About' }, { k: 'site.show.services', t: 'toggle', label: 'Services' },
    { k: 'site.show.why', t: 'toggle', label: 'Why us' }, { k: 'site.show.testimonials', t: 'toggle', label: 'Testimonials' }, { k: 'site.show.faq', t: 'toggle', label: 'FAQ' }, { k: 'jobs.showSection', t: 'toggle', label: 'Careers' }] },
  { title: 'Top menu', desc: 'Links in the header, mobile menu and footer.', fields: [
    { k: 'site.nav.items', t: 'repeat', label: 'Menu links', addLabel: 'Add link', summary: i => i.label, sub: i => i.href, blank: { label: '', href: '#' }, item: [
      { k: 'label', t: 'text', label: 'Text', half: 1, v: 'req' }, { k: 'href', t: 'text', label: 'Goes to', half: 1, list: ANCHORS, v: 'href' }] },
    { k: 'site.nav.button', t: 'text', label: 'Header button text', half: 1, help: 'Leave empty to hide.' }, { k: 'site.nav.showClocks', t: 'toggle', label: 'Show New York / Indore clocks', half: 1 }] },
  { title: 'Floating contact dock', fields: [{ k: 'site.dock.enabled', t: 'toggle', label: 'Show the dock', half: 1 }, { k: 'site.dock.button', t: 'text', label: 'Button text', half: 1 }] },
  { title: '3D effects', fields: [{ k: 'site.settings.effects3d', t: 'toggle', label: '3D effects', help: 'Tilted stat panels, the 3D services carousel, raised “Why us” tiles, card tilt on hover and the rotating ring behind the contact form. Off = flat classic layout. Visitors whose device asks for less motion always get the still version.' }] },
  { title: 'Copy protection', fields: [{ k: 'site.settings.protectContent', t: 'toggle', label: 'Discourage copying (disable right-click and text selection)', help: 'Only deters casual copying — it can’t truly protect a public website, and it stops visitors copying your email or phone. Recommended: off.' }] }] },
{ id: 'hero', title: 'Hero', icon: 'star', anchor: 'top', roots: ['site.hero'], desc: 'The first screen visitors see.', sections: [
  { title: 'Headline', fields: [
    { k: 'site.hero.badge', t: 'text', label: 'Small badge above the headline' },
    { k: 'site.hero.title', t: 'text', label: 'Headline', half: 1 }, { k: 'site.hero.titleAccent', t: 'text', label: 'Headline — gold italic part', half: 1 },
    { k: 'site.hero.lead', t: 'textarea', label: 'Intro paragraph', rows: 3 },
    { k: 'site.hero.primaryButton', t: 'text', label: 'Main button', half: 1, help: 'Scrolls to the contact form.' }, { k: 'site.hero.secondaryButton', t: 'text', label: 'Second button', half: 1, help: 'Scrolls to services.' },
    { k: 'site.hero.checks', t: 'list', label: 'Tick-mark points', addLabel: 'Add point' }] },
  { title: 'Right side of the hero', fields: [{ k: 'site.hero.globe', t: 'toggle', label: '3D globe', help: 'Shows a rotating globe with the India → U.S. route, live clocks, the live status and the first card stat below. Turn off to show the classic feature card instead.' }] },
  { title: 'Feature card & globe labels', desc: 'Route labels, live status and the first stat are used by the globe too. Card title, tag, text and chips show only when the globe is off.', fields: [
    { k: 'site.hero.card.routeFrom', t: 'text', label: 'Route label — India', half: 1 }, { k: 'site.hero.card.routeTo', t: 'text', label: 'Route label — U.S.', half: 1 },
    { k: 'site.hero.card.status', t: 'text', label: 'Live status text', half: 1 }, { k: 'site.hero.card.tag', t: 'text', label: 'Card tag', half: 1 },
    { k: 'site.hero.card.title', t: 'text', label: 'Card title' }, { k: 'site.hero.card.text', t: 'textarea', label: 'Card text', rows: 3 }, { k: 'site.hero.card.chips', t: 'list', label: 'Card chips', addLabel: 'Add chip' },
    { k: 'site.hero.card.stats', t: 'repeat', label: 'Card stats', addLabel: 'Add stat', summary: i => i.value, sub: i => i.label, blank: { value: '', label: '' }, item: [
      { k: 'value', t: 'text', label: 'Number', half: 1 }, { k: 'label', t: 'text', label: 'Label', half: 1 }] }] }] },
{ id: 'stats', title: 'Stats & tools', icon: 'chart', anchor: 'stats', roots: ['site.stats', 'site.tools'], sections: [
  { title: 'Stats strip', fields: [{ k: 'site.stats', t: 'repeat', label: 'Stats', addLabel: 'Add stat', summary: i => i.value, sub: i => i.label, blank: { value: '', label: '' }, item: [
    { k: 'value', t: 'text', label: 'Number', half: 1, help: 'Digits count up when scrolled into view.' }, { k: 'label', t: 'text', label: 'Label', half: 1 }] }] },
  { title: 'Tools we use', fields: [{ k: 'site.tools.label', t: 'text', label: 'Caption' }, { k: 'site.tools.items', t: 'list', label: 'Tools', addLabel: 'Add tool' }] }] },
{ id: 'hours', title: 'Working hours', icon: 'clock', anchor: 'hours', roots: ['site.hours'], sections: [
  { title: 'Shift (U.S. Eastern Time)', fields: [
    { k: 'site.hours.start', t: 'select', label: 'Shift starts', opts: H24.slice(0, 24), num: 1, half: 1 },
    { k: 'site.hours.end', t: 'select', label: 'Shift ends', opts: H24.slice(1), num: 1, half: 1, check: (v, d) => +v > +getP(d, 'site.hours.start') ? '' : 'End must be after start.' },
    { k: 'site.hours.title', t: 'title', label: 'Heading' }, { k: 'site.hours.text', t: 'textarea', label: 'Text', rows: 2 },
    { k: 'site.hours.note', t: 'textarea', label: 'Note for the India team', rows: 3, help: 'Update the IST times here if you change the shift.' }] }] },
{ id: 'about', title: 'About', icon: 'users', anchor: 'about', roots: ['site.about'], sections: [
  { title: 'Text', fields: [{ k: 'site.about.label', t: 'text', label: 'Small label', half: 1 }, { k: 'site.about.title', t: 'title', label: 'Heading', half: 1 },
    { k: 'site.about.p1', t: 'textarea', label: 'Paragraph 1', rows: 3 }, { k: 'site.about.p2', t: 'textarea', label: 'Paragraph 2', rows: 3 }, { k: 'site.about.quote', t: 'textarea', label: 'Quote', rows: 2 }] },
  { title: 'Pillars', fields: [{ k: 'site.about.pillars', t: 'repeat', label: 'Pillars', addLabel: 'Add pillar', summary: i => i.title, blank: { icon: 'target', title: '', text: '' }, item: [iconF, { k: 'title', t: 'text', label: 'Title' }, { k: 'text', t: 'textarea', label: 'Text', rows: 2 }] }] }] },
{ id: 'services', title: 'Services', icon: 'briefcase', anchor: 'services', roots: ['site.services'], sections: [
  { title: 'Section heading', fields: [{ k: 'site.services.label', t: 'text', label: 'Small label', half: 1 }, { k: 'site.services.title', t: 'title', label: 'Heading', half: 1 }, { k: 'site.services.text', t: 'textarea', label: 'Text', rows: 2 }] },
  { title: 'Services', fields: [{ k: 'site.services.items', t: 'repeat', label: 'Service cards', addLabel: 'Add service', summary: i => i.title, sub: i => (i.points || []).length + ' points', blank: { icon: 'briefcase', title: '', text: '', points: [] }, item: [
    iconF, { k: 'title', t: 'text', label: 'Title' }, { k: 'text', t: 'textarea', label: 'Description', rows: 2 }, { k: 'points', t: 'list', label: 'Bullet points', addLabel: 'Add point' }] }] }] },
{ id: 'why', title: 'Why us', icon: 'shield', anchor: 'why-us', roots: ['site.why'], sections: [
  { title: 'Section heading', fields: [{ k: 'site.why.label', t: 'text', label: 'Small label', half: 1 }, { k: 'site.why.title', t: 'title', label: 'Heading', half: 1 }] },
  { title: 'Reasons', fields: [{ k: 'site.why.items', t: 'repeat', label: 'Cards', addLabel: 'Add card', summary: i => i.title, blank: { icon: 'link', title: '', text: '' }, item: [iconF, { k: 'title', t: 'text', label: 'Title' }, { k: 'text', t: 'textarea', label: 'Text', rows: 2 }] }] }] },
{ id: 'testimonials', title: 'Testimonials', icon: 'chat', anchor: 'testimonials', roots: ['site.testimonials'], desc: 'Client reviews — shown in their own section and rotating in the hero.',
  banner: 'Only publish real client feedback you have permission to use. Presenting invented reviews as genuine is unlawful in the U.S. (FTC rule on fake reviews), and the “Verified Partner” label implies they are verified.', sections: [
  { title: 'Section heading', fields: [{ k: 'site.testimonials.label', t: 'text', label: 'Small label', half: 1 }, { k: 'site.testimonials.title', t: 'title', label: 'Heading', half: 1 },
    { k: 'site.testimonials.text', t: 'textarea', label: 'Text', rows: 2 }, { k: 'site.testimonials.badge', t: 'text', label: 'Badge on the hero review', help: 'Leave empty to hide it.' }] },
  { title: 'Reviews', fields: [{ k: 'site.testimonials.items', t: 'repeat', label: 'Reviews', addLabel: 'Add review', summary: i => [i.role, i.company].filter(Boolean).join(' · '), badge: i => ['★'.repeat(Math.max(1, Math.min(5, i.rating || 5))), 'n'], blank: { initials: '', role: '', company: '', tag: '', quote: '', short: '', rating: 5 }, item: [
    { k: 'initials', t: 'text', label: 'Initials', half: 1, max: 3 }, { k: 'rating', t: 'select', label: 'Stars', opts: [[5, '★★★★★'], [4, '★★★★'], [3, '★★★'], [2, '★★'], [1, '★']], num: 1, half: 1 },
    { k: 'role', t: 'text', label: 'Role', half: 1 }, { k: 'company', t: 'text', label: 'Company & location', half: 1 }, { k: 'tag', t: 'text', label: 'Tag', half: 1 },
    { k: 'quote', t: 'textarea', label: 'Full review', rows: 3 }, { k: 'short', t: 'text', label: 'Short version (hero)', max: 110 }] }] }] },
{ id: 'faq', title: 'FAQ', icon: 'help', anchor: 'faq', roots: ['site.faq'], sections: [
  { title: 'Section heading', fields: [{ k: 'site.faq.label', t: 'text', label: 'Small label', half: 1 }, { k: 'site.faq.title', t: 'title', label: 'Heading', half: 1 }] },
  { title: 'Questions', fields: [{ k: 'site.faq.items', t: 'repeat', label: 'Questions', addLabel: 'Add question', summary: i => i.q, blank: { q: '', a: '' }, item: [{ k: 'q', t: 'text', label: 'Question', v: 'req' }, { k: 'a', t: 'textarea', label: 'Answer', rows: 4 }] }] }] },
{ id: 'contact', title: 'Contact section', icon: 'pin', anchor: 'contact', roots: ['site.contact'], sections: [
  { title: 'Text', fields: [{ k: 'site.contact.label', t: 'text', label: 'Small label', half: 1 }, { k: 'site.contact.title', t: 'title', label: 'Heading', half: 1 }, { k: 'site.contact.text', t: 'textarea', label: 'Text', rows: 2 },
    { k: 'site.contact.bullets', t: 'repeat', label: 'Highlights', addLabel: 'Add highlight', summary: i => [i.emoji, i.bold].filter(Boolean).join('  '), sub: i => i.text, blank: { emoji: '✅', bold: '', text: '' }, item: [
      { k: 'emoji', t: 'text', label: 'Emoji', half: 1 }, { k: 'bold', t: 'text', label: 'Bold part', half: 1 }, { k: 'text', t: 'text', label: 'Rest of the line' }] }] },
  { title: 'Enquiry form', fields: [{ k: 'site.contact.form.title', t: 'text', label: 'Form title', half: 1 }, { k: 'site.contact.form.button', t: 'text', label: 'Button text', half: 1 },
    { k: 'site.contact.form.text', t: 'text', label: 'Text under the title' }, { k: 'site.contact.form.services', t: 'list', label: '“Service of interest” options', addLabel: 'Add option' }, { k: 'site.contact.form.note', t: 'text', label: 'Small note under the button' }] }] },
{ id: 'footer', title: 'Footer', icon: 'menu', anchor: 'contact', roots: ['site.footer'], sections: [
  { title: 'Footer', fields: [{ k: 'site.footer.about', t: 'textarea', label: 'About text', rows: 3 }, { k: 'site.footer.copyright', t: 'text', label: 'Copyright line' }, { k: 'site.footer.hub', t: 'text', label: 'Delivery hub label', half: 1 }, { k: 'site.footer.market', t: 'text', label: 'Client market label', half: 1 }] },
  { title: 'Developer credit', desc: 'Leave the name empty to hide the line.', fields: [{ k: 'site.footer.credit.name', t: 'text', label: 'Name' }, { k: 'site.footer.credit.phone', t: 'text', label: 'Phone', half: 1 }, { k: 'site.footer.credit.email', t: 'text', label: 'Email', half: 1, v: 'email' }] }] },
{ id: 'careers', group: 'Careers', title: 'Careers settings', icon: 'gear', anchor: 'careers', roots: ['jobs.showSection', 'jobs.section', 'jobs.apply'], sections: [
  { title: 'Section', fields: [{ k: 'jobs.showSection', t: 'toggle', label: 'Show the Careers section', help: 'Also adds or removes “Careers” in the menu.' },
    { k: 'jobs.section.label', t: 'text', label: 'Small label', half: 1 }, { k: 'jobs.section.title', t: 'title', label: 'Heading', half: 1 },
    { k: 'jobs.section.text', t: 'textarea', label: 'Text', rows: 2 }, { k: 'jobs.section.emptyText', t: 'textarea', label: 'Message when no jobs are open', rows: 2 }] },
  { title: 'Where applications go', desc: 'Used by every job unless a job sets its own.', fields: [{ k: 'jobs.apply.email', t: 'text', label: 'Email', v: 'emailReq' },
    { k: 'jobs.apply.whatsapp', t: 'text', label: 'WhatsApp number (for links)', v: 'digits', mono: 1, half: 1 }, { k: 'jobs.apply.whatsappDisplay', t: 'text', label: 'WhatsApp number (as displayed)', half: 1 }] }] },
{ id: 'jobs', title: 'Job openings', icon: 'briefcase', anchor: 'careers', roots: ['jobs.jobs'], desc: 'Post, edit, close or reorder jobs. Closed jobs stay here but are hidden on the site.', sections: [
  { fields: [{ k: 'jobs.jobs', t: 'repeat', label: 'Jobs', addLabel: 'Post a new job', summary: i => i.title, sub: i => [i.location, i.type].filter(Boolean).join(' · '), badge: i => i.open === false ? ['Closed', 'n'] : ['Open', 'g'],
    blank: () => ({ id: '', open: true, title: '', location: 'Indore, Madhya Pradesh, India', shift: 'US business hours', type: 'Work from office', posted: 'Posted ' + new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }), intro: '', doing: [], looking: [], why: '' }),
    dup: i => { i.title = (i.title || '') + ' (copy)'; i.id = ''; i.open = false; }, item: [
      { k: 'open', t: 'toggle', label: 'Open — show this job on the website' },
      { k: 'title', t: 'text', label: 'Job title', v: 'req', onSet: (it, v, old) => { if (!it.id || it.id === slug(old)) it.id = slug(v); } },
      { k: 'location', t: 'text', label: 'Location', half: 1 }, { k: 'type', t: 'text', label: 'Work type', half: 1 },
      { k: 'shift', t: 'text', label: 'Shift', half: 1 }, { k: 'posted', t: 'text', label: 'Posted label', half: 1, help: 'Optional, e.g. “Posted November 2026”.' },
      { k: 'intro', t: 'textarea', label: 'Short intro', rows: 2 }, { k: 'doing', t: 'list', label: 'What you’ll do', addLabel: 'Add responsibility' },
      { k: 'looking', t: 'list', label: 'What we’re looking for', addLabel: 'Add requirement' }, { k: 'why', t: 'textarea', label: 'Why Phiamora?', rows: 2 },
      { k: 'email', t: 'text', label: 'Different application email (optional)', v: 'email', half: 1 }, { k: 'whatsapp', t: 'text', label: 'Different WhatsApp number (optional)', v: 'digits', half: 1, mono: 1 }] }] }] },
{ id: 'publish', group: 'System', title: 'History & backup', icon: 'cloud' },
{ id: 'admins', title: 'Admins', icon: 'key' }
];
const PAGE = Object.fromEntries(P.map(p => [p.id, p]));

/* ------------------------------------------------------------------ fields */
function fieldWrap(f, ctl, ctx, extra) {
  const err = h('div', { class: 'ferr' }), id = 'f' + rid(5);
  const lab = h('div', { class: 'fl' }, h('label', { for: id }, f.label || ''));
  const inp = ctl.matches && ctl.matches('input,textarea,select') ? ctl : null; if (inp) inp.id = id;
  let cnt = null; if (f.max) { cnt = h('span', { class: 'cnt' }); lab.append(cnt); }
  const w = h('div', { class: 'fld' + (f.half ? ' half' : '') }, f.t === 'toggle' || !f.label ? null : lab, ctl, extra || null, f.help && f.t !== 'toggle' ? h('div', { class: 'hint' }, f.help) : null, err);
  w._check = () => { const v = getP(ctx, f.k); let m = (f.v && VAL[f.v]) ? VAL[f.v](v) : ''; if (!m && f.check) m = f.check(v, D, ctx);
    err.textContent = m; if (inp) { inp.classList.toggle('bad', !!m); inp.setAttribute('aria-invalid', !!m); }
    if (cnt) { const n = String(v || '').length; cnt.textContent = n + ' / ' + f.max; cnt.classList.toggle('over', n > f.max); } };
  w._check(); return w;
}
function titlePreview(v) { const d = h('div', { class: 'tprev' }, 'Shows as: '), b = h('b'); String(v || '').split(/(\{[^}]+\})/).forEach(p => { if (/^\{[^}]+\}$/.test(p)) b.append(h('em', {}, p.slice(1, -1))); else b.append(p); }); d.append(b); return d; }
const toLocalInput = iso => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); };
async function imgPreviewSrc(v) { if (!v) return ''; const m = /^asset:([\w-]+)$/.exec(v); if (m) { try { return await B.asset(m[1]); } catch (e) { return ''; } } if (/^https:\/\//.test(v) || /^data:image\//.test(v)) return v; return '/' + v.replace(/^\/+/, ''); }
function field(f, ctx, after) {
  const get = () => getP(ctx, f.k); let w;
  const set = v => { const old = get(); setP(ctx, f.k, v); if (f.onSet) f.onSet(ctx, v, old); w && w._check && w._check(); if (after) after(); changed(); };
  const v = get();
  if (f.t === 'text' || f.t === 'title') {
    let prev = f.t === 'title' ? titlePreview(v) : null; const lid = 'dl' + rid(5);
    const inp = h('input', { class: 'inp' + (f.mono ? ' mono' : ''), value: v == null ? '' : v, list: f.list ? lid : null, spellcheck: f.mono ? 'false' : null, maxlength: 2000, oninput: e => { set(e.target.value); if (prev) prev.replaceWith(prev = titlePreview(e.target.value)); } });
    return w = fieldWrap(f, inp, ctx, h('div', {}, f.list ? h('datalist', { id: lid }, f.list.map(x => h('option', { value: x }))) : null, prev, f.t === 'title' ? h('div', { class: 'hint' }, 'Wrap words in {curly braces} to show them in gold italics.') : null));
  }
  if (f.t === 'textarea') return w = fieldWrap(f, h('textarea', { class: 'inp', rows: f.rows || 3, value: v == null ? '' : v, maxlength: 5000, oninput: e => set(e.target.value) }), ctx);
  if (f.t === 'number') return w = fieldWrap(Object.assign({}, f, { max: null }), h('input', { class: 'inp', type: 'number', min: f.min, max: f.max, step: f.step || 1, value: v == null ? '' : v, oninput: e => { let n = parseFloat(e.target.value); if (isNaN(n)) n = f.min || 0; if (f.max != null) n = Math.min(f.max, n); if (f.min != null) n = Math.max(f.min, n); set(n); } }), ctx);
  if (f.t === 'select') { const sel = h('select', { class: 'inp', onchange: e => set(f.num ? +e.target.value : e.target.value) }, f.opts.map(o => h('option', { value: o[0] }, o[1]))); sel.value = v == null ? '' : String(v); return w = fieldWrap(f, sel, ctx); }
  if (f.t === 'datetime') { const inp = h('input', { class: 'inp', type: 'datetime-local', value: toLocalInput(v), onchange: e => set(e.target.value ? new Date(e.target.value).toISOString() : '') });
    return w = fieldWrap(f, inp, ctx, h('div', { class: 'hint' }, 'Your local time (' + Intl.DateTimeFormat().resolvedOptions().timeZone + '). Leave empty for no limit.')); }
  if (f.t === 'toggle') return w = fieldWrap(f, h('label', { class: 'sw' }, h('input', { type: 'checkbox', checked: v !== false, onchange: e => set(e.target.checked) }), h('span', { class: 'tr' }), h('span', { class: 'sl' }, f.label, f.help ? h('span', { class: 'sh' }, f.help) : null)), ctx);
  if (f.t === 'icon') { const box = h('div', { class: 'icons', role: 'radiogroup', 'aria-label': 'Icon' });
    SITE_ICONS.forEach(n => { const b = h('button', { type: 'button', title: n, 'aria-label': n, role: 'radio', 'aria-checked': String(v === n), class: v === n ? 'on' : '', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IP[n] + '</svg>', onclick: () => { $$('button', box).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); b.classList.add('on'); b.setAttribute('aria-checked', 'true'); set(n); } }); box.append(b); });
    return w = fieldWrap(f, box, ctx); }
  if (f.t === 'image') {
    const im = h('img', { alt: '' }), th = h('div', { class: 'thumb' }, im);
    const show = async p => { const s = await imgPreviewSrc(p); im.src = s || ''; im.style.visibility = s ? 'visible' : 'hidden'; };
    im.onerror = () => { im.style.visibility = 'hidden'; }; show(v);
    const inp = h('input', { class: 'inp mono', value: v || '', placeholder: 'No image', oninput: e => { set(e.target.value.trim()); show(e.target.value.trim()); } });
    const file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml', hidden: true, onchange: async e => {
      const fl = e.target.files[0]; e.target.value = ''; if (!fl) return; btn.disabled = true; btn.textContent = 'Uploading…';
      try { const ref = await B.upload(fl); inp.value = ref; set(ref); show(ref); toast('Image uploaded. Publish to show it on the site.', 'ok'); } catch (er) { toast(er.message || 'Upload failed', 'bad'); }
      btn.disabled = false; btn.textContent = 'Upload'; } });
    const btn = h('button', { type: 'button', class: 'btn sm', onclick: () => file.click() }, 'Upload');
    const clr = h('button', { type: 'button', class: 'btn sm ghost', title: 'Remove image', 'aria-label': 'Remove image', onclick: () => { inp.value = ''; set(''); show(''); } }, ico('x'));
    return w = fieldWrap(f, h('div', { class: 'imgf' }, th, inp, h('span', { class: 'btns' }, btn, clr), file), ctx);
  }
  if (f.t === 'promoActions') {
    return h('div', { class: 'fld actrow' },
      h('button', { type: 'button', class: 'btn sm', onclick: () => { openPreview(true, ctx.id); } }, ico('eye'), 'Preview on the site'),
      h('button', { type: 'button', class: 'btn sm ghost', title: 'Visitors who already saw or closed it will see it again', onclick: () => { ctx.id = 'promo-' + Date.now().toString(36) + '-' + rid(3); changed(); toast('Done — after you publish, everyone will see it again.', 'ok'); } }, ico('refresh'), 'Show again to everyone'));
  }
  if (f.t === 'list') return w = fieldWrap(f, listField(f, ctx), ctx);
  if (f.t === 'repeat') return w = fieldWrap(f, repeater(f, ctx), ctx);
  return h('div', {}, 'Unknown field ' + f.t);
}
function listField(f, ctx) {
  const box = h('div', { class: 'list' }); const arr = () => { let a = getP(ctx, f.k); if (!Array.isArray(a)) { a = []; setP(ctx, f.k, a); } return a; };
  function draw(focus) { box.innerHTML = ''; const a = arr();
    a.forEach((v, i) => { const inp = h('input', { class: 'inp', value: v, maxlength: 500, 'aria-label': (f.label || 'Item') + ' ' + (i + 1), oninput: e => { a[i] = e.target.value; changed(); }, onkeydown: e => {
        if (e.key === 'Enter') { e.preventDefault(); a.splice(i + 1, 0, ''); changed(); draw(i + 1); } else if (e.key === 'Backspace' && !e.target.value && a.length > 1) { e.preventDefault(); a.splice(i, 1); changed(); draw(Math.max(0, i - 1)); } } });
      box.append(h('div', { class: 'lrow' }, inp,
        h('button', { type: 'button', class: 'btn icon ghost', title: 'Move up', 'aria-label': 'Move up', disabled: i === 0, onclick: () => { [a[i - 1], a[i]] = [a[i], a[i - 1]]; changed(); draw(); } }, ico('up')),
        h('button', { type: 'button', class: 'btn icon ghost', title: 'Move down', 'aria-label': 'Move down', disabled: i === a.length - 1, onclick: () => { [a[i + 1], a[i]] = [a[i], a[i + 1]]; changed(); draw(); } }, ico('down')),
        h('button', { type: 'button', class: 'btn icon ghost', title: 'Remove', 'aria-label': 'Remove', onclick: () => { a.splice(i, 1); changed(); draw(); } }, ico('x'))));
      if (focus === i) setTimeout(() => inp.focus(), 0); });
    box.append(h('div', { class: 'addrow' }, h('button', { type: 'button', class: 'btn sm', onclick: () => { a.push(''); changed(); draw(a.length - 1); } }, ico('plus'), f.addLabel || 'Add'))); }
  draw(); return box;
}
const OPEN = new WeakSet();
function repeater(f, ctx) {
  const box = h('div', { class: 'rep' }); const arr = () => { let a = getP(ctx, f.k); if (!Array.isArray(a)) { a = []; setP(ctx, f.k, a); } return a; };
  function addItem(n) { const a = arr(); a.push(n); OPEN.add(n); changed(); draw(); setTimeout(() => { const l = box.querySelectorAll('.ri'), last = l[l.length - 1]; if (last) { last.scrollIntoView({ behavior: 'smooth', block: 'center' }); const i1 = last.querySelector('.rb input.inp:not([type=checkbox]),.rb textarea'); i1 && i1.focus({ preventScroll: true }); } }, 60); }
  function draw() { box.innerHTML = ''; const a = arr();
    if (!a.length) box.append(h('div', { class: 'hint', style: 'margin:0 0 .3rem' }, 'Nothing here yet.'));
    a.forEach((it, i) => {
      const title = h('span', { class: 'rt' }), sub = h('span', { class: 'hint', style: 'margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34%' }), bdg = h('span');
      const upd = () => { const t = f.summary ? f.summary(it) : ''; title.textContent = t || 'Untitled'; title.classList.toggle('empty', !t); sub.textContent = f.sub ? (f.sub(it) || '') : ''; bdg.innerHTML = ''; if (f.badge) { const b = f.badge(it); if (b) bdg.append(h('span', { class: 'badge ' + b[1] }, b[0])); } };
      upd();
      const body = h('div', { class: 'rb', hidden: !OPEN.has(it) }, h('div', { class: 'grid' }, f.item.map(fi => field(fi, it, upd))));
      const card = h('div', { class: 'ri' + (OPEN.has(it) ? ' open' : '') }); const stop = fn => e => { e.stopPropagation(); fn(); };
      const toggle = () => { const o = body.hidden; body.hidden = !o; card.classList.toggle('open', o); head.setAttribute('aria-expanded', String(o)); o ? OPEN.add(it) : OPEN.delete(it); };
      const head = h('div', { class: 'rh', role: 'button', tabindex: '0', 'aria-expanded': String(OPEN.has(it)), onclick: toggle, onkeydown: e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === head) { e.preventDefault(); toggle(); } } },
        ico('chev'), h('span', { class: 'num' }, i + 1), title, sub, bdg,
        h('span', { class: 'ra' },
          h('button', { type: 'button', class: 'btn icon', title: 'Move up', 'aria-label': 'Move up', disabled: i === 0, onclick: stop(() => { a.splice(i - 1, 0, a.splice(i, 1)[0]); changed(); draw(); }) }, ico('up')),
          h('button', { type: 'button', class: 'btn icon', title: 'Move down', 'aria-label': 'Move down', disabled: i === a.length - 1, onclick: stop(() => { a.splice(i + 1, 0, a.splice(i, 1)[0]); changed(); draw(); }) }, ico('down')),
          h('button', { type: 'button', class: 'btn icon', title: 'Duplicate', 'aria-label': 'Duplicate', onclick: stop(() => { const c = clone(it); if (f.dup) f.dup(c); a.splice(i + 1, 0, c); OPEN.add(c); changed(); draw(); }) }, ico('copy')),
          h('button', { type: 'button', class: 'btn icon del', title: 'Delete', 'aria-label': 'Delete', onclick: stop(async () => { if (await confirmBox('Delete “' + (f.summary && f.summary(it) || 'this item') + '”?', 'It’s removed from your draft. The live site only changes when you publish.', 'Delete', true)) { a.splice(i, 1); changed(); draw(); } }) }, ico('trash'))));
      card.append(head, body); box.append(card);
    });
    box.append(h('div', { class: 'addrow' }, h('button', { type: 'button', class: 'btn sm', onclick: () => addItem(typeof f.blank === 'function' ? f.blank() : clone(f.blank || {})) }, ico('plus'), f.addLabel || 'Add'),
      a.length > 1 ? h('button', { type: 'button', class: 'btn sm ghost', onclick: () => { const all = a.every(x => OPEN.has(x)); a.forEach(x => all ? OPEN.delete(x) : OPEN.add(x)); draw(); } }, a.every(x => OPEN.has(x)) ? 'Collapse all' : 'Expand all') : null));
    if (f.templates) box.append(h('div', { class: 'tpls' }, h('span', {}, 'Start from a template:'), f.templates.map(t => h('button', { type: 'button', class: 'btn sm', onclick: () => addItem(newPromo(t.make())) }, t.label))));
  }
  draw(); return box;
}

/* ------------------------------------------------------------------ modal */
function modal(title, body, actions) {
  return new Promise(res => {
    const prev = document.activeElement, ov = h('div', { class: 'ov' });
    const close = v => { ov.remove(); document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); res(v); };
    const key = e => { if (e.key === 'Escape') close(undefined); if (e.key === 'Tab') { const f = $$('button,input,a,select,textarea', ov).filter(x => !x.disabled); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } };
    const foot = h('footer');
    (actions || []).forEach(a => foot.append(h('button', { class: 'btn' + (a.primary ? ' primary' : '') + (a.danger ? ' danger' : ''), onclick: () => a.onClick ? a.onClick(close, foot) : close(a.value) }, a.label)));
    ov.append(h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('header', {}, h('h3', {}, title)), h('div', { class: 'mb' }, body), foot));
    ov.addEventListener('click', e => { if (e.target === ov) close(undefined); }); document.addEventListener('keydown', key);
    document.body.append(ov); const b = foot.querySelector('.primary') || foot.querySelector('button'); b && b.focus();
  });
}
const confirmBox = (title, text, ok, danger) => modal(title, h('p', {}, text), [{ label: 'Cancel', value: false }, { label: ok || 'OK', value: true, primary: !danger, danger: !!danger }]);

/* ------------------------------------------------------------------ chrome */
const pageDirty = p => p.roots && p.roots.some(r => isDirty(r));
function renderNav() {
  const nav = $('#nav'); nav.innerHTML = ''; const mob = $('#mobNav'); mob.innerHTML = '';
  P.forEach(p => { if (p.group) nav.append(h('div', { class: 'grp' }, p.group));
    nav.append(h('button', { class: 'nv' + (p.id === current ? ' on' : ''), 'aria-current': p.id === current ? 'page' : null, onclick: () => go(p.id) }, ico(p.icon), p.title, pageDirty(p) ? h('span', { class: 'dot', title: 'Unpublished changes' }) : null));
    mob.append(h('option', { value: p.id }, (pageDirty(p) ? '● ' : '') + p.title)); });
  mob.value = current;
  const f = $('#sideFoot'); f.innerHTML = '';
  f.append(h('div', {}, B.demo ? h('span', {}, 'Demo mode', h('span', { class: 'demo-tag' }, 'not live')) : h('span', {}, 'Signed in as ', h('b', {}, ME.email))),
    h('div', { style: 'margin-top:.5rem;display:flex;gap:.4rem;flex-wrap:wrap' }, h('a', { class: 'btn sm', href: '/', target: '_blank', rel: 'noopener' }, ico('external'), 'View site'), h('button', { class: 'btn sm ghost', onclick: signOutNow }, 'Sign out')));
}
function updateDirty() {
  const pages = P.filter(pageDirty).length + (NEEDS_INIT ? 1 : 0), pill = $('#dirtyPill'); pill.innerHTML = '';
  if (NEEDS_INIT) { pill.className = 'pill warn'; pill.append(h('i'), 'Not published to Firebase yet'); }
  else if (pages) { pill.className = 'pill warn'; pill.append(h('i'), pages + (pages === 1 ? ' section' : ' sections') + ' changed'); }
  else { pill.className = 'pill ok'; pill.append(h('i'), 'All changes are live'); }
  $('#pubBtn').disabled = !pages; $('#pubLbl').textContent = B.demo ? 'Publish (demo)' : 'Publish';
  const btns = $$('#nav .nv'); P.forEach((p, i) => { const b = btns[i]; if (!b) return; const d = pageDirty(p), dot = $('.dot', b); if (d && !dot) b.append(h('span', { class: 'dot', title: 'Unpublished changes' })); if (!d && dot) dot.remove(); });
  [...$('#mobNav').options].forEach((o, i) => { o.textContent = (pageDirty(P[i]) ? '● ' : '') + P[i].title; });
}
function go(id) { pvPromo = ''; current = id; if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id); renderNav(); renderPage(); $('#scroll').scrollTop = 0; const p = PAGE[id]; if (p && p.anchor) scrollPreview(p.anchor); }

/* ------------------------------------------------------------------ pages */
function renderPage() {
  const p = PAGE[current] || P[0], page = $('#page'); page.innerHTML = ''; $('#crumb').textContent = p.title;
  if (restoreOffer) page.append(h('div', { class: 'banner' }, h('span', { class: 'sp' }, 'You have unpublished edits from ' + ago(restoreOffer.at) + '.' + (restoreOffer.stale ? ' The live site has been published since — check them carefully before publishing.' : '')),
    h('button', { class: 'btn sm primary', onclick: () => { D = norm(restoreOffer.data); restoreOffer = null; changed(); renderNav(); renderPage(); toast('Your edits are back.', 'ok'); } }, 'Restore my edits'),
    h('button', { class: 'btn sm', onclick: () => { restoreOffer = null; store.del(draftKey()); renderPage(); } }, 'Discard them')));
  if (NEEDS_INIT && p.id !== 'admins') page.append(h('div', { class: 'banner info' }, h('span', { class: 'sp' }, 'Firebase doesn’t have the website content yet, so the site is using its built-in copy. Publish once to store it — after that, every change you publish goes live instantly.'), h('button', { class: 'btn sm primary', onclick: publish }, 'Publish now')));
  if (p.id === 'overview') return renderOverview(page);
  if (p.id === 'publish') return renderPublish(page);
  if (p.id === 'admins') return renderAdmins(page);
  page.append(h('div', { class: 'ph' }, h('div', {}, h('h2', {}, p.title), p.desc ? h('p', {}, p.desc) : null),
    h('div', { class: 'acts' }, p.anchor ? h('button', { class: 'btn sm', onclick: () => { openPreview(true); scrollPreview(p.anchor); } }, ico('eye'), 'Show on page') : null,
      pageDirty(p) ? h('button', { class: 'btn sm', onclick: async () => { if (await confirmBox('Undo changes on this page?', 'Everything on “' + p.title + '” goes back to the live version.', 'Undo changes', true)) { p.roots.forEach(r => setP(D, r, clone(getP(O, r)))); changed(); renderPage(); } } }, ico('refresh'), 'Undo changes') : null)));
  if (p.banner) page.append(h('div', { class: 'banner' }, h('span', { class: 'sp' }, p.banner)));
  p.sections.forEach(s => { const c = h('div', { class: 'card' }, s.title ? h('h3', {}, s.title) : null, s.desc ? h('p', { class: 'cd' }, s.desc) : null); const g = h('div', { class: s.toggles ? 'tgrid' : 'grid' }); s.fields.forEach(f => g.append(field(f, D))); c.append(g); page.append(c); });
}
function issues() {
  const out = [];
  P.forEach(p => (p.sections || []).forEach(s => s.fields.forEach(f => {
    const chk = (ff, ctx, where) => { if (!ff.k || ff.t === 'promoActions') return; const v = getP(ctx, ff.k); const m = (ff.v && VAL[ff.v] ? VAL[ff.v](v) : '') || (ff.check ? ff.check(v, D, ctx) : ''); if (m) out.push({ page: p.id, msg: where + (ff.label || ff.k) + ': ' + m }); };
    if (f.t === 'repeat') (getP(D, f.k) || []).forEach((it, i) => f.item.forEach(fi => chk(fi, it, p.title + ' → ' + ((f.summary && f.summary(it)) || ('#' + (i + 1))) + ' → ')));
    else chk(f, D, p.title + ' → ');
  })));
  const seen = new Set(); return out.filter(x => !seen.has(x.msg) && seen.add(x.msg));
}
function renderOverview(page) {
  const S = D.site, Jb = D.jobs, open = (Jb.jobs || []).filter(j => j.open !== false), live = (S.promos || []).filter(p => promoState(p)[0] === 'Live');
  page.append(h('div', { class: 'ph' }, h('div', {}, h('h2', {}, 'Welcome back'), h('p', {}, 'Pick a section on the left to edit it. Edits are kept as a draft and only go live when you publish.' + (LIVE_META && LIVE_META.at ? ' Last published ' + ago(LIVE_META.at) + (LIVE_META.by ? ' by ' + LIVE_META.by : '') + '.' : '')))));
  const k = (v, l, id) => h('button', { class: 'kpi', onclick: () => go(id) }, h('div', { class: 'v' }, v), h('div', { class: 'l' }, l));
  page.append(h('div', { class: 'kpis' }, k(open.length, 'Open job' + (open.length === 1 ? '' : 's'), 'jobs'), k(live.length, 'Live popup' + (live.length === 1 ? '' : 's') + ' & bars', 'promos'), k((S.services.items || []).length, 'Services', 'services'), k((S.faq.items || []).length, 'FAQs', 'faq')));
  const list = h('div', { class: 'chk' }); const add = (lvl, txt, id) => list.append(h('div', {}, h('span', { class: 's ' + lvl }), h('span', {}, txt), id ? h('button', { class: 'btn sm', onclick: () => go(id) }, 'Open') : null));
  const iss = issues(); iss.slice(0, 6).forEach(x => add('b', x.msg, x.page)); if (iss.length > 6) add('b', '…and ' + (iss.length - 6) + ' more problems.');
  if ((S.testimonials.items || []).length && S.show.testimonials !== false) add('w', 'Make sure every testimonial is real client feedback you have permission to publish.', 'testimonials');
  const closed = (Jb.jobs || []).filter(j => j.open === false); if (closed.length) add('w', closed.length + ' closed job' + (closed.length > 1 ? 's are' : ' is') + ' hidden from the site: ' + closed.map(j => '“' + (j.title || 'Untitled') + '”').join(', ') + '.', 'jobs');
  const hidden = Object.entries(S.show || {}).filter(e => e[1] === false).map(e => e[0]); if (hidden.length) add('w', 'Hidden sections: ' + hidden.join(', ') + '.', 'layout');
  if (S.settings && S.settings.protectContent) add('w', 'Copy protection is on — visitors can’t select your email or phone number.', 'layout');
  if (!list.children.length) add('g', 'Everything looks good.');
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Checks'), h('p', { class: 'cd' }, 'Worth a look before you publish.'), list));
  const cp = P.filter(pageDirty), cl = h('div', { class: 'chk' }); cp.forEach(p => cl.append(h('div', {}, h('span', { class: 's w' }), h('span', {}, p.title), h('button', { class: 'btn sm', onclick: () => go(p.id) }, 'Open'))));
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Unpublished changes'), cp.length ? cl : h('p', { class: 'cd' }, 'None — the live site matches what you see here.'),
    cp.length ? h('div', { style: 'margin-top:.9rem;display:flex;gap:.5rem;flex-wrap:wrap' }, h('button', { class: 'btn primary sm', onclick: publish }, ico('upload'), 'Publish now'), h('button', { class: 'btn sm', onclick: () => openPreview(true) }, ico('eye'), 'Preview')) : null));
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Tips'), h('div', { class: 'chk' },
    h('div', {}, h('span', { class: 's g' }), h('span', {}, 'Press ', h('span', { class: 'kbd' }, 'Ctrl'), ' + ', h('span', { class: 'kbd' }, 'S'), ' to publish.')),
    h('div', {}, h('span', { class: 's g' }), h('span', {}, 'Festive greeting? Popups & announcements → pick a template → set the dates → publish. It switches on and off by itself.')),
    h('div', {}, h('span', { class: 's g' }), h('span', {}, 'Published changes appear on the live site immediately — no redeploy needed.')))));
}
async function renderPublish(page) {
  page.append(h('div', { class: 'ph' }, h('div', {}, h('h2', {}, 'History & backup'), h('p', {}, 'Every publish is saved. Load an older version, check it in the preview, then publish to roll back.'))));
  const hist = h('div', { class: 'hist' }, h('div', { class: 'hint' }, 'Loading…'));
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Version history'), hist));
  B.history().then(list => { hist.innerHTML = ''; if (!list.length) hist.append(h('div', { class: 'hint' }, 'Nothing published yet.'));
    list.forEach(x => hist.append(h('div', { class: 'row' }, h('div', { class: 'm' }, h('b', {}, 'v' + x.version + ' — ' + (x.note || 'Update')), h('span', {}, (x.by || '') + ' · ' + (x.at ? new Date(x.at).toLocaleString() : ''))),
      h('button', { class: 'btn sm', onclick: async () => { if (!await confirmBox('Load version ' + x.version + '?', 'It’s loaded into the editor as a draft. The live site only changes if you publish it.', 'Load version')) return;
        try { D = norm({ site: JSON.parse(x.content), jobs: JSON.parse(x.jobs) }); changed(); renderNav(); go('overview'); toast('Version ' + x.version + ' loaded. Check the preview, then publish to roll back.', 'ok'); } catch (e) { toast('That version could not be read.', 'bad'); } } }, 'Load this version')))); })
    .catch(e => { hist.innerHTML = ''; hist.append(h('div', { class: 'ferr' }, e.message)); });
  const imp = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async e => { const fl = e.target.files[0]; e.target.value = ''; if (!fl) return;
    try { const d = JSON.parse(await fl.text()); if (!d || typeof d.site !== 'object' || typeof d.jobs !== 'object') throw new Error('Not a Phiamora backup file.'); D = norm(d); changed(); renderNav(); toast('Backup loaded into the draft. Review it, then publish.', 'ok'); } catch (er) { toast(er.message, 'bad'); } } });
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Backup'), h('p', { class: 'cd' }, 'Download everything (content, jobs, popups) as one file, or restore from a file.'),
    h('div', { style: 'margin-top:1rem;display:flex;gap:.5rem;flex-wrap:wrap' },
      h('button', { class: 'btn sm', onclick: () => download('phiamora-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(D, null, 2)) }, ico('download'), 'Download backup'),
      h('button', { class: 'btn sm', onclick: () => imp.click() }, ico('upload'), 'Restore from file…'), imp,
      isDirty() && !NEEDS_INIT ? h('button', { class: 'btn sm danger', onclick: async () => { if (await confirmBox('Discard all unpublished changes?', 'The editor goes back to the live version.', 'Discard', true)) { D = clone(O); store.del(draftKey()); changed(); renderNav(); renderPage(); } } }, 'Discard all unpublished changes') : null)));
}
async function renderAdmins(page) {
  page.append(h('div', { class: 'ph' }, h('div', {}, h('h2', {}, 'Admins'), h('p', {}, 'People who can sign in here and publish. They sign in with their own Google account (or a verified email & password) — you never share a password.'))));
  const list = h('div', { class: 'hist' }, h('div', { class: 'hint' }, 'Loading…'));
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Current admins'), list));
  const load = () => B.admins().then(a => { list.innerHTML = ''; a.forEach(x => list.append(h('div', { class: 'row' }, h('div', { class: 'm' }, h('b', {}, x.email), h('span', {}, (x.email === ME.email ? 'You · ' : '') + (x.addedAt ? 'added ' + new Date(x.addedAt).toLocaleDateString() : '') + (x.addedBy ? ' by ' + x.addedBy : ''))),
    x.email === ME.email ? null : h('button', { class: 'btn sm danger', onclick: async () => { if (!await confirmBox('Remove ' + x.email + '?', 'They will immediately lose access to the admin portal.', 'Remove', true)) return;
      try { await B.removeAdmin(x.email); toast('Removed.', 'ok'); load(); } catch (e) { toast(e.message, 'bad'); } } }, 'Remove')))); }).catch(e => { list.innerHTML = ''; list.append(h('div', { class: 'ferr' }, e.message)); });
  load();
  const em = h('input', { class: 'inp', type: 'email', placeholder: 'name@gmail.com or name@phiamora.com', autocomplete: 'off' }), err = h('div', { class: 'ferr' });
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Add an admin'), h('p', { class: 'cd' }, 'Enter their email. They open /admin and choose “Continue with Google” with that same email — that’s all. Use an account protected by 2-Step Verification.'),
    h('div', { class: 'grid' }, h('div', { class: 'fld' }, em)), err,
    h('button', { class: 'btn primary sm', style: 'margin-top:.8rem', onclick: async ev => { err.textContent = ''; const v = em.value.trim().toLowerCase(); if (VAL.emailReq(v)) { err.textContent = 'Enter a valid email address.'; return; }
      ev.target.disabled = true; try { await B.addAdmin(v); toast(v + ' can now sign in.', 'ok'); em.value = ''; load(); } catch (e) { err.textContent = e.code === 'permission-denied' ? 'Not allowed (they may already be an admin).' : e.message; } ev.target.disabled = false; } }, ico('plus'), 'Add admin')));
  page.append(h('div', { class: 'card' }, h('h3', {}, 'Keeping access safe'), h('div', { class: 'chk' },
    h('div', {}, h('span', { class: 's g' }), h('span', {}, 'Each person uses their own login — never share one account.')),
    h('div', {}, h('span', { class: 's g' }), h('span', {}, 'Turn on 2-Step Verification in each admin’s Google account (myaccount.google.com → Security).')),
    h('div', {}, h('span', { class: 's g' }), h('span', {}, 'When someone leaves, remove them here — access ends immediately.')))));
}

/* ------------------------------------------------------------------ publish */
async function publish() {
  if (!isDirty()) return;
  const iss = issues(), body = h('div');
  const parts = P.filter(pageDirty).map(p => p.title); if (NEEDS_INIT) parts.unshift('All website content (first publish)');
  body.append(h('p', {}, B.demo ? 'Demo mode: this saves in your browser only.' : 'These changes go live on the website immediately:'), h('div', { class: 'files' }, parts.map(t => h('div', {}, t))));
  if (iss.length) body.append(h('div', { class: 'banner bad', style: 'display:block;margin-top:.8rem' }, h('b', {}, iss.length + ' thing' + (iss.length > 1 ? 's' : '') + ' to check'), h('ul', { style: 'margin:.3rem 0 0;padding-left:1.1rem' }, iss.slice(0, 8).map(x => h('li', {}, x.msg)))));
  const note = h('input', { class: 'inp', value: parts.slice(0, 3).join(', ').slice(0, 120), maxlength: 200 });
  body.append(h('div', { class: 'fld', style: 'margin-top:.9rem' }, h('div', { class: 'fl' }, h('label', {}, 'Short note (shows in history)')), note));
  const out = h('div', { class: 'steps' }); body.append(out);
  const run = async (close, foot, force) => {
    $$('button', foot).forEach(b => b.disabled = true); out.innerHTML = ''; out.append(h('div', { class: 'run' }, h('span', { class: 'spin' }), 'Publishing…'));
    const done = v => { VER = v; O = clone(D); NEEDS_INIT = false; LIVE_META = { at: Date.now(), by: ME.email }; store.del(draftKey()); restoreOffer = null; updateDirty(); renderNav(); renderPage(); toast(B.demo ? 'Saved (demo).' : 'Published — the website is updated.', 'ok'); };
    try {
      const v = await B.publish(D.site, D.jobs, note.value.trim() || 'Update', VER, force); close(); done(v);
    } catch (e) {
      $$('button', foot).forEach(b => b.disabled = false); out.innerHTML = '';
      if (e.code === 'conflict') { close(); if (await confirmBox('Someone else published in the meantime', (e.by ? e.by + ' published' : 'Another admin published') + ' after you opened the editor. Publishing now will replace their changes with yours. You can cancel, open History to compare, and try again.', 'Publish mine anyway', true)) { try { done(await B.publish(D.site, D.jobs, note.value.trim() || 'Update', VER, true)); } catch (e2) { toast(e2.message || 'Publishing failed.', 'bad'); } } return; }
      out.append(h('div', { class: 'x' }, '✕ ' + (e.code === 'permission-denied' ? 'Permission denied — your account is not an admin, or the content is too large.' : (e.message || 'Publishing failed.'))));
    }
  };
  await modal('Publish changes', body, [{ label: 'Cancel' }, { label: iss.length ? 'Publish anyway' : 'Publish', primary: true, onClick: (c, f) => run(c, f, false) }]);
}

/* ------------------------------------------------------------------ preview */
let pvDevice = store.get('phiamora-admin-pvdev') || 'desktop', pvPromo = '';
const pvOpen = () => !$('#pv').hidden;
function openPreview(on, promo) { pvPromo = promo || ''; // a previewed popup stays open while you keep editing it
  $('#pv').hidden = !on; store.set('phiamora-admin-pv', !!on); if (on) { layoutPreview(); reloadPreview(); } }
function resolveAssets(o) { if (typeof o === 'string') { const m = /^asset:([\w-]+)$/.exec(o); return m && ASSETS[m[1]] ? ASSETS[m[1]] : o; } if (Array.isArray(o)) return o.map(resolveAssets); if (o && typeof o === 'object') { const r = {}; for (const k in o) r[k] = resolveAssets(o[k]); return r; } return o; }
async function warmAssets(o) { const ids = new Set(); JSON.stringify(o).replace(/"asset:([\w-]+)"/g, (_, id) => ids.add(id)); await Promise.all([...ids].filter(id => !ASSETS[id]).map(id => B.asset(id).catch(() => null))); }
const previewSrc = () => '/?preview=1' + (pvPromo ? '&promo=' + encodeURIComponent(pvPromo) : '') + '&t=' + Date.now();
async function reloadPreview() {
  if (!pvOpen() || !D) return; await warmAssets(D);
  window.__PHIAMORA_DRAFT__ = resolveAssets({ site: D.site, jobs: D.jobs });
  const fr = $('#pvFrame'); let y = 0; try { y = fr.contentWindow.scrollY || 0; } catch (e) {}
  fr.onload = () => { let ok = false; try { ok = !!fr.contentWindow.PREVIEW_DRAFT; if (!pvPromo) { fr.contentWindow.scrollTo(0, y); setTimeout(() => { try { fr.contentWindow.scrollTo(0, y); } catch (e) {} }, 400); } } catch (e) {}
    const n = $('#pvNote'); n.hidden = ok; n.textContent = ok ? '' : 'Preview could not load your edits — it’s showing the live site.'; };
  fr.src = previewSrc();
}
const schedulePreview = debounce(reloadPreview, 650);
function scrollPreview(anchor) { if (!pvOpen()) return; const fr = $('#pvFrame');
  const doIt = () => { try { const w = fr.contentWindow, el = w.document.getElementById(anchor); if (el) w.scrollTo({ top: anchor === 'top' ? 0 : el.getBoundingClientRect().top + w.scrollY - 80, behavior: 'smooth' }); } catch (e) {} };
  if (fr.contentDocument && fr.contentDocument.readyState === 'complete') doIt(); else setTimeout(doIt, 1000); }
function layoutPreview() { const wrap = $('#pvWrap'), fr = $('#pvFrame'); if (!wrap.clientWidth) return; const W = wrap.clientWidth, Hh = wrap.clientHeight;
  if (pvDevice === 'mobile') { const w = 390, sc = Math.min(1, (W - 24) / w); fr.style.width = w + 'px'; fr.style.height = (Hh - 24) / sc + 'px'; fr.style.transform = 'translateX(' + ((W - w * sc) / 2) + 'px) translateY(12px) scale(' + sc + ')'; fr.style.borderRadius = '18px'; fr.style.boxShadow = '0 0 0 8px #1d1612'; }
  else { const w = 1280, sc = W / w; fr.style.width = w + 'px'; fr.style.height = Hh / sc + 'px'; fr.style.transform = 'scale(' + sc + ')'; fr.style.borderRadius = '0'; fr.style.boxShadow = 'none'; }
  $$('#pvDev button').forEach(b => b.classList.toggle('on', b.dataset.d === pvDevice)); }

/* ------------------------------------------------------------------ session */
const show = id => ['boot', 'login', 'verify', 'denied', 'setup', 'app'].forEach(x => { $('#' + x).hidden = x !== id; });
async function loadData() {
  const live = await B.load();
  LIVE_META = live ? { at: live.at, by: live.by } : null; VER = live ? live.version : 0; NEEDS_INIT = !live;
  O = norm(live ? { site: live.site, jobs: live.jobs } : clone(DEF)); D = clone(O);
  const dr = store.get(draftKey()); restoreOffer = null;
  if (dr && dr.data && J(norm(dr.data)) !== J(O)) restoreOffer = Object.assign({}, dr, { stale: dr.base !== VER });
}
async function startApp() {
  show('app'); const want = location.hash.slice(1); current = PAGE[want] ? want : 'overview';
  renderNav(); renderPage(); updateDirty(); if (store.get('phiamora-admin-pv') && innerWidth > 1100) openPreview(true);
}
async function signOutNow() { if (isDirty() && !NEEDS_INIT && !await confirmBox('Sign out?', 'Your unpublished edits stay saved in this browser as a draft.', 'Sign out')) return; window.__PHIAMORA_DRAFT__ = null; await B.signOut(); }
let fails = 0, lockUntil = 0;
async function onUser(u) {
  ME = u; D = O = null;
  if (!u) { show('login'); return; }
  show('boot');
  try {
    if (!u.verified) { $('#vfEmail').textContent = u.email; show('verify'); return; }
    if (!await B.isAdmin(u.email)) { $('#dnEmail').textContent = u.email || ''; show('denied'); return; }
    await loadData(); startApp();
  } catch (e) { show('login'); $('#lgErr').textContent = 'Could not load the website data: ' + (e.message || e); }
}
async function boot() {
  fillIcons(document);
  if (!CONFIGURED) { show('setup'); $('#demoBtn').onclick = () => { B = demoBackend(); B.onUser(onUser); }; return; }
  try { B = await firebaseBackend(); } catch (e) { show('login'); $('#lgErr').textContent = 'Could not load Firebase. Check your internet connection and reload.'; return; }
  B.onUser(onUser);
}
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault(); const err = $('#lgErr'), b = $('#lgBtn'); err.textContent = '';
  if (Date.now() < lockUntil) { err.textContent = 'Too many attempts. Wait a minute and try again.'; return; }
  const email = $('#lgEmail').value.trim(), pw = $('#lgPass').value; if (!email || !pw) { err.textContent = 'Enter your email and password.'; return; }
  b.disabled = true; b.textContent = 'Signing in…';
  try { await B.signIn(email, pw, $('#lgRemember').checked); fails = 0; $('#lgPass').value = ''; }
  catch (er) { fails++; if (fails >= 5) { lockUntil = Date.now() + 60000; fails = 0; }
    err.textContent = /too-many-requests/.test(er.code) ? 'Too many attempts — Firebase has paused sign-in for this account for a while. Try later or reset your password.' : /network/.test(er.code) ? 'Network error — check your connection.' : 'Email or password is incorrect.'; }
  b.disabled = false; b.textContent = 'Sign in';
});
$('#lgForgot').addEventListener('click', async () => { const email = $('#lgEmail').value.trim(); if (VAL.emailReq(email)) { $('#lgErr').textContent = 'Type your email above first, then click “Forgot password?”.'; return; }
  try { await B.reset(email); } catch (e) {} $('#lgErr').textContent = ''; toast('If that email has an account, a reset link is on its way.', 'ok'); });
$('#gBtn').addEventListener('click', async () => { const err = $('#lgErr'); err.textContent = '';
  try { await B.signInGoogle($('#lgRemember').checked); } catch (er) { if (!/popup-closed|cancelled-popup/.test(er.code || '')) err.textContent = /popup-blocked/.test(er.code || '') ? 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.' : /unauthorized-domain/.test(er.code || '') ? 'This domain is not authorised for sign-in yet. Add it in Firebase → Authentication → Settings → Authorised domains.' : 'Sign-in failed. Please try again.'; } });
$('#vfSend').addEventListener('click', async () => { try { await B.sendVerify(); toast('Verification email sent. Open the link, then click “I’ve verified”.', 'ok'); } catch (e) { toast('Could not send the email. Try again in a minute.', 'bad'); } });
$('#vfRetry').addEventListener('click', async () => { try { onUser(await B.refresh()); } catch (e) { toast(e.message, 'bad'); } });
$('#vfOut').addEventListener('click', () => B.signOut());
$('#dnRetry').addEventListener('click', () => onUser(ME));
$('#dnOut').addEventListener('click', () => B.signOut());
$('#mobNav').addEventListener('change', e => go(e.target.value));
$('#pubBtn').addEventListener('click', publish);
$('#pvBtn').addEventListener('click', () => openPreview(!pvOpen()));
$('#pvClose').addEventListener('click', () => openPreview(false));
$('#pvReload').addEventListener('click', reloadPreview);
$('#pvPop').addEventListener('click', async () => { await warmAssets(D); window.__PHIAMORA_DRAFT__ = resolveAssets({ site: D.site, jobs: D.jobs }); window.open(previewSrc(), '_blank'); });
$('#pvDev').addEventListener('click', e => { const d = e.target.dataset.d; if (!d) return; pvDevice = d; store.set('phiamora-admin-pvdev', d); layoutPreview(); });
new ResizeObserver(() => layoutPreview()).observe($('#pvWrap'));
window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (D && PAGE[id] && id !== current) go(id); });
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && D) { e.preventDefault(); if (isDirty()) publish(); else toast('Nothing new to publish.'); } });
window.__admin = { get D() { return D; }, get O() { return O; }, issues };
boot();
