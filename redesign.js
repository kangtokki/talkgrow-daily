/* TalkyGrow 리디자인 v2 — 새 요소만 그린다. 앱 로직은 index.html에 그대로 있고, 여기서는 window.TGV2로 읽기만 한다. */
(function(){
 var $=function(q){return document.querySelector(q)};
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 var DAYS=['월','화','수','목','금','토','일'];

 /* 로고: 'o' 위에 한쪽 접힌 귀 */
 function logo(){var b=el('b','v2logo');b.setAttribute('aria-hidden','true');b.append('TalkyGr');b.append(el('i','v2o','o'));b.append('w');return b}

 function once(){
  var prof=$('#prof');if(prof&&!$('#prof .v2logo')){
   prof.prepend(logo());
   var tools=$('#prof .hdrtools'),wb=$('#wardrobeBtn');if(tools&&wb)tools.append(wb); /* 옷장을 알림 옆 한 줄로 */
   prof.append(el('span','v2lab'));
   var m=el('div','v2mem');m.id='v2Mem';prof.append(m);
  }
  var ob=$('.onb-brand');if(ob&&!ob.querySelector('.v2logo')){ob.textContent='';ob.append(logo())}
  var qq=$('#qq');if(qq&&!$('#v2Week')){
   var w=el('div','v2week');w.id='v2Week';w.setAttribute('role','img');qq.append(w);
   var foot=el('div','v2foot'),meta=el('div','v2meta');
   foot.append(meta);qq.append(foot);
  }
 }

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
  var n=new Date(),d=new Date(n),done=T.doneDays(),tk=T.todayKey(),c=0;d.setDate(d.getDate()-((d.getDay()+6)%7));
  w.textContent='';
  DAYS.forEach(function(x){var k=T.key(d),e=el('i',(done.has(k)?'on':'')+(k===tk?' now':''));if(done.has(k)){c++;var im=new Image();im.src='assets/calendar/carrot-vivid.png';im.alt='';e.append(im)}else e.textContent=x;w.append(e);d.setDate(d.getDate()+1)});
  w.setAttribute('aria-label','이번 주 '+c+'일 말했어');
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
 function drawChar(x,c,cx,foot,maxW,maxH){
  var b={l:0,t:0,r:c.img.width,b:c.img.height};
  var iw=b.r-b.l,ih=b.b-b.t,k=Math.min(maxW/iw,maxH/ih),w=iw*k,h=ih*k,L=cx-w/2,Tp=foot-h;
  if(c.seat){x.fillStyle=c.seat;x.strokeStyle='#111827';x.lineWidth=5;x.beginPath();x.ellipse(cx,foot,w*.62,h*.045,0,0,7);x.fill();x.stroke()}
  else{x.fillStyle='rgba(17,24,39,.2)';x.beginPath();x.ellipse(cx,foot-4,w*.42,12,0,0,7);x.fill()}
  x.save();if(c.filter&&'filter' in x)x.filter=c.filter;x.drawImage(c.img,b.l,b.t,iw,ih,L,Tp,w,h);x.restore();
  c.parts.forEach(function(p){var ph=p.h*h,pw=p.img.width/p.img.height*ph;x.save();x.translate(L+p.x*w,Tp+p.y*h);x.rotate(p.r*Math.PI/180);if(p.mir)x.scale(-1,1);x.drawImage(p.img,-pw/2,-ph/2,pw,ph);x.restore()});
  if(c.pet){x.save();x.font=Math.round(h*.17)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.fillText(c.pet,L+w*.02,foot-4);x.restore()}
  return {top:Tp,left:L,h:h,w:w};
 }
 function wrap(x,t,w){var out=[],cur='';t.split(/\s+/).filter(Boolean).forEach(function(k){var n=cur?cur+' '+k:k;if(cur&&x.measureText(n).width>w){out.push(cur);cur=k}else cur=n});if(cur)out.push(cur);return out}
 async function card(s){
  var T=window.TGV2,W=1080,H=1920,I='#111827',E='Lexend,Pretendard,-apple-system,system-ui,sans-serif',K='"Black Han Sans",Pretendard,sans-serif';
  try{await Promise.all([document.fonts.load('800 60px Lexend'),document.fonts.load('500 30px Lexend'),document.fonts.load('400 34px "Black Han Sans"','일연속'),document.fonts.load('800 60px "Bricolage Grotesque"')])}catch(e){}
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
  var tk=s.takes[s.takes.length-1]||{},A=T.aiOf(tk),text='',fx=[];
  if(tk.tone&&tk.toneFix){text=tk.toneFix;fx=(tk.toneItems||[]).map(function(i){return i.to||i.fix||''})}
  else if(A&&A.corrected){text=A.corrected;fx=(A.items||[]).map(function(i){return i.fix||''})}
  else{var r=T.correctText(tk.text||'',tk.segments);text=r.plain||'';r.sents.forEach(function(z){z.forEach(function(y){if(y.mark)fx.push(y.t)})});try{T.koMixParts(tk.text||'').forEach(function(p){if(p&&p.en)fx.push(p.en)})}catch(e){}}
  text=String(text||'').replace(/\s+/g,' ').trim()||'(받아쓰기 없음)';fx=fx.filter(Boolean);
  var sr=T.isSeeReal(s),q=s.kind==='photo'?((s.prompts||[])[0]||'시리얼로그'):sr?'오늘의 순간':s.q;
  var ch=await charLayers(T),coil=await T.loadImg('assets/v2/coil.svg').catch(function(){}),ear=await T.loadImg('assets/v2/ears.svg').catch(function(){});

  /* 답변 글자 크기: 전체가 들어갈 때까지 줄인다 */
  var foot=1716,CX=56,CW=648,PAD=42,TW=CW-PAD*2,HEAD=92,maxCard=1000,fs=46,lines,lh;
  for(;;fs-=1){x.font='500 '+fs+'px '+E;lh=Math.round(fs*1.42);lines=wrap(x,text,TW);if(lines.length*lh+HEAD+PAD<=maxCard||fs<=20)break}
  var cap=Math.floor((maxCard-HEAD-PAD)/lh);if(lines.length>cap){lines=lines.slice(0,cap);lines[cap-1]=lines[cap-1].replace(/\s*\S+$/,'')+'…'}
  var cardH=Math.max(380,HEAD+lines.length*lh+PAD),chH=760;
  var pageY=Math.max(550,Math.min(foot-74-Math.max(cardH,chH-60)-84,800));

  /* 두 페이지와 바닥 */
  x.fillStyle='#F7CBD0';x.fillRect(0,0,W,pageY);x.fillStyle='#BFE0D3';x.fillRect(0,pageY,W,H-pageY);
  x.fillStyle='#C4F075';x.fillRect(0,foot-46,W,H-foot+46);x.fillStyle=I;x.fillRect(0,foot-49,W,5);
  if(coil)for(var i=-1;i<20;i++)x.drawImage(coil,i*58+4,pageY-65,58,130);

  /* 머리: 로고와 연속 */
  x.textBaseline='alphabetic';x.fillStyle=I;x.font='800 62px "Bricolage Grotesque",Lexend,sans-serif';
  x.fillText('TalkyGrow',56,136);
  if(ear){var ox=56+x.measureText('TalkyGr').width,ow=x.measureText('o').width;x.drawImage(ear,ox-1,62,ow*1.12,ow*.94)}
  var n=Math.max(0,T.streakInfo().cur);
  if(n){var t='🔥 '+n+'일 연속';x.font='400 34px '+K;var tw=x.measureText(t).width+52;x.fillStyle='#C4F075';T.rrect(x,W-56-tw,82,tw,70,35);x.fill();x.strokeStyle=I;x.lineWidth=4.5;x.stroke();x.fillStyle=I;x.fillText(t,W-56-tw+26,129)}

  /* 질문 */
  var qf=74,ql;for(;;qf-=2){x.font='700 '+qf+'px '+E;ql=wrap(x,q,W-112);if(ql.length*qf*1.2<=pageY-330||qf<=34)break}
  var qh=ql.length*qf*1.2,qy=210+Math.max(0,(pageY-90-210-qh-44)/2);
  x.font='800 28px '+E;x.fillStyle=I;x.fillText(sr?'시리얼로그':"TODAY'S TOPIC",56,qy+26);
  x.font='700 '+qf+'px '+E;ql.forEach(function(l,i){x.fillText(l,56,qy+44+qf*(i*1.2+.95))});

  /* 캐릭터 */
  var pos=drawChar(x,ch,882,foot,334,chH);

  /* 내 답변 전체 (말풍선) */
  var top=foot-46-28-cardH;if(cardH<chH)top=Math.max(pageY+90,Math.min(top,pos.top+40));
  var ty=Math.max(top+70,Math.min(top+cardH-70,pos.top+pos.h*(ch.plain?.47:.5)));
  function bubble(){x.beginPath();var R=34,r0=CX+CW,b0=top+cardH;x.moveTo(CX+R,top);x.arcTo(r0,top,r0,b0,R);x.lineTo(r0,ty-24);x.lineTo(r0+38,ty);x.lineTo(r0,ty+24);x.arcTo(r0,b0,CX,b0,R);x.arcTo(CX,b0,CX,top,R);x.arcTo(CX,top,r0,top,R);x.closePath()}
  x.save();x.translate(0,10);x.fillStyle=I;bubble();x.fill();x.restore();
  x.fillStyle='#FFFDF6';bubble();x.fill();x.strokeStyle=I;x.lineWidth=5;x.lineJoin='round';x.stroke();
  x.fillStyle=I;x.font='400 34px '+K;x.fillText('내 답변',CX+PAD,top+62);
  x.font='500 '+fs+'px '+E;
  var rg=T.hlRanges(text,fx)||[],at=0;
  lines.forEach(function(l,i){
   var by=top+HEAD+i*lh+fs,px=CX+PAD,st=text.indexOf(l.replace(/…$/,''),at);if(st<0)st=at;at=st+l.length;
   rg.forEach(function(g){var a=Math.max(g.s,st),b=Math.min(g.e,st+l.length);if(b<=a)return;
    var x0=px+x.measureText(l.slice(0,a-st)).width,x1=px+x.measureText(l.slice(0,b-st)).width;x.fillStyle='#C4F075';x.fillRect(x0-3,by-fs*.42,x1-x0+6,fs*.56)});
   x.fillStyle=I;x.fillText(l,px,by);
  });

  x.fillStyle=I;x.textAlign='center';x.font='800 34px '+E;x.fillText('TALK MORE, GROW MORE.',W/2,1838);x.textAlign='left';
  return c;
 }

 if(window.TGV2){window.TGV2.card=card;window.TGV2_INIT()}
})();
