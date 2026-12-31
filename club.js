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
 function now(){return fake?Date.parse(fake+'T03:00:00Z'):Date.now()}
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
 var DAYNOW='2027-01-12',D=null;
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
 function data(){return D||(D=sample())}
 function nameOf(m){return m.id==='me'?((window.TGV2.getName()||'')==='나'?'':window.TGV2.getName())||'나':m.name}
 /* 아직 오지 않은 때의 예시 글은 숨긴다 */
 function entries(){var t=now();return data().entries.filter(function(e){return e.created_at<=t||(e.user_id==='me'&&e.mine)})}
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
 function close(back){if(!room||room.hidden)return;stop();room.hidden=true;document.body.style.overflow='';if(!back&&history.state&&history.state.club)history.back()}
 addEventListener('popstate',function(){if(room&&!room.hidden)close(true)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&room&&!room.hidden&&!document.querySelector('dialog[open]'))close()});
 function stop(){playing=null;if(T().stop)T().stop()}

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
    k.disabled=d>t;g.append(k)})(n)}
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
  if(me)h.append(btn('cbedit','고치기',function(){form(e.day_no)}));a.append(h);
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
  cl.append(el('span','emo','👏'),el('b',null,n||''));cl.setAttribute('aria-label',nameOf(m)+'에게 박수');cl.setAttribute('aria-pressed',String(!!clapped[id]));cl.disabled=me;f.append(cl);
  a.append(f);return a}
 function paint(){room.querySelectorAll('.cbplay').forEach(function(k){k.setAttribute('aria-pressed',String(k.dataset.id===playing));k.children[1].textContent=k.dataset.id===playing?'멈추기':'녹음 듣기'})}
 /* 예시에는 녹음 파일이 없어서 기기 목소리로 읽어 준다 */
 function play(e,done){if(T().say)T().say(e.exprs.map(function(x){return x.en+'. '+(x.ex||'')}).join(' ')+' '+e.sentence,/^m[246]$/.test(e.user_id)?'m':'f',done);else done()}

 function info(c){
  var s=el('section','cbs cbinfo');s.append(head('공지'));s.append(el('p',null,c.notice));
  var ls=(c.links||[]).filter(function(l){return/^https:\/\//.test(l.url||'')});
  if(ls.length){s.append(head('자료'));ls.forEach(function(l){var a=el('a',null,l.name||l.url);a.href=l.url;a.target='_blank';a.rel='noopener noreferrer';s.append(a)})}
  s.append(head('지난 책'));s.append(el('p',null,'1기 Wonder · 2기 Verity'));
  if(data().sample&&T().leave)s.append(btn('cbleave','토끼굴 나가기',function(){Promise.resolve(T().confirm({title:'토끼굴에서 나갈까?',msg:'언제든 다시 들어올 수 있어.',ok:'나가기'})).then(function(y){if(y){close();T().leave(CID)}})}));
  return s}

 function form(n){if(window.TGCLUB.form)window.TGCLUB.form(n);else T().toast('인증하기는 지금 만드는 중이야. 곧 열려')}

 window.TGCLUB={id:CID,open:open,close:close,enter:function(joined,join){if(!joined)join();open()},
  /* 시험용 */ _:{where:where,dateOf:dateOf,late:late,sunday:sunday,sample:sample,at:function(d){fake=d;view=Math.max(1,where(data().club).day);if(room&&!room.hidden)draw()}}};
})();
