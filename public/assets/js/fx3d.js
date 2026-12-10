/* PHIAMORA — 3D effects (no libraries): dotted globe for the hero, rotating ring behind the contact form.
   Every effect pauses off-screen / in background tabs and returns a destroy() for live re-renders. */
(function(){
'use strict';
// Coarse continent outlines [lon,lat] — stylised, not cartographic.
var LAND=[
[[-168,66],[-162,70],[-141,70],[-128,70],[-115,68],[-95,72],[-82,73],[-75,62],[-65,60],[-60,55],[-56,52],[-66,45],[-70,42],[-76,38],[-76,35],[-81,31],[-80,25],[-82,27],[-84,30],[-89,30],[-97,28],[-97,22],[-92,18],[-87,21],[-88,16],[-83,15],[-83,10],[-79,9],[-80,7],[-85,10],[-92,14],[-105,20],[-110,24],[-112,31],[-117,32],[-121,35],[-124,40],[-124,46],[-125,49],[-131,54],[-137,58],[-146,61],[-153,58],[-158,56],[-165,54],[-160,59],[-165,62],[-166,64]],
[[-120,72],[-90,72],[-78,74],[-75,80],[-62,82],[-90,82],[-115,78]],
[[-73,78],[-60,82],[-30,83],[-20,80],[-20,72],[-24,69],[-35,65],[-43,60],[-50,62],[-53,67],[-57,72],[-68,76]],
[[-80,9],[-75,11],[-72,12],[-63,11],[-60,8],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-14],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-62,-40],[-65,-45],[-68,-50],[-69,-55],[-74,-53],[-75,-46],[-73,-37],[-71,-30],[-70,-18],[-76,-14],[-81,-6],[-80,-2],[-79,2],[-77,7]],
[[-85,22],[-74,20],[-77,20],[-82,23]],
[[-24,64],[-14,64],[-14,66],[-22,66]],
[[-10,36],[-9,43],[-2,43],[-4,48],[2,51],[5,53],[8,54],[8,57],[10,59],[5,62],[11,65],[16,69],[25,71],[31,70],[40,67],[44,68],[60,69],[60,55],[50,47],[40,47],[35,45],[29,41],[26,40],[24,38],[22,37],[21,40],[19,42],[16,44],[13,46],[13,44],[17,40],[16,38],[12,42],[9,44],[6,43],[3,43],[0,39],[-2,37],[-6,36]],
[[-6,50],[1,51],[2,53],[0,55],[-2,57],[-3,59],[-6,58],[-5,55],[-3,54],[-5,52]],
[[-10,52],[-6,52],[-6,55],[-8,55],[-10,54]],
[[-17,21],[-16,28],[-10,30],[-6,36],[10,37],[11,33],[20,31],[25,32],[32,31],[34,28],[38,20],[43,12],[51,12],[51,10],[44,2],[40,-4],[39,-10],[40,-15],[35,-23],[33,-27],[28,-33],[20,-35],[18,-32],[15,-27],[12,-18],[12,-6],[9,-1],[9,4],[5,4],[-2,5],[-8,4],[-13,8],[-17,13]],
[[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
[[35,28],[39,22],[43,13],[45,13],[52,16],[57,19],[59,22],[56,26],[51,24],[48,29],[47,30],[38,33]],
[[29,41],[36,37],[36,34],[35,30],[38,33],[47,30],[50,29],[54,27],[57,25],[62,25],[67,24],[70,21],[73,18],[73,15],[76,9],[78,8],[80,13],[80,16],[83,18],[87,21],[90,22],[92,21],[94,17],[98,16],[98,9],[100,6],[103,1],[104,2],[101,7],[100,13],[103,11],[106,9],[109,12],[108,16],[106,20],[110,21],[114,22],[117,23],[120,26],[122,30],[121,32],[120,35],[122,37],[119,39],[122,40],[125,39],[127,35],[129,35],[129,41],[132,43],[138,46],[141,52],[138,54],[135,55],[141,59],[150,59],[156,57],[156,51],[160,54],[163,60],[170,60],[180,66],[180,69],[170,70],[160,70],[150,72],[140,73],[130,71],[120,73],[113,74],[105,77],[95,76],[80,73],[70,73],[68,69],[60,69],[60,55],[50,47],[42,42],[36,41]],
[[80,6],[82,7],[81,9.5],[79.7,9]],
[[95,5],[98,4],[106,-6],[104,-6],[96,2]],
[[109,1],[117,7],[119,5],[116,-4],[110,-3]],
[[105,-6],[114,-7],[114,-8.5],[106,-7.5]],
[[131,-1],[141,-3],[150,-10],[143,-9],[138,-8],[132,-3]],
[[120,18],[122,18],[126,8],[125,6],[122,7],[120,14]],
[[130,31],[135,34],[140,35],[142,39],[141,45],[145,44],[140,41],[136,37],[132,35]],
[[114,-22],[114,-34],[116,-35],[123,-34],[131,-31],[135,-35],[138,-35],[140,-38],[146,-39],[150,-37],[153,-32],[153,-25],[146,-19],[145,-15],[142,-11],[141,-17],[136,-12],[132,-11],[129,-15],[125,-14],[122,-18]],
[[172,-34],[178,-38],[175,-41],[171,-46],[167,-46],[172,-41]]];
var HOLES=[[[-95,58],[-90,57],[-82,55],[-79,52],[-80,60],[-77,62],[-86,64],[-94,61]],[[47,45],[53,45],[54,39],[52,37],[49,38],[47,42]]];
function inPoly(lon,lat,p){var c=false;for(var i=0,j=p.length-1;i<p.length;j=i++){var xi=p[i][0],yi=p[i][1],xj=p[j][0],yj=p[j][1];if(((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi)+xi))c=!c}return c}
function isLand(lon,lat){if(lat<-68)return true;var l=false;for(var i=0;i<LAND.length;i++)if(inPoly(lon,lat,LAND[i])){l=true;break}if(!l)return false;for(var k=0;k<HOLES.length;k++)if(inPoly(lon,lat,HOLES[k]))return false;return true}
var D=Math.PI/180;
function vec(lat,lon){lat*=D;lon*=D;return[Math.cos(lat)*Math.sin(lon),Math.sin(lat),Math.cos(lat)*Math.cos(lon)]}


function lifecycle(canvas,draw,onSize){
  var running=false,visible=true,raf=0,dead=false,ro=null,io=null;
  function loop(now){if(!running)return;draw(now);raf=requestAnimationFrame(loop)}
  function start(){if(dead||running||!visible||document.hidden)return;running=true;raf=requestAnimationFrame(loop)}
  function stop(){running=false;cancelAnimationFrame(raf)}
  function vis(){document.hidden?stop():start()}
  function rs(){onSize();if(!running)draw(performance.now())}
  if('ResizeObserver' in window){ro=new ResizeObserver(rs);ro.observe(canvas)}else window.addEventListener('resize',rs);
  if('IntersectionObserver' in window){io=new IntersectionObserver(function(es){visible=es[0].isIntersecting;visible?start():stop()});io.observe(canvas)}
  document.addEventListener('visibilitychange',vis);
  onSize();draw(performance.now());
  return{start:start,stop:stop,destroy:function(){dead=true;stop();if(ro)ro.disconnect();else window.removeEventListener('resize',rs);if(io)io.disconnect();document.removeEventListener('visibilitychange',vis)}};
}
var REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;

function globe(canvas,opt){
  opt=opt||{};
  var ctx=canvas.getContext('2d'),W=1,H=1,R=1,cx=0,cy=0;
  var small=matchMedia('(max-width:760px)').matches;
  var N=small?3600:6400,land=[],sea=[],g=Math.PI*(3-Math.sqrt(5));
  for(var i=0;i<N;i++){var y=1-(i/(N-1))*2,r=Math.sqrt(1-y*y),th=g*i,x=Math.cos(th)*r,z=Math.sin(th)*r;
    var lat=Math.asin(y)/D,lon=Math.atan2(x,z)/D;
    if(isLand(lon,lat))land.push([x,y,z]);else if(i%5===0)sea.push([x,y,z])}
  var A=opt.from||{lat:22.72,lon:75.86},B=opt.to||{lat:40.71,lon:-74.0};
  var va=vec(A.lat,A.lon),vb=vec(B.lat,B.lon),omega=Math.acos(va[0]*vb[0]+va[1]*vb[1]+va[2]*vb[2]),so=Math.sin(omega),arc=[];
  for(var t=0;t<=1.0001;t+=1/90){var s1=Math.sin((1-t)*omega)/so,s2=Math.sin(t*omega)/so,h=1+0.32*Math.sin(Math.PI*t);arc.push([(va[0]*s1+vb[0]*s2)*h,(va[1]*s1+vb[1]*s2)*h,(va[2]*s1+vb[2]*s2)*h])}
  var baseYaw=0.02,yaw=baseYaw,pitch=0.42,vYaw=0,drag=null,px=0,py=0,t0=performance.now(),lastUser=0;
  function size(){var b=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,b.width);H=Math.max(1,b.height);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);R=Math.min(W,H)*0.4;cx=W/2;cy=H/2}
  function rot(p,cyw,syw,cp,sp){var x=p[0]*cyw-p[2]*syw,z=p[0]*syw+p[2]*cyw,y=p[1];return[x,y*cp-z*sp,y*sp+z*cp]}
  function frame(now){
    var t=(now-t0)/1000,i,q,s;
    if(!drag){if(Math.abs(vYaw)>0.0001){yaw+=vYaw;vYaw*=0.94;lastUser=now}else if(!REDUCE&&now-lastUser>2500){yaw+=(baseYaw+Math.sin(t*0.16)*0.38-yaw)*0.02}}
    var yw=yaw+px*0.12,py2=pitch+py*0.08,cyw=Math.cos(yw),syw=Math.sin(yw),cp=Math.cos(py2),sp=Math.sin(py2);
    ctx.clearRect(0,0,W,H);
    var gr=ctx.createRadialGradient(cx,cy,R*0.92,cx,cy,R*1.32);gr.addColorStop(0,'rgba(212,163,115,0.22)');gr.addColorStop(0.35,'rgba(164,99,62,0.08)');gr.addColorStop(1,'rgba(164,99,62,0)');
    ctx.fillStyle=gr;ctx.beginPath();ctx.arc(cx,cy,R*1.32,0,7);ctx.fill();
    var bd=ctx.createRadialGradient(cx-R*0.35,cy-R*0.45,R*0.1,cx,cy,R);bd.addColorStop(0,'rgba(60,40,28,0.55)');bd.addColorStop(0.7,'rgba(20,14,10,0.7)');bd.addColorStop(1,'rgba(8,6,5,0.9)');
    ctx.fillStyle=bd;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.fill();ctx.strokeStyle='rgba(212,163,115,0.22)';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle='rgba(212,163,115,0.18)';
    for(i=0;i<sea.length;i++){q=rot(sea[i],cyw,syw,cp,sp);if(q[2]>0)ctx.fillRect(cx+q[0]*R-.35,cy-q[1]*R-.35,.7,.7)}
    for(i=0;i<land.length;i++){q=rot(land[i],cyw,syw,cp,sp);
      if(q[2]<0){ctx.fillStyle='rgba(212,163,115,0.07)';s=1}else{ctx.fillStyle='rgba('+(200+40*q[2]|0)+','+(150+40*q[2]|0)+','+(105+30*q[2]|0)+','+(0.25+0.75*q[2]).toFixed(3)+')';s=1.1+1.3*q[2]}
      ctx.fillRect(cx+q[0]*R-s/2,cy-q[1]*R-s/2,s,s)}
    var pts=arc.map(function(v){return rot(v,cyw,syw,cp,sp)});ctx.lineWidth=1.6;ctx.lineCap='round';
    for(i=1;i<pts.length;i++){var a1=pts[i-1],a2=pts[i];if(a1[2]<0&&Math.hypot(a1[0],a1[1])<1)continue;
      ctx.strokeStyle='rgba(241,211,168,'+(0.25+0.45*Math.max(0,a2[2]))+')';ctx.beginPath();ctx.moveTo(cx+a1[0]*R,cy-a1[1]*R);ctx.lineTo(cx+a2[0]*R,cy-a2[1]*R);ctx.stroke()}
    var k=REDUCE?0.55:((t*0.28)%1),hi=Math.floor(k*(pts.length-1));
    for(var j=0;j<14;j++){var idx=hi-j;if(idx<0)break;q=pts[idx];if(q[2]<0&&Math.hypot(q[0],q[1])<1)continue;
      ctx.fillStyle='rgba(255,240,215,'+(1-j/14)+')';ctx.beginPath();ctx.arc(cx+q[0]*R,cy-q[1]*R,(3.2-j*0.18),0,7);ctx.fill()}
    var mk=[rot(va,cyw,syw,cp,sp),rot(vb,cyw,syw,cp,sp)];
    for(i=0;i<2;i++){q=mk[i];if(q[2]<=0.02)continue;var X=cx+q[0]*R,Y=cy-q[1]*R,ph=((t*0.7+i*0.5)%1);
      ctx.strokeStyle='rgba(241,211,168,'+(1-ph)*0.8+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(X,Y,4+ph*16,0,7);ctx.stroke();
      ctx.fillStyle=i?'#f1d3a8':'#d4a373';ctx.beginPath();ctx.arc(X,Y,4,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(X,Y,1.6,0,7);ctx.fill()}
  }
  var L=lifecycle(canvas,frame,size);
  function down(e){drag={x:e.clientX,y:e.clientY,yaw:yaw,pitch:pitch,lx:e.clientX};try{canvas.setPointerCapture(e.pointerId)}catch(x){}}
  function move(e){if(!drag)return;yaw=drag.yaw-(e.clientX-drag.x)/(R*1.6);pitch=Math.max(-0.2,Math.min(0.9,drag.pitch+(e.clientY-drag.y)/(R*2.4)));vYaw=-(e.clientX-drag.lx)/(R*1.6);drag.lx=e.clientX;lastUser=performance.now()}
  function up(){if(drag){drag=null;lastUser=performance.now()}}
  function hover(e){px=e.clientX/window.innerWidth-0.5;py=e.clientY/window.innerHeight-0.5}
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches&&!REDUCE;if(fine)window.addEventListener('pointermove',hover,{passive:true});
  return{destroy:function(){L.destroy();if(fine)window.removeEventListener('pointermove',hover)}};
}

function ring(canvas){
  var ctx=canvas.getContext('2d'),W=1,H=1,pts=[],t0=performance.now();
  for(var i=0;i<84;i++)for(var j=0;j<18;j++){var u=i/84*Math.PI*2,v=j/18*Math.PI*2,r=.16;pts.push([(1+r*Math.cos(v))*Math.cos(u),(1+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)])}
  function size(){var b=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,b.width);H=Math.max(1,b.height);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
  function frame(now){var t=REDUCE?4:(now-t0)/1000;ctx.clearRect(0,0,W,H);
    var a=.62+Math.sin(t*.25)*.05,b=t*.1,tz=-.22,Sx=W*.44,Sy=H*.44,cx=W/2,cy=H/2;
    var ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),ct=Math.cos(tz),st=Math.sin(tz);
    var P=pts.map(function(p){var X=p[0]*cb-p[1]*sb,Y=p[0]*sb+p[1]*cb,Z=p[2];var Y2=Y*ca-Z*sa,Z2=Y*sa+Z*ca;return[X*ct-Y2*st,X*st+Y2*ct,Z2]}).sort(function(p,q){return p[2]-q[2]});
    P.forEach(function(p){var k=(p[2]+1.2)/2.4,s=.9+k*2.4;ctx.fillStyle='rgba('+(170+80*k|0)+','+(110+90*k|0)+','+(70+80*k|0)+','+(.22+.68*k).toFixed(3)+')';ctx.beginPath();ctx.arc(cx+p[0]*Sx,cy+p[1]*Sy,s/2,0,7);ctx.fill()})}
  var L=lifecycle(canvas,frame,size);return{destroy:L.destroy};
}
window.PhiFX={globe:globe,ring:ring,reduce:REDUCE};
})();
