/* TalkyGrow 리디자인 v2 — 새 요소만 그린다. 앱 로직은 index.html에 그대로 있고, 여기서는 window.TGV2로 읽기만 한다. */
(function(){
 var $=function(q){return document.querySelector(q)};
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 /* 글 속의 🥕를 앱 당근 그림으로 바꿔 넣는다 (가격은 '🥕13'처럼 짧게) */
 function put(e,s){String(s).split('🥕').forEach(function(x,i){if(i){var m=new Image();m.src='assets/calendar/carrot-vivid.png';m.alt='당근 ';m.className='v2cz';m.draggable=false;e.append(m)}if(x)e.append(x)});return e}
 var DAYS=['월','화','수','목','금','토','일'];

 /* 로고: 'o'가 귀가 붙은 그림 (assets/v2/logo.svg) */
 function logo(){var i=new Image();i.src='assets/v2/logo.svg';i.alt='TalkyGrow';i.className='v2logo';i.draggable=false;return i}

 function once(){
  var prof=$('#prof');if(prof&&!$('#prof .v2logo')){
   prof.prepend(logo());
   var m=el('section','v2sq');m.id='v2Sq';m.setAttribute('aria-label','오늘 스터디');prof.append(m); /* 옷장은 홈에서 뺐다: 당근 숫자나 내 토키를 누르면 샵 */
  }
  onb();
  var qq=$('#qq');if(qq&&!$('#v2Week')){
   var w=el('div','v2week');w.id='v2Week';w.setAttribute('role','img');qq.append(w);
   var sdh=$('#secDay .sdh');if(sdh)sdh.prepend(el('div','v2meta'));
  }
 }


 /* ===== 온보딩: 스프링이 맨 위에 있는 넘기는 노트. 네 장 모두 같은 크기이고, 위로 밀거나 버튼을 누르면 스프링을 축으로 넘어간다 ===== */
 var obN=0,obP=[];
 /* 토키 양옆에 쌓인 당근: [왼쪽 %, 바닥에서 몇 칸, 기울기] */
 function pile(k){return '<span class="obpile '+k+'" aria-hidden="true">'+[[-4,0,40],[28,0,52],[56,0,36],[8,1,54],[42,1,38],[24,2,46]].map(function(c){return '<img src="assets/calendar/carrot-vivid.png" alt="" draggable="false" style="left:'+c[0]+'%;--y:'+c[1]+';--a:'+(k==='l'?c[2]:c[2]-180)+'deg">'}).join('')+'</span>'}
 function onb(){
  var root=$('#onboarding');if(!root||root.querySelector('.ob'))return;
  var b=el('div','ob'),pg=function(c,html){var p=el('section','obp '+c);p.innerHTML=html+'<i class="obsh"></i>';b.append(p);obP.push(p);return p};
  var foot='<div class="obf"><button type="button" class="obn">넘기기</button></div>';
  /* 첫 장: 질문으로 시작한다 (은진님 문구) */
  pg('a n','<header class="obh"></header><div class="obsay"><div class="obbb"><h2 class="obq">영어로 1분 동안<br><mark>안 막히고</mark><br>말할 수 있어?</h2><p>하루에 하나씩 나의 이야기를 쌓는 공간</p></div></div><div class="obm"><div class="obface"><img src="assets/v2/toki-close.webp" alt="" draggable="false"></div></div>'+foot).querySelector('.obh').prepend(logo());
  var p1=pg('a t','<header class="obh"><span class="obs"></span></header><div class="obt"></div><div class="obm"><img class="obpk" src="assets/v2/toki-peek.webp" alt="" draggable="false"></div>'+foot);
  p1.querySelector('.obh').prepend(logo());
  pg('b','<h2>하루 1분이면 돼</h2><ol class="obst">'
   +'<li><b>1</b><div><small>오늘의 질문을 받고</small><p lang="en">What made you smile today?</p></div></li>'
   +'<li><b>2</b><div><small>영어로 1분 말하면</small><span class="obtm"><i></i><em>0:42</em></span></div><img src="assets/v2/head1.webp" alt="" draggable="false"></li>'
   +'<li><b>3</b><div><small>구어체로 자연스럽게 고쳐 줘</small><p class="obbf" lang="en"><em>내 말</em>My dog <s>make me laugh</s>.</p><p class="obaf" lang="en"><em>교정</em>My dog <mark>made me laugh</mark>.</p></div></li></ol>'+foot);
  var p3=pg('c','<h2>꾸준히 말하면<br>당근이 가득</h2><div class="obw">'+DAYS.map(function(x,i){return '<i>'+(i<4?'<img src="assets/calendar/carrot-vivid.png" alt="" style="--i:'+i+'">':x)+'</i>'}).join('')+'</div><div class="obm">'+pile('l')+pile('r')+'<img class="obr" src="assets/v2/full1.webp" alt="" draggable="false"></div><p class="obuse">모은 당근으로 토키 옷이랑 쉬기권을 살 수 있어</p><div class="obf"></div>');
  /* 원래 있던 요소를 옮겨 써서 기존 동작(#onbStart, #onbLogin)은 그대로다 */
  $('#onbHead').innerHTML='TALK<br><span class="onb-lime">MORE</span><br>GROW<br><span class="onb-lime">MORE</span>';p1.querySelector('.obt').append($('#onbHead'),$('#onboarding .onb-sub'));(function(e){e.textContent=e.textContent.trim().replace(/, /,',\n')})(p1.querySelector('.onb-sub'));
  var f=p3.querySelector('.obf'),sb=$('#onbStart'),go0=sb.onclick;var lg=$('#onbLogin');f.append(sb,lg);lg.hidden=true;
  var au=el('div','obau');['apple','google'].forEach(function(p){var k=el('button','obp-'+p);k.type='button';k.append(el('span',null,(p==='apple'?'Apple':'Google')+'로 계속하기'));k.onclick=function(){login(p)};au.append(k)});f.append(au);
  pg('d','');
  sb.onclick=function(e){
   if(matchMedia('(prefers-reduced-motion:reduce)').matches){go0.call(sb,e);return}
   if(sb.dataset.busy)return;sb.dataset.busy='1';obGo(4);
   setTimeout(function(){delete sb.dataset.busy;go0.call(sb,e)},560)};
  var lv=$('#levelDlg');if(lv)new MutationObserver(nameField).observe(lv,{attributes:true,attributeFilter:['open']});nameField();if(lv)lv.addEventListener('close',function(){setTimeout(function(){if(!root.hidden)obGo(3)},120)});
  b.append(el('i','obcoil'));
  var old=root.querySelector('.onb-wrap');if(old)old.hidden=true;root.append(b);
  b.querySelectorAll('.obn').forEach(function(x){x.onclick=function(){obGo(obN+1)}});
  var g=null;
  b.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;g={y:e.clientY,x:e.clientX,h:b.clientHeight,d:0};try{b.setPointerCapture(e.pointerId)}catch(z){}});
  b.addEventListener('pointermove',function(e){if(!g)return;var dy=g.y-e.clientY,dx=g.x-e.clientX;g.d=Math.abs(dy)>Math.abs(dx)?dy:dx;
   var p=g.d>0?obP[obN]:obP[obN-1];if(!p||(g.d>0&&obN>2))return;b.classList.add('drag');var r=Math.min(1,Math.abs(g.d)/(g.h*.62));obA(p,g.d>0?r:1-r)});
  var end=function(){if(!g)return;var d=g.d,h=g.h;g=null;b.classList.remove('drag');obGo(d>h*.12&&obN<3?obN+1:d<-h*.12?obN-1:obN)};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
  document.addEventListener('keydown',function(e){if(root.hidden||document.querySelector('dialog[open]'))return;if(obN<3&&/ArrowRight|ArrowDown|PageDown/.test(e.key))obGo(obN+1);if(/ArrowLeft|ArrowUp|PageUp/.test(e.key))obGo(obN-1)});
  new MutationObserver(function(){if(!root.hidden)obStart()}).observe(root,{attributes:true,attributeFilter:['hidden']});
  obStart();
  /* auth.js는 defer라 이 파일보다 늦게 온다 */
  var late=function(){var A=window.TGAUTH;if(!A)return;root.classList.toggle('nologin',!A.ready());if(!A.apple){var ap=$('.obp-apple');if(ap)ap.remove()}if(!A.ready()){sb.textContent='바로 시작하기';sb.setAttribute('aria-label','바로 시작하기')}['apple','google'].forEach(function(p){var k=$('.obp-'+p);if(k&&A.icons&&!k.querySelector('svg'))k.insertAdjacentHTML('afterbegin',A.icons[p])});signup();A.onChange(function(e){if(e==='GATE_OK'||e==='LOGIN')signup()})};
  if(window.TGAUTH)late();else document.addEventListener('DOMContentLoaded',late);
 }
 /* 로그인: Apple·Google 두 가지. 가입과 로그인이 같은 버튼이고, 처음 온 사람만 다음 장(이름)으로 이어진다 */
 function sheet(title,text,btns){
  var o=$('#v2Sheet');if(o)o.remove();var d=el('dialog','vdlg v2sheet');d.id='v2Sheet';d.setAttribute('aria-labelledby','v2SheetT');
  var h=el('h3',null,title);h.id='v2SheetT';d.append(h);d.append(typeof text==='string'?el('p',null,text):text);
  btns.forEach(function(x,i){var k=el('button',i?'v2sub':'btn pri',x[0]);k.type='button';k.onclick=function(){d.close();d.remove();if(x[1])x[1]()};d.append(k)});
  document.body.append(d);d.showModal();return d}
 function login(p){
  if(window.TGV2.demo.on){$('#onbStart').click();return}
  var A=window.TGAUTH;
  if(!A||!A.ready()){sheet('로그인은 준비 중이야','아직 서버를 연결하지 않았어. 지금 시작하면 기록은 이 폰에만 저장돼. 나중에 로그인하면 그대로 이어져',[['로그인 없이 시작하기',function(){$('#onbStart').click()}],['닫기']]);return}
  var go=function(){A.signIn(p).catch(function(e){sheet('로그인을 시작하지 못했어',e&&e.reason==='offline'?'인터넷 연결을 확인하고 다시 눌러 줘':'잠시 뒤에 다시 눌러 줘',[['닫기']])})};
  if(A.terms.accepted()){go();return}
  var t=el('p'),a=el('a',null,'이용약관'),b=el('a',null,'개인정보 처리방침');a.href='terms.html';b.href='privacy.html';a.target=b.target='_blank';a.rel=b.rel='noopener';
  t.append('만 14세 이상이고 ',a,'과 ',b,'에 동의하면 계속할 수 있어');
  sheet('처음이면 확인해 줘',t,[['동의하고 계속하기',function(){A.terms.accept();go()}],['닫기']]);
 }
 /* 서버가 연결된 뒤: 로그인하고 돌아왔는데 가입 정보가 없으면 바로 가입 장으로 */
 function signup(){
  var A=window.TGAUTH,root=$('#onboarding');if(!A||!A.ready()||!root||root.hidden)return;
  A.user().then(function(u){var on=!!(u&&!u.guest);root.classList.toggle('in',on);if(!on||$('#levelDlg').open||!A.terms.accepted())return;
   /* 전에 이름까지 지은 사람이 다른 폰에서 로그인하면 바로 홈으로. 기록은 동기화가 가져온다 (R-160) */
   var next=function(){if(root.hidden||$('#levelDlg').open)return;obGo(3);$('#onbStart').click()},P=window.TGAPI&&window.TGAPI.ready()&&window.TGAPI.profile.get();
   if(!P){next();return}
   P.then(function(r){var n=r&&r.nickname||'';if(!/[A-Za-z]/.test(n)){next();return}if(root.hidden)return;window.TGV2.setName(n);window.TGV2.onbDone()},next)});
 }
 /* 가입 장 맨 위의 이름 칸. 온보딩에서 열었을 때만 */
 /* 이름 칸은 영어만: 글자, 띄어쓰기, ' - . 한글 자판은 글자를 다 만든 뒤에 거른다 */
 function enName(v){return v.replace(/[^A-Za-z '.-]/g,'').replace(/^\s+/,'').slice(0,20)}
 function enOnly(i,cb){var run=function(){var v=enName(i.value),bad=v!==i.value.replace(/^\s+/,'');if(v!==i.value)i.value=v;if(cb)cb(bad)};
  i.autocapitalize='words';i.lang='en';i.spellcheck=false;i.addEventListener('input',function(e){if(!e.isComposing)run()});i.addEventListener('compositionend',function(){setTimeout(run,0)});i.addEventListener('blur',run)}
 function nameField(){
  var d=$('#levelDlg'),root=$('#onboarding');if(!d||!d.open)return;var first=!root.hidden,f=$('.v2name');
  if(!f){f=el('div','lvsec v2name');var l=el('label','lvq','토키의 영어 이름'),i=el('input');i.id='v2Name';i.type='text';i.maxLength=20;i.placeholder='예: Jamie';i.autocomplete='nickname';l.htmlFor='v2Name';f.append(l,i);$('#levelLead').after(f);
   ['#lvSave','#lvSkip'].forEach(function(q){$(q).addEventListener('click',function(e){if(f.hidden)return;i.value=enName(i.value);if(!i.value.trim()){e.stopImmediatePropagation();say('영어 이름을 적어 줘');i.focus();return}window.TGV2.setName(i.value)},true)});
   var hint=el('p','v2nh');hint.setAttribute('role','status');f.append(hint);function say(t){hint.textContent=t}
   i.enterKeyHint='go';i.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&!f.hidden){e.preventDefault();$('#lvSave').click()}});
   enOnly(i,function(bad){say(bad?'영어로만 적을 수 있어':'');var b=$('.v2hb');if(b)b.textContent="Hi, I'm "+(i.value.trim()||'...')})}
  f.hidden=!first;$('#levelT').textContent=first?'너의 토키야':'내 스피킹 레벨 · 목표';
  /* 처음에는 이름만 묻는다. 실력·목표는 기본값(중급)으로 두고 마이 → 설정에서 바꾼다 */
  d.classList.toggle('hello',first);if(first){$('#levelLead').textContent='';$('#levelLead').append(el('span',null,'영어로 말하는 또 다른 너야.'),el('span',null,'영어 이름을 지어 줘'));$('#lvSave').textContent='이 이름으로 시작하기';
   if(!$('.v2hi')){var hi=new Image();hi.src='assets/v2/head1.webp';hi.alt='';hi.className='v2hi';d.append(el('span','v2hb',"Hi, I'm ..."),hi)}}
  if(first){var n=window.TGV2.getName();$('#v2Name').value=n==='나'?'':n}
 }
 function obA(p,r){p.style.setProperty('--r',r.toFixed(3))}
 function obGo(n){obN=Math.max(0,Math.min(4,n));obP.forEach(function(p,i){obA(p,i<obN?1:0);p.inert=i!==obN;p.classList.toggle('on',i===obN)})}
 function obStart(){var b=$('.ob');if(!b)return;b.classList.add('drag');obGo(0);void b.offsetWidth;b.classList.remove('drag');obP[0].classList.remove('hint');void obP[0].offsetWidth;obP[0].classList.add('hint')}

/* ===== 홈 스터디: 평소엔 한 줄, 누르면 우표. 혼자~5인 ===== */
 var sqOpen=false,sqSig='';
 var IC={ck:'<svg viewBox="0 0 24 24"><path d="M5.500 12.500l4.200 4.200L18.500 7.800" fill="none" stroke="#C4F075" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mic:'<svg viewBox="0 0 24 24"><rect x="8.500" y="3" width="7" height="11.500" rx="3.500" fill="#111827"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" fill="none" stroke="#111827" stroke-width="2.4" stroke-linecap="round"/></svg>',
  moon:'<svg viewBox="0 0 24 24"><path d="M19 14.500A8 8 0 1 1 9.800 4.800a6.400 6.400 0 0 0 9.200 9.700Z" fill="#F4E04D" stroke="#111827" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  cal:'<svg viewBox="0 0 24 24"><rect x="3.500" y="5" width="17" height="15" rx="3" fill="#FFFDF6" stroke="#111827" stroke-width="1.8"/><path d="M3.500 9.800h17M8 3v4M16 3v4" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/><path d="M12 12v5M9.500 14.500h5" stroke="#111827" stroke-width="2" stroke-linecap="round"/></svg>',
  calok:'<svg viewBox="0 0 24 24"><rect x="3.500" y="5" width="17" height="15" rx="3" fill="#FFFDF6" stroke="#111827" stroke-width="1.8"/><path d="M3.500 9.800h17M8 3v4M16 3v4" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/><path d="M9 14.600l2.200 2.200 4-4.200" fill="none" stroke="#111827" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chev:'<svg viewBox="0 0 24 24"><path d="M6 9.500l6 6 6-6" fill="none" stroke="#111827" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fl:'<svg viewBox="0 0 24 24"><use href="#tgi-flame"/></svg>',
  sh:'<svg viewBox="0 0 24 24"><path d="M12 2.500 4.500 5.500v6c0 4.600 3.100 8.400 7.500 10 4.400-1.600 7.500-5.400 7.500-10v-6z" fill="#BFE0D3" stroke="#111827" stroke-width="1.800" stroke-linejoin="round"/><path d="m8.600 12.200 2.400 2.400 4.600-4.800" fill="none" stroke="#111827" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
 function icon(k,c){var e=el('span',c);e.innerHTML=IC[k];e.setAttribute('aria-hidden','true');return e}
 function sqState(m){var T=window.TGV2;return T.isSleeper(m)||m.rest?'zz':m.done?'done':m.me?'me':'todo'}
 function sqWord(on,q,M){
  var S=window.TGV2.st,left=q.total-q.n,me=q.me;
  if(!on)return '이번 주는 혼자모드';
  if(me&&me.rest)return '오늘은 쉬는 중';
  if(q.win)return '오늘 다 말했어!';
  if(left===1&&me&&!me.done){var f=M.filter(function(m){return !m.me&&m.done});return M.length===2&&f[0]?f[0].name+(S.jong(f[0].name)?'이':'가')+' 귀 쫑긋 기다려':'다들 귀 쫑긋 기다려'}
  return q.n?left+'명 남았어':'오늘 첫 번째로 말해 볼까?';
 }
 function mem(){
  var T=window.TGV2,box=$('#v2Sq');if(!T||!box)return;
  var S=T.st,on=T.challengeOn(),q=T.questState(),M=on?[q.me].concat(q.all.filter(function(m){return !m.me})).slice(0,5):[q.me],ph=S.chPhase(),rs=S.reserved();
  if(on&&q.meWin&&S.grantQuest())S.toast('다 말했어! 오늘 말한 사람 모두 당근 '+S.bonus+'개');
  var E=T.shop.eq(),sig=JSON.stringify([sqOpen,on,q.n,q.total,M.map(function(m){return[m.id,m.name,m.me?micLv(T.micMine()):0,sqState(m),T.chkSrDone(m),S.nudged(m.id)]}),ph,rs,ph==='matched'&&rs?S.ensureMatch():0,S.weekGoal(),E,T.shop.list().map(function(c){return c.v2?[T.shop.col(c)].concat(T.shop.parts(c).map(function(p){return p.colors?T.shop.col(p):0})):0}),myBg()]);
  if(sig===sqSig)return;sqSig=sig;
  var keep=box.contains(document.activeElement)&&document.activeElement.dataset.k;
  box.textContent='';box.className='v2sq n'+M.length+(sqOpen?' open':'');
  var bar=el('button','sqbar');bar.type='button';bar.dataset.k='bar';bar.setAttribute('aria-expanded',String(sqOpen));bar.setAttribute('aria-controls','v2SqP');
  var ds=el('span','sqds');ds.setAttribute('aria-hidden','true');M.forEach(function(m){ds.append(el('i',sqState(m)))});
  /* 접으면 무슨 칸인지와 숫자만, 펼치면 상황 글과 우표 */
  bar.append(ds,el('b',null,sqOpen?sqWord(on,q,M):on?'이번 주 챌린지':'이번 주 혼자 하기'),el('em',null,on?(sqOpen?'':'오늘 ')+q.n+'/'+q.total+(sqOpen?'':'명'):q.me.done?'오늘 완료':''),icon('chev','sqch'));
  bar.onclick=function(){study()};box.append(bar);
  if(!sqOpen){if(keep)bar.focus({preventScroll:true});return}
  var p=el('div','sqp');p.id='v2SqP';
  var row=el('div','sqsts');M.forEach(function(m){row.append(stamp(m,M.length))});p.append(row);
  if(on){var qs=el('div','sqq'),pg=el('span','sqpg'),f=el('i');f.style.width=(q.total?q.n/q.total*100:0)+'%';pg.append(f);
   qs.append(put(el('span'),q.win?'모두 🥕'+S.bonus+' 받았어':'다 말하면 모두 🥕'+S.bonus),pg);p.append(qs)}
  var tk=el('div','sqtks');tk.append(resBtn(ph,rs));p.append(tk);box.append(p);
  if(keep){var k=box.querySelector('[data-k="'+keep+'"]');if(k)k.focus({preventScroll:true})}
 }
 /* 우표 속 토키는 그림 한 장으로. 눈을 따로 움직이는 겹친 그림은 톱니 테두리 안에서 아이폰 Safari가 몸을 빼먹고 눈만 그렸다 (R-148) */
 function flat(w,zz){var p=w.querySelector('.tky-pair');if(!p)return;var im=new Image();im.src='assets/v2/'+(zz?'full-zz':'full1')+'.webp';im.alt='';im.className='sqbody';im.style.filter=p.style.filter;p.replaceWith(im)}
 function stamp(m,n){
  var T=window.TGV2,S=T.st,s=sqState(m),sr=T.chkSrDone(m),c=el('div','sqs '+s),b=el('button','sqpic');b.type='button';b.dataset.k='p'+m.id;
  var w=el('span','sqin');w.style.setProperty('--c',m.me?myBg():bgOf(m.id));w.innerHTML=m.me?S.me():T.shop.live({});w.style.setProperty('--dl','-'+(hash(m.id)%70)/10+'s'); /* 눈 깜빡이는 때를 사람마다 다르게 */flat(w,s==='zz');w.insertAdjacentHTML('afterbegin',scene(n,m,s));if(n===1)w.append(weekRow());if(n===1)w.append(el('span','sqsay',m.done?'오늘 할 일 끝. 이제 쉬어':'오늘은 나랑 둘이야. 1분이면 돼'));
  b.append(w);b.setAttribute('aria-label',m.name+' · '+(s==='zz'?'쉬는 중':m.done?'오늘 말했어':'아직 안 말했어')+(sr?' · 시리얼로그 보기':m.me?' · 옷 갈아입기':' · 프로필 보기'));
  b.onclick=function(){if(m.me&&!sr)location.hash='#my/shop';else T.openMemberSeeReal(m)};
  c.append(b);
  if(sr){var im=new Image();im.src='assets/v2/seereal.webp';im.alt='';im.className='sqsr';c.append(im)}
  else if(m.me){var pl=el('button','sqpl');pl.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round"/></svg>'; /* 글자 +는 글꼴마다 가운데가 달라서 그림으로 */pl.type='button';pl.dataset.k='sr';pl.setAttribute('aria-label','시리얼로그 올리기');pl.onclick=function(){S.srGo()};c.append(pl)}
  if(s==='todo'){var v=S.nudged(m.id),k=el('button','sqbd kk'+(v?' on':''),v?'찔렀어':'콕');k.type='button';k.dataset.k='k'+m.id;k.setAttribute('aria-label',m.name+'에게 말하러 오라고 콕 찌르기');
   k.onclick=function(){if(S.nudged(m.id)){S.toast('오늘은 이미 '+m.name+S.eul(m.name)+' 콕 찔렀어. 내일 또 찔러 줘');return}S.setNudge(m.id,true);S.toast(m.name+'에게 콕! 말하러 오라고 했어');mem()};c.append(k)}
  else c.append(icon(s==='zz'?'moon':'ck','sqbd '+s)); /* 아직이면 빈 체크 */
  var nm=el('button','sqnm2',m.name);nm.type='button';nm.dataset.k='n'+m.id;nm.setAttribute('aria-label',m.name+' 프로필 보기');var mc=window.TGV2_MIC(m.me?T.micMine():m.days||0,'st');if(mc.nodeType===1)c.append(mc);nm.onclick=function(){S.openMember(m.me?'me':m.id)};c.append(nm);
  return c;
 }
 /* 우표 뒤 풍경: 사람이 적을수록 칸이 넓어서 굴, 언덕, 새싹을 더 그린다 */
 var CL='<path d="M-14 5C-21 5-21-4-13-4-12-12-2-13 1-7 6-12 15-8 14-2 21-2 21 5 14 5Z" fill="#FFFDF6"/>',SP='<path d="M0 0C-1-5-7-7-9-5-7-1-3 0 0 0 1-6 7-9 10-7 8-2 3 0 0 0V5" fill="#5FA94A"/>',
  BR='<path d="M-44 0C-42-34-22-50 0-50S42-34 44 0Z" fill="#A9DD7E"/><path d="M-20 0C-21-20-12-31 0-31S21-20 20 0Z" fill="#5A3A28"/>';
 function gs(x,y,k,p){return '<g transform="translate('+x+' '+y+') scale('+k+')">'+p+'</g>'}
 function scene(n,m,s){
  if(s==='zz')return '';var H=n<3?124:n===3?116:n===4?96:84,g=H*.78,W=n===1?330:n===2?160:n===3?104:n===4?76:60,f=hash(m.id)%2,o='';
  if(n===1)o=gs(26,24,1,CL)+gs(292,97,1,BR)+gs(14,110,.8,SP);
  else if(n===2)o=gs(f?30:128,22,1,CL)+gs(f?130:28,g,.78,BR)+gs(f?22:138,g+14,.9,SP);
  else if(n===3)o=gs(f?20:84,20,.72,CL)+gs(f?88:15,g+13,.8,SP);
  else o=gs(f?14:W-14,16,.5,CL);
  return '<svg class="sqsc" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#111827" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+o+'</g></svg>'}
 /* 이번 주 말한 날만큼 당근 (챌린지 칸 수와 같다) */
 function weekN(){var T=window.TGV2,done=T.doneDays(),n=new Date(),c=0;n.setDate(n.getDate()-((n.getDay()+6)%7));for(var i=0;i<7;i++){if(done.has(T.key(n)))c++;n.setDate(n.getDate()+1)}return c}
 function weekRow(){var c=weekN(),r=el('span','sqwk');r.style.setProperty('--n',window.TGV2.st.weekGoal());for(var i=0;i<window.TGV2.st.weekGoal();i++){var h=el('i');if(i<c){var im=new Image();im.src='assets/calendar/carrot-vivid.png';im.alt='';h.append(im)}r.append(h)}r.setAttribute('aria-label','이번 주 '+c+'일 말했어');return r}
 /* 마이 맨 위: 샵과 같은 기본 배경에 지금 옷 그대로의 토키, 가운데 이름 */
 function yard(n,wal){
  var T=window.TGV2,c=el('section','v2yd'),st=el('button','ydst');st.type='button';st.style.setProperty('--c',myBg());st.setAttribute('aria-label','토키 옷장 열기');
  var t=el('span','ydt');t.innerHTML=T.st.me();st.append(t,put(el('span','ydc'),'🥕 '+wal));
  var nm=el('div','ydn');nm.append(el('b',null,T.getName()||'나'),window.TGV2_MIC(n,'mid'));
  var g=el('button','ydg','옷장 열기');g.type='button';st.onclick=g.onclick=function(){location.hash='#my/shop'};
  c.append(st,nm,g);return c}
 function tk(k,cls,ic,a,b,off,fn){var x=el('button','sqtk '+cls);x.type='button';x.dataset.k=k;x.disabled=!!off;var t=el('span');t.append(el('b',null,a),el('small',null,b));x.append(icon(ic,'sqti'),t);x.onclick=fn;return x}
 function rows(l){var u=el('ul','sqrows');l.forEach(function(x){var i=el('li');i.append(put(el('span'),x[0]),put(el('b'),x[1]));u.append(i)});return u}
 function resBtn(ph,on){
  var S=window.TGV2.st,mt=ph==='matched'&&on?S.ensureMatch():null;
  if(mt&&mt.solo)return tk('res','n','cal','다음 주는 혼자 하기','예약한 사람이 모자랐어',true);
  if(mt)return tk('res','n on','calok','친구가 정해졌어','월요일에 만나',false,function(){var l=mt.members.map(function(id){return(S.memberById(id)||{}).name}).filter(Boolean);sheet('다음 주에 같이 말할 친구',l.join(', '),[['좋아']]).classList.add('sqdlg')});
  if(ph!=='open')return on?tk('res','n on','calok','예약했어','밤 10시에 친구가 정해져',true):tk('res','n','cal','예약 마감','월요일에 다시 열려',true);
  return on?tk('res','n on','calok','예약했어','월요일에 만나',false,function(){resSheet(true)}):tk('res','n','cal','다음 주 같이하기','매일 1분',false,function(){resSheet(false)});
 }
 function resSheet(on){
  var S=window.TGV2.st,w=el('div');w.append(el('p',null,on?'월요일부터 친구들과 같이 말해':'2명에서 5명을 무작위로 묶어 줘'),
   rows([['신청 마감','일요일 밤 8시'],['친구 발표','일요일 밤 10시'],['약속','월~일 매일 1분'],['못 한 날','쉬기권이 있으면 연속이 안 끊겨']]));
  /* 서버가 있으면 약속(Promise)이 온다. 서버에 적힌 뒤에만 예약했다고 말한다 */
  var go=function(v){return function(){Promise.resolve(S.reserve(v)).then(function(ok){if(ok){S.after();mem();S.toast(v?'예약했어! 일요일 밤 10시에 친구가 정해져':'예약을 취소했어. 다음 주는 혼자모드야')}})}};
  sheet(on?'다음 주 예약 끝':'다음 주에 같이 말할래?',w,on?[['좋아'],['예약 취소',go(false)]]:[['예약하기',go(true)],['나중에']]).classList.add('sqdlg');
 }
 function study(f){sqOpen=typeof f==='boolean'?f:!sqOpen;mem()}

 /* 스터디 우표 배경: 사람마다 하나. 나는 처음 한 번 무작위로 받아 st.shop.stampBg에 남는다(나중에 샵에서 파는 배경도 이 칸에 넣는다).
    다른 사람은 서버가 생기기 전까지 id로 정해서 늘 같은 색 */
 var BG={yellow:'#F4E04D',lime:'#C4F075',mint:'#BFE0D3',pink:'#F7A9B3'},BGK=Object.keys(BG);
 function myBg(){return BG[window.TGV2.shop.stamp(BGK)]||BG.yellow}
 function hash(id){var h=0;String(id||'').split('').forEach(function(c){h=(h*31+c.charCodeAt(0))>>>0});return h}
 function bgOf(id){return BG[BGK[hash(id)%4]]}

 function week(){
  var T=window.TGV2,w=$('#v2Week');if(!T||!w)return;
  var n=new Date(),d=new Date(n),done=T.doneDays(),tk=T.todayKey(),c=0,m=0;d.setDate(d.getDate()-((d.getDay()+6)%7));
  w.textContent='';
  var start=T.userStartDay(),sh=T.shieldDays();
  DAYS.forEach(function(x){
   var k=T.key(d),ok=done.has(k),sd=!ok&&sh.indexOf(k)>=0,miss=!ok&&!sd&&k<tk&&k>=start,e=el('i',(ok?'on':'')+(sd?'sd':'')+(miss?'miss':'')+(k===tk?' now':''));
   if(ok||miss){var im=new Image();im.src='assets/calendar/'+(ok?'carrot-vivid':'carrot-ghost')+'.png';im.alt='';e.append(im);if(ok)c++;else m++}
   else e.textContent=x;
   e.title=x+'요일'+(ok?' 말했어':sd?' 쉬기권을 쓴 날':miss?' 못 했어':'');
   w.append(e);d.setDate(d.getDate()+1)});
  w.setAttribute('aria-label','이번 주 '+c+'일 말했어'+(m?', '+m+'일은 못 했어':''));
 }

 /* 카테고리·상태·남은 시간은 오늘의 질문이 보일 때만 질문 아래로 내린다. 지난 날을 볼 때는 원래 자리 */
 function meta(){
  var h=$('#secDay .sdh'),f=$('.v2meta'),box=$('#todayBox'),ask=$('#ask'),qq=$('#qq');if(!h||!f)return;
  var low=box&&!box.hidden&&qq&&!qq.hidden;
  ['#cat','#sdState','#sdLeft'].forEach(function(q){var e=$(q);if(e&&e.parentNode!==(low?f:h))(low?f:h).append(e)});
  $('#secDay').classList.toggle('v2today',!!low);
  var c=$('#cat');if(c)c.style.setProperty('--cat',{'Daily Life':'#F4E04D','Memories':'#F7A9B3','Hobbies & Free Time':'#C4F075','Work & Growth':'#A9CBEA','Values & Opinions':'#CDB9EC','What If':'#FFB98A'}[c.textContent.trim()]||'#BFE0D3');
 }

 var t=0;
 function fitLogo(){var p=$('#prof'),l=p&&p.querySelector('.v2logo'),c=$('#chipStreak');if(!l||!c)return;l.style.removeProperty('width');var a=l.getBoundingClientRect(),b=c.getBoundingClientRect();if(!a.width||!b.width)return;var w=Math.floor(b.left-10-a.left);if(w<a.width)l.style.setProperty('width',Math.max(84,w)+'px','important')} /* 불꽃·당근이 세 자리가 되면 로고를 줄인다 */
 if(window.ResizeObserver){var fo=new ResizeObserver(function(){requestAnimationFrame(fitLogo)});['#chipStreak','#chipCarrot'].forEach(function(q){var e=$(q);if(e)fo.observe(e)})}
 window.addEventListener('resize',fitLogo);[300,1200].forEach(function(ms){setTimeout(fitLogo,ms)});
 function paint(){t=0;try{fitLogo();document.documentElement.style.setProperty('--tokibg',myBg());once();meta();week();mem()}catch(e){console.warn('v2',e)}}
 function soon(){if(!t)t=requestAnimationFrame(paint)}
 window.TGV2_INIT=function(){
  fitInit();window.TGV2.micCard=micCard;window.TGV2.yard=yard;(function(){var h=$('#secHist'),p=$('#secPhoto'),t=$('#pastGot');var x=$('#secExam'),z=$('#secCohort');if(h&&t){t.after(h);var at=h;[p,x,z].forEach(function(e){if(e){at.after(e);at=e}})}var ni=$('#nickIn');if(ni){enOnly(ni,function(bad){if(bad)window.TGV2.st.toast('이름은 영어로만 적을 수 있어')});ni.placeholder='Jamie'}})();window.TGV2.micAward=micAward;
  demo();
  /* 시험 주소: ?debug=1&squad=1~5 */
  var sq=/[?&]debug=1\b/.test(location.search)&&/[?&]squad=([1-5])/.exec(location.search);if(sq&&window.tgDebug)setTimeout(function(){tgDebug.weekMatch(+sq[1]>1);tgDebug.setSquadSize(+sq[1]);study(true)},700);
  paint();cert();
  var ro=new MutationObserver(cert);['#revDur','#revCount'].forEach(function(q){var e=$(q);if(e)ro.observe(e,{childList:true,characterData:true,subtree:true})});
  var o=new MutationObserver(soon),op={childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']};
  ['#fpillTxt','#pBunny','#qtext','#topStreak','#topCarrot','#gcalSum'].forEach(function(q){var e=$(q);if(e)o.observe(e,op)});
  ['#todayBox','#qq'].forEach(function(q){var e=$(q);if(e)o.observe(e,{attributes:true,attributeFilter:['hidden']})});
 };
 /* 코스튬을 새 토키로 다시 그리는 동안의 샵 안내. 가진 코스튬은 st.shop.owned에 그대로 있다 */
 function cosSoon(own){
  var c=el('div','card v2soon'),im=new Image();im.src='assets/v2/full1.webp';im.alt='';
  var t=el('div');t.append(el('b',null,'다음 옷 만드는 중'),el('p',null,'토키 몸에 맞춰 새로 그리고 있어. 다 되면 여기에 걸어 둘게'));
  if(own.length)t.append(el('p','v2own','이미 가진 옷 '+own.length+'벌은 그대로 있어. 그림이 나오면 바로 입을 수 있어'));
  c.append(im,t);return c;
 }

 /* 새 토키 옷: 카드를 누르면 맨 위 내 토키가 바로 입는다. 가진 옷이면 진짜로 입고, 없으면 입어 보기 + 사기 단추.
    토키 위 동그란 색을 누르면 옷 색이 바뀐다. sel = 지금 고른 세트(c)와 단품(p, 없으면 세트) */
 var COL={black:['블랙','#2B2D36'],blue:['파랑','#7FA9D3'],pink:['분홍','#F7A9B3'],white:['화이트','#FFFDF6'],orange:['주황','#FF7A2F'],gray:['회색','#B9BDC4'],navy:['남색','#364B78'],red:['레드','#CF4A4A'],yellow:['노랑','#F7D94C'],beige:['베이지','#E6D3AE'],sky:['하늘색','#A9D3EE'],camel:['카멜','#CF9A62'],choco:['초코','#8A5A3A'],silver:['실버','#E3E7EE'],gold:['골드','#E2B23C'],clear:['투명','linear-gradient(135deg,#fff 0 40%,#BFDCE8 40% 60%,#fff 60%)']},sel=null;
 function setEq(ps){var o={};ps.forEach(function(p){o[p.slot]=p.id});return o}
 function rab(o,cls){var d=el('div',cls);d.innerHTML=window.TGV2.shop.view(o);d.firstChild.setAttribute('aria-hidden','true');return d}
 function has(o,p){return o[p.slot]===p.id}
 function pickCos(c,p){
  var S=window.TGV2.shop,ps=p?[p]:S.parts(c);sel={c:c,p:p||null};
  if(ps.every(S.owns)){S.tryOn({});if(!ps.every(function(x){return has(S.eq(),x)}))p?S.wearPart(p,true):S.wearSet(c,true)}
  else{var o=setEq(ps);if(!p)o.set=c.id;S.tryOn(o)}
  poof();soon();
 }
 /* 펑! 옷을 새로 입을 때만. 색만 바꿀 때는 없다 (은진님 의견) */
 function poof(){
  var h=$('#pBunny'),v=h&&h.querySelector('.rv');if(!v||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var P=[[0,-30,24],[23,-20,22],[31,4,23],[21,27,22],[-4,33,22],[-27,22,22],[-32,-3,23],[-22,-24,22],[0,2,32]],g=function(k,f){return P.map(function(c){return '<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+(c[2]/1.35+k)+'" fill="'+f+'"/>'}).join('')};
  var b=el('span','toki-poof'),C=['#C4F075','#F7A9B3','#FF7A2F','#F4E04D'];b.setAttribute('aria-hidden','true');
  b.innerHTML='<svg viewBox="-60 -60 120 120">'+g(1.6,'#111827')+g(0,'#FFFDF6')+'</svg>';
  for(var i=0;i<8;i++){var e=el('i',i%2?'st':'');e.style.cssText='--a:'+(i*45-70)+'deg;--d:'+(i%2?50:46)+';--s:'+(i%2?13:[10,7,9][i%3])+';--c:'+C[(i>>1)%4];b.append(e)}
  v.classList.add('toki-popped');v.append(b);setTimeout(function(){b.remove();v.classList.remove('toki-popped')},560);
 }
 function cosCard(c){
  var S=window.TGV2.shop,all=S.ownsSet(c),on=!!sel&&sel.c===c,b=el('button','icard v2cc'+(on?' on':''));b.type='button';b.dataset.cos=c.id;
  var ds=el('span','v2dots');(c.colors||[]).forEach(function(k){var i=el('i');i.style.background=COL[k][1];ds.append(i)});
  b.append(rab(setEq(S.parts(c)),'v2ccr'),el('b',null,c.name),ds,put(el('span','v2ccp'),S.parts(c).every(function(p){return has(S.eq(),p)})?'입는 중':all?'가지고 있어':'🥕'+S.payPrice(c)));
  b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',c.name+' 입어 보기');
  b.onclick=function(){pickCos(c);focusTo('[data-cos="'+c.id+'"]');var v=$('#vShop .prev'),t=v.getBoundingClientRect().top;if(t<0||t>innerHeight*.4)window.scrollTo({top:Math.max(0,scrollY+t-12),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  return b;
 }
 /* 배경·유학 탭. 배경은 처음 받은 기본색만 있고 새 배경은 그리는 중, 유학은 나중에 (은진님 계획: 토키 유럽 여행) */
 function pic(bg,name,cls){var c=el('div','sqs '+(cls||'')),b=el('div','sqpic'),w=el('span','sqin');w.style.setProperty('--c',bg);w.innerHTML=window.TGV2.shop.view(window.TGV2.shop.eq());b.append(w);c.append(b,el('b',null,name));return c}
 function shopTab(t,box){
  if(t!=='bg'&&t!=='abroad')return false;
  var k=el('section','v2tab'),g=el('div','v2tg');
  if(t==='bg'){var mine=window.TGV2.shop.stamp(BGK),N={yellow:'노랑',lime:'라임',mint:'민트',pink:'핑크'};
   BGK.slice().sort(function(a,b){return(b===mine)-(a===mine)}).forEach(function(x){var c=pic(BG[x],x===mine?'내 배경':N[x],x===mine?'':'off');if(x===mine)c.append(icon('ck','sqbd done'));g.append(c)});
   k.append(g,el('p',null,'새 배경을 그리고 있어. 곧 여기서 고를 수 있어'))}
  else{[['LONDON','#BFE0D3'],['PARIS','#F7A9B3'],['ROME','#F4E04D']].forEach(function(x){g.append(pic(x[1],x[0]))});g.classList.add('go');
   k.append(el('h3',null,'토키, 유럽으로 유학 갈 준비 중'),g,el('p',null,'짐 싸는 중이야. 떠나는 날 알려 줄게'))}
  box.append(k);return true}
 function focusTo(q){var e=$('#vShop '+q);if(e)e.focus({preventScroll:true})}
 /* renderShop이 부른다. 고른 옷이 있을 때 색, 단품, 사기 단추를 그린다 */
 function shopInfo(info){
  var S=window.TGV2.shop,T=S.trying(),E=S.eq(),old=$('#vShop .v2cd');if(old)old.remove();
  var alive=function(c){return S.parts(c).some(function(p){return has(T,p)||has(E,p)})};
  if(sel&&!alive(sel.c))sel=null;
  if(!sel){var w=S.list().filter(function(c){return c.v2&&S.parts(c).some(function(p){return p.kind==='outfit'&&has(E,p)})})[0];if(w)sel={c:w,p:null}}
  if(!sel)return;
  var c=sel.c,pk=sel.p,ps=S.parts(c),cs=pk&&pk.colors?pk:c,now=S.col(cs),wal=S.wallet(); /* 테 색처럼 따로 고르는 단품을 누르면 그 단품의 색이 나온다 */
  var ds=el('div','v2cd');ds.setAttribute('role','radiogroup');ds.setAttribute('aria-label',cs.name+' 색 고르기');
  if(!(pk&&pk.one))(cs.colors||[]).forEach(function(k){var i=el('button');i.type='button';i.dataset.c=k;i.style.setProperty('--d',COL[k][1]);i.setAttribute('role','radio');i.setAttribute('aria-checked',String(k===now));i.setAttribute('aria-label',COL[k][0]);i.onclick=function(){S.setCol(cs,k);soon();focusTo('[data-c="'+k+'"]')};ds.append(i)});
  if(ds.firstChild)$('#pBunny').prepend(ds); /* 원컬러 옷은 색 동그라미가 없다 */
  info.textContent='';
  var g=el('div','v2cg');(ps.length>1?[null].concat(ps):[]).forEach(function(p,i){ /* 하나뿐이면 고를 단품이 없다 */
   var o=p?S.owns(p):S.ownsSet(c),b=el('button',pk===p?'on':'');b.type='button';b.dataset.p=i;b.setAttribute('aria-pressed',String(pk===p));
   b.append(el('b',null,p?p.kind==='outfit'?p.name.split(' + ')[0].split(' ').pop():p.name.replace('돌돌 감은 ','').replace('오벌 ',''):'세트'),put(el('span'),o?((p?has(E,p):ps.every(function(x){return has(E,x)}))?'입는 중':'내 거'):'🥕'+(p?p.price:S.payPrice(c))));
   b.onclick=function(){pickCos(c,p);focusTo('[data-p="'+i+'"]')};g.append(b)});
  var tgt=pk?[pk]:ps,own=tgt.every(S.owns),on=tgt.every(function(p){return has(E,p)}),pr=pk?pk.price:S.payPrice(c),short=!own&&wal<pr,row=el('div','v2cw');
  var b=el('button','v2cb'+(own&&on?' gh':''));b.type='button';
  put(b,own?(on?'벗기':'입기'):short?'🥕'+(pr-wal)+' 더 모으기':(pk||ps.length<2?'':'세트 ')+'사기 🥕'+pr);b.disabled=short;
  b.onclick=function(){if(own)pk?S.wearPart(pk,!on):S.wearSet(c,!on);else pk?S.buyPart(pk):S.buySet(c);if(!on)poof();soon();focusTo('.v2cb')};
  if(Object.keys(T).length){var r=el('button','v2cb gh','원래대로');r.type='button';r.onclick=function(){sel=null;S.tryOn({});soon()};row.append(r)}
  row.append(b);if(g.firstChild)info.append(g);info.append(row);
 }

 /* 녹음 화면: 질문 아래부터 단추 위까지 남는 만큼 토키를 크게. 음파 자리가 양옆에 남는 폭까지만 */
 function fitToki(){
  var s=$('#session'),f=$('#tFig'),a=$('#sAbove'),b=$('#sBtn');if(!s||s.hidden||!f||!a||!b||!$('#sph').hidden)return;
  var ki=$('#kwIn'),tg=$('#sTarget');if(ki&&!ki._ph){ki._ph=1;var kc=$('#kwChips'),kp=function(){if(kc.children.length<3)$('#kwBox').classList.remove('hinted');ki.placeholder=kc.children.length?'하나 더':'예: 친구, 공원';kc.scrollLeft=9999};kp();new MutationObserver(kp).observe(kc,{childList:true})}
  var q=$('#sq');if(q){var n=q.textContent.length;q.classList.toggle('q2',n>58&&n<=88);q.classList.toggle('q3',n>88)}
  var h=$('#silHint'),rec=s.classList.contains('recording'),top=f.getBoundingClientRect().top,bot=b.getBoundingClientRect().top-10;
  [].forEach.call(a.children,function(c){if(c!==h&&c.offsetHeight)bot=Math.min(bot,c.getBoundingClientRect().top)});
  var pl=parseFloat(getComputedStyle(s).getPropertyValue('--pill'))||76,room=bot-top-pl+2-(rec?($('#kwStrip').hidden&&tg&&!tg.hidden?54:26):9),w=(Math.min(innerWidth,460)-96)/TOKW,rh=Math.max(150,Math.min(room/.879,w/.879,460));
  /* 준비에서 정한 크기를 녹음에서도 그대로 써서 토키가 움직이지 않는다 */
  var k=innerWidth+'x'+innerHeight+!!($('#sTarget')&&!$('#sTarget').hidden);if(!rec)thinkRh={k:k,v:rh};else if(thinkRh.k===k)rh=Math.min(rh,thinkRh.v);
  f.style.setProperty('--rh',Math.floor(rh)+'px','important')}
 var TOKW=.8,fitT=0,thinkRh={};
 function fitSoon(){cancelAnimationFrame(fitT);fitT=requestAnimationFrame(fitToki)}
 /* 써 볼 표현: 준비 때는 키워드 칸 안에, 녹음 때는 제자리에 (R-058) */
 function tgtPlace(){var t=$('#sTarget'),k=$('#kwBox'),p=$('#sTop');if(!t||!k||!p)return;var on=$('#session').classList.contains('thinking')&&!k.hidden;if(on!==(t.parentNode===k)){if(on)k.prepend(t);else p.before(t)}}
 function fitInit(){var s=$('#session');if(!s)return;var tp=new MutationObserver(tgtPlace);tp.observe(s,{attributes:true,attributeFilter:['class','hidden']});tp.observe($('#kwBox'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(fitSoon).observe(s,{attributes:true,attributeFilter:['class','hidden']});
  ['#kwChips','#kwStrip','#kwBox','#extBtn','#sTarget','#sph'].forEach(function(q){var e=$(q);if(e)new MutationObserver(fitSoon).observe(e,{attributes:true,attributeFilter:['class','hidden'],childList:true})});window.addEventListener('resize',fitSoon)}

 /* 토끼귀 마이크: [연속 날, 이름, 배경색]. 연속으로 말해야 받는다(은진님 2027-01-01). 받은 마이크는 연속이 끊겨도 남는다 */
 var MIC=[[7,'동','#F7CBD0'],[30,'은','#A9CBEA'],[100,'금','#BFE0D3'],[200,'에메랄드','#FFD9C2'],[365,'루비','#FFF0CC'],[500,'다이아','#C4F075'],[800,'은하수','#F4E04D'],[1000,'레전드','#CDB9EC']];
 function micLv(n){return n>=2000?Math.floor(n/1000)*1000:MIC.reduce(function(a,m){return n>=m[0]?m[0]:a},0)}
 function micInfo(n){var v=micLv(n),m=MIC.filter(function(x){return x[0]===Math.min(v,1000)})[0];return m&&{v:v,d:m[0],name:m[1]+' 마이크',bg:m[2],star:v>=2000?v/1000:0}}
 function micNext(n){var m=MIC.filter(function(x){return x[0]>n})[0];return m?[m[0],m[1]+' 마이크']:[(Math.floor(n/1000)+1)*1000,'별 '+(Math.floor(n/1000)+1)+'개']}
 function micImg(d,big){var i=new Image();i.src='assets/v2/mic/'+d+(big?'-big':'')+'.svg';i.alt='';i.draggable=false;return i}
 window.TGV2_MICOF=micLv;
 window.TGV2_MIC=function(n,cls){var m=micInfo(n);if(!m)return document.createTextNode('');var s=el('span','v2mc'+(cls?' '+cls:''));s.setAttribute('role','img');s.setAttribute('aria-label',m.name+(m.star?' 별 '+m.star+'개':''));s.append(micImg(m.d));if(m.star)s.append(el('i',null,'★'+m.star));return s};
 function flame(){var x=el('span','v2fl');x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#tgi-flame"/></svg>';return x}
 /* 쉬기권: 처음 2장은 선물, 그 뒤로는 당근으로 산다. 못 한 날에 저절로 쓰인다 (은진님 2027-01-01) */
 function restRow(){
  var R=window.TGV2.rest,n=R.n(),w=R.wallet(),box=el('div','v2rest'),t=el('div'),ic=el('span','v2rmoon'),full=n>=R.max,b=el('button','v2rbuy');
  ic.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#tgi-moon"/></svg>';
  t.append(el('b',null,'쉬기권 '+n+'장'),el('small',null,n?'하루 못 해도 연속은 그대로':'하루 못 하면 1일부터 다시'));
  b.type='button';
  if(full){box.append(ic,t);return box}
  else if(w<R.price){b.append('당근 '+(R.price-w)+'개 더');b.disabled=true}
  else{var i=new Image();i.src='assets/calendar/carrot-vivid.png';i.alt='당근';i.className='hvcarrot';b.append('1장 사기',i,String(R.price));b.onclick=function(){R.buy()}}
  box.append(ic,t,b);return box}
 function micCard(n){
  var k=window.TGV2.streak(),m=micInfo(n),x=micNext(n),left=Math.max(1,x[0]-k.cur),sec=el('section','mysec v2mics'),h=el('div','sech'),chip=el('span');
  chip.append(flame(),k.cur.toLocaleString()+'일 연속');h.append(el('h3',null,'내 마이크'),chip);
  var c=el('div','card v2mcard'),top=el('div','v2mtop'),pic=el('div','v2mpic'+(m?'':' no')),t=el('div','v2mtx');
  pic.style.setProperty('--c',m?m.bg:'#E9E6DC');pic.append(micImg(m?m.d:7,!!m));
  var bar=el('span','v2mbar'),f=el('i');f.style.width=Math.max(k.cur?4:0,Math.min(100,k.cur/x[0]*100))+'%';bar.append(f);
  /* 글은 두 줄만: 무엇까지 며칠, 어떻게 받는지 (은진님 2027-01-01 '멘트수정') */
  var to=x[1]+'까지 '+left.toLocaleString()+'일',b=el('b',null,m?m.name+(m.star?' ★'+m.star:''):to);
  t.append(b,bar,el('small','v2mleft',m?'다음 '+to:'매일 1분, '+x[0]+'일 연속이면 받아'));top.append(pic,t);
  var g=el('div','v2mg');MIC.forEach(function(k){var on=n>=k[0],d=el('div',on?'on':''),w=el('small');d.style.setProperty('--c',k[2]);w.append(flame(),k[0].toLocaleString()+'일');d.append(micImg(k[0]),w);d.setAttribute('role','img');d.setAttribute('aria-label',k[1]+' 마이크, '+k[0]+'일 연속'+(on?', 받았어':', 아직'));g.append(d)});
  c.append(top,g,restRow());sec.append(h,c);return sec}
 /* 저장한 뒤 새 단계를 넘었을 때 딱 한 번. 닫아야 다음 화면으로 간다 */
 function micAward(){
  var T=window.TGV2,n=T.streak().best,m=micInfo(n);if(!m||m.v<=T.mic())return Promise.resolve();
  var ti=m.star?'별 '+m.star+'개 레전드 마이크':m.name;T.setMic(m.v,m.v.toLocaleString()+'일 연속 · '+ti+(m.star?'':'')+' 받았어');
  return new Promise(function(done){
   var d=el('dialog','v2micd');d.id='v2MicDlg';d.style.setProperty('--c',m.bg);d.setAttribute('aria-labelledby','v2MicT');
   var x=micNext(n),h=el('h2',null,ti+(m.star?'':' 받았어'));h.id='v2MicT';var im=micImg(m.d,true),b=el('button','v2mok','좋아');b.type='button';b.onclick=function(){d.close()};
   d.append((function(){var p=el('p','v2mday');p.append(flame(),m.v.toLocaleString()+'일 연속');return p})(),im,h,el('p','v2msub','이제 이름 옆에 붙어. 다음은 '+x[0].toLocaleString()+'일 연속 '+x[1]),b);
   d.addEventListener('close',function(){d.remove();done()});document.body.append(d);d.showModal();b.focus({preventScroll:true})})}

 /* 체험 모드(?demo=1): 친구 넷과 지난 6일 기록을 예시로 채운다. 기록은 이 브라우저의 체험 저장소에만 */
 function demo(){
  var T=window.TGV2,D=T.demo,K='tgdaily-demo-seeded',n=0;if(!D||!D.on||!window.tgDebug)return;
  document.documentElement.classList.add('demo');
  (function go(){if(!D.ready()){if(n++<60)setTimeout(go,150);return}
   var had=false;try{had=!!localStorage.getItem(K)}catch(e){}
   tgDebug.weekMatch(true);tgDebug.setSquadSize(5);
   if(!had){
    D.seed([
     {ago:6,secs:62,q:'What does a perfect ordinary day look like for you?',text:'I usually wake up late on Sunday and drink coffee slowly. Then I clean my room and call my mom. In the evening I plan next week because Monday is always busy for me.',fix:'I usually wake up late on Sundays and take my time with my coffee. Then I clean my room and call my mom. In the evening, I plan the next week because Mondays are always busy for me.',items:[{me:'drink coffee slowly',fix:'take my time with my coffee',ko:'여유롭게 즐긴다는 느낌은 take my time이 자연스러워'}]},
     {ago:5,secs:66,q:"What's something that always makes you smile?",text:'My dog make me laugh yesterday. He saw himself in the mirror and he was so surprised. I took a video and sent it to my friends and everybody loved it.',fix:'My dog made me laugh yesterday. He saw himself in the mirror and got so surprised. I took a video and sent it to my friends, and everybody loved it.',items:[{me:'make me laugh yesterday',fix:'made me laugh yesterday',ko:'어제 일이니까 과거형 made'}]},
     {ago:4,secs:121,q:'How do you relax after a stressful day?',text:'After work I like to walk along the river near my house. I listen to music and I do not look at my phone. It really helps me clear my head and I sleep better after that.',fix:'After work, I like to walk along the river near my house. I listen to music and stay off my phone. It really helps me clear my head, and I sleep better after that.',items:[{me:'do not look at my phone',fix:'stay off my phone',ko:'폰을 멀리한다는 말은 stay off my phone'}]},
     {ago:3,secs:64,q:"What's the best trip you've ever taken?",text:'My best trip was Busan with my friends last summer. We ate a lot of seafood and talked until three in the morning on the beach. I want to go there again this year.',fix:'My best trip was to Busan with my friends last summer. We ate a lot of seafood and talked on the beach until three in the morning. I want to go back this year.',items:[{me:'My best trip was Busan',fix:'My best trip was to Busan',ko:'어디로 간 여행은 trip to'}]},
     {ago:2,secs:61,q:"What do you usually talk about with your friends?",text:'We usually talk about food and weekend plans. When I have a hard time my best friend always listens to me first. Then we make a joke about it and I feel much better.',fix:"We usually talk about food and weekend plans. When I'm having a hard time, my best friend always hears me out first. Then we joke about it, and I feel much better.",items:[{me:'listens to me first',fix:'hears me out first',ko:'끝까지 들어 준다는 말은 hear me out'}]},
     {ago:1,secs:68,q:"What's a small habit that says a lot about who you are?",text:'I make my bed every morning. It only takes one minute but I feel like I already did something good. These days I also drink water before coffee.',fix:"I make my bed every morning. It only takes a minute, but I feel like I've already done something good. These days, I also drink water before coffee.",items:[{me:'I already did something good',fix:"I've already done something good",ko:'already는 have done과 잘 어울려'}]}]);
    try{localStorage.setItem(K,'1')}catch(e){}
    setTimeout(function f(){if(!$('#onboarding').hidden||!$('#session').hidden||document.querySelector('dialog[open]')){setTimeout(f,1200);return}T.st.toast('체험 모드야. 친구들은 예시고, 기록은 이 폰에만 남아')},1500)}
   study(false)})();
 }

 /* 투데이토픽 공유: 저장할 때 고른다. 나누기는 큰 단추, 나만 보기는 작은 단추 */
 var mineOnly={};
 function cz(n){var e=el('span','talkcr'),m=new Image();m.src='assets/calendar/carrot-vivid.png';m.alt='당근 ';m.className='hvcarrot';e.append(m,String(n));return e}
 function shareRow(s){
  var S=window.TGV2.share,box=$('#doneActions'),old=$('#v2Share'),lead=$('#doneStep2 .donelead'),row=$('#doneActions .d2row'),fin=$('#doneFinish');if(old)old.remove();if(!box)return;
  if(row)row.hidden=false;if(fin)fin.hidden=false;if(lead)lead.hidden=false;
  if(!s||!S.can(s))return;
  if(lead)lead.hidden=true;
  var on=S.on(s),w=el('div','v2shr'),b=function(c,t,f){var k=el('button',c,t);k.type='button';k.onclick=f;return k},re=function(){shareRow(s)};w.id='v2Share';
  if(on||mineOnly[s.id]){ /* 골랐으면 한 줄로 접고 쉐도잉·2차 도전이 나온다 */
   var l=el('p','v2shd'),n=on?S.count(s):0;l.append(el('b',null,on?'멤버들과 나눴어':'나만 보게 저장했어'));if(on&&w0===s.id)l.append(' ',cz(1));
   l.append(b('v2shl',on?'나만 보기':'나누기',function(){if(on){S.set(s,false);mineOnly[s.id]=1;w0=''}else if(S.set(s,true))w0=s.id;re()}));w.append(l);
   if(on&&window.TGLIVE&&window.TGLIVE.on())w.append(b('v2shl','멤버 답 보러 가기 ›',function(){S.open(s)}));
   else if(on&&n)w.append(b('v2shl',(/[?&](debug|demo)=1\b/.test(location.search)?"멤버 답변 ":"예시 답 ")+n+"개 보기 ›",function(){S.open(s)}))}
  else{
   var r=el('div','v2sh2r'),go=b('v2sh2 go','나누기',function(){if(S.set(s,true))w0=s.id;re()});if(S.gift(s))go.append(cz(1));
   r.append(b('v2sh2','나만 보기',function(){mineOnly[s.id]=1;re()}),go);
   w.append(el('b',null,'이 답변, 멤버들과 나눌까?'),el('p',null,'글만 보여. 목소리는 나만 들을 수 있어'),r);if(row)row.hidden=true;if(fin)fin.hidden=true}
  box.prepend(w);
 }
 var w0='';
 function shareAsk(s){
  var S=window.TGV2.share,n=0;if(!S.can(s)||S.on(s))return;
  (function go(){if(document.querySelector('dialog[open]')){if(n++<20)setTimeout(go,500);return}
   sheet('멤버들과 나눌까?','글만 보여. 목소리는 나만 들을 수 있어. 언제든 나만 보기로 바꿀 수 있어.',[['멤버들과 나누기',function(){S.set(s,true);S.open(s);window.TGV2.st.toast(S.count(s)&&/[?&](debug|demo)=1\b/.test(location.search)?'나눴어! 멤버 답변이 열렸어':'멤버들과 나눴어')}],['나만 보기',function(){window.TGV2.st.toast('나만 보게 저장했어')}]]).classList.add('v2ask')})();
 }

 /* 내 말 확인: 인증 조건 두 칸 (PR #4 시안). 1분을 채운 녹음에서만 보인다 */
 function cert(){
  var r=$('#review'),a=$('#review .rvaudio');if(!r||!a)return;
  var c=$('.v2cert');if(!c){c=el('div','v2cert');c.append(el('span'),el('span'));a.after(c)}
  var d=($('#revDur').textContent||'').split(':'),sec=(+d[0]||0)*60+(+d[1]||0),w=+$('#revCount').dataset.w||0;
  c.hidden=sec<60;
  [[w>=25,w+'단어','25단어부터'],[sec>=60,$('#revDur').textContent,'1분부터']].forEach(function(x,i){var e=c.children[i];e.className=x[0]?'ok':'';e.textContent='';e.append(el('b',null,(x[0]?'✓ ':'')+x[1]),el('small',null,x[2]))});
 }

 /* ===== 인스타 스토리 카드 (1080×1920): 위는 질문, 아래는 내 답변 전체와 그 옆에 선 내 캐릭터 =====
    캐릭터는 앱의 myRabbit()이 그린 그대로 옮긴다. 코스튬·모자·소품·펫·방석·털 색을 바꾸면 카드도 바뀐다 */
 /* 귀를 뺀 몸 (토키 그림 436x854 기준). redesign.css의 .noears와 같은 모양 */
 var EAR=[[-20,874],[-20,292],[60,292],[104,262],[170,240],[254,240],[320,262],[364,292],[456,292],[456,874]];
 async function charLayers(T){
  var d=document.createElement('div');d.innerHTML=T.myChar();
  var main=d.querySelector('.rv-in img'),src=main?main.getAttribute('src'):'',plain=!main||/talky-a|base\.webp/.test(src);
  if(plain)src='assets/v2/full4.webp';
  var o={noears:!!d.querySelector('.rv.noears'),img:await T.loadImg(src),plain:plain,filter:main&&main.style.filter||'',parts:[],pet:null,seat:null};
  for(var i=0,l=d.querySelectorAll('.rv-part');i<l.length;i++){var e=l[i];try{o.parts.push({img:await T.loadImg(e.getAttribute('src')),x:parseFloat(e.style.left)/100,y:parseFloat(e.style.top)/100,h:parseFloat(e.style.height),r:parseFloat(e.style.getPropertyValue('--r'))||0,mir:e.classList.contains('mir')})}catch(x){}}
  var p=d.querySelector('.rv-e.pet');if(p)o.pet=p.textContent;
  var se=d.querySelector('.rv-seat');if(se)o.seat=se.style.getPropertyValue('--sc')||'#8e6bd6';
  return o;
 }
 function drawChar(x,c,cx,foot,maxW,maxH,noSh){
  var b={l:0,t:0,r:c.img.width,b:c.img.height};
  var iw=b.r-b.l,ih=b.b-b.t,k=Math.min(maxW/iw,maxH/ih),w=iw*k,h=ih*k,L=cx-w/2,Tp;
  /* 거북이처럼 옆으로 나온 소품이 종이 밖으로 잘리면 오른쪽 끝은 두고 조금 줄인다 */
  if(c.parts.some(function(p){return /-prop/.test(p.img.src)})&&L-w*.28<14){var Rr=L+w,f=(Rr-14)/1.28/w;w*=f;h*=f;L=Rr-w}
  Tp=foot-h;
  if(c.seat){x.fillStyle=c.seat;x.strokeStyle='#111827';x.lineWidth=5;x.beginPath();x.ellipse(cx,foot,w*.62,h*.045,0,0,7);x.fill();x.stroke()}
  else if(!noSh){x.fillStyle='rgba(17,24,39,.2)';x.beginPath();x.ellipse(cx,foot-4,w*.42,12,0,0,7);x.fill()}
  x.save();if(c.filter&&'filter' in x)x.filter=c.filter;
  if(c.noears){x.beginPath();EAR.forEach(function(p,i){x[i?'lineTo':'moveTo'](L+p[0]/436*w,Tp+p[1]/854*h)});x.closePath();x.clip()} /* 수건을 쓰면 귀를 가린다 */
  x.drawImage(c.img,b.l,b.t,iw,ih,L,Tp,w,h);x.restore();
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
  var T=window.TGV2,W=1080,H=1920,I='#111827',E='Lexend,Pretendard,-apple-system,system-ui,sans-serif',K='Lexend,Pretendard,sans-serif';
  try{await Promise.all([document.fonts.load('800 60px Lexend'),document.fonts.load('500 30px Lexend'),document.fonts.load('700 30px Lexend'),document.fonts.load('900 34px Pretendard','일연속내이야기')])}catch(e){}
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
  if(n){var tt='🔥 '+n+'일 연속';x.font='900 34px '+K;var tw=x.measureText(tt).width+52;x.fillStyle='#C4F075';T.rrect(x,W-56-tw,104,tw,70,35);x.fill();x.strokeStyle=I;x.lineWidth=4.5;x.stroke();x.fillStyle=I;x.fillText(tt,W-56-tw+26,151)}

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
   var ex=ch0.cx-k*rh2*ar*.5;tail={side:'t',at:ex-k*(R?92:58),w:84,tip:[ex-k*10,bx.y-rh2*.44],bend:[-k*30,-14]};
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

  x.font='900 32px '+K;var lw=x.measureText('내 이야기').width+52,lx=pk.n==='over'&&!R?bx.x+bx.w-44-lw:bx.x+44;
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

 if(window.TGV2){window.TGV2.card=card;window.TGV2.cosSoon=cosSoon;window.TGV2.study=study;window.TGV2.askRes=resSheet;window.TGV2.signup=signup;window.TGV2.sheet=sheet;window.TGV2.shareRow=shareRow;window.TGV2.shareAsk=shareAsk;window.TGV2.cosCard=cosCard;window.TGV2.shopInfo=shopInfo;window.TGV2.shopTab=shopTab;window.TGV2_INIT()}
})();
