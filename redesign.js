/* TalkyGrow 리디자인 v2 — 새 요소만 그린다. 앱 로직은 index.html에 그대로 있고, 여기서는 window.TGV2로 읽기만 한다. */
(function(){
 var $=function(q){return document.querySelector(q)};
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 var DAYS=['월','화','수','목','금','토','일'];

 /* 로고: 'o'가 토키 얼굴인 그림 (assets/v2/logo.svg) */
 function logo(){var i=new Image();i.src='assets/v2/logo.svg';i.alt='TalkyGrow';i.className='v2logo';i.draggable=false;return i}

 function once(){
  var prof=$('#prof');if(prof&&!$('#prof .v2logo')){
   prof.prepend(logo());
   var tools=$('#prof .hdrtools'),wb=$('#wardrobeBtn');if(tools&&wb)tools.append(wb); /* 옷장을 알림 옆 한 줄로 */
   prof.append(el('span','v2lab'));
   var m=el('div','v2mem');m.id='v2Mem';prof.append(m);
  }
  onb();
  var qq=$('#qq');if(qq&&!$('#v2Week')){
   var w=el('div','v2week');w.id='v2Week';w.setAttribute('role','img');qq.append(w);
   var sdh=$('#secDay .sdh');if(sdh)sdh.prepend(el('div','v2meta'));
  }
 }


 /* ===== 온보딩: 스프링이 맨 위에 있는 넘기는 노트. 세 장 모두 같은 크기이고, 위로 밀거나 버튼을 누르면 스프링을 축으로 넘어간다 ===== */
 var obN=0,obP=[];
 function onb(){
  var root=$('#onboarding');if(!root||root.querySelector('.ob'))return;
  var b=el('div','ob'),pg=function(c,html){var p=el('section','obp '+c);p.innerHTML=html+'<i class="obsh"></i>';b.append(p);obP.push(p);return p};
  var foot='<div class="obf"><button type="button" class="obn">넘기기</button><button type="button" class="obl">이미 계정이 있어</button></div>';
  var p1=pg('a','<header class="obh"><span class="obs"></span></header><div class="obt"></div><div class="obm"><img class="obr" src="assets/v2/full4.webp" alt="" draggable="false"></div>'+foot);
  p1.querySelector('.obh').prepend(logo());
  pg('b','<h2>하루 1분이면 돼</h2><ol class="obst">'
   +'<li><b>1</b><div><small>오늘의 질문을 받고</small><p lang="en">What made you smile today?</p></div></li>'
   +'<li><b>2</b><div><small>영어로 1분 말하면</small><span class="obtm"><i></i><em>0:42</em></span></div><img src="assets/v2/toki2.webp" alt="" draggable="false"></li>'
   +'<li><b>3</b><div><small>자연스럽게 고쳐 줘</small><p lang="en">My dog <mark>made me laugh</mark>.</p></div></li></ol>'+foot);
  var p3=pg('c','<h2>말한 날엔<br>당근이 꽂혀</h2><div class="obw">'+DAYS.map(function(x,i){return '<i>'+(i<4?'<img src="assets/calendar/carrot-vivid.png" alt="" style="--i:'+i+'">':x)+'</i>'}).join('')+'</div><div class="obm"><img class="obr" src="assets/v2/full1.webp" alt="" draggable="false"></div><div class="obf"></div>');
  /* 원래 있던 요소를 옮겨 써서 기존 동작(#onbStart, #onbLogin)은 그대로다 */
  p1.querySelector('.obt').append($('#onbHead'),$('#onboarding .onb-sub'));
  var f=p3.querySelector('.obf');f.append($('#onbStart'),$('#onbLogin'));
  obP.slice(0,2).forEach(function(p){var k=el('button','obskip','건너뛰기');k.type='button';k.onclick=function(){obGo(2)};p.append(k)});
  b.append(el('i','obcoil'));
  var old=root.querySelector('.onb-wrap');if(old)old.hidden=true;root.append(b);
  b.querySelectorAll('.obn').forEach(function(x){x.onclick=function(){obGo(obN+1)}});
  b.querySelectorAll('.obl').forEach(function(x){x.onclick=function(){$('#onbLogin').click()}});
  var g=null;
  b.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;g={y:e.clientY,x:e.clientX,h:b.clientHeight,d:0};try{b.setPointerCapture(e.pointerId)}catch(z){}});
  b.addEventListener('pointermove',function(e){if(!g)return;var dy=g.y-e.clientY,dx=g.x-e.clientX;g.d=Math.abs(dy)>Math.abs(dx)?dy:dx;
   var p=g.d>0?obP[obN]:obP[obN-1];if(!p||(g.d>0&&obN>1))return;b.classList.add('drag');var r=Math.min(1,Math.abs(g.d)/(g.h*.62));obA(p,g.d>0?r:1-r)});
  var end=function(){if(!g)return;var d=g.d,h=g.h;g=null;b.classList.remove('drag');obGo(d>h*.12?obN+1:d<-h*.12?obN-1:obN)};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
  document.addEventListener('keydown',function(e){if(root.hidden||document.querySelector('dialog[open]'))return;if(/ArrowRight|ArrowDown|PageDown/.test(e.key))obGo(obN+1);if(/ArrowLeft|ArrowUp|PageUp/.test(e.key))obGo(obN-1)});
  new MutationObserver(function(){if(!root.hidden)obStart()}).observe(root,{attributes:true,attributeFilter:['hidden']});
  obStart();
 }
 function obA(p,r){p.style.setProperty('--r',r.toFixed(3))}
 function obGo(n){obN=Math.max(0,Math.min(2,n));obP.forEach(function(p,i){obA(p,i<obN?1:0);p.inert=i!==obN;p.classList.toggle('on',i===obN)})}
 function obStart(){var b=$('.ob');if(!b)return;b.classList.add('drag');obGo(0);void b.offsetWidth;b.classList.remove('drag');obP[0].classList.remove('hint');void obP[0].offsetWidth;obP[0].classList.add('hint')}

 function mem(){
  var T=window.TGV2,box=$('#v2Mem'),lab=$('.v2lab');if(!T||!box)return;
  var on=T.challengeOn(),q=T.questState(),list=on?q.all.filter(function(m){return !m.me}):[];
  lab.textContent=on?'내 스터디 '+q.all.length+'인':'혼자 하는 주';
  $('#prof').classList.toggle('v2solo',!on);
  $('#prof').classList.toggle('v2medone',!!(q.me&&q.me.done));
  box.textContent='';
  list.forEach(function(m,i){
   var sleep=T.isSleeper(m)||m.rest,sr=T.chkSrDone(m);
   var b=el('button','v2m c'+(i%4)+(m.done&&!sleep?' done':'')+(sleep?' rest':''));b.type='button';
   b.setAttribute('aria-label',m.name+' · '+(sleep?'쉬는 중':m.done?'오늘 완료':'오늘 아직')+(sr?' · 시리얼로그 올림':''));
   var s=el('span','v2st');s.innerHTML=T.avHTML();b.append(s);
   if(sr){var im=new Image();im.src='assets/v2/seereal.webp';im.alt='';im.className='v2sr';b.append(im)}
   if(m.done&&!sleep)b.append(el('i','v2ck'));
   b.append(el('span','v2nm',m.name));
   b.onclick=function(){T.openMemberSeeReal(m)};
   box.append(b);
  });
 }

 function week(){
  var T=window.TGV2,w=$('#v2Week');if(!T||!w)return;
  var n=new Date(),d=new Date(n),done=T.doneDays(),tk=T.todayKey(),c=0,m=0;d.setDate(d.getDate()-((d.getDay()+6)%7));
  w.textContent='';
  var start=T.userStartDay(),sh=T.shieldDays();
  DAYS.forEach(function(x){
   var k=T.key(d),ok=done.has(k),sd=!ok&&sh.indexOf(k)>=0,miss=!ok&&!sd&&k<tk&&k>=start,e=el('i',(ok?'on':'')+(sd?'sd':'')+(miss?'miss':'')+(k===tk?' now':''));
   if(ok||miss){var im=new Image();im.src='assets/calendar/'+(ok?'carrot':'whip')+'-vivid.png';im.alt='';e.append(im);if(ok)c++;else m++}
   else e.textContent=x;
   e.title=x+'요일'+(ok?' 말했어':sd?' 방패로 지켰어':miss?' 못 했어':'');
   w.append(e);d.setDate(d.getDate()+1)});
  w.setAttribute('aria-label','이번 주 '+c+'일 말했어'+(m?', '+m+'일은 못 했어':''));
 }

 /* 카테고리·상태·남은 시간은 오늘의 질문이 보일 때만 질문 아래로 내린다. 지난 날을 볼 때는 원래 자리 */
 function meta(){
  var h=$('#secDay .sdh'),f=$('.v2meta'),box=$('#todayBox'),ask=$('#ask'),qq=$('#qq');if(!h||!f)return;
  var low=box&&!box.hidden&&qq&&!qq.hidden;
  ['#cat','#sdState','#sdLeft'].forEach(function(q){var e=$(q);if(e&&e.parentNode!==(low?f:h))(low?f:h).append(e)});
  $('#secDay').classList.toggle('v2today',!!low);
 }

 var t=0;
 function paint(){t=0;try{once();meta();week();mem()}catch(e){console.warn('v2',e)}}
 function soon(){if(!t)t=requestAnimationFrame(paint)}
 window.TGV2_INIT=function(){
  paint();
  var o=new MutationObserver(soon),op={childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']};
  ['#qtext','#fpillTxt','#topStreak','#topCarrot','#gcalSum'].forEach(function(q){var e=$(q);if(e)o.observe(e,op)});
  ['#todayBox','#qq','#homeChk'].forEach(function(q){var e=$(q);if(e)o.observe(e,{attributes:true,attributeFilter:['hidden']})});
 };
 /* ===== 인스타 스토리 카드 (1080×1920): 위는 질문, 아래는 내 답변 전체와 그 옆에 선 내 캐릭터 =====
    캐릭터는 앱의 myRabbit()이 그린 그대로 옮긴다. 코스튬·모자·소품·펫·방석·털 색을 바꾸면 카드도 바뀐다 */
 async function charLayers(T){
  var d=document.createElement('div');d.innerHTML=T.myChar();
  var main=d.querySelector('.rv-in img'),src=main?main.getAttribute('src'):'',plain=!main||/talky-a|base\.webp/.test(src);
  if(plain)src='assets/v2/full4.webp';
  var o={img:await T.loadImg(src),plain:plain,filter:main&&main.style.filter||'',parts:[],pet:null,seat:null};
  for(var i=0,l=d.querySelectorAll('.rv-part');i<l.length;i++){var e=l[i];try{o.parts.push({img:await T.loadImg(e.getAttribute('src')),x:parseFloat(e.style.left)/100,y:parseFloat(e.style.top)/100,h:parseFloat(e.style.height),r:parseFloat(e.style.getPropertyValue('--r'))||0,mir:e.classList.contains('mir')})}catch(x){}}
  var p=d.querySelector('.rv-e.pet');if(p)o.pet=p.textContent;
  var se=d.querySelector('.rv-seat');if(se)o.seat=se.style.getPropertyValue('--sc')||'#8e6bd6';
  return o;
 }
 function drawChar(x,c,cx,foot,maxW,maxH,noSh){
  var b={l:0,t:0,r:c.img.width,b:c.img.height};
  var iw=b.r-b.l,ih=b.b-b.t,k=Math.min(maxW/iw,maxH/ih),w=iw*k,h=ih*k,L=cx-w/2,Tp=foot-h;
  if(c.seat){x.fillStyle=c.seat;x.strokeStyle='#111827';x.lineWidth=5;x.beginPath();x.ellipse(cx,foot,w*.62,h*.045,0,0,7);x.fill();x.stroke()}
  else if(!noSh){x.fillStyle='rgba(17,24,39,.2)';x.beginPath();x.ellipse(cx,foot-4,w*.42,12,0,0,7);x.fill()}
  x.save();if(c.filter&&'filter' in x)x.filter=c.filter;x.drawImage(c.img,b.l,b.t,iw,ih,L,Tp,w,h);x.restore();
  c.parts.forEach(function(p){var ph=p.h*h,pw=p.img.width/p.img.height*ph;x.save();x.translate(L+p.x*w,Tp+p.y*h);x.rotate(p.r*Math.PI/180);if(p.mir)x.scale(-1,1);x.drawImage(p.img,-pw/2,-ph/2,pw,ph);x.restore()});
  if(c.pet){x.save();x.font=Math.round(h*.17)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.fillText(c.pet,L+w*.02,foot-4);x.restore()}
  return {top:Tp,left:L,h:h,w:w};
 }
 function wrap(x,t,w){var out=[],cur='';t.split(/\s+/).filter(Boolean).forEach(function(k){var n=cur?cur+' '+k:k;if(cur&&x.measureText(n).width>w){out.push(cur);cur=k}else cur=n});if(cur)out.push(cur);return out}
 /* 날짜 도장: 두 겹 동그라미, 둘레 글자, 가운데 날짜. 잉크가 덜 묻은 자리까지 */
 function stampAt(x,ts,cx,cy,r,rot){
  var d=new Date(ts),R=Math.ceil(r+8),c=document.createElement('canvas');c.width=c.height=R*2;var g=c.getContext('2d'),C='#D3402B',E='Lexend,sans-serif';
  g.translate(R,R);g.strokeStyle=g.fillStyle=C;g.lineWidth=r*.055;g.beginPath();g.arc(0,0,r*.96,0,7);g.stroke();g.lineWidth=r*.02;g.beginPath();g.arc(0,0,r*.67,0,7);g.stroke();
  g.textAlign='center';g.font='800 '+r*.17+'px '+E;
  var arc=function(t,mid,dir){var n=t.length,st=.205;for(var i=0;i<n;i++){g.save();g.rotate(mid+dir*(i-(n-1)/2)*st);if(dir>0){g.translate(0,-r*.745)}else{g.translate(0,r*.865)}g.fillText(t[i],0,0);g.restore()}};
  arc('TALK MORE',0,1);arc('GROW MORE',0,-1);
  [-1,1].forEach(function(k){g.beginPath();g.arc(k*r*.815,0,r*.04,0,7);g.fill()});
  var M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],K=['SUN','MON','TUE','WED','THU','FRI','SAT'];
  g.font='800 '+r*.35+'px '+E;g.fillText(M[d.getMonth()]+' '+d.getDate(),0,r*.115,r*1.2);
  g.font='700 '+r*.17+'px '+E;g.fillText(String(d.getFullYear()),0,-r*.29);g.fillText(K[d.getDay()],0,r*.41);
  g.lineWidth=r*.02;[-.21,.2].forEach(function(y){g.beginPath();g.moveTo(-r*.5,r*y);g.lineTo(r*.5,r*y);g.stroke()});
  g.globalCompositeOperation='destination-out';for(var i=0;i<r*3.2;i++){var a=Math.random()*7,q=Math.sqrt(Math.random())*r;g.globalAlpha=.35+Math.random()*.6;g.beginPath();g.arc(Math.cos(a)*q,Math.sin(a)*q,Math.random()*r*.014+.4,0,7);g.fill()}
  x.save();x.translate(cx,cy);x.rotate(rot);x.globalAlpha=.9;x.globalCompositeOperation='multiply';x.drawImage(c,-R,-R);x.restore();
 }
 /* 말풍선: 꼬리가 입 쪽으로 휘어진다. side = 꼬리가 나오는 변(b 아래, t 위, r 오른쪽, l 왼쪽) */
 function bubble(x,b,t){
  var X=b.x,Y=b.y,R=44,r=X+b.w,o=Y+b.h,p=t.at,w=t.w/2,T=t.tip;
  var horn=function(ax,ay,bx,by){var k=t.bend,c=function(px,py,f){return [px+(T[0]-px)*.52+k[0]*f,py+(T[1]-py)*.52+k[1]*f]},a=c(ax,ay,1),z=c(bx,by,.72);x.lineTo(ax,ay);x.quadraticCurveTo(a[0],a[1],T[0],T[1]);x.quadraticCurveTo(z[0],z[1],bx,by)};
  x.beginPath();x.moveTo(X+R,Y);if(t.side==='t')horn(p-w,Y,p+w,Y);
  x.arcTo(r,Y,r,o,R);if(t.side==='r')horn(r,p-w,r,p+w);
  x.arcTo(r,o,X,o,R);if(t.side==='b')horn(p+w,o,p-w,o);
  x.arcTo(X,o,X,Y,R);if(t.side==='l')horn(X,p+w,X,p-w);
  x.arcTo(X,Y,r,Y,R);x.closePath();
 }
 async function card(s){
  var T=window.TGV2,W=1080,H=1920,I='#111827',E='Lexend,Pretendard,-apple-system,system-ui,sans-serif',K='"Black Han Sans",Pretendard,sans-serif';
  try{await Promise.all([document.fonts.load('800 60px Lexend'),document.fonts.load('500 30px Lexend'),document.fonts.load('700 30px Lexend'),document.fonts.load('400 34px "Black Han Sans"','일연속내이야기')])}catch(e){}
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
  var tk=s.takes[s.takes.length-1]||{},A=T.aiOf(tk),text='',fx=[];
  if(tk.tone&&tk.toneFix){text=tk.toneFix;fx=(tk.toneItems||[]).map(function(i){return i.to||i.fix||''})}
  else if(A&&A.corrected){text=A.corrected;fx=(A.items||[]).map(function(i){return i.fix||''})}
  else{var r0=T.correctText(tk.text||'',tk.segments);text=r0.plain||'';r0.sents.forEach(function(z){z.forEach(function(y){if(y.mark)fx.push(y.t)})});try{T.koMixParts(tk.text||'').forEach(function(p){if(p&&p.en)fx.push(p.en)})}catch(e){}}
  text=String(text||'').replace(/\s+/g,' ').trim()||'(받아쓰기 없음)';fx=fx.filter(Boolean);
  var sr=T.isSeeReal(s),q=s.kind==='photo'?((s.prompts||[])[0]||'시리얼로그'):sr?'오늘의 순간':s.q;
  var ch=await charLayers(T),coil=await T.loadImg('assets/v2/coil.svg').catch(function(){}),lg=await T.loadImg('assets/v2/logo.svg').catch(function(){});
  var ar=ch.img.width/ch.img.height,FOOT=1764,PX=48,PT=72,PB=46;

  /* 질문을 폭 w, 높이 h 안에 */
  var ask=function(w,h,max){for(var f=max;;f-=2){x.font='700 '+f+'px '+E;var l=wrap(x,q,w);if(l.length*f*1.2+50<=h||f<=30)return{f:f,l:l,h:l.length*f*1.2+50}}};
  /* 답변을 말풍선 안에: 들어가는 가장 큰 글자 */
  var say=function(w,h){for(var f=56;;f--){x.font='500 '+f+'px '+E;var lh=Math.round(f*1.4),l=wrap(x,text,w-PX*2),bh=l.length*lh+PT+PB;if(bh<=h||f<=20){if(bh>h){l=l.slice(0,Math.floor((h-PT-PB)/lh));l[l.length-1]=l[l.length-1].replace(/\s*\S+$/,'')+'…';bh=l.length*lh+PT+PB}return{f:f,lh:lh,l:l,h:bh}}}};

  /* 자리 6가지. 답변이 길면 글자가 커지는 자리만 남기고 그중에서 무작위로 고른다 */
  var L=[];[1,-1].forEach(function(k){
   var a,t,rh,y;
   a=ask(968,300,72);t=say(968,FOOT-(240+a.h+58)-330);L.push({n:'under',k:k,a:a,t:t});
   a=ask(590,330,58);t=say(968,FOOT-92-590);L.push({n:'over',k:k,a:a,t:t});
   a=ask(968,300,72);t=say(596,FOOT-90-(240+a.h+70));L.push({n:'side',k:k,a:a,t:t});
  });
  var best=Math.max.apply(null,L.map(function(z){return z.t.f})),ok=L.filter(function(z){return z.t.f>=Math.min(40,best*.9)&&(z.n!=='side'||z.t.h>=420)});
  if(!ok.length)ok=L;
  var last=T.cardLast,p2=ok.filter(function(z){return z.n+z.k!==last}),pk=T.cardPick!=null?L[T.cardPick]:(p2.length?p2:ok)[Math.floor(Math.random()*(p2.length||ok.length))];T.cardLast=pk.n+pk.k;
  var k=pk.k,a=pk.a,t=pk.t,R=k>0,bx,qx=56,qy,ch0,stp,tail,mx=function(px,w){return R?px:W-px-w};

  /* 바탕 */
  var bg=Math.random()<.5||pk.n==='side'?['#F7CBD0','#C4F075']:['#BFE0D3','#F7CBD0'];if(pk.n==='over')bg[1]=bg[0]==='#F7CBD0'?'#BFE0D3':'#F7CBD0';
  x.fillStyle=bg[0];x.fillRect(0,0,W,H);
  x.fillStyle=bg[1];x.fillRect(0,FOOT-50,W,H);x.fillStyle=I;x.fillRect(0,FOOT-53,W,5);
  if(coil)for(var i=-1;i<20;i++)x.drawImage(coil,i*58+4,-62,58,130);
  if(lg)x.drawImage(lg,50,86,370,370*lg.height/lg.width);
  var n=Math.max(0,T.streakInfo().cur);
  if(n){var tt='🔥 '+n+'일 연속';x.font='400 34px '+K;var tw=x.measureText(tt).width+52;x.fillStyle='#C4F075';T.rrect(x,W-56-tw,104,tw,70,35);x.fill();x.strokeStyle=I;x.lineWidth=4.5;x.stroke();x.fillStyle=I;x.fillText(tt,W-56-tw+26,151)}

  if(pk.n==='under'){
   var need=a.h+58+t.h,sp=FOOT-240-need,rh=Math.max(330,Math.min(640,sp-10)),off=Math.max(0,(sp-rh-10)*.5);
   qy=240+off;bx={x:56,y:qy+a.h+58,w:968,h:t.h};
   ch0={cx:mx(700,0)+0,h:rh};ch0.cx=R?W-90-rh*ar/2:90+rh*ar/2;
   var hx=ch0.cx-k*rh*ar*.52,hy=FOOT-rh*.52;
   tail={side:'b',at:hx-k*150,w:92,tip:[hx-k*8,Math.max(bx.y+bx.h+66,hy)],bend:[-k*34,34]};
   stp=[R?250:W-250,Math.min(FOOT-120,(bx.y+bx.h+FOOT+40)/2+10),Math.min(150,(FOOT+70-bx.y-bx.h)/2-14)];
  }else if(pk.n==='over'){
   bx={x:56,w:968,h:t.h};bx.y=FOOT-92-t.h;
   var room=bx.y-230,rh2=Math.max(320,Math.min(620,room));
   ch0={cx:R?W-120-rh2*ar/2:120+rh2*ar/2,h:rh2,foot:bx.y+8};
   qx=R?56:W-56-590;if(rh2*ar>380)a=ask(W-112-rh2*ar-90,room-60,58),qx=R?56:W-56-(W-112-rh2*ar-90);
   qy=240+Math.max(0,(room-a.h-40)*.42);
   var ex=ch0.cx-k*rh2*ar*.5;tail={side:'t',at:ex-k*92,w:84,tip:[ex-k*10,bx.y-rh2*.44],bend:[-k*30,-14]};
   stp=[R?W-180:180,FOOT+38,106];
  }else{
   var cw=596;bx={x:R?56:W-56-cw,w:cw,h:t.h};bx.y=FOOT-84-t.h;
   ch0={h:300/ar};ch0.cx=R?W-48-150:48+150;
   var cy=FOOT-ch0.h*.49;if(bx.h<560)bx.y=Math.max(240+a.h+70,Math.min(bx.y,cy-bx.h*.62));
   qy=240+Math.max(0,(bx.y-240-a.h-60)*.45);
   var e2=R?bx.x+cw:bx.x;tail={side:R?'r':'l',at:Math.min(bx.y+bx.h-120,cy+110),w:104,tip:[ch0.cx-k*ch0.h*ar*.5-k*4,cy+4],bend:[k*6,46]};
   stp=[R?200:W-200,FOOT+50,98];
  }

  /* 질문 */
  x.fillStyle=I;x.font='800 27px '+E;x.fillText(sr?'시리얼로그':"TODAY'S TOPIC",qx,qy+24);
  x.font='700 '+a.f+'px '+E;a.l.forEach(function(l,i){x.fillText(l,qx,qy+40+a.f*(i*1.2+.95))});

  /* 말풍선 → 캐릭터 → 글 */
  x.lineJoin='round';
  x.save();x.translate(0,12);x.fillStyle=I;bubble(x,bx,tail);x.fill();x.lineWidth=6;x.strokeStyle=I;x.stroke();x.restore();
  x.fillStyle='#FFFDF6';bubble(x,bx,tail);x.fill();x.strokeStyle=I;x.lineWidth=6;x.stroke();
  var pos=drawChar(x,ch,ch0.cx,ch0.foot||FOOT,ch0.h*ar+2,ch0.h,pk.n==='over');
  /* 신난 표시 세 줄 */
  x.strokeStyle=I;x.lineWidth=8;x.lineCap='round';if(pk.n!=='side')[-.5,-.1,.3].forEach(function(z,i){var ox=pos.left+(R?pos.w+14:-14),oy=pos.top+pos.h*.3,g=k*(i===1?44:34);x.beginPath();x.moveTo(ox+Math.abs(z)*-k*10,oy+z*92);x.lineTo(ox+g,oy+z*92+z*34);x.stroke()});

  x.font='400 32px '+K;var lw=x.measureText('내 이야기').width+52,lx=pk.n==='over'&&!R?bx.x+bx.w-44-lw:bx.x+44;
  x.fillStyle=I;T.rrect(x,lx,bx.y-31,lw,62,31);x.fill();x.fillStyle='#FFFDF6';x.fillText('내 이야기',lx+26,bx.y+12);
  x.font='500 '+t.f+'px '+E;
  var rg=T.hlRanges(text,fx)||[],at=0;
  t.l.forEach(function(l,i){
   var by=bx.y+PT+i*t.lh+t.f,px=bx.x+PX,st=text.indexOf(l.replace(/…$/,''),at);if(st<0)st=at;at=st+l.length;
   rg.forEach(function(g){var u=Math.max(g.s,st),v=Math.min(g.e,st+l.length);if(v<=u)return;
    var x0=px+x.measureText(l.slice(0,u-st)).width,x1=px+x.measureText(l.slice(0,v-st)).width;x.fillStyle='#C4F075';x.fillRect(x0-3,by-t.f*.42,x1-x0+6,t.f*.56)});
   x.fillStyle=I;x.fillText(l,px,by);
  });
  if(stp[2]>70)stampAt(x,s.ts||Date.now(),stp[0],stp[1],stp[2],k*-.2);
  return c;
 }

 if(window.TGV2){window.TGV2.card=card;window.TGV2_INIT()}
})();
