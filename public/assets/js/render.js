/* PHIAMORA — page builder (Black, Brown & White theme).
   Builds every section from the content published in the admin portal.
   SECURITY: every value is escaped; links and images go through allow-lists;
   no inline event handlers are generated (works under a strict CSP). */
(function(){
var ROUTE="<div class=\"route\" aria-hidden=\"true\"><svg viewBox=\"0 0 420 130\" fill=\"none\">\n<defs><linearGradient id=\"rg\" x1=\"0\" x2=\"1\"><stop offset=\"0\" stop-color=\"#d4a373\"/><stop offset=\"1\" stop-color=\"#a4633e\"/></linearGradient></defs>\n<g stroke=\"rgba(212,163,115,.12)\"><path d=\"M0 100h420M0 65h420M0 30h420M70 0v130M140 0v130M210 0v130M280 0v130M350 0v130\"/></g>\n<path id=\"arc\" d=\"M360 92 Q 210 -34 60 92\" stroke=\"url(#rg)\" stroke-width=\"1.6\" stroke-dasharray=\"4 6\" class=\"dash\"/>\n<circle r=\"3.6\" fill=\"#ffffff\"><animateMotion dur=\"3.6s\" repeatCount=\"indefinite\"><mpath href=\"#arc\"/></animateMotion></circle>\n<g class=\"node\"><circle cx=\"360\" cy=\"92\" r=\"14\" class=\"pulse\"/><circle cx=\"360\" cy=\"92\" r=\"5\" fill=\"#d4a373\"/></g>\n<g class=\"node\"><circle cx=\"60\" cy=\"92\" r=\"14\" class=\"pulse\" style=\"animation-delay:1.2s\"/><circle cx=\"60\" cy=\"92\" r=\"5\" fill=\"#a4633e\"/></g>\n<text x=\"360\" y=\"118\" text-anchor=\"middle\">%FROM%</text><text x=\"60\" y=\"118\" text-anchor=\"middle\">%TO%</text></svg></div>";
var P={headset:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="13" width="4" height="6" rx="1.5"/><rect x="17.5" y="13" width="4" height="6" rx="1.5"/><path d="M19.5 19c0 1.7-1.8 2.5-4 2.5H13"/>',cart:'<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h2.6l2.4 12h11.3l2.2-8.5H6.2"/>',gem:'<path d="M6 3.5h12l3.5 5.5L12 21 2.5 9z"/><path d="M2.5 9h19M9 3.5 7.5 9 12 21l4.5-12L15 3.5"/>',code:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M2.5 8.5h19M9.5 12.5 7.5 14.5l2 2M14.5 12.5l2 2-2 2"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="2.2"/>',building:'<path d="M4 21V5.5L12 3v18M12 8.5l8 2.5v10M2.5 21h19M7 8h2M7 11.5h2M7 15h2M15 13.5h2M15 17h2"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17.5 14c2.4 0 4 1.7 4 4.5"/>',
scale:'<path d="M12 3v18M6 21h12M4 7h16"/><path d="M4 7l-2.5 7a3 3 0 005 0L4 7zM20 7l-2.5 7a3 3 0 005 0L20 7z"/>',
bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
briefcase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>',
bank:'<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
megaphone:'<path d="M3 10v4a1 1 0 001 1h3l6 4V5L7 9H4a1 1 0 00-1 1z"/><path d="M17 9a4 4 0 010 6"/>',
link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5"/>',
trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
chat:'<path d="M21 12a8 8 0 01-11.5 7.2L3 21l1.8-6A8 8 0 1121 12z"/>',
pin:'<path d="M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'};
function e(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function url(u){u=String(u==null?'':u).trim();if(/^(https?:\/\/[^\s"'<>]+|mailto:[^\s"'<>]+|tel:[\d+\-() ]+)$/i.test(u)||/^#[\w-]*$/.test(u)||/^\/(?!\/)[\w\-./?=&#%]*$/.test(u))return u;return '#'}
function digits(s){return String(s==null?'':s).replace(/\D/g,'')}
function imgSrc(u){u=String(u==null?'':u).trim();if(/^asset:[\w-]+$/.test(u))return u;if(/^https:\/\/[^\s"'<>]+$/i.test(u))return u;if(/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[A-Za-z0-9+\/=]+$/.test(u))return u;if(/^[\w\-./]+$/.test(u)&&u.indexOf('..')<0&&!/^\/\//.test(u))return u;return ''}
window.PHI_SAFE={e:e,url:url,digits:digits,imgSrc:imgSrc};
function hl(s){return e(s).replace(/\{([^}]+)\}/g,'<span class="text-[#d4a373]">$1</span>')}
function ico(n,st){return '<div class="ico"'+(st?' style="'+st+'"':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(P[n]||P.target)+'</svg></div>'}
function lab(t){return '<span class="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#965a38]/20 border border-[#d4a373]/30 text-[#d4a373] inline-block">'+e(t)+'</span>'}
function head(o,mb,w){return '<div class="text-center '+(w||'max-w-2xl')+' mx-auto '+mb+'">'+lab(o.label)+'<h2 class="text-3xl md:text-4xl font-extrabold text-white mt-3 tracking-tight">'+hl(o.title)+'</h2>'+(o.text?'<p class="mt-3 text-[#a8998f] text-xs md:text-sm">'+e(o.text)+'</p>':'')+'</div>'}
var tick='<b class="text-[#d4a373]">✓</b>';
function map(a,f){return (a||[]).map(f).join('')}
var DEFIMG={logo:'/assets/img/logo.svg',character:'/assets/img/character.svg'},PIX='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
/* images: uploaded images are 'asset:ID' (loaded from Firestore by app.js); fallback = built-in file */
function img(src,cls,kind,alt){var s=imgSrc(src)||DEFIMG[kind],a=' alt="'+e(alt||'')+'" class="'+e(cls)+'" data-fb="'+e(DEFIMG[kind])+'" decoding="async"';
  if(/^asset:/.test(s))return '<img src="'+PIX+'" data-asset="'+e(s.slice(6))+'"'+a+'>';
  return '<img src="'+e(s)+'"'+a+'>'}
function globeStage(H){var c=H.card||{},st=(c.stats||[])[0]||{};
return '<div class="lg:col-span-5 g3"><div class="g3-in"><div class="g3-ring r2"></div><div class="g3-ring"></div><canvas id="globe3d" class="g3-cv" aria-hidden="true"></canvas>'
+'<div class="g3-chip c1"><small>'+e(c.routeTo||'New York')+'</small><b data-clock="ny">--:--</b><span>U.S. Eastern</span></div>'
+(c.status?'<div class="g3-chip c2"><i class="g3-dot"></i>'+e(c.status)+'</div>':'')
+(st.value?'<div class="g3-chip c3"><small>'+e(st.label)+'</small><b>'+e(st.value)+'</b></div>':'')
+'<div class="g3-chip c4"><small>'+e(c.routeFrom||'Indore')+'</small><b data-clock="in">--:--</b><span>India · IST</span></div>'
+'<div class="g3-floor"></div></div></div>'}
function hr12(h){h=((h%24)+24)%24;return (h%12||12)+(h<12?' AM':' PM')}
function num(v,d){v=parseFloat(v);return isNaN(v)?d:v}
/* which section each menu link points at, so hidden sections drop out of the menu */
var SEC={'#stats':'stats','#hours':'hours','#about':'about','#services':'services','#why-us':'why','#testimonials':'testimonials','#faq':'faq'};
function visible(S,J,href){if(href==='#careers')return (J||{}).showSection!==false;var k=SEC[href];return !k||S.show[k]!==false}

window.buildSite=function(S,J){
S.show=S.show||{};S.brand=S.brand||{};J=J||{};
var I=S.info,H=S.hero,B=S.brand,SH=S.show,wa='https://wa.me/'+digits(I.whatsappNumber),h='';
/* header */
var N=S.nav||{items:[{label:'About',href:'#about'},{label:'Services',href:'#services'},{label:'Why Us',href:'#why-us'},{label:'Reviews',href:'#testimonials'},{label:'Careers',href:'#careers'},{label:'FAQ',href:'#faq'},{label:'Contact',href:'#contact'}],button:'Get in Touch',showClocks:true};
var navItems=(N.items||[]).filter(function(n){return n&&n.label&&visible(S,J,n.href)});
h+='<header id="nav" class="fixed inset-x-0 top-0 z-50 bg-[#090706]/92 backdrop-blur-xl border-b border-[#d4a373]/15"><div class="max-w-7xl mx-auto px-6 h-18 py-3 flex items-center justify-between gap-4">'
+'<a href="#" class="flex items-center bg-white hover:bg-stone-50 rounded-lg px-3 py-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.6)] border border-[#d4a373]/35 transition-all shrink-0">'+img(B.logo,'h-7 md:h-8 w-auto max-w-[160px] object-contain','logo',B.name)+'</a>'
+(N.showClocks!==false?'<div class="hidden lg:flex items-center gap-4 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#17120e]/90 via-[#1c1511]/90 to-[#17120e]/90 border border-[#d4a373]/25 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"><div class="flex items-center gap-2"><span class="text-[9px] uppercase tracking-[0.2em] font-semibold text-[#a8998f]">NYC</span><span id="clock-ny" class="text-xs font-medium tracking-wide text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">--:-- --</span></div><div class="h-3 w-px bg-gradient-to-b from-transparent via-[#d4a373]/40 to-transparent"></div><div class="flex items-center gap-2"><span class="text-[9px] uppercase tracking-[0.2em] font-semibold text-[#a8998f]">HUB</span><span id="clock-indore" class="text-xs font-medium tracking-wide text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">--:-- --</span></div><div class="flex items-center gap-1.5 pl-2.5 border-l border-white/[0.08]"><span class="relative flex h-1.5 w-1.5"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d4a373] opacity-75"></span><span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#d4a373]"></span></span><span class="text-[9px] uppercase tracking-[0.22em] font-bold text-[#d4a373]">SYNC</span></div></div>':'')
+'<nav class="hidden md:flex gap-7 text-sm font-medium text-stone-300">'+map(navItems,function(n){return '<a href="'+e(url(n.href))+'" class="hover:text-white transition-colors">'+e(n.label)+'</a>'})+'</nav>'
+(N.button?'<a href="#contact" class="btn-primary px-5 py-2 rounded-full text-xs uppercase tracking-wider font-bold text-white transition shrink-0">'+e(N.button)+'</a>':'')
+'</div></header>';
/* hero */
h+='<main id="main">';
h+='<section id="top" class="relative pt-28 pb-16 md:pt-32 md:pb-24 overflow-hidden"><div class="absolute inset-0 grid-overlay pointer-events-none"></div><div class="relative max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-center"><div class="lg:col-span-7">'
+'<div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#965a38]/20 border border-[#d4a373]/30 text-xs font-semibold text-[#d4a373] mb-5"><span class="w-2 h-2 rounded-full bg-[#d4a373] animate-pulse"></span>'+e(H.badge)+'</div>'
+'<h1 class="text-3xl md:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.12] tracking-tight">'+e(H.title)+' <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#d4a373] via-[#faedcd] to-[#fefae0]">'+e(H.titleAccent)+'</span></h1>'
+'<p class="mt-5 text-base md:text-lg text-[#d6c7be] font-normal leading-relaxed max-w-xl">'+e(H.lead)+'</p>'
+'<div class="mt-8 flex flex-wrap gap-4"><a href="#contact" class="btn-primary px-7 py-3 rounded-xl text-sm font-bold text-white transition tracking-wide">'+e(H.primaryButton)+'</a><a href="#services" class="px-7 py-3 rounded-xl text-sm font-semibold border border-white/10 hover:border-[#d4a373]/40 bg-white/[0.02] hover:bg-white/[0.06] text-white transition">'+e(H.secondaryButton)+'</a></div>'
+'<div class="mt-10 pt-6 border-t border-white/[0.08] flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#a8998f]">'+map(H.checks,function(c){return '<span class="flex items-center gap-1.5">'+tick+' '+e(c)+'</span>'})+'</div>'+(SH.heroReviews!==false&&S.testimonials&&(S.testimonials.items||[]).length?'<div id="hero-review" class="hr" aria-live="polite"></div>':'')+'</div>'
+(H.globe!==false?globeStage(H):'<div class="lg:col-span-5 pro-card rounded-2xl p-7 relative"><div class="flex items-center justify-between pb-4 border-b border-white/[0.08] text-sm"><span class="font-semibold text-stone-200 flex items-center gap-2.5"><span class="w-7 h-7 rounded-full bg-white border border-[#d4a373]/40 flex items-center justify-center p-0.5 shadow-sm">'+img(B.character,'w-full h-full object-contain','character')+'</span> 🇮🇳 India <span class="text-[#d4a373]">→</span> 🇺🇸 USA</span><span class="px-3 py-0.5 rounded-full text-xs font-medium bg-[#965a38]/20 text-[#d4a373] border border-[#d4a373]/30 flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-[#d4a373] animate-pulse"></span> '+e(H.card.status)+'</span></div>'+ROUTE.replace('%FROM%',e(H.card.routeFrom||'Indore')).replace('%TO%',e(H.card.routeTo||'New York'))
+'<div class="py-5"><div class="flex justify-between items-center mb-2.5 gap-2"><h3 class="text-lg font-bold text-white tracking-tight">'+e(H.card.title)+'</h3><span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#965a38]/20 border border-[#d4a373]/30 text-[#d4a373]">'+e(H.card.tag)+'</span></div><p class="text-xs md:text-sm text-[#d6c7be] font-light leading-relaxed">'+e(H.card.text)+'</p><div class="mt-4 flex flex-wrap gap-2 text-xs">'+map(H.card.chips,function(c){return '<span class="bg-white/[0.04] border border-white/[0.06] text-[#e7ded7] px-2.5 py-1 rounded-md">'+e(c)+'</span>'})+'</div></div>'
+'<div class="grid grid-cols-2 gap-3 pt-5 border-t border-white/[0.08]">'+map(H.card.stats,function(s){return '<div class="bg-black/40 p-3.5 rounded-xl border border-white/[0.06] text-center"><div class="text-2xl font-extrabold text-white">'+e(s.value)+'</div><div class="text-[10px] uppercase tracking-wider text-[#a8998f] mt-0.5 font-semibold">'+e(s.label)+'</div></div>'})+'</div></div>')+'</div></section>';
/* stats */
if(SH.stats!==false)h+='<section id="stats" class="border-y border-white/[0.08] bg-[#120e0b]/90"><div class="max-w-7xl mx-auto px-6 py-9 st3">'+map(S.stats,function(s){return '<div class="st3-card"><div class="st3-v text-3xl font-extrabold">'+e(s.value)+'</div><div class="text-xs text-[#a8998f] mt-1">'+e(s.label)+'</div></div>'})+'</div></section>';
/* tools + hours */
var chips=map(S.tools.items,function(t){return '<span class="chip">'+e(t)+'</span>'});
if(SH.tools!==false)h+='<section class="py-10 border-b border-white/[0.08]" aria-label="Tools"><p class="text-center text-xs text-[#8a7a70] mb-5">'+e(S.tools.label)+'</p><div class="mq"><div class="mq-track">'+chips+chips+'</div></div></section>';
var hs=Math.max(0,Math.min(23,num(S.hours.start,9))),he=Math.max(hs+1,Math.min(24,num(S.hours.end,17))),pc=function(x){return (x/24*100).toFixed(3)+'%'};
var tk=[[0,'12 AM','left:0'],[hs,hr12(hs)],[he,hr12(he)]];[6,12,18].forEach(function(x){if(Math.abs(x-hs)>=2.5&&Math.abs(x-he)>=2.5)tk.push([x,hr12(x)])});
var ticks=map(tk.sort(function(a,b){return a[0]-b[0]}),function(t){return '<span style="'+(t[2]||('left:'+pc(t[0])))+'">'+t[1]+'</span>'})+'<span style="right:0">12 AM</span>';
if(SH.hours!==false)h+='<section id="hours" class="py-20 relative"><div class="max-w-5xl mx-auto px-6"><div class="text-center max-w-2xl mx-auto mb-10"><h2 class="text-3xl md:text-4xl font-extrabold text-white tracking-tight">'+hl(S.hours.title)+'</h2><p class="mt-3 text-[#a8998f] text-sm">'+e(S.hours.text)+'</p></div><div class="pro-card rounded-2xl p-6 md:p-8"><div class="flex justify-between text-xs text-[#a8998f] mb-3"><span>Eastern Time, 24 hours</span><span id="now-label" class="text-[#d4a373] font-semibold"></span></div><div class="shift"><div class="shift-on" style="left:'+pc(hs)+';width:'+pc(he-hs)+'"><span>Pod on shift · '+hr12(hs)+' – '+hr12(he)+' ET</span></div><div id="now" class="shift-now" data-start="'+hs+'" data-end="'+he+'"></div></div><div class="shift-ticks">'+ticks+'</div><p class="mt-9 text-xs text-[#a8998f] leading-relaxed max-w-xl">'+e(S.hours.note)+'</p></div></div></section>';
/* about */
var A=S.about;
if(SH.about!==false)h+='<section id="about" class="py-20 relative"><div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center"><div>'+lab(A.label)+'<h2 class="text-3xl md:text-4xl font-extrabold text-white mt-3 tracking-tight">'+hl(A.title)+'</h2><p class="mt-5 text-[#d6c7be] text-sm md:text-base leading-relaxed">'+e(A.p1)+'</p><p class="mt-3 text-[#a8998f] text-sm leading-relaxed">'+e(A.p2)+'</p><blockquote class="mt-6 p-4 rounded-xl bg-[#261b14]/50 border-l-2 border-[#d4a373] text-xs md:text-sm text-[#e7ded7] italic">“'+e(A.quote)+'”</blockquote></div><div class="grid grid-cols-2 gap-4">'+map(A.pillars,function(p){return '<div class="pro-card p-5 rounded-xl">'+ico(p.icon)+'<h3 class="font-bold text-white text-sm">'+e(p.title)+'</h3><p class="text-xs text-[#a8998f] mt-1.5 leading-relaxed">'+e(p.text)+'</p></div>'})+'</div></div></section>';
/* services */
var V=S.services;
if(SH.services!==false)h+='<section id="services" class="py-20 bg-[#120e0b]/60 border-y border-white/[0.08] relative"><div class="max-w-7xl mx-auto px-6">'+head(V,'mb-12')+'<div class="cf" data-cf>'+map(V.items,function(s,k){return '<div class="pro-card cf-card p-7 rounded-2xl"><span class="cf-n" aria-hidden="true">'+('0'+(k+1)).slice(-2)+'</span>'+ico(s.icon)+'<h3 class="text-xl font-bold text-white">'+e(s.title)+'</h3><p class="text-[#d6c7be] text-xs md:text-sm mt-2 leading-relaxed">'+e(s.text)+'</p><ul class="mt-5 space-y-2.5 text-xs text-[#e7ded7]">'+map(s.points,function(x){return '<li class="flex items-center gap-2">'+tick+' '+e(x)+'</li>'})+'</ul></div>'})+'</div><div class="cf-nav" hidden><button type="button" class="cf-b cf-prev" aria-label="Previous service">‹</button><div class="cf-dots" role="group" aria-label="Choose a service"></div><button type="button" class="cf-b cf-next" aria-label="Next service">›</button></div></div></section>';
/* why */
var W=S.why;
if(SH.why!==false)h+='<section id="why-us" class="py-20 relative"><div class="max-w-7xl mx-auto px-6">'+head(W,'mb-12')+'<div class="board3"><div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">'+map(W.items,function(s,k){return '<div class="pro-card tile3'+(k%2===0?' lift':'')+' p-6 rounded-xl">'+ico(s.icon)+'<h3 class="font-bold text-white text-base">'+e(s.title)+'</h3><p class="text-xs text-[#a8998f] mt-1.5 leading-relaxed">'+e(s.text)+'</p></div>'})+'</div></div></div></section>';
/* testimonials */
var T=S.testimonials;
if(SH.testimonials!==false)h+='<section id="testimonials" class="py-20 bg-[#120e0b]/50 border-t border-white/[0.08] relative"><div class="max-w-7xl mx-auto px-6">'+head(T,'mb-14')+'<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">'+map(T.items,function(t){var r=Math.max(1,Math.min(5,t.rating||5));
return '<div class="pro-card p-7 rounded-2xl flex flex-col justify-between relative"><div><div class="flex items-center justify-between mb-4"><div class="text-[#d4a373] text-xs tracking-wider">'+'★'.repeat(r)+'</div><span class="text-[11px] text-white bg-white/[0.08] px-2 py-0.5 rounded border border-white/[0.12]">'+e(t.tag)+'</span></div><p class="text-xs md:text-sm text-[#d6c7be] leading-relaxed italic mb-6">“'+e(t.quote)+'”</p></div><div class="pt-4 border-t border-white/[0.08] flex items-center gap-3"><div class="w-10 h-10 rounded-full bg-[#965a38]/30 border border-[#d4a373]/30 flex items-center justify-center font-bold text-[#d4a373] text-xs shrink-0">'+e(t.initials)+'</div><div><div class="font-bold text-white text-xs">'+e(t.role)+'</div><div class="text-[11px] text-[#a8998f]">'+e(t.company)+'</div></div></div></div>'})+'</div></div></section>';
/* careers */
if(J.showSection!==false){
var JS_=J.section||{},JA=J.apply||{},open=(J.jobs||[]).filter(function(j){return j.open!==false});
function mini(n){return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(P[n]||'')+'</svg>'}
function chip(n,t){return t?'<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.06] text-[#e7ded7]">'+mini(n)+e(t)+'</span>':''}
h+='<section id="careers" class="py-20 relative"><div class="max-w-5xl mx-auto px-6">'+head(JS_,'mb-12')+'<div class="space-y-6">';
if(!open.length){h+='<div class="pro-card rounded-2xl p-8 text-center"><p class="text-sm text-[#d6c7be]">'+e(JS_.emptyText)+'</p><a class="inline-block mt-4 text-[#d4a373] font-semibold text-sm hover:underline" href="mailto:'+e(JA.email)+'">'+e(JA.email)+'</a></div>'}
h+=map(open,function(j,ji){
  var em=j.email||JA.email,num=digits(j.whatsapp||JA.whatsapp),disp=j.whatsappDisplay||JA.whatsappDisplay||('+'+num);
  var sub=encodeURIComponent('Application: '+j.title),msg=encodeURIComponent("Hello Phiamora, I would like to apply for the "+j.title+" position.");
  return '<article class="pro-card rounded-2xl p-6 md:p-8 job"><div class="flex flex-wrap items-center gap-3"><span class="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>Now hiring</span>'+(j.posted?'<span class="text-[11px] text-[#8a7a70]">'+e(j.posted)+'</span>':'')+'</div>'
  +'<h3 class="text-xl md:text-2xl font-bold text-white mt-3 tracking-tight">'+e(j.title)+'</h3>'
  +'<div class="mt-3 flex flex-wrap gap-2 text-xs">'+chip('pin',j.location)+chip('clock',j.shift)+chip('briefcase',j.type)+'</div>'
  +'<p class="mt-4 text-sm text-[#d6c7be] leading-relaxed max-w-3xl">'+e(j.intro)+'</p>'
  +'<div class="job-more hidden mt-6 pt-6 border-t border-white/[0.08]" id="job-'+ji+'"><div class="grid md:grid-cols-2 gap-8"><div><h4 class="text-sm font-bold text-white mb-3">What you\'ll do</h4><ul class="space-y-2.5 text-xs md:text-sm text-[#d6c7be]">'+map(j.doing,function(x){return '<li class="flex gap-2.5"><b class="text-[#d4a373] shrink-0">→</b><span>'+e(x)+'</span></li>'})+'</ul></div><div><h4 class="text-sm font-bold text-white mb-3">What we\'re looking for</h4><ul class="space-y-2.5 text-xs md:text-sm text-[#d6c7be]">'+map(j.looking,function(x){return '<li class="flex gap-2.5">'+tick+'<span>'+e(x)+'</span></li>'})+'</ul></div></div>'
  +(j.why?'<div class="mt-6 p-4 rounded-xl bg-[#261b14]/50 border-l-2 border-[#d4a373]"><div class="text-sm font-bold text-white mb-1">Why Phiamora?</div><p class="text-xs md:text-sm text-[#d6c7be] leading-relaxed">'+e(j.why)+'</p></div>':'')+'</div>'
  +'<div class="mt-6 flex flex-wrap items-center gap-3"><a href="mailto:'+e(em)+'?subject='+sub+'" class="btn-primary px-6 py-2.5 rounded-xl text-xs font-bold text-white tracking-wide">Apply by Email</a>'+(num?'<a href="https://wa.me/'+num+'?text='+msg+'" target="_blank" rel="noopener noreferrer" class="px-6 py-2.5 rounded-xl text-xs font-semibold border border-white/10 hover:border-[#d4a373]/40 bg-white/[0.02] hover:bg-white/[0.06] text-white transition">WhatsApp '+e(disp)+'</a>':'')+'<button type="button" aria-controls="job-'+ji+'" class="job-toggle ml-auto text-xs font-semibold text-[#d4a373] hover:text-white transition flex items-center gap-1.5" aria-expanded="false"><span>View details</span><span class="job-caret transition-transform duration-300">▼</span></button></div></article>'});
h+='</div></div></section>';
}
/* faq */
var Q=S.faq;
if(SH.faq!==false)h+='<section id="faq" class="py-20 bg-[#120e0b]/60 border-t border-white/[0.08] relative"><div class="max-w-4xl mx-auto px-6">'+head(Q,'mb-12','max-w-none')+'<div class="space-y-3.5">'+map(Q.items,function(f,fi){return '<div class="pro-card rounded-xl overflow-hidden"><button type="button" aria-controls="faq-'+fi+'" class="w-full p-5 text-left flex justify-between items-center gap-4 focus:outline-none faq-btn" aria-expanded="false"><span class="font-bold text-white text-sm md:text-base">'+e(f.q)+'</span><span class="text-[#d4a373] faq-icon text-xs transition-transform duration-300">▼</span></button><div id="faq-'+fi+'" class="faq-content hidden px-5 pb-5 text-xs md:text-sm text-[#d6c7be] leading-relaxed border-t border-white/[0.04]">'+e(f.a)+'</div></div>'})+'</div></div></section>';
/* contact */
var C=S.contact,F=C.form;
h+='<section id="contact" class="py-20 relative"><div class="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-start"><div>'+lab(C.label)+'<h2 class="text-3xl md:text-4xl font-extrabold text-white mt-3 tracking-tight">'+hl(C.title)+'</h2><p class="mt-4 text-[#d6c7be] text-sm leading-relaxed">'+e(C.text)+'</p><div class="mt-6 space-y-2.5 text-xs md:text-sm">'+map(C.bullets,function(b){return '<div class="flex items-center gap-2.5"><span>'+e(b.emoji)+'</span> <span><b class="text-white">'+e(b.bold)+'</b> — '+e(b.text)+'</span></div>'})+'</div>'
+'<div class="mt-8 grid sm:grid-cols-2 gap-3 text-xs">'
+'<a href="mailto:'+e(I.email)+'" class="pro-card p-4 rounded-xl block">'+ico('mail')+'<div class="font-bold text-white text-sm">Email</div><div class="text-[#a8998f] truncate mt-0.5">'+e(I.email)+'</div></a>'
+'<a href="'+wa+'" target="_blank" rel="noopener noreferrer" class="pro-card p-4 rounded-xl block">'+ico('chat')+'<div class="font-bold text-white text-sm">WhatsApp</div><div class="text-[#a8998f] mt-0.5">'+e(I.whatsappDisplay)+'</div></a>'
+'<a href="'+e(url(I.linkedinUrl))+'" target="_blank" rel="noopener noreferrer" class="pro-card p-4 rounded-xl block">'+ico('link')+'<div class="font-bold text-white text-sm">LinkedIn</div><div class="text-[#a8998f] mt-0.5">'+e(I.linkedinLabel)+'</div></a>'
+'<div class="pro-card p-4 rounded-xl block">'+ico('pin')+'<div class="font-bold text-white text-sm">Delivery Center</div><div class="text-[#a8998f] mt-0.5">'+e(I.address)+'</div></div></div></div>'
+'<div class="ring-wrap"><canvas class="ring3" aria-hidden="true"></canvas><div id="form-card" class="pro-card rounded-2xl p-7 md:p-8"><div class="flex items-center gap-3">'+ico('mail','margin:0')+'<h3 class="text-xl font-bold text-white tracking-tight">'+e(F.title)+'</h3></div><p class="text-xs text-[#a8998f] mt-1 mb-5">'+e(F.text)+'</p>'
+'<form id="enquiry" class="space-y-3.5" novalidate><label class="sr-only" aria-hidden="true">Leave empty<input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"></label>'
+'<div class="grid sm:grid-cols-2 gap-3.5"><div class="fld"><input class="pro-field" id="f-name" name="name" placeholder=" " required maxlength="80" autocomplete="name"/><label for="f-name">Full name *</label></div><div class="fld"><input class="pro-field" id="f-co" name="company" placeholder=" " maxlength="120" autocomplete="organization"/><label for="f-co">Company</label></div></div>'
+'<div class="grid sm:grid-cols-2 gap-3.5"><div class="fld"><input class="pro-field" id="f-em" type="email" name="email" placeholder=" " required maxlength="120" autocomplete="email"/><label for="f-em">Work email *</label></div><div class="fld"><input class="pro-field" id="f-ph" type="tel" name="phone" placeholder=" " maxlength="30" autocomplete="tel"/><label for="f-ph">Phone / WhatsApp</label></div></div>'
+'<div class="fld"><select class="pro-field" id="f-sv" name="service"><option value="">Select a service</option>'+map(F.services,function(o){return '<option>'+e(o)+'</option>'})+'</select><label for="f-sv">Service of interest</label></div>'
+'<div class="fld"><textarea class="pro-field" id="f-msg" name="message" rows="3" placeholder=" " required maxlength="3000"></textarea><label for="f-msg">Tell us briefly about your requirement *</label></div>'
+'<button id="btn" type="submit" class="w-full py-3.5 rounded-xl btn-primary text-white text-xs font-bold tracking-wider uppercase shadow-md transition cursor-pointer">'+e(F.button)+'</button><p class="form-note">'+e(F.note)+'</p><p id="msg" class="text-xs text-center min-h-[1rem] mt-2" role="status"></p></form></div></div></div></section>';
h+='</main>';
/* footer */
var Ft=S.footer,Cr=Ft.credit||{},logo='<div class="inline-flex items-center bg-white hover:bg-stone-50 rounded-lg px-3 py-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.6)] border border-[#d4a373]/35 transition-all">'+img(B.logo,'h-7 w-auto max-w-[160px] object-contain','logo',B.name)+'</div>';
function nl(href,t){return '<li><a class="hover:text-[#d4a373] transition-colors" href="'+href+'">'+t+'</a></li>'}
h+='<footer class="border-t border-white/[0.08] bg-[#070504] text-xs text-[#a8998f] pt-14 pb-24 sm:pb-20"><div class="max-w-7xl mx-auto px-6"><div class="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/[0.06]"><div class="md:col-span-5 space-y-3">'+logo+'<p class="text-xs text-[#a8998f] leading-relaxed max-w-sm mt-3">'+e(Ft.about)+'</p></div>'
+'<div class="md:col-span-3 space-y-2.5"><div class="text-white font-semibold uppercase tracking-wider text-[11px]">Quick Navigation</div><ul class="space-y-1.5 text-[#a8998f]">'+map(navItems,function(n){return nl(e(url(n.href)),n.href==='#contact'?'Contact &amp; Enquiry':e(n.label))})+'</ul></div>'
+'<div class="md:col-span-4 space-y-2.5"><div class="text-white font-semibold uppercase tracking-wider text-[11px]">Direct Contact</div><ul class="space-y-1.5 text-[#a8998f]"><li class="flex items-center gap-2"><span class="text-[#d4a373]">✉</span> <a href="mailto:'+e(I.email)+'" class="hover:text-[#d4a373] transition-colors">'+e(I.email)+'</a></li><li class="flex items-center gap-2"><span class="text-emerald-400">💬</span> <a href="'+wa+'" class="hover:text-emerald-400 transition-colors">'+e(I.whatsappDisplay)+'</a></li><li class="flex items-center gap-2"><span class="text-[#8a7a70]">📍</span> <span>'+e(I.address)+'</span></li></ul></div></div>'
+'<div class="pt-8 flex flex-col items-center justify-center text-center gap-3">'
+'  <div class="flex flex-wrap items-center justify-center gap-x-2 text-[11px] text-[#6b5f56]">'
+'    <span>'+e(Ft.copyright)+'</span>'
+'    <span class="opacity-40">·</span>'
+'    <span>'+e(Ft.hub)+'</span>'
+'    <span class="opacity-40">·</span>'
+'    <span>'+e(Ft.market)+'</span>'
+'  </div>'
+(Cr.name?'  <div class="text-[10px] tracking-wide text-[#70645a] flex flex-wrap items-center justify-center gap-x-2">'
+'    <span>Engineered &amp; Maintained by <span class="text-[#a8998f] font-medium">'+e(Cr.name)+'</span></span>'
+(Cr.phone?'    <span class="opacity-40">·</span><a href="tel:'+e(String(Cr.phone).replace(/[^\d+]/g,''))+'" class="hover:text-[#d4a373] transition-colors">'+e(Cr.phone)+'</a>':'')
+(Cr.email?'    <span class="opacity-40">·</span><a href="mailto:'+e(Cr.email)+'" class="hover:text-[#d4a373] transition-colors">'+e(Cr.email)+'</a>':'')
+'  </div>':'')
+'</div>'
+'</div></footer>';
/* floating quick-connect dock */
var D=S.dock||{enabled:true,button:'Enquire'};
if(D.enabled!==false)h+='<aside aria-label="Quick Connect Actions" class="fixed bottom-5 right-5 z-40 flex items-center gap-2 p-1.5 rounded-full floating-dock shadow-2xl">'
+'<div class="w-10 h-10 rounded-full bg-white border border-[#d4a373]/40 flex items-center justify-center overflow-hidden p-1 shadow-md" title="'+e(B.name||'')+' Liaison">'+img(B.character,'w-full h-full object-contain','character')+'</div>'
+'<a href="'+wa+'" target="_blank" rel="noopener noreferrer" class="w-10 h-10 rounded-full bg-[#a4633e]/25 hover:bg-[#a4633e]/40 border border-[#d4a373]/35 flex items-center justify-center text-base transition-transform hover:scale-105" title="Chat on WhatsApp">💬</a>'
+'<a href="mailto:'+e(I.email)+'" class="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 flex items-center justify-center text-base transition-transform hover:scale-105" title="Send Email">✉️</a>'
+(D.button?'<a href="#contact" class="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full btn-primary text-white text-xs font-bold tracking-wider uppercase shadow-md transition-all"><span>'+e(D.button)+'</span><span>→</span></a>':'')
+'</aside>';
return h};
})();