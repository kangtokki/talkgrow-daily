/* 토끼굴 원서읽기 방 (설계: docs/redesign-v2/BOOKCLUB.md). 서버를 연결하기 전에는 지어낸 예시로 보인다.
   앱 기록(tgdaily-v1)은 건드리지 않는다. 멤버가 쓴 글은 textContent로만 넣는다 */
(function(){
 var $=function(q){return document.querySelector(q)};
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 function btn(c,x,f){var b=el('button',c,x);b.type='button';b.onclick=f;return b}
 function carrot(alt){var m=new Image();m.src='assets/calendar/carrot-vivid.png';m.alt=alt||'';m.draggable=false;m.className='cbc';return m}
 var T=function(){return window.TGV2.club||{}},WD=['일','월','화','수','목','금','토'],CID='book-club-3';

 /* ===== 날짜: 하루의 경계는 어디서 열든 한국 시간 자정. 'YYYY-MM-DD' 글자를 UTC로만 셈한다 ===== */
 function kst(ts){return new Date(ts+324e5).toISOString().slice(0,10)}
 function add(d,n){return new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10)}
 function wd(d){return new Date(d+'T00:00:00Z').getUTCDay()}
 function diff(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5)}
 function md(d,w){return +d.slice(5,7)+'월 '+(+d.slice(8))+'일'+(w?' ('+WD[wd(d)]+')':'')}
 function sunday(d){return add(d,(7-wd(d))%7)}
 function dateOf(c,n){return add(c.starts_on,Math.floor((n-1)/5)*7+(n-1)%5)}
 function endOf(c){return sunday(dateOf(c,c.days))}
 var fake=null; /* 예시에서 날짜를 바꿔 볼 때만 */
 function now(){return fake?Date.parse(fake+'T13:30:00Z'):Date.now()}
 function today(){return kst(now())}

 /* 오늘이 어디쯤인가: before 시작 전 · day 평일 · rest 주말 · after 끝난 뒤 */
 function where(c,t){
  t=t||today();
  if(t<c.starts_on)return{p:'before',week:1,day:0,left:diff(t,c.starts_on)};
  if(t>endOf(c))return{p:'after',week:Math.ceil(c.days/5),day:c.days};
  var w=Math.floor(diff(c.starts_on,t)/7),i=wd(t),n=w*5+(i>=1&&i<=5?i:5);
  return n>c.days||i===0||i===6?{p:'rest',week:w+1,day:Math.min(n,c.days)}:{p:'day',week:w+1,day:n}}
 /* 완료 / 늦게 완료는 처음 올린 때로만 정한다 (그 주 일요일까지면 완료) */
 function late(c,e){return kst(e.created_at)>sunday(dateOf(c,e.day_no))}

 /* ===== 예시 방: 이름과 문장은 모두 지어낸 것. 책 본문이 아니다 ===== */
 var DAYNOW='2027-01-12',D=null,LSK='tgclub-sample';
 var EX=[
  ['on edge','불안한, 신경이 곤두선','I was on edge all day because I was waiting for my test results.','검사 결과를 기다리느라 하루 종일 불안했어.'],
  ['catch up with','밀린 얘기를 나누다','I caught up with an old coworker over lunch.','점심 먹으면서 옛 동료랑 밀린 얘기를 했어.'],
  ['take it for granted','당연하게 여기다','I took my weekends for granted until I changed jobs.','이직하기 전까지는 주말을 당연하게 여겼어.'],
  ['let go of','놓아주다, 내려놓다','I am trying to let go of small worries before bed.','자기 전에 작은 걱정을 내려놓으려고 해.'],
  ['run into','우연히 마주치다','I ran into my neighbor at the bakery.','빵집에서 이웃을 우연히 만났어.'],
  ['by heart','외워서','I know my order at this cafe by heart.','이 카페에서 내가 시키는 건 외우고 있어.'],
  ['put off','미루다','I put off calling the dentist again.','치과에 전화하는 걸 또 미뤘어.'],
  ['in the long run','길게 보면','Walking to work helps me in the long run.','걸어서 출근하는 게 길게 보면 도움이 돼.']];
 var SE=[
  ['The quiet days were the ones I missed the most.','조용했던 날들이 가장 그리웠다.'],
  ['He listened as if nothing else in the world mattered.','그는 세상에 다른 일은 없는 것처럼 들어 주었다.'],
  ['We kept the window open, even when it rained.','비가 와도 우리는 창문을 열어 두었다.'],
  ['She smiled first, and the room felt warmer.','그녀가 먼저 웃자 방이 따뜻해졌다.']];
 var TH=['요즘 회의 때 듣는 척만 했던 게 떠올랐어. 내일은 핸드폰을 뒤집어 놓고 들어 보려고.','짧은 문장인데 오래 남았어. 부모님께 전화해야겠다고 생각했어.','','바쁘다는 말을 줄이고 싶어졌어.'];
 function sample(){
  var c={id:CID,name:'원서읽기 3기',book:'Tuesdays with Morrie',author:'Mitch Albom',pages:208,starts_on:'2027-01-04',days:20,cap:12,
   notice:'완벽함보다 꾸준함! 평일에 조금씩 읽고, 밀리면 주말에 마무리하면 돼. 영어는 틀려도 괜찮아. 서로의 생각을 존중하면서 끝까지 같이 읽자.',links:[]};
  var plan=[],p=1;for(var n=1;n<=c.days;n++){var k=n<=12?10:11;plan.push({day_no:n,pages:p+'–'+(p+k-1),note:n===7?'셋째 줄까지':''});p+=k}
  var ms=['Haru','Sol','Bomi','Juno','Dana','Theo','Nari'].map(function(x,i){return{id:'m'+(i+1),name:x}});
  var skip={m2:[3],m4:[6,7],m5:[7,12],m6:[2,4,5,8],m7:[7,9,14]},es=[];
  ms.forEach(function(m,i){for(var n=1;n<=c.days;n++){
   var miss=(skip[m.id]||[]).indexOf(n)>=0,a=EX[(i*3+n)%8],s=SE[(i+n)%4],x=[{en:a[0],ko:a[1],ex:a[2],exKo:a[3],memo:''}];
   if((i+n)%3===0){var b=EX[(i*3+n+3)%8];x.push({en:b[0],ko:b[1],ex:i%2?b[2]:'',exKo:i%2?b[3]:'',memo:''})}
   /* 빠진 날은 토요일이나 다음 주에 채운다 */
   var at=dateOf(c,n);if(miss)at=add(at,m.id==='m6'?9:(6-wd(at)));
   es.push({user_id:m.id,day_no:n,pages:plan[n-1].pages,exprs:x,sentence:s[0],sentence_ko:s[1],thought:n%5===0||(i+n)%4===0?TH[(i+n)%4]:'',audio_secs:(i+n)%5?24+(i*7+n*5)%40:0,created_at:Date.parse(at+'T'+['00','03','09','11','12','13','14'][i]+':20:00Z'),claps:(i+n)%4})}});
  /* 나: 첫 주는 다 했고(수요일 것은 늦게), 이번 주는 월요일까지 */
  [1,2,3,4,5,6].forEach(function(n){var a=EX[(n+4)%8],s=SE[(n+1)%4],at=n===3?'2027-01-11':dateOf(c,n);
   es.push({user_id:'me',day_no:n,pages:plan[n-1].pages,exprs:[{en:a[0],ko:a[1],ex:a[2],exKo:a[3],memo:''}],sentence:s[0],sentence_ko:s[1],thought:n===5?TH[1]:'',audio_secs:31,created_at:Date.parse(at+'T12:40:00Z'),claps:2})});
  return{club:c,plan:plan,members:[{id:'me',name:null}].concat(ms),entries:es,sample:true}}
 function data(){if(!D){D=sample();
  /* 예시 방에서 내가 올린 인증은 이 기기에만 남는다 */
  mineSaved().forEach(put)}return D}
 function mineSaved(){try{return JSON.parse(localStorage.getItem(LSK)||'[]')}catch(e){return[]}}
 function put(e){D.entries=D.entries.filter(function(x){return!(x.user_id===e.user_id&&x.day_no===e.day_no)});D.entries.push(e)}
 function nameOf(m){return m.id==='me'?((window.TGV2.getName()||'')==='나'?'':window.TGV2.getName())||'나':m.name}
 /* 아직 오지 않은 때의 예시 글은 숨긴다 */
 function entries(){var t=now();return data().entries.filter(function(e){return e.created_at<=t})}
 function entry(u,n){return entries().find(function(e){return e.user_id===u&&e.day_no===n})}
 function planOf(n){return data().plan.find(function(p){return p.day_no===n})||{pages:'',note:''}}

 /* ===== 방 화면 ===== */
 var room=null,view=1,clapped={};
 function open(){
  if(!room){room=el('section','cbroom');room.id='clubRoom';room.setAttribute('aria-label','원서읽기 방');document.body.append(room)}
  if(data().sample&&!fake&&today()<data().club.starts_on)fake=DAYNOW;
  view=Math.max(1,where(data().club).day);
  room.hidden=false;document.body.style.overflow='hidden';draw();room.scrollTop=0;
  try{history.pushState({club:1},'')}catch(e){}}
 /* 뒤로 가기: 인증 쓰는 화면 → 방 → 피드 */
 function shut(lv){
  if(lv<2&&fm&&!fm.hidden){leaveForm();fm.hidden=true;if(lv===1)draw()}
  if(lv<1&&room&&!room.hidden){stop();room.hidden=true;document.body.style.overflow=''}}
 function close(){var st=history.state&&history.state.club;if(st)history.back();else shut(fm&&!fm.hidden?1:0)}
 addEventListener('popstate',function(e){shut((e.state&&e.state.club)||0)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&room&&!room.hidden&&!document.querySelector('dialog[open]'))close()});
 function stop(){playing=null;if(snd){try{snd.pause()}catch(e){}snd=null}if(T().stop)T().stop()}

 function draw(){
  var y=room.scrollTop,d=data(),c=d.club,w=where(c);room.textContent='';
  var h=el('header','cbh');h.append(btn('cbx','✕',function(){close()}),el('b',null,c.name),el('span','cbtag',d.sample?'예시':''));h.firstChild.setAttribute('aria-label','닫기');if(!d.sample)h.lastChild.hidden=true;
  room.append(h);
  if(d.sample)room.append(when());
  var b=el('div','cbb');room.append(b);
  b.append(top(c,w),weeks(c,w));
  if(w.p==='before')b.append(people());
  else b.append(crew(c,w),friends(c,w));
  b.append(info(c));
  room.scrollTop=y}

 /* 예시에서만: 다른 날에는 어떻게 보이는지 */
 function when(){
  var o=el('div','cbwhen');o.setAttribute('role','group');o.setAttribute('aria-label','예시 날짜');
  [['시작 전','2027-01-02'],['평일','2027-01-12'],['금요일','2027-01-15'],['주말','2027-01-16'],['끝난 뒤','2027-02-01']].forEach(function(x){
   var k=btn('',x[0],function(){stop();fake=x[1];view=Math.max(1,where(data().club).day);draw()});k.setAttribute('aria-pressed',String(fake===x[1]));o.append(k)});
  return o}

 function top(c,w){
  var s=el('section','cbtop'),me=function(n){return entry('me',n)},im=new Image();im.src='assets/v2/guild/book.webp';im.alt='';im.className='cbart';
  s.append(im);var x=el('div','cbt');s.append(x);
  var kick=function(t){x.append(el('p','cbk',t))},big=function(t){x.append(el('h2','cbbig',t))},sub=function(t){x.append(el('p','cbsub',t))};
  if(w.p==='before'){
   kick(c.book);big(md(c.starts_on)+' '+WD[wd(c.starts_on)]+'요일에 만나');
   sub(w.left===1?'내일이야. 책만 옆에 두면 준비 끝!':w.left+'일 남았어. 그때까지 책만 준비해 줘');
   x.append(el('p','cbfirst','첫날은 '+planOf(1).pages+'쪽'));return s}
  if(w.p==='after'){
   var n=myDone();kick(c.book);big(n===c.days?'끝까지 다 읽었어!':'같이 읽어서 좋았어');sub(c.days+'일 중 '+n+'일 읽고 인증했어');return s}
  if(w.p==='rest'){
   var miss=[];for(var i=(w.week-1)*5+1;i<=w.day;i++)if(!me(i))miss.push(i);
   kick('Week '+w.week+' · 주말');
   if(!miss.length){big('이번 주 다 했어');sub('푹 쉬어. '+(w.day<c.days?'월요일은 '+planOf(w.day+1).pages+'쪽부터야':'마지막 주까지 고생했어'));return s}
   big('이번 주 '+miss.length+'개 남았어');sub('일요일까지 하면 돼');
   var r=el('div','cbmiss');miss.forEach(function(n){var k=btn('',null,function(){form(n)});k.append(el('b',null,'Day '+n),el('small',null,planOf(n).pages+'쪽'));r.append(k)});x.append(r);return s}
  var e=me(w.day),p=planOf(w.day);
  kick('Week '+w.week+' · Day '+w.day+' · '+md(dateOf(c,w.day),true));
  if(e){big('오늘 끝!');sub(w.day<c.days?(wd(today())===5?'월요일은 ':'내일은 ')+planOf(w.day+1).pages+'쪽':'마지막 날까지 다 왔어');x.append(btn('cbgo sub','내 인증 고치기',function(){form(w.day)}));return s}
  var g=el('h2','cbbig pg');g.append(el('small',null,'오늘 읽을 곳'),document.createTextNode(p.pages+'쪽'));x.append(g);
  if(p.note)sub(p.note);
  x.append(btn('cbgo','오늘 인증하기',function(){form(w.day)}));
  return s}

 function myDone(){return entries().filter(function(e){return e.user_id==='me'}).length}
 function weeks(c,w){
  var s=el('section','cbs');s.append(head('내 '+Math.ceil(c.days/5)+'주',myDone()+'/'+c.days+'일'));
  var g=el('div','cbgrid');g.append(el('i'));'월화수목금'.split('').forEach(function(x){g.append(el('i',null,x))});
  var t=today();
  for(var n=1;n<=c.days;n++){
   if((n-1)%5===0)g.append(el('i','wk',Math.ceil(n/5)+'주'));
   (function(n){var e=entry('me',n),d=dateOf(c,n),l=e&&late(c,e),k=btn('',null,function(){go(n)});
    k.className=(e?l?'late':'ok':'')+(d===t?' now':'')+(d>t?' yet':'');
    if(e)k.append(carrot(''));else k.append(el('span',null,String(n)));
    k.setAttribute('aria-label','Day '+n+' '+md(d)+' '+(e?l?'늦게 완료':'완료':d>t?'아직 안 온 날':d===t?'오늘':'아직 안 함'));
    k.disabled=d>t||(w.p==='after'&&!e);g.append(k)})(n)}
  s.append(g);
  if(entries().some(function(e){return e.user_id==='me'&&late(c,e)}))s.append(el('p','cbnote','연한 당근은 늦게 완료한 날이야'));
  return s}
 function go(n){if(!entry('me',n)){form(n);return}view=n;draw();var f=room.querySelector('.cbfr');if(f)f.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 function head(a,b){var h=el('div','cbhd');h.append(el('h3',null,a));if(b)h.append(el('span',null,b));return h}

 function crew(c,w){
  var s=el('section','cbs'),f=(w.week-1)*5+1,ms=data().members,t=today(),all=w.p==='day'&&ms.every(function(m){return entry(m.id,w.day)});
  var n=w.p==='day'?ms.filter(function(m){return entry(m.id,w.day)}).length:0;
  s.append(head('이번 주 우리',w.p==='day'?'오늘 '+n+'/'+ms.length+'명':'Week '+w.week));
  if(all)s.append(el('p','cball','오늘 다 같이 읽었어!'));
  var g=el('div','cbcrew');g.append(el('i'));'월화수목금'.split('').forEach(function(x){g.append(el('i',null,x))});
  ms.forEach(function(m){g.append(el('b',m.id==='me'?'me':'',nameOf(m)));
   for(var i=f;i<f+5;i++){var e=i<=c.days&&entry(m.id,i),o=el('span',e?(late(c,e)?'late':'ok'):'');o.setAttribute('role','img');o.setAttribute('aria-label',e?'했어':dateOf(c,i)>t?'':'아직');if(e)o.append(carrot(''));g.append(o)}});
  s.append(g);return s}

 function people(){
  var s=el('section','cbs'),ms=data().members;s.append(head('같이 읽는 사람',ms.length+'명'));
  var l=el('div','cbpp');ms.forEach(function(m){l.append(el('span',m.id==='me'?'me':'',nameOf(m)))});s.append(l);return s}

 function friends(c,w){
  var s=el('section','cbs cbfr'),max=w.day;view=Math.min(Math.max(1,view),max);
  s.append(head('친구들 인증'));
  var n=el('div','cbday'),a=btn('','‹',function(){stop();view--;draw()}),z=btn('','›',function(){stop();view++;draw()});
  a.setAttribute('aria-label','전날');z.setAttribute('aria-label','다음 날');a.disabled=view<=1;z.disabled=view>=max;
  var m=el('div');m.append(el('b',null,'Day '+view),el('small',null,md(dateOf(c,view),true)+' · '+planOf(view).pages+'쪽'));n.append(a,m,z);s.append(n);
  var L=data().members.map(function(m){return[m,entry(m.id,view)]}).filter(function(x){return x[1]});
  /* 내 것 먼저, 그다음 최근에 올린 순서 */
  L.sort(function(p,q){return(q[0].id==='me')-(p[0].id==='me')||q[1].created_at-p[1].created_at});
  if(!L.length)s.append(el('p','cbempty','아직 아무도 안 올렸어. 첫 번째로 남겨 볼래?'));
  L.forEach(function(x){s.append(card(c,x[0],x[1]))});
  return s}

 var playing=null;
 function card(c,m,e){
  var a=el('article','cbcard'),h=el('div','cbch'),me=m.id==='me',id=e.user_id+'-'+e.day_no;
  h.append(el('b',null,nameOf(m)));if(late(c,e))h.append(el('span','cblate','늦게 완료'));
  if(me&&where(c).p!=='after')h.append(btn('cbedit','고치기',function(){form(e.day_no)}));a.append(h);
  e.exprs.forEach(function(x){
   var r=el('div','cbex'),t=el('div');t.append(el('b',null,x.en),el('span',null,x.ko));
   if(x.ex){var q=el('p',null,x.ex);q.lang='en';t.append(q)}if(x.exKo)t.append(el('small',null,x.exKo));if(x.memo)t.append(el('small','memo',x.memo));r.append(t);
   if(!me){var on=T().planted&&T().planted(x.en),k=btn('cbplant',on?'심었어':'심기',function(){if(!T().plant)return;Promise.resolve(T().plant({en:x.en,ko:x.ko,ex:x.ex||'',pos:'',kind:'표현',src:'club'},k)).then(function(){var o=T().planted(x.en);k.textContent=o?'심었어':'심기';k.setAttribute('aria-pressed',String(!!o))})});
    k.setAttribute('aria-pressed',String(!!on));k.setAttribute('aria-label',x.en+' 당근밭에 심기');r.append(k)}
   a.append(r)});
  var s=el('blockquote'),q=el('p',null,e.sentence);q.lang='en';s.append(q,el('small',null,e.sentence_ko));a.append(s);
  if(e.thought){var p=el('p','cbth',e.thought);a.append(p);if(e.thought.length>120){p.classList.add('cut');var mo=btn('cbmore','더 보기',function(){p.classList.remove('cut');mo.remove()});a.append(mo)}}
  var f=el('div','cbcf');
  if(e.audio_secs){var pl=btn('cbplay',null,function(){var on=playing===id;stop();paint();if(on)return;playing=id;paint();play(e,function(){if(playing===id){playing=null;paint()}})});pl.dataset.id=id;
   var sec=Math.round(e.audio_secs);pl.append(el('i'),el('span',null,'녹음 듣기'),el('small',null,Math.floor(sec/60)+':'+('0'+sec%60).slice(-2)));pl.setAttribute('aria-pressed',String(playing===id));f.append(pl)}
  else f.append(el('small','cbno','녹음 없음'));
  var n=(e.claps||0)+(clapped[id]?1:0),cl=btn('cbclap',null,function(){if(me)return;clapped[id]=!clapped[id];var v=(e.claps||0)+(clapped[id]?1:0);cl.lastChild.textContent=v||'';cl.setAttribute('aria-pressed',String(!!clapped[id]))});
  cl.append(el('span','emo','👏'),el('b',null,n||''));cl.setAttribute('aria-label',nameOf(m)+'에게 박수');cl.setAttribute('aria-pressed',String(!!clapped[id]));cl.disabled=me;if(!me||n)f.append(cl);
  a.append(f);return a}
 function paint(){room.querySelectorAll('.cbplay').forEach(function(k){k.setAttribute('aria-pressed',String(k.dataset.id===playing));k.children[1].textContent=k.dataset.id===playing?'멈추기':'녹음 듣기'})}
 /* 예시에는 녹음 파일이 없어서 기기 목소리로 읽어 준다 */
 function play(e,done){if(e.user_id==='me'&&e.blob){getA('e-'+e.day_no).then(function(b){if(b)listen(b,done);else done()});return}if(T().say)T().say(e.exprs.map(function(x){return x.en+'. '+(x.ex||'')}).join(' ')+' '+e.sentence,/^m[246]$/.test(e.user_id)?'m':'f',done);else done()}

 function info(c){
  var s=el('section','cbs cbinfo');s.append(head('공지'));s.append(el('p',null,c.notice));
  var ls=(c.links||[]).filter(function(l){return/^https:\/\//.test(l.url||'')});
  if(ls.length){s.append(head('자료'));ls.forEach(function(l){var a=el('a',null,l.name||l.url);a.href=l.url;a.target='_blank';a.rel='noopener noreferrer';s.append(a)})}
  s.append(head('지난 책'));s.append(el('p',null,'1기 Wonder · 2기 Verity'));
  if(data().sample&&T().leave)s.append(btn('cbleave','토끼굴 나가기',function(){Promise.resolve(T().confirm({title:'토끼굴에서 나갈까?',msg:'언제든 다시 들어올 수 있어.',ok:'나가기'})).then(function(y){if(y){shut(0);T().leave(CID);if(history.state&&history.state.club)history.back()}})}));
  return s}


 /* ===== 녹음 보관: 앱 기록과 다른 저장소(tgclub) ===== */
 var snd=null;
 function idb(mode,fn){return new Promise(function(ok,no){var q=indexedDB.open('tgclub',1);q.onupgradeneeded=function(){q.result.createObjectStore('audio')};q.onerror=function(){no(q.error)};q.onsuccess=function(){var db=q.result,tx=db.transaction('audio',mode),r=fn(tx.objectStore('audio'));tx.oncomplete=function(){ok(r&&r.result);db.close()};tx.onerror=tx.onabort=function(){no(tx.error);db.close()}}})}
 function getA(k){return idb('readonly',function(o){return o.get(k)}).catch(function(){return null})}
 function setA(k,b){return idb('readwrite',function(o){return b?o.put(b,k):o.delete(k)})}
 function listen(b,done){if(snd)try{snd.pause()}catch(e){}var u=URL.createObjectURL(b),a=snd=new Audio(u),end=function(){URL.revokeObjectURL(u);if(snd===a)snd=null;done()};a.onended=end;a.onerror=end;a.play().catch(end)}

 /* ===== 인증 쓰기 ===== */
 var fm=null,F=null,timer=0,LIM={pages:40,en:80,ko:120,ex:400,exKo:400,memo:200,sentence:400,sentence_ko:400,thought:2000};
 var HINT={en:'on edge',ko:'불안한, 신경이 곤두선',ex:'I was on edge all day because I was waiting for my test results.',exKo:'검사 결과를 기다리느라 하루 종일 불안했어.',memo:'헷갈리는 점이나 비슷한 말',sentence:'오늘 읽은 곳에서 마음에 든 문장 하나',sentence_ko:'내가 이해한 뜻',thought:'읽으면서 떠오른 생각을 편하게 적어 줘. 한국어도 좋아'};
 function dk(n){return'tgclub-draft-'+data().club.id+'-'+n}
 function blank(){return{en:'',ko:'',ex:'',exKo:'',memo:''}}
 function form(n){
  var e=entry('me',n),d=null;stop();
  try{d=JSON.parse(localStorage.getItem(dk(n))||'null')}catch(x){}
  var src=d||(e?JSON.parse(JSON.stringify(e)):null)||{};
  F={n:n,edit:!!e,pages:src.pages||planOf(n).pages,exprs:src.exprs&&src.exprs.length?src.exprs:[blank()],sentence:src.sentence||'',sentence_ko:src.sentence_ko||'',thought:src.thought||'',audio_secs:src.audio_secs||0,blob:!!src.blob,fresh:!!src.fresh,dirty:!!d};
  if(!fm){fm=el('section','cbroom cbform');fm.id='clubForm';fm.setAttribute('aria-label','인증하기');fm.addEventListener('paste',onPaste);document.body.append(fm)}
  fm.hidden=false;drawForm();fm.scrollTop=0;
  try{history.pushState({club:2},'')}catch(x){}}
 function save(){clearTimeout(timer);timer=0;if(!F||!F.dirty)return;try{localStorage.setItem(dk(F.n),JSON.stringify({pages:F.pages,exprs:F.exprs,sentence:F.sentence,sentence_ko:F.sentence_ko,thought:F.thought,audio_secs:F.audio_secs,blob:F.blob,fresh:F.fresh}));var t=$('#cbSaved');if(t)t.textContent='이 폰에 저장됨'}catch(e){}}
 function touch(){F.dirty=true;var t=$('#cbSaved');if(t)t.textContent='';if(!timer)timer=setTimeout(save,800)}
 addEventListener('pagehide',save);
 function leaveForm(){save();stop();if(R)endRec()}

 function field(o,k,label,opt,rows){
  var id='cbf'+(++fid),w=el('div','cbf'),l=el('label',null,label);l.htmlFor=id;if(opt)l.append(el('small',null,opt));
  var t=el('textarea');t.id=id;t.rows=rows||1;t.maxLength=LIM[k];t.value=o[k]||'';t.placeholder=HINT[k]||'';
  if(/^(en|ex|sentence)$/.test(k)){t.lang='en';t.autocapitalize=k==='en'?'none':'sentences'}
  t._o=o;t._k=k;
  t.oninput=function(){if(k!=='thought'&&/\n/.test(t.value))t.value=t.value.replace(/\s*\n\s*/g,' ');o[k]=t.value;grow(t);say(w,'');touch()};
  w.append(l,t);return w}
 var fid=0;
 function grow(t){t.style.setProperty('height','auto','important');t.style.setProperty('height',(t.scrollHeight+3)+'px','important')}
 function say(w,x){var m=w.querySelector('.cbmsg');if(!x){if(m)m.remove();w.classList.remove('need');return}if(!m){m=el('p','cbmsg');m.setAttribute('role','alert');w.append(m)}m.textContent=x;w.classList.add('need')}
 function step(t,s){var x=el('section','cbs'),h=head(t,s);x.append(h);return x}

 function drawForm(){
  var y=fm.scrollTop,c=data().club,fri=wd(dateOf(c,F.n))===5;fm.textContent='';
  var h=el('header','cbh');h.append(btn('cbx','✕',function(){close()}),el('b',null,'Day '+F.n+' 인증'),el('i'));h.firstChild.setAttribute('aria-label','닫기');fm.append(h);
  var b=el('div','cbb');fm.append(b);
  b.append(el('p','cbtip','카톡에 쓰던 글이 있으면 통째로 붙여 넣어. 칸에 나눠 줄게'));
  var s=step('읽은 쪽'),p=field(F,'pages','쪽','');p.classList.add('one');s.append(p);b.append(s);
  s=step('새 표현',F.exprs.length+'/5');
  F.exprs.forEach(function(x,i){
   var g=el('div','cbxp');if(i){var hd=el('div','cbxh');hd.append(el('b',null,'표현 '+(i+1)),btn('cbedit','빼기',function(){F.exprs.splice(i,1);touch();drawForm()}));g.append(hd)}
   g.append(field(x,'en','표현'),field(x,'ko','뜻'),field(x,'ex','내 예문',i?'안 써도 돼':''),field(x,'exKo','예문 뜻',i?'안 써도 돼':''));
   if(x.memo||x._m)g.append(field(x,'memo','메모','안 써도 돼'));else g.append(btn('cbmore','메모 더하기',function(){x._m=1;drawForm();foc(x,'memo')}));
   s.append(g)});
  if(F.exprs.length<5)s.append(btn('cbadd','+ 표현 더하기',function(){var n=blank();F.exprs.push(n);touch();drawForm();foc(n,'en')}));
  b.append(s);
  s=step('오늘의 문장');s.append(field(F,'sentence','책에서 고른 문장','',2),field(F,'sentence_ko','뜻'));b.append(s);
  s=step('한 줄 생각',fri?'금요일엔 꼭':'안 써도 돼');s.append(field(F,'thought','오늘의 생각','',3));s.lastChild.firstChild.className='vh';b.append(s);
  s=step('녹음','최대 3분');s.id='cbRecS';b.append(s);drawRec();
  b.append(el('p','cbtip','틀려도 괜찮아. 나중에 고칠 수 있어'));
  var f=el('footer','cbfoot'),m=el('small');m.id='cbSaved';m.setAttribute('aria-live','polite');var go=btn('cbgo',F.edit?'고쳐서 올리기':'인증 올리기',submit);go.id='cbSend';f.append(m,go);fm.append(f);
  fm.querySelectorAll('textarea').forEach(grow);fm.scrollTop=y}
 function foc(o,k){var t=[].find.call(fm.querySelectorAll('textarea'),function(t){return t._o===o&&t._k===k});if(t){t.focus({preventScroll:true});t.closest('.cbf').scrollIntoView({block:'center'})}return t}

 /* 카톡 글 나누기: 📖 📝 ✍️ 💭 를 보고 칸에 넣는다 */
 function split(txt){
  var o={exprs:[]},ps=String(txt).replace(/\r/g,'').split(/(📖|📝|✍️?|💭|🎙️?)/u),ko=/[가-힣]/;
  var strip=function(l){return l.replace(/^[\s\-•·*]*(?:\d+[.)]\s*)?/,'').replace(/^(?:새 ?표현|표현|오늘의 ?문장|문장|한 ?줄 ?생각|오늘의 ?생각|생각|예문|해석|뜻|읽은 ?(?:쪽|분량|곳)|오늘의? ?분량|분량)\s*(?:\d+\s*)?[:：]?\s*/,'').trim()};
  for(var i=1;i<ps.length;i+=2){
   var k=ps[i],raw=ps[i+1]||'',L=raw.split('\n').map(strip).filter(Boolean);
   if(k==='📖'){var m=/(\d+)\s*[-–—~]\s*(\d+)/.exec(raw);if(m)o.pages=m[1]+'–'+m[2];else if(L[0])o.pages=L[0].slice(0,LIM.pages)}
   else if(k==='📝'){var x=null;L.forEach(function(l){
     var z=/^([^가-힣]*?[A-Za-z][^가-힣]*?)\s*(?:[:：=\-–—]\s*|\(\s*|\s)(?=[^A-Za-z]*[가-힣])(.+?)\)?$/.exec(l);
     /* 영어와 한국어가 한 줄이면 '표현 : 뜻'. 예문까지 다 찬 뒤이거나 뜻이 찬 뒤면 새 표현 */
     if(z&&(!x||x.ko)&&z[1].length<=LIM.en){x=blank();x.en=z[1].trim();x.ko=z[2].trim();o.exprs.push(x);return}
     if(!ko.test(l)){if(!x||(x.ex&&x.exKo)){x=blank();x.en=l;o.exprs.push(x)}else if(!x.ex)x.ex=l;else x.ex+=' '+l;return}
     if(!x)return;if(!x.ko)x.ko=l;else if(x.ex&&!x.exKo)x.exKo=l;else x.memo=(x.memo?x.memo+' ':'')+l})}
   else if(k[0]==='✍'){L.forEach(function(l){var q=ko.test(l)?'sentence_ko':'sentence';o[q]=o[q]?o[q]+' '+l:l})}
   else if(k==='💭')o.thought=raw.split('\n').map(function(l,i){return i?l:strip(l)}).join('\n').trim()}
  o.exprs=o.exprs.slice(0,5);o.exprs.forEach(function(x){Object.keys(x).forEach(function(k){x[k]=x[k].slice(0,LIM[k])})});
  ['sentence','sentence_ko','thought'].forEach(function(k){if(o[k])o[k]=o[k].slice(0,LIM[k])});
  return o}
 function onPaste(ev){
  var t=(ev.clipboardData||{getData:function(){return''}}).getData('text');if((t.match(/📖|📝|✍|💭/gu)||[]).length<2)return;
  ev.preventDefault();var o=split(t),was=JSON.stringify(F);
  if(o.pages)F.pages=o.pages;if(o.exprs.length)F.exprs=o.exprs;['sentence','sentence_ko','thought'].forEach(function(k){if(o[k])F[k]=o[k]});
  touch();drawForm();T().toast('칸에 나눠 넣었어. 한번 훑어봐 줘',5000,{label:'되돌리기',ms:5000,fn:function(){F=JSON.parse(was);touch();drawForm()}})}

 /* ===== 녹음: 방금 쓴 글을 크게 보고 읽는다 ===== */
 var R=null,MAX=180;
 function mmss(s){s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
 function drawRec(){
  var s=$('#cbRecS');if(!s)return;while(s.children.length>1)s.lastChild.remove();
  if(F.audio_secs){var r=el('div','cbrow'),p=btn('cbplay',null,function(){if(playing==='draft'){stop();lab();return}stop();playing='draft';lab();var end=function(){if(playing==='draft'){playing=null;lab()}};
    if(!F.blob){play({user_id:'me',exprs:F.exprs,sentence:F.sentence},end);return}
    getA((F.fresh?'d-':'e-')+F.n).then(function(b){if(playing!=='draft')return;if(b)listen(b,end);else end()})}),lab=function(){p.setAttribute('aria-pressed',String(playing==='draft'));p.children[1].textContent=playing==='draft'?'멈추기':'다시 듣기'};
   p.append(el('i'),el('span',null,'다시 듣기'),el('small',null,mmss(F.audio_secs)));r.append(p,btn('cbedit','다시 녹음',openRec));s.append(r)}
  else{s.append(el('p','cbnote','표현과 문장을 소리 내어 읽어 줘. 마이크가 안 되면 글만 올려도 돼'),btn('cbadd','녹음하기',openRec))}}
 function lines(){var L=[];F.exprs.forEach(function(x){if(x.en.trim())L.push(['b',x.en]);if(x.ex.trim())L.push(['p',x.ex])});if(F.sentence.trim())L.push(['p',F.sentence]);if(wd(dateOf(data().club,F.n))===5&&F.thought.trim())L.push(['p',F.thought]);return L}
 function openRec(){
  stop();var L=lines();if(!L.length){var t=foc(F.exprs[0],'en');say(t.closest('.cbf'),'읽을 표현을 먼저 적어 줘');return}
  T().getMic().then(function(st){
   if(R||fm.hidden)return;
   var ty=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(function(t){return MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t)}),m;
   try{m=new MediaRecorder(st,Object.assign(ty?{mimeType:ty}:{},{audioBitsPerSecond:32000}))}catch(e){m=new MediaRecorder(st)}
   var v=el('div','cbread'),tx=el('div','cbtx'),tm=el('b','cbtm','0:00'),ft=el('div','cbrf');
   L.forEach(function(l){var e=el(l[0],null,l[1]);e.lang='en';tx.append(e)});
   var bar=el('i','cbbar');ft.append(bar,tm,btn('cbgo','다 읽었어',function(){endRec()}));v.append(el('p','cbk','천천히 소리 내어 읽어 줘'),tx,ft);fm.append(v);fm.classList.add('rec');
   R={m:m,ch:[],t0:performance.now(),v:v};m.ondataavailable=function(e){if(e.data&&e.data.size)R&&R.ch.push(e.data)};
   m.start(1000);R.iv=setInterval(function(){var s=(performance.now()-R.t0)/1000;tm.textContent=mmss(s);bar.style.setProperty('--p',Math.min(100,s/MAX*100)+'%');if(s>=MAX)endRec()},250);
   v.querySelector('.cbgo').focus({preventScroll:true})
  }).catch(function(e){T().micErr(e,openRec)})}
 function endRec(){
  var r=R;if(!r||r.end)return;r.end=true;clearInterval(r.iv);var n=F.n,f=F,secs=Math.min(MAX,(performance.now()-r.t0)/1000);
  r.m.onstop=function(){var b=new Blob(r.ch,{type:r.m.mimeType||'audio/webm'});R=null;r.v.remove();fm.classList.remove('rec');T().releaseMic();
   if(secs<1||!b.size){T().toast('녹음이 너무 짧아. 다시 해 볼까?');return}
   setA('d-'+n,b).then(function(){f.audio_secs=Math.round(secs);f.blob=true;f.fresh=true;f.dirty=true;var cur=F;F=f;save();F=cur;if(cur===f&&!fm.hidden){drawRec();$('#cbRecS').scrollIntoView({block:'center'})}},function(){T().toast('녹음을 저장하지 못했어. 폰에 남은 공간을 봐 줘',4000)})};
  try{r.m.stop()}catch(e){r.m.onstop()}}
 document.addEventListener('visibilitychange',function(){if(document.hidden){save();if(R)endRec()}});

 /* 꼭 써야 하는 칸이 비었으면 그 칸으로 간다 */
 function missing(){
  var q=[[F,'pages','읽은 쪽을 적어 줘']],used=F.exprs.filter(function(x,i){return!i||['en','ko','ex','exKo','memo'].some(function(k){return x[k].trim()})});
  used.forEach(function(x,i){q.push([x,'en','표현을 적어 줘'],[x,'ko','뜻을 적어 줘']);if(!i)q.push([x,'ex','이 표현으로 내 문장을 만들어 봐. 틀려도 괜찮아'],[x,'exKo','예문 뜻을 적어 줘'])});
  q.push([F,'sentence','마음에 든 문장을 하나 적어 줘'],[F,'sentence_ko','문장 뜻을 적어 줘']);
  if(wd(dateOf(data().club,F.n))===5)q.push([F,'thought','금요일엔 생각을 한 줄이라도 남겨 줘']);
  return q.find(function(x){return!String(x[0][x[1]]).trim()})}
 var busy=false;
 function submit(){
  if(busy)return;var m=missing();if(m){var t=foc(m[0],m[1]);if(t)say(t.closest('.cbf'),m[2]);return}
  var tr=function(s){return String(s||'').trim()},old=entry('me',F.n),f=F;
  var e={user_id:'me',day_no:F.n,pages:tr(F.pages),exprs:F.exprs.map(function(x){return{en:tr(x.en),ko:tr(x.ko),ex:tr(x.ex),exKo:tr(x.exKo),memo:tr(x.memo)}}).filter(function(x){return x.en}),sentence:tr(F.sentence),sentence_ko:tr(F.sentence_ko),thought:tr(F.thought),audio_secs:F.audio_secs,blob:F.blob,created_at:old?old.created_at:now(),claps:old?old.claps:0};
  save();busy=true;var k=$('#cbSend');k.disabled=true;k.textContent='올리는 중…';
  send(e,f).then(function(){busy=false;try{localStorage.removeItem(dk(f.n))}catch(x){}f.dirty=false;setA('d-'+f.n,null).catch(function(){});view=f.n;if(old){T().toast('고쳤어');close()}else yay(f.n)},
   function(){busy=false;f.dirty=true;save();k.disabled=false;k.textContent='다시 올리기';var s=$('#cbSaved');if(s)s.textContent='못 올렸어. 글과 녹음은 이 폰에 그대로 있어'})}
 /* 서버가 생기면 여기만 바꾼다 */
 function send(e,f){
  if(window.TGCLUB._.fail)return Promise.reject(new Error('test'));
  return (f.fresh?getA('d-'+f.n).then(function(b){if(!b)throw new Error('audio');return setA('e-'+f.n,b)}):Promise.resolve()).then(function(){
   var L=mineSaved().filter(function(x){return x.day_no!==e.day_no});L.push(e);localStorage.setItem(LSK,JSON.stringify(L));put(e)})}
 function yay(n){
  var v=el('button','cbyay');v.type='button';v.append(el('span','cbhole'),carrot(''),el('b',null,'Day '+n+' 끝!'),el('small',null,'당근 하나 꽂았어'));fm.append(v);v.focus({preventScroll:true});
  var done=false,go=function(){if(done)return;done=true;v.remove();close()};v.onclick=go;setTimeout(go,1700)}

 window.TGCLUB={id:CID,open:open,close:close,enter:function(joined,join){if(!joined)join();open()},
  /* 시험용 */ _:{where:where,dateOf:dateOf,late:late,sunday:sunday,sample:sample,split:split,fail:false,at:function(d){fake=d;view=Math.max(1,where(data().club).day);if(room&&!room.hidden)draw()}}};
})();
