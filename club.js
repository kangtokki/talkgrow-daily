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
 /* 한 칸의 색 (은진님 2027-01-01): ok 평일에 완료 · wknd 주말에 완료 · late 다음 주에 늦게 완료 · miss 지난 날인데 아직 · '' 오늘이거나 안 온 날 */
 var ST={ok:'평일 완료',wknd:'주말 완료',late:'늦게 완료',miss:'아직'};
 function stat(c,n,e){var d=dateOf(c,n);if(!e)return d<today()?'miss':'';if(late(c,e))return'late';return kst(e.created_at)>add(sunday(d),-2)?'wknd':'ok'}
 function legend(){var l=el('div','cblg');['ok','wknd','late','miss'].forEach(function(k){var x=el('span');x.append(el('i',k),document.createTextNode(ST[k]));l.append(x)});return l}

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
  mineSaved().forEach(put);
  try{var o=JSON.parse(localStorage.getItem(LSK+'-room')||'null');if(o){Object.assign(D.club,o.club||{});(o.plan||[]).forEach(setPlan);(o.out||[]).forEach(drop)}}catch(e){}}return D}
 function setPlan(p){D.plan=D.plan.filter(function(x){return x.day_no!==p.day_no}).concat(p).sort(function(a,b){return a.day_no-b.day_no})}
 function drop(id){D.out=(D.out||[]).concat(id);D.members=D.members.filter(function(m){return m.id!==id});D.entries=D.entries.filter(function(e){return e.user_id!==id})}
 /* 방장이 고친 것: 서버가 있으면 서버에, 예시에서는 이 기기에만 */
 function saveRoom(kind,v){if(live())return api().then(function(a){return a[kind](D.club.id,v)});try{var c=D.club;localStorage.setItem(LSK+'-room',JSON.stringify({club:{name:c.name,book:c.book,author:c.author,notice:c.notice,links:c.links},plan:D.plan,out:D.out||[]}));return Promise.resolve()}catch(e){return Promise.reject(e)}}
 /* ===== 서버 (TGAPI.club). 연결하기 전이거나 체험·시험 주소면 예시를 보인다 ===== */
 /* 서버 표는 문장 뜻을 1자 이상으로 받는다. 안 쓴 뜻은 이 표시로 보내고, 읽을 때 빈칸으로 되돌린다 (R-161) */
 var mock=null,NOKO='—';
 function online(){return!!mock||!!(window.TGAPI&&window.TGAPI.club&&window.TGAPI.ready()&&!/[?&](debug|demo)=1/.test(location.search))}
 function live(){return!!(D&&!D.sample)}
 /* 방에 들어가기 전에 내 이름을 서버에 적는다. 안 그러면 출석표에 '멤버'로 보인다 */
 function api(){return mock||!window.TGLIVE?Promise.resolve(mock||window.TGAPI.club):window.TGLIVE.name().catch(function(){}).then(function(){return window.TGAPI.club})}
 function load(){return api().then(function(a){return Promise.all([a.get(null),a.hear?a.hear():false])}).then(function(z){var r=z[0];
  if(!r)return null;
  var me=(r.members.find(function(m){return m.me})||{}).id,id=function(u){return u===me?'me':u};
  clapped={};
  r.entries.forEach(function(e){e.user_id=id(e.user_id);if(e.sentence_ko===NOKO)e.sentence_ko='';e.blob=!!e.audio_path;if(e.clapped){e.claps--;clapped[e.user_id+'-'+e.day_no]=true}});
  D={club:r.club,plan:r.plan,role:r.role,uid:me,hear:z[1]===true,entries:r.entries,members:r.members.map(function(m){return{id:id(m.id),name:m.name,role:m.role}})};return D})}
 function why(e,act){return({auth:act?'로그인이 풀렸어':'로그인하면 볼 수 있어',offline:'인터넷이 끊겼어',too_early:'아직 안 온 날이야',closed:'이번 기수는 끝나서 더 올릴 수 없어',not_member:'이 방의 멤버가 아니야',banned:'지금은 올릴 수 없어',too_big:'녹음이 너무 커. 조금 짧게 다시 녹음해 줘'})[e&&e.reason]||''}
 /* 서버는 받아들여진 뒤에 화면을 바꾸고, 예시는 바꾸고 저장한다 */
 function saveRoom0(k,v,fn){if(live())return saveRoom(k,v).then(fn);fn();return saveRoom()}
 function owner(){return data().sample||data().role==='owner'}
 function mineSaved(){try{return JSON.parse(localStorage.getItem(LSK)||'[]')}catch(e){return[]}}
 function put(e){D.entries=D.entries.filter(function(x){return!(x.user_id===e.user_id&&x.day_no===e.day_no)});D.entries.push(e)}
 function nameOf(m){return m.id==='me'&&!m.name?((window.TGV2.getName()||'')==='나'?'':window.TGV2.getName())||'나':m.name}
 /* 같은 방 녹음 듣기 (R-163). 서버가 켠 뒤에, 그 안내를 보고 한 녹음(r-)만. 예시에서는 앱 목소리로 들려준다 */
 function hearOn(){return!live()||!!D.hear}
 function canHear(e){return e.user_id==='me'||(live()?hearOn()&&/\/r-[^/]+$/.test(e.audio_path||''):true)}
 /* 아직 오지 않은 때의 예시 글은 숨긴다 */
 function entries(){var t=now();return data().entries.filter(function(e){return e.created_at<=t})}
 function entry(u,n){return entries().find(function(e){return e.user_id===u&&e.day_no===n})}
 function planOf(n){return data().plan.find(function(p){return p.day_no===n})||{pages:'',note:''}}

 /* ===== 방 화면 ===== */
 var room=null,view=1,clapped={};
 function open(){
  if(!room){room=el('section','cbroom');room.id='clubRoom';room.setAttribute('aria-label','원서읽기 방');document.body.append(room)}
  room.hidden=false;document.body.style.overflow='hidden';rtab='now';qz=null;vweek=0;
  if(online()){fake=null;if(!live())D=null;fetchRoom()}
  else{if(D&&!D.sample)D=null;if(!fake&&today()<data().club.starts_on)fake=DAYNOW;view=Math.max(1,where(data().club).day);draw()}
  room.scrollTop=0;
  try{if(!(history.state&&history.state.club))history.pushState({club:1},'')}catch(e){}}
 /* 뒤로 가기: 녹음 → 인증 쓰는 화면 → 방 → 피드 */
 function shut(lv){
  if(lv<3&&R)endRec();
  if(lv<2&&fm&&!fm.hidden){leaveForm();fm.hidden=true;if(lv===1)draw()}
  if(lv<2&&ad&&!ad.hidden){ad.hidden=true;if(lv===1)draw()}
  if(lv<1&&room&&!room.hidden){stop();room.hidden=true;document.body.style.overflow='';homeRow()}}
 function close(){var st=history.state&&history.state.club;if(st)history.back();else shut((fm&&!fm.hidden)||(ad&&!ad.hidden)?1:0)}
 /* 쓰다가 앱이 새로 열리면 방문 기록에 옛 표시가 남아, 올린 뒤에도 쓰는 화면이 안 닫혔다. 방이 안 보이는데 남은 표시는 지운다 (R-186) */
 function stale(){try{if(history.state&&history.state.club&&(!room||room.hidden)){var s=Object.assign({},history.state);delete s.club;history.replaceState(s,'')}}catch(e){}}
 stale();
 addEventListener('popstate',function(e){shut((e.state&&e.state.club)||0);stale()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&room&&!room.hidden&&!document.querySelector('dialog[open]'))close()});
 function stop(){playing=null;if(snd){try{snd.pause()}catch(e){}snd=null}if(T().stop)T().stop()}

 /* 서버에서 방을 불러온다. 전에 본 것이 있으면 그대로 두고 뒤에서 바꾼다 */
 function fetchRoom(){
  if(live()){view=Math.max(1,where(D.club).day);draw()}else blankRoom('불러오는 중…');
  load().then(function(d){
   if(room.hidden)return;
   if(!d){D=null;lobby();return}
   if((fm&&!fm.hidden)||(ad&&!ad.hidden))return;
   view=Math.min(Math.max(1,view),Math.max(1,where(d.club).day))||1;if(!fetchRoom.seen){fetchRoom.seen=true;view=Math.max(1,where(d.club).day)}draw()
  },function(e){if(room.hidden)return;if(live()){T().toast(why(e)||'새로 불러오지 못했어');return}if(e&&e.reason==='auth'){lobby();return}blankRoom('방을 못 불러왔어',why(e)||'잠깐 뒤에 다시 해 볼래?',true)})}
 document.addEventListener('visibilitychange',function(){if(!document.hidden&&room&&!room.hidden&&live()&&!(fm&&!fm.hidden)&&!(ad&&!ad.hidden))fetchRoom()});
 function blankRoom(t,x,again){
  room.textContent='';var h=el('header','cbh');h.append(btn('cbx','✕',function(){close()}),el('b',null,'원서읽기'),el('i'));h.firstChild.setAttribute('aria-label','닫기');
  var b=el('div','cbb'),s=el('section','cbtop'),im=new Image();im.src='assets/v2/guild/book.webp';im.alt='';im.className='cbart';var c=el('div','cbt');c.append(el('h2','cbbig',t));if(x)c.append(el('p','cbsub',x));
  if(again)c.append(btn('cbgo','다시 불러오기',fetchRoom));s.append(im,c);b.append(s);room.append(h,b)}

 function draw(){
  var y=room.scrollTop,d=data(),c=d.club,w=where(c);room.textContent='';
  var h=el('header','cbh');var ti=el('b',null,c.name);if(d.sample)ti.append(el('span','cbtag','예시'));h.append(btn('cbx','✕',function(){close()}),ti,owner()?btn('cbx ops','운영',admin):el('i'));h.firstChild.setAttribute('aria-label','닫기');
  room.append(h);
  if(d.sample)room.append(when());
  var b=el('div','cbb');room.append(b);
  if(w.p==='before')b.append(top(c,w),weeks(c,w),people(),info(c));
  else{
   /* 방은 세 장: 오늘(할 일과 친구들 인증) · 우리(출석과 공지) · 표현(단어장과 퀴즈) (R-209) */
   var nv=el('nav','cbtabs cbrt');nv.setAttribute('aria-label','방 메뉴');
   [['now','오늘'],['we','우리'],['exp','표현']].forEach(function(t){var k=btn('',t[1],function(){stop();qz=null;rtab=t[0];draw();room.scrollTop=0});k.setAttribute('aria-pressed',String(rtab===t[0]));nv.append(k)});
   h.after(nv);
   if(rtab==='we')b.append(weeks(c,w),crew(c,w),info(c));
   else if(rtab==='exp')b.append(qz?quiz():words(c));
   else b.append(top(c,w),friends(c,w))}
  room.scrollTop=y}
 var rtab='now',qz=null,vweek=0;

 /* ===== 표현: 같은 방이 올린 표현이 저절로 모이는 단어장과 빈칸 퀴즈 (R-166, 은진님) ===== */
 function vocab(wk){
  var seen={},L=[];entries().filter(function(e){return!wk||Math.ceil(e.day_no/5)===wk}).sort(function(a,b){return b.day_no-a.day_no||a.created_at-b.created_at}).forEach(function(e){
   e.exprs.forEach(function(x){var k=x.en.trim().toLowerCase();if(!k)return;var o=seen[k];if(!o){o=seen[k]={en:x.en.trim(),ko:x.ko,ex:x.ex,exKo:x.exKo,day:e.day_no,who:[]};L.push(o)}
    if(!o.ex&&x.ex){o.ex=x.ex;o.exKo=x.exKo}if(o.who.indexOf(e.user_id)<0)o.who.push(e.user_id)})});return L}
 function plantBtn(x){
  var on=T().planted&&T().planted(x.en),k=btn('cbplant',on?'심었어':'심기',function(){if(!T().plant)return;Promise.resolve(T().plant({en:x.en,ko:x.ko,ex:x.ex||'',pos:'',kind:'표현',src:'club'},k)).then(function(){var o=T().planted(x.en);k.textContent=o?'심었어':'심기';k.setAttribute('aria-pressed',String(!!o))})});
  k.setAttribute('aria-pressed',String(!!on));k.setAttribute('aria-label',x.en+' 당근밭에 심기');return k}
 function words(c){
  var w=el('div'),all=vocab(),s=el('section','cbs'),q=quizOf(all),wk=Math.ceil(Math.max(1,where(c).day)/5);
  s.append(head('우리 단어장',all.length+'개'));
  if(!all.length){s.append(el('p','cbnote','인증을 올리면 표현이 여기에 저절로 모여'));w.append(s);return w}
  if(q.length>=4)s.append(btn('cbgo','빈칸 퀴즈 풀기',function(){startQuiz()}));
  else s.append(el('p','cbnote','예문이 있는 표현이 4개 모이면 빈칸 퀴즈가 열려'));
  w.append(s);
  if(wk>1){var f=el('div','cbwf');f.setAttribute('role','group');f.setAttribute('aria-label','주 고르기');for(var i=0;i<=wk;i++)(function(i){var k=btn('',i?i+'주':'전체',function(){vweek=i;var y=room.scrollTop;draw();room.scrollTop=y});k.setAttribute('aria-pressed',String(vweek===i));f.append(k)})(i);w.append(f)}else vweek=0;
  var day=0,box=null;(vweek?vocab(vweek):all).forEach(function(x){
   if(x.day!==day){day=x.day;box=el('section','cbs cbvoc');box.append(head('Day '+day,md(dateOf(c,day),true)));w.append(box)}
   var o=el('div','cbex'),t=el('div');t.append(el('b',null,x.en),el('span',null,x.ko));if(x.ex){var p=el('p',null,x.ex);p.lang='en';t.append(p)}if(x.exKo)t.append(el('small',null,x.exKo));
   o.append(t,plantBtn(x));box.append(o)});
  if(!box)w.append(el('p','cbempty','이 주에 모인 표현이 아직 없어'));
  return w}
 /* 예문에서 그 표현이 있는 자리. 꼴이 바뀐 동사(run into → ran into)와 it·one's 자리의 다른 말까지 찾고, 못 찾으면 퀴즈에 안 낸다 */
 function spot(x){
  var esc=function(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')},W=x.en.toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[~…]+\s*(?:ing\b)?/g,' ').replace(/’/g,"'").replace(/[^a-z' -]/g,' ').trim().replace(/^be (?=\S)/,'').trim().split(/\s+/).filter(Boolean);if(!x.ex||!W.length)return null;
  var any=/^(?:it|one's|someone|something|somebody|sb|sth|my|your|one|oneself|myself|yourself)$/,tail=W.slice(1).map(function(w){return any.test(w)?"(?:[a-z']+ ){1,2}":esc(w)+' '}).join(''),
   h=W[0],heads=[esc(h),esc(h.slice(0,Math.max(3,h.length-1)))+"[a-z']*"];if(/[^aeiou]y$/.test(h))heads.push(esc(h.slice(0,-1))+'i[a-z]*');if(h==='go')heads.push('(?:went|gone|going|goes)');else if(W.length>1)heads.push(h.charAt(0)+"[a-z']*");
  for(var i=0;i<heads.length;i++){var m=new RegExp('\\b'+(heads[i]+' '+tail).trim()+'\\b','i').exec(x.ex);if(m)return{at:m.index,hit:m[0].trim()}}return null}
 function quizOf(L){return L.filter(function(x){return x.ko.trim()&&spot(x)})}
 function mix(L){L=L.slice();for(var i=L.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=L[i];L[i]=L[j];L[j]=t}return L}
 function startQuiz(){
  var all=quizOf(vocab()),L=mix(all).slice(0,5);if(all.length<4)return;
  qz={i:0,ok:0,bad:[],L:L.map(function(x){return{x:x,c:mix([x].concat(mix(all.filter(function(y){return y!==x&&y.ko!==x.ko})).slice(0,3)))}})};draw();room.scrollTop=0}
 function quiz(){
  var s=el('section','cbs cbqz'),q=qz.L[qz.i];
  if(!q){
   s.append(el('p','cbk','빈칸 퀴즈'),el('h2','cbbig',qz.ok===qz.L.length?'다 맞혔어!':qz.L.length+'개 중 '+qz.ok+'개 맞혔어'));
   if(qz.bad.length){s.append(el('p','cbsub','다시 볼 표현'));qz.bad.forEach(function(x){var o=el('div','cbex'),t=el('div');t.append(el('b',null,x.en),el('span',null,x.ko),el('p',null,x.ex));o.append(t,plantBtn(x));s.append(o)})}
   s.append(btn('cbgo','한 번 더',startQuiz),btn('cbgo sub','단어장 보기',function(){qz=null;draw();room.scrollTop=0}));return s}
  var sp=spot(q.x),p=el('p','cbqs'),gap=el('span','cbgap','\u00a0'),done=false;p.lang='en';gap.setAttribute('aria-label','빈칸');
  p.append(document.createTextNode(q.x.ex.slice(0,sp.at)),gap,document.createTextNode(q.x.ex.slice(sp.at+sp.hit.length)));
  var hd=head('빈칸에 들어갈 말은?',(qz.i+1)+'/'+qz.L.length),bx=el('div','cbqc');s.append(hd,p,el('p','cbsub',q.x.ko));
  q.c.forEach(function(y){var k=btn('',y.en,function(){
    if(done)return;done=true;var good=y===q.x;if(good)qz.ok++;else qz.bad.push(q.x);
    gap.textContent=sp.hit;gap.classList.add('on');[].forEach.call(bx.children,function(z,i){z.disabled=true;if(q.c[i]===q.x)z.className='yes';else if(z===k)z.className='no'});
    msg.textContent=good?'맞았어!':'아쉽다. 답은 '+q.x.en;
    var n=btn('cbgo',qz.i+1<qz.L.length?'다음':'결과 보기',function(){qz.i++;draw();room.scrollTop=0});s.append(n);n.focus({preventScroll:true})});k.lang='en';bx.append(k)});
  var msg=el('p','cbqm');msg.setAttribute('role','status');s.append(bx,msg);return s}
 /* 오늘 카드 아래의 이번 주 다섯 칸. 누르면 그날로 */
 function strip(c,w){
  var g=el('div','cbgrid cbwkc'),f=(w.week-1)*5+1,t=today();
  for(var n=f;n<f+5&&n<=c.days;n++)(function(n){var e=entry('me',n),d=dateOf(c,n),q=stat(c,n,e),k=btn(q+(d===t?' now':'')+(d>t?' yet':''),null,function(){go(n)});
   k.append(e?carrot(''):el('span',null,WD[wd(d)]));k.disabled=d>t;k.setAttribute('aria-label',WD[wd(d)]+'요일 Day '+n+' '+(q==='miss'?'아직 안 함':q?ST[q]:d>t?'아직 안 온 날':'오늘'));g.append(k)})(n);return g}

 /* 예시에서만: 다른 날에는 어떻게 보이는지 */
 function when(){
  var o=el('div','cbwhen');o.setAttribute('role','group');o.setAttribute('aria-label','예시 날짜');
  [['시작 전','2027-01-02'],['평일','2027-01-12'],['금요일','2027-01-15'],['주말','2027-01-16'],['끝난 뒤','2027-02-01']].forEach(function(x){
   var k=btn('',x[0],function(){stop();fake=x[1];view=Math.max(1,where(data().club).day);draw()});k.setAttribute('aria-pressed',String(fake===x[1]));o.append(k)});
  return o}

 /* 밀린 날: 맨 위에 늘 보이고, 누르면 바로 그날 인증하기 (R-164). 주말에는 이번 주 것이 큰 단추로 따로 있다 */
 function owed(w){var L=[],to=w.p==='rest'?(w.week-1)*5:w.p==='day'?w.day-1:0;for(var i=1;i<=to;i++)if(!entry('me',i))L.push(i);return L}
 function dayBtns(L,cls){var r=el('div',cls);L.forEach(function(n){var k=btn('',null,function(){form(n)});k.append(el('b',null,'Day '+n),el('small',null,draft(n)?'이어서 쓰기':planOf(n).pages+'쪽'));r.append(k)});return r}
 function top(c,w){var s=top0(c,w),L=owed(w);if(w.p==='day')s.querySelector('.cbt').append(strip(c,w));if(!L.length)return s;
  var o=el('div','cbowe');o.append(el('p',null,'밀린 날 '+L.length+'개'),dayBtns(L.slice(-6),'cbmiss'));if(L.length>6)o.append(el('small',null,'그 전 날은 아래 칸을 눌러서 채우면 돼'));s.querySelector('.cbt').append(o);return s}
 function top0(c,w){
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
   big('이번 주 '+miss.length+'개 남았어');sub(wd(today())===0?'오늘까지 하면 돼':'일요일까지 하면 돼');
   x.append(dayBtns(miss,'cbmiss'));return s}
  var e=me(w.day),p=planOf(w.day);
  kick('Week '+w.week+' · Day '+w.day+' · '+md(dateOf(c,w.day),true));
  if(e){big('오늘 끝!');sub(w.day<c.days?(wd(today())===5?'월요일은 ':'내일은 ')+planOf(w.day+1).pages+'쪽':'마지막 날까지 다 왔어');x.append(btn('cbgo sub','내 인증 고치기',function(){form(w.day)}));return s}
  var g=el('h2','cbbig pg');g.append(el('small',null,'오늘 읽을 곳'),document.createTextNode(p.pages+'쪽'));x.append(g);
  if(p.note)sub(p.note);
  x.append(btn('cbgo',draft(w.day)?'이어서 쓰기':'오늘 인증하기',function(){form(w.day)}));
  return s}

 function myDone(){return entries().filter(function(e){return e.user_id==='me'}).length}
 function weeks(c,w){
  var s=el('section','cbs');s.append(head('내 '+Math.ceil(c.days/5)+'주',myDone()+'/'+c.days+'일'));
  var g=el('div','cbgrid');g.append(el('i'));'월화수목금'.split('').forEach(function(x){g.append(el('i',null,x))});
  var t=today();
  for(var n=1;n<=c.days;n++){
   if((n-1)%5===0)g.append(el('i','wk',Math.ceil(n/5)+'주'));
   (function(n){var e=entry('me',n),d=dateOf(c,n),q=stat(c,n,e),k=btn('',null,function(){go(n)});
    k.className=q+(d===t?' now':'')+(d>t?' yet':'');
    if(e)k.append(carrot(''));else k.append(el('span',null,String(n)));
    k.setAttribute('aria-label','Day '+n+' '+md(d)+' '+(q==='miss'?'아직 안 함':q?ST[q]:d>t?'아직 안 온 날':'오늘'));
    k.disabled=d>t||(w.p==='after'&&!e);g.append(k)})(n)}
  s.append(g);
  s.append(legend());
  return s}
 function go(n){if(!entry('me',n)){form(n);return}view=n;rtab='now';draw();var f=room.querySelector('.cbfr');if(f)f.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 function head(a,b){var h=el('div','cbhd');h.append(el('h3',null,a));if(b)h.append(el('span',null,b));return h}

 function crew(c,w){
  var s=el('section','cbs'),f=(w.week-1)*5+1,ms=data().members,t=today(),all=w.p==='day'&&ms.every(function(m){return entry(m.id,w.day)});
  var n=w.p==='day'?ms.filter(function(m){return entry(m.id,w.day)}).length:0;
  s.append(head('이번 주 우리',w.p==='day'?'오늘 '+n+'/'+ms.length+'명':'Week '+w.week));
  if(all)s.append(el('p','cball','오늘 다 같이 읽었어!'));
  var g=el('div','cbcrew');g.append(el('i'));'월화수목금'.split('').forEach(function(x){g.append(el('i',null,x))});
  ms.forEach(function(m){g.append(el('b',m.id==='me'?'me':'',nameOf(m)));
   for(var i=f;i<f+5;i++){var e=i<=c.days&&entry(m.id,i),q=i<=c.days?stat(c,i,e):'',o=el('span',q+(dateOf(c,i)===t?' now':''));o.setAttribute('role','img');o.setAttribute('aria-label',q?ST[q]:dateOf(c,i)>t?'안 온 날':'오늘 아직');if(e)o.append(carrot(''));g.append(o)}});
  s.append(g);return s}

 function people(){
  var s=el('section','cbs'),ms=data().members;s.append(head('같이 읽는 사람',ms.length+'명'));
  var l=el('div','cbpp');ms.forEach(function(m){l.append(el('span',m.id==='me'?'me':'',nameOf(m)))});s.append(l);return s}

 function friends(c,w){
  var s=el('section','cbs cbfr'),max=w.day;view=Math.min(Math.max(1,view),max);
  s.append(head('친구들 인증',data().members.filter(function(m){return entry(m.id,view)}).length+'/'+data().members.length+'명'));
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
  h.append(el('b',null,nameOf(m)));var q0=stat(c,e.day_no,e);if(q0!=='ok')h.append(el('span','cblate '+q0,ST[q0]));
  if(me&&where(c).p!=='after')h.append(btn('cbedit','고치기',function(){form(e.day_no)}));a.append(h);
  e.exprs.forEach(function(x){
   var r=el('div','cbex'),t=el('div');t.append(el('b',null,x.en),el('span',null,x.ko));
   if(x.ex){var q=el('p',null,x.ex);q.lang='en';t.append(q)}if(x.exKo)t.append(el('small',null,x.exKo));if(x.memo)t.append(el('small','memo',x.memo));r.append(t);
   if(!me)r.append(plantBtn(x));
   a.append(r)});
  var s=el('blockquote'),q=el('p',null,e.sentence);q.lang='en';s.append(q);if(e.sentence_ko)s.append(el('small',null,e.sentence_ko));a.append(s);
  if(e.thought){var p=el('p','cbth',e.thought);a.append(p);if(e.thought.length>120){p.classList.add('cut');var mo=btn('cbmore','더 보기',function(){p.classList.remove('cut');mo.remove()});a.append(mo)}}
  var f=el('div','cbcf');
  /* 들을 수 없는 녹음은 했다는 것만 보인다 */
  if(e.audio_secs&&!canHear(e))f.append(el('small','cbno rec','녹음 완료'));
  else if(e.audio_secs){var pl=btn('cbplay',null,function(){var on=playing===id;stop();paint();if(on)return;playing=id;paint();play(e,function(){if(playing===id){playing=null;paint()}})});pl.dataset.id=id;
   var sec=Math.round(e.audio_secs);pl.append(el('i'),el('span',null,'녹음 듣기'),el('small',null,Math.floor(sec/60)+':'+('0'+sec%60).slice(-2)));pl.setAttribute('aria-pressed',String(playing===id));f.append(pl);
   if(me&&live()&&hearOn()&&!/\/r-[^/]+$/.test(e.audio_path||''))f.append(el('small','cbno','나만 들려'))}
  else f.append(el('small','cbno','녹음 없음'));
  var n=(e.claps||0)+(clapped[id]?1:0),cl=btn('cbclap',null,function(){if(me)return;clapped[id]=!clapped[id];var v=(e.claps||0)+(clapped[id]?1:0);cl.lastChild.textContent=v||'';cl.setAttribute('aria-pressed',String(!!clapped[id]));if(live())api().then(function(a){return a.clap(c.id,m.id,e.day_no,!!clapped[id])}).catch(function(x){clapped[id]=!clapped[id];if(!room.hidden)draw();T().toast(why(x,1)||'박수를 못 보냈어')})});
  cl.append(el('span','emo','👏'),el('b',null,n||''));cl.setAttribute('aria-label',nameOf(m)+'에게 박수');cl.setAttribute('aria-pressed',String(!!clapped[id]));cl.disabled=me;if(!me||n)f.append(cl);
  a.append(f);return a}
 function paint(){room.querySelectorAll('.cbplay').forEach(function(k){k.setAttribute('aria-pressed',String(k.dataset.id===playing));k.children[1].textContent=k.dataset.id===playing?'멈추기':'녹음 듣기'})}
 /* 예시에는 녹음 파일이 없어서 기기 목소리로 읽어 준다 */
 function play(e,done){if(e.audio_path&&live()){
   /* 아이폰은 누른 순간에 소리를 켜야 한다. 빈 소리를 먼저 틀고 주소가 오면 갈아 끼운다 */
   if(snd)try{snd.pause()}catch(x){}var a=snd=new Audio(HUSH);a.play().catch(function(){});
   api().then(function(k){return k.audioUrl(e.audio_path)}).then(function(u){if(snd!==a)return;if(u)listenUrl(u,done,a);else throw 0}).catch(function(){if(snd!==a)return;snd=null;T().toast('녹음을 못 불러왔어');done()});return}
  if(e.user_id==='me'&&e.blob){getA('e-'+ak(e.day_no)).then(function(b){if(b)listen(b,done);else done()});return}if(T().say)T().say(e.exprs.map(function(x){return x.en+'. '+(x.ex||'')}).join(' ')+' '+e.sentence,'f',done);else done()}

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
 function listen(b,done){var u=URL.createObjectURL(b);listenUrl(u,function(){URL.revokeObjectURL(u);done()})}
 var HUSH='data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
 function listenUrl(u,done,old){if(snd&&snd!==old)try{snd.pause()}catch(e){}var a=snd=old||new Audio(),out=false,end=function(x){if(out)return;out=true;if(snd===a){snd=null;if(x&&x.type!=='ended'&&x.name!=='AbortError')T().toast('이 폰에서는 못 듣는 녹음이야')}done()};a.onended=end;a.onerror=end;a.src=u;a.play().catch(end)}

 /* ===== 인증 쓰기 ===== */
 var fm=null,F=null,timer=0,LIM={pages:40,en:80,ko:120,ex:400,exKo:400,memo:200,sentence:400,sentence_ko:400,thought:2000};
 var HINT={en:'on edge',ko:'불안한, 신경이 곤두선',ex:'I was on edge all day because I was waiting for my test results.',exKo:'검사 결과를 기다리느라 하루 종일 불안했어.',memo:'헷갈리는 점이나 비슷한 말',sentence:'오늘 읽은 곳에서 마음에 든 문장 하나',sentence_ko:'내가 이해한 뜻',thought:'읽으면서 떠오른 생각을 편하게 적어 줘. 한국어도 좋아'};
 function dk(n){return'tgclub-draft-'+ak(n)}
 /* 한 폰에서 계정을 바꿔도 쓰던 글이 섞이지 않게 */
 function ak(n){var d=data();return d.club.id+(d.uid?'-'+d.uid:'')+'-'+n}
 /* 올리지 않고 나간 글이 이 폰에 남아 있는지 (R-124) */
 function draft(n){
  if(entry('me',n))return false;
  try{var d=JSON.parse(localStorage.getItem(dk(n))||'null');if(!d)return false;
   var t=[d.sentence,d.sentence_ko,d.thought];(d.exprs||[]).forEach(function(x){t.push(x.en,x.ko,x.ex,x.exKo,x.memo)});return!!d.audio_secs||!!t.join('').trim()}catch(x){return false}}
 function blank(){return{en:'',ko:'',ex:'',exKo:'',memo:''}}
 function form(n){
  var e=entry('me',n),d=null;stop();
  try{d=JSON.parse(localStorage.getItem(dk(n))||'null')}catch(x){}
  var src=d||(e?JSON.parse(JSON.stringify(e)):null)||{};
  F={n:n,edit:!!e,pages:src.pages||planOf(n).pages,exprs:src.exprs&&src.exprs.length?src.exprs:[blank()],sentence:src.sentence||'',sentence_ko:src.sentence_ko||'',thought:src.thought||'',audio_secs:src.audio_secs||0,blob:!!src.blob,fresh:!!src.fresh,share:!!src.share,path:e&&e.audio_path||null,dirty:!!d};
  if(!fm){fm=el('section','cbroom cbform');fm.id='clubForm';fm.setAttribute('aria-label','인증하기');fm.addEventListener('paste',onPaste);document.body.append(fm)}
  fm.hidden=false;drawForm();fm.scrollTop=0;
  try{history.pushState({club:2},'')}catch(x){}}
 function save(){clearTimeout(timer);timer=0;if(!F||!F.dirty)return;try{localStorage.setItem(dk(F.n),JSON.stringify({pages:F.pages,exprs:F.exprs,sentence:F.sentence,sentence_ko:F.sentence_ko,thought:F.thought,audio_secs:F.audio_secs,blob:F.blob,fresh:F.fresh,share:F.share}));var t=$('#cbSaved');if(t)t.textContent='이 폰에 저장됨'}catch(e){}}
 function touch(){fills.forEach(function(f){f()});F.dirty=true;var t=$('#cbSaved');if(t)t.textContent='';if(!timer)timer=setTimeout(save,800)}
 addEventListener('pagehide',save);
 function leaveForm(){hush();save();stop();if(R)endRec()}

 function field(o,k,label,opt,rows){
  var id='cbf'+(++fid),w=el('div','cbf'),l=el('label',null,label);l.htmlFor=id;if(opt)l.append(el('small',null,opt));
  var t=el('textarea');t.id=id;t.rows=rows||1;t.maxLength=LIM[k];t.value=o[k]||'';t.placeholder=HINT[k]||'';
  if(/^(en|ex|sentence)$/.test(k)){t.lang='en';t.autocapitalize=k==='en'?'none':'sentences'}
  t._o=o;t._k=k;
  t.oninput=function(){if(k!=='thought'&&/\n/.test(t.value))t.value=t.value.replace(/\s*\n\s*/g,' ');o[k]=t.value;grow(t);say(w,'');touch()};
  w.append(l,t);return w}
 var fid=0,fills=[];
 /* 뜻 채우기(R-161): 영어를 쓰고 누르면 무료 번역으로 뜻을 넣는다. 누를 때만 그 글을 번역 서비스에 보낸다. 넣은 뜻은 그대로 고칠 수 있다 */
 function auto(w,o,from,to){
  var t=w.querySelector('textarea'),f=F,b=btn('cbfill','뜻 채우기',function(){
   var src=o[from].trim();if(!src||b.disabled)return;b.disabled=true;b.textContent='찾는 중…';
   T().trans(src).catch(function(){return ''}).then(function(k){
    b.disabled=false;b.textContent='뜻 채우기';if(o[from].trim()!==src||o[to].trim()){show();return}
    if(!k){T().toast(navigator.onLine===false?'인터넷이 끊겼어. 직접 적어도 돼':'뜻을 못 가져왔어. 직접 적어도 돼');return}
    o[to]=k.slice(0,LIM[to]);t.value=o[to];grow(t);say(w,'');f.dirty=true;if(f===F)touch();if(t.isConnected)T().toast('뜻을 넣었어. 어색하면 고쳐 줘')})});
  function show(){b.hidden=!/[A-Za-z]{2}/.test(o[from]||'')||!!(o[to]||'').trim()}
  w.append(b);fills.push(show);show();return w}
 /* 표현은 앱 사전에 있으면 저절로. 직접 쓴 뜻은 안 건드린다 */
 function look(w,kw,x){
  var t=w.querySelector('textarea'),kt=kw.querySelector('textarea'),f=F;
  t.addEventListener('blur',function(){var q=x.en.trim();if(!q||x.ko.trim()&&x.ko!==x._au)return;
   T().dictKo(q).then(function(k){if(!k||x.en.trim()!==q||x.ko.trim()&&x.ko!==x._au)return;x.ko=x._au=k.slice(0,LIM.ko);kt.value=x.ko;grow(kt);say(kw,'');if(document.activeElement===kt)kt.select();f.dirty=true;if(f===F)touch()},function(){})});
  return w}
 function grow(t){t.style.setProperty('height','auto','important');t.style.setProperty('height',Math.max(44,t.scrollHeight+6)+'px','important')}
 function say(w,x){var m=w.querySelector('.cbmsg');if(!x){if(m)m.remove();w.classList.remove('need');return}if(!m){m=el('p','cbmsg');m.setAttribute('role','alert');w.append(m)}m.textContent=x;w.classList.add('need')}
 function step(t,s,id){var x=el('section','cbs'),h=head(t,s);if(id)x.id=id;x.append(h);return x}
 /* 인증은 세 장(표현 → 문장 → 녹음). 한 장에 꼭 쓸 칸만 보이고, 안 써도 되는 칸은 눌러야 열린다 (R-208) */
 function oks(){var x=F.exprs[0]||blank(),t=function(v){return!!String(v||'').trim()};
  return[t(F.pages)&&t(x.en)&&t(x.ko)&&t(x.ex),t(F.sentence)&&(!friday()||t(F.thought)),!!F.audio_secs]}
 function navMarks(){
  var nav=fm.querySelector('.cbjump');if(!nav)return;
  oks().forEach(function(ok,i){var b=nav.children[i];b.classList.toggle('done',ok);if(i===F.step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  var k=$('#cbSend'),nx=$('#cbNext'),sub=F.step===2&&!F.audio_secs&&!F.edit;
  if(k&&!busy){k.hidden=F.step<2&&!F.edit;k.classList.toggle('sub',sub);if(k.textContent!=='다시 올리기')k.textContent=F.edit?'고쳐서 올리기':sub?'녹음 없이 올리기':'인증 올리기'}
  if(nx)nx.hidden=F.step===2||F.edit}
 function go2(i,top){
  F.step=i;fm.querySelectorAll('.cbleaf').forEach(function(x,k){x.hidden=k!==i});if(i===2)drawRec();else navMarks();
  fm.querySelectorAll('.cbleaf:not([hidden]) textarea').forEach(grow);if(top)fm.scrollTop=0}
 function plus(t,f){return btn('cbopt','+ '+t,f)}

 function drawForm(){
  fills=[];var y=fm.scrollTop,c=data().club,fri=wd(dateOf(c,F.n))===5;fm.textContent='';
  if(F.step===undefined){var o=oks();F.step=F.edit||!o[0]?0:!o[1]?1:2}
  var h=el('header','cbh');h.append(btn('cbx','✕',function(){close()}));h.firstChild.setAttribute('aria-label','닫기');fm.append(h);
  var nav=el('nav','cbjump');nav.setAttribute('aria-label','인증 단계');
  ['표현','문장','녹음'].forEach(function(t,i){nav.append(btn('cbjb',(i+1)+' '+t,function(){hush();go2(i,true)}))});
  h.append(nav); /* ✕와 한 줄. 내려가도 둘 다 보인다 (R-197) */
  var b=el('div','cbb');fm.append(b);b.append(el('h2','cbfttl','Day '+F.n+' 인증'));
  var some=function(x,k){return!!(x[k]||'').trim()||x['_'+k]},open=function(x,k){return function(){x['_'+k]=1;touch();drawForm();foc(x,k)}};
  /* 1. 표현 */
  var a=el('div','cbleaf'),s,w;a.id='cbS1';
  if(F._pages||!F.pages.trim()){w=field(F,'pages','읽은 쪽');w.classList.add('pg');a.append(w)}
  else a.append(btn('cbpg',/\d$/.test(F.pages)?F.pages+'쪽':F.pages,function(){F._pages=1;drawForm();foc(F,'pages')})),a.lastChild.append(el('small',null,'고치기'));
  if(F.left&&F.left.length){var lx=el('div','cbbad');lx.append(el('b',null,'못 넣은 줄 '+F.left.length+'개'));F.left.forEach(function(l){lx.append(el('p',null,l))});lx.append(el('small',null,'필요하면 아래 칸에 직접 넣어 줘'));a.append(lx)}
  s=step('오늘 만난 표현',F.exprs.length>1?F.exprs.length+'/5':'');
  F.exprs.forEach(function(x,i){
   var g=el('div','cbxp'),more=el('div','cbpls');if(i){var hd=el('div','cbxh');hd.append(el('b',null,'표현 '+(i+1)),btn('cbedit','빼기',function(){F.exprs.splice(i,1);touch();drawForm()}));g.append(hd)}
   var kw=auto(field(x,'ko','뜻'),x,'en','ko');g.append(look(field(x,'en','표현'),kw,x),kw);
   if(!i||some(x,'ex'))g.append(field(x,'ex','내 예문',i?'안 써도 돼':''));else more.append(plus('예문',open(x,'ex')));
   if(some(x,'exKo'))g.append(auto(field(x,'exKo','예문 뜻','안 써도 돼'),x,'ex','exKo'));else if(!i||some(x,'ex'))more.append(plus('예문 뜻',open(x,'exKo')));
   if(some(x,'memo'))g.append(field(x,'memo','메모','안 써도 돼'));else more.append(plus('메모',open(x,'memo')));
   if(i===F.exprs.length-1&&F.exprs.length<5)more.append(plus('표현 더하기',function(){var n=blank();F.exprs.push(n);touch();drawForm();foc(n,'en')}));
   if(more.children.length)g.append(more);s.append(g)});
  a.append(s);
  if(!F.dirty&&!F.edit)a.append(el('p','cbtip','카톡에 쓴 글을 통째로 붙여 넣어도 돼'));
  /* 2. 문장 (금요일은 생각도) */
  var d=el('div','cbleaf'),sf,m2=el('div','cbpls');d.id='cbS2';
  s=step('오늘의 문장');sf=field(F,'sentence','책에서 고른 문장','',2);sf.querySelector('label').className='vh';s.append(sf);if(SR)s.append(mouth(sf));
  if(some(F,'sentence_ko'))s.append(auto(field(F,'sentence_ko','뜻','안 써도 돼'),F,'sentence','sentence_ko'));else m2.append(plus('뜻',open(F,'sentence_ko')));
  if(!fri&&!some(F,'thought'))m2.append(plus('한 줄 생각',open(F,'thought')));
  if(m2.children.length)s.append(m2);d.append(s);
  if(fri||some(F,'thought')){s=step('한 줄 생각',fri?'금요일엔 꼭':'안 써도 돼');s.append(field(F,'thought','오늘의 생각','',3));s.lastChild.firstChild.className='vh';d.append(s)}
  /* 3. 녹음 */
  var r=el('div','cbleaf');r.append(step('소리 내어 읽기','','cbRecS'));
  b.append(a,d,r);
  var f=el('footer','cbfoot'),m=el('small');m.id='cbSaved';m.setAttribute('aria-live','polite');
  var nx=btn('cbgo','다음',function(){hush();var q=missing(F.step);if(q){var t=foc(q[0],q[1]);if(t)say(t.closest('.cbf'),q[2]);return}go2(F.step+1,true)});nx.id='cbNext';
  var go=btn('cbgo','',submit);go.id='cbSend';f.append(m,nx,go);fm.append(f);
  /* 엔터는 다음 칸으로 */
  fm.querySelectorAll('textarea').forEach(function(t){t.addEventListener('input',navMarks);t.addEventListener('focus',function(){grow(t)});
   if(t._k!=='thought'){t.enterKeyHint='next';t.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;e.preventDefault();
    var L=[].slice.call(fm.querySelectorAll('.cbleaf:not([hidden]) textarea')),n=L[L.indexOf(t)+1];if(n)n.focus();else t.blur()})}});
  go2(F.step);requestAnimationFrame(function(){if(!fm.hidden&&F)fm.querySelectorAll('.cbleaf:not([hidden]) textarea').forEach(grow)});
  fm.scrollTop=y}
 /* 말로 받아쓰기: 책을 보고 읽으면 글로 적힌다. 적힌 글은 칸에서 바로 고친다 (R-158·162).
    안드로이드는 앞말까지 다시 보내기도 해서 매번 통째로 다시 만든다 */
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition,ear=null;
 function heard(rs){var o=[];[].forEach.call(rs,function(r){var t=r[0].transcript.trim(),p=o[o.length-1];if(!t)return;if(p&&t.toLowerCase().indexOf(p.toLowerCase())===0)o[o.length-1]=t;else o.push(t)});
  var t=o.join(' ').replace(/\s+/g,' ').slice(0,LIM.sentence);return t&&t.charAt(0).toUpperCase()+t.slice(1)}
 function hush(){if(ear)ear.stop()}
 function mouth(w){
  var t=w.querySelector('textarea'),f=F,box=el('div','cbear'),k=btn('cbadd','말로 받아쓰기',go),n=el('small',null,'책을 보고 소리 내어 읽으면 글로 적어 줄게');n.setAttribute('aria-live','polite');box.append(k,n);
  function set(v){f.sentence=v;t.value=v;grow(t);say(w,'');f.dirty=true;if(f===F)touch()}
  function go(){
   if(ear){ear.stop();return}stop();say(w,'');
   var was=f.sentence,got='',err='',me,r,idle;try{r=new SR();r.lang='en-US';r.continuous=true;r.interimResults=true}catch(e){n.textContent='여기서는 받아쓰기가 안 돼. 직접 적어 줘';return}
   /* 5초 동안 말이 없으면 저절로 끝낸다 */
   var wait=function(ms){clearTimeout(idle);idle=setTimeout(function(){me.stop()},ms)};
   var end=function(){if(ear!==me)return;ear=null;clearTimeout(idle);r.onresult=r.onerror=r.onend=null;k.classList.remove('on');k.textContent=got||was?'말로 다시 받아쓰기':'말로 받아쓰기';
    if(err==='not-allowed'){n.textContent='마이크를 켜면 쓸 수 있어. 직접 적어도 돼';if(k.isConnected)T().micErr({name:'NotAllowedError'},go);return}
    if(!got){n.textContent=err&&err!=='no-speech'&&err!=='aborted'?'지금은 받아쓰기가 안 돼. 직접 적어 줘':'말소리를 못 들었어. 다시 눌러 볼래?';return}
    if(!/[.!?…"”]$/.test(got))got=got.slice(0,LIM.sentence-1)+'.';set(got);n.textContent='잘못 적힌 글자는 위 칸을 눌러서 고쳐 줘';
    if(was&&was!==got&&k.isConnected)T().toast('새로 받아 적었어',5000,{label:'되돌리기',ms:5000,fn:function(){set(was)}})};
   me=ear={stop:function(){clearTimeout(idle);try{r.stop()}catch(e){}setTimeout(end,1200)}};
   r.onresult=function(e){got=heard(e.results);t.value=got;grow(t);wait(5000)};
   r.onerror=function(e){err=e.error==='service-not-allowed'?'service':e.error;if(err!=='no-speech')end()};r.onend=end;
   k.classList.add('on');k.textContent='듣는 중… 다 읽었으면 눌러';n.textContent='천천히 읽어 줘';
   try{r.start();wait(9000)}catch(e){err='start';end()}}
  return box}
 function foc(o,k){if(k==='pages'&&!F._pages){F._pages=1;drawForm()}var t=[].find.call(fm.querySelectorAll('textarea'),function(t){return t._o===o&&t._k===k});if(t){var c=[].indexOf.call(fm.querySelectorAll('.cbleaf'),t.closest('.cbleaf'));if(c!==F.step)go2(c);t.focus({preventScroll:true});t.closest('.cbf').scrollIntoView({block:'center'})}return t}

 /* 카톡 글 나누기: 📖 📝 ✍️ 💭 를 보고 칸에 넣는다 */
 function split(txt){
  var o={exprs:[],left:[]},ps=String(txt).replace(/\r/g,'').split(/(📖|📝|✍️?|💭|🎙️?)/u),ko=/[가-힣]/;
  /* 이름표만 뗀다. '생각보다 좋았어'의 '생각'처럼 글의 앞머리면 그대로 둔다 */
  var LB=/^(?:(?:(?:오늘의?|새로운|새|내|한 ?줄|책 ?속|읽은) ?(?:한 ?줄 ?)?(?:표현|단어|문장|생각|느낀 ?점|예문|해석|뜻|쪽|분량|곳)|느낀 ?점)(?:\s*\d+(?=\s*(?:[:：.)\]]|$)))?(?:\s*[:：)\]】\-–—]\s*|\s+(?=[^가-힣\s])|\s*$)|(?:표현|단어|문장|생각|예문|예시|해석|번역|뜻|의미|분량|예)(?:\s*\d+(?=\s*(?:[:：.)\]]|$)))?(?:\s*[:：)\]】]\s*|\s+[\-–—]\s+|\s*$)|(?:ex|e\.g|example)\s*[.:：)]+\s*)/i;
  var bul=function(l){return l.replace(/^[\s\-–—•·*→➡▶▷>\[【\uFE0F]+/u,'')},num=/^(?:\d+[.)]|[①-⑤])\s*/;
  var strip=function(l){return bul(bul(bul(l).replace(num,'')).replace(LB,'')).trim()};
  var par=function(l){return l.replace(/^[(（]([^()（）]+)[)）]$/,'$1').trim()};
  /* 한 줄에 영어 문장과 뜻이 같이 있으면 나눈다 */
  var two=function(l){var m=/^([^가-힣]*?[A-Za-z][^가-힣]*?)\s*(?:[:：=\-–—→\/]\s*|(?=[(（]))?([(（]?["“'‘]?[가-힣].*)$/.exec(l);return m&&m[1].trim().split(/\s+/).length>=3?[m[1].trim(),par(m[2])]:null};
  for(var i=1;i<ps.length;i+=2){
   var k=ps[i],raw=ps[i+1]||'',R1=raw.split('\n').map(function(l){return{t:strip(l),n:num.test(bul(l)),ex:/^(?:내 ?)?(?:예문|예시|예|ex|e\.g|example)\s*\d*\s*[.:：)\]]/i.test(bul(bul(l).replace(num,'')))}}).filter(function(l){return l.t}),L=R1.map(function(l){return l.t});
   if(k==='📖'){var m=/(\d+)\s*(?:쪽|p\.?)?\s*[-–—~]\s*(?:p\.?)?\s*(\d+)/i.exec(raw);if(m)o.pages=m[1]+'–'+m[2];else if(L[0])o.pages=L[0].slice(0,LIM.pages)}
   else if(k==='📝'){var x=null;R1.forEach(function(q){
     var l=q.t,z=/^([^가-힣]*?[A-Za-z][^가-힣]*?)\s*(?:[:：=\-–—→]\s*|\(\s*|\s)(?=[^A-Za-z]*[가-힣])(.+?)\)?$/.exec(l),t=two(l);
     /* 온점으로 끝나는 영어와 뜻이 한 줄이면 예문이다 */
     if(t&&x&&!x.ex&&(q.ex||(!q.n&&/[.!?]["”'’]?$/.test(t[0])))){x.ex=t[0];x.exKo=t[1];return}
     /* 영어와 한국어가 한 줄이면 '표현 : 뜻'. 예문까지 다 찬 뒤이거나 뜻이 찬 뒤면 새 표현 */
     if(z&&!q.ex&&(!x||x.ko||q.n)&&z[1].length<=LIM.en){x=blank();x.en=z[1].trim();x.ko=z[2].trim();o.exprs.push(x);return}
     if(!ko.test(l)){if(!x||(x.ex&&x.exKo)||(q.n&&!(x.ko&&!x.ex&&/[.!?]$/.test(l)))){x=blank();x.en=l;o.exprs.push(x)}else if(!x.ex)x.ex=l;else x.ex+=' '+l;return}
     if(!x){o.left.push(l);return}if(!x.ko)x.ko=par(l);else if(x.ex&&!x.exKo)x.exKo=par(l);else x.memo=(x.memo?x.memo+' ':'')+l})}
   else if(k[0]==='✍'){L.forEach(function(l){var t=two(l),add=function(q,v){o[q]=o[q]?o[q]+' '+v:v};if(t){add('sentence',t[0]);add('sentence_ko',t[1])}else if(ko.test(l))add('sentence_ko',par(l));else add('sentence',l)})}
   else if(k==='💭')o.thought=raw.split('\n').map(function(l,i){return i?l:strip(l)}).join('\n').trim()}
  o.exprs.slice(5).forEach(function(x){o.left.push([x.en,x.ko,x.ex,x.exKo].filter(Boolean).join(' · '))});
  o.exprs=o.exprs.slice(0,5);o.exprs.forEach(function(x){Object.keys(x).forEach(function(k){x[k]=x[k].slice(0,LIM[k])})});
  ['sentence','sentence_ko','thought'].forEach(function(k){if(o[k])o[k]=o[k].slice(0,LIM[k])});
  return o}
 function onPaste(ev){
  var t=(ev.clipboardData||{getData:function(){return''}}).getData('text');if((t.match(/📖|📝|✍|💭/gu)||[]).length<2)return;
  ev.preventDefault();var o=split(t),was=JSON.stringify(F);
  if(o.pages)F.pages=o.pages;if(o.exprs.length)F.exprs=o.exprs;['sentence','sentence_ko','thought'].forEach(function(k){if(o[k])F[k]=o[k]});F.left=o.left;
  touch();drawForm();T().toast(o.left.length?'칸에 나눠 넣었어. 못 넣은 줄은 맨 위에 있어':'칸에 나눠 넣었어. 한번 훑어봐 줘',5000,{label:'되돌리기',ms:5000,fn:function(){if(fm.hidden)return;F=JSON.parse(was);touch();drawForm()}})}

 /* ===== 녹음: 방금 쓴 글을 크게 보고 읽는다 ===== */
 var R=null,MAX=180,cut=0;
 function mmss(s){s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
 function drawRec(){
  var s=$('#cbRecS');if(!s)return;while(s.children.length>1)s.lastChild.remove();
  if(F.audio_secs){var r=el('div','cbrow'),p=btn('cbplay',null,function(){if(playing==='draft'){stop();lab();return}stop();playing='draft';lab();var end=function(){if(playing==='draft'){playing=null;lab()}};
    if(!F.blob){play({user_id:'me',exprs:F.exprs,sentence:F.sentence},end);return}
    if(!F.fresh&&F.path){play({user_id:'me',audio_path:F.path},end);return}
    getA((F.fresh?'d-':'e-')+ak(F.n)).then(function(b){if(playing!=='draft')return;if(b)listen(b,end);else end()})}),lab=function(){p.setAttribute('aria-pressed',String(playing==='draft'));p.children[1].textContent=playing==='draft'?'멈추기':'다시 듣기'};
   p.append(el('i'),el('span',null,'다시 듣기'),el('small',null,mmss(F.audio_secs)));r.append(p,btn('cbedit','다시 녹음',openRec));s.append(r)}
  else{var k=btn('cbadd hot','녹음하기',openRec);s.append(k)}
  s.append(el('p','cbnote',(F.audio_secs?'':'방금 쓴 글이 크게 나와. 쭉 읽으면 돼. ')+(hearOn()?'같은 방 멤버도 들을 수 있어':'녹음은 나만 들을 수 있어')));
  var pv=el('div','cbpv');F.exprs.forEach(function(x){if(x.en.trim()){var l=el('p');l.append(el('b',null,x.en),el('span',null,x.ko));pv.append(l);if(x.ex.trim())pv.append(el('p',null,x.ex))}});if(F.sentence.trim())pv.append(el('blockquote',null,F.sentence));if(F.thought.trim())pv.append(el('p','th',F.thought));
  if(pv.children.length)s.append(pv)
  navMarks()}
 function friday(){return wd(dateOf(data().club,F.n))===5}
 function lines(){var L=[];L.push(['h4','새 표현']);F.exprs.forEach(function(x){if(x.en.trim())L.push(['b',x.en]);if(x.ex.trim())L.push(['p',x.ex])});L.push(['h4','오늘의 문장'],['p',F.sentence]);if(friday())L.push(['h4','오늘의 생각'],['p',F.thought]);return L}
 function openRec(){
  stop();hush();
  /* 다 적은 뒤에 한 번에 읽는다: 예문이나 문장을 빠뜨리고 녹음하지 않게 (R-157) */
  var q=[[F.exprs[0],'en','읽을 표현을 먼저 적어 줘'],[F.exprs[0],'ex','예문까지 적으면 한 번에 읽을 수 있어'],[F,'sentence','문장까지 적으면 한 번에 읽을 수 있어']].concat(friday()?[[F,'thought','생각까지 적으면 한 번에 읽을 수 있어']]:[]).find(function(x){return!String(x[0][x[1]]).trim()});
  if(q){var t=foc(q[0],q[1]);say(t.closest('.cbf'),q[2]);return}var L=lines();
  T().getMic().then(function(st){
   if(R||fm.hidden)return;
   var ty=['audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus','audio/mp4','audio/webm'].find(function(t){return MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t)}),m;
   try{m=new MediaRecorder(st,Object.assign(ty?{mimeType:ty}:{},{audioBitsPerSecond:32000}))}catch(e){m=new MediaRecorder(st)}
   var v=el('div','cbread'),tx=el('div','cbtx'),tm=el('b','cbtm','0:00'),ft=el('div','cbrf');
   L.forEach(function(l){var e=el(l[0],null,l[1]);if(l[0]!=='h4'&&!/[가-힣]/.test(l[1]))e.lang='en';tx.append(e)});
   var bar=el('i','cbbar'),liveTx=el('p','cblive');liveTx.hidden=!SR;
   if(SR)liveTx.textContent='받아쓰기 준비 중…';
   ft.append(bar,tm,btn('cbgo','다 읽었어',function(){endRec()}));v.append(el('p','cbk','천천히 소리 내어 읽어 줘'),btn('cbedit cbquit','그만두기',function(){endRec('drop')}),el('small','cbwho',hearOn()?'같은 방 멤버도 들을 수 있어':'녹음은 나만 들을 수 있어'),tx,liveTx,ft);fm.append(v);fm.classList.add('rec');
   var recSr=null;if(SR){try{recSr=new SR();recSr.lang='en-US';recSr.continuous=true;recSr.interimResults=true;recSr.onresult=function(e){var txt=heard(e.results);if(txt){liveTx.textContent=txt;liveTx.classList.add('has');liveTx.scrollTop=liveTx.scrollHeight}};recSr.onerror=recSr.onend=function(){if(!liveTx.classList.contains('has'))liveTx.hidden=true};recSr.start()}catch(e){recSr=null;liveTx.hidden=true}}
   R={m:m,ch:[],t0:performance.now(),v:v,share:hearOn(),sr:recSr};m.ondataavailable=function(e){if(e.data&&e.data.size)R&&R.ch.push(e.data)};
   try{history.pushState({club:3},'')}catch(e){}
   m.start(1000);R.iv=setInterval(function(){var s=(performance.now()-R.t0)/1000;tm.textContent=mmss(s);bar.style.setProperty('--p',Math.min(100,s/MAX*100)+'%');if(s>=MAX)endRec()},250);
   v.querySelector('.cbgo').focus({preventScroll:true})
  }).catch(function(e){T().micErr(e,openRec)})}
 /* drop이면 이번 녹음만 버린다. 전에 해 둔 녹음은 그대로 */
 function endRec(drop){
  var r=R;if(!r||r.end)return;r.end=true;clearInterval(r.iv);if(r.sr){try{r.sr.onresult=r.sr.onerror=r.sr.onend=null;r.sr.stop()}catch(e){}}if(history.state&&history.state.club===3)history.back();var n=F.n,f=F,secs=Math.min(MAX,(performance.now()-r.t0)/1000);
  r.m.onstop=function(){var b=new Blob(r.ch,{type:r.m.mimeType||'audio/webm'});R=null;r.v.remove();fm.classList.remove('rec');T().releaseMic();if(drop==='drop')return;
   if(secs<1||!b.size){T().toast('녹음이 너무 짧아. 다시 해 볼까?');return}
   setA('d-'+ak(n),b).then(function(){f.audio_secs=Math.round(secs);f.blob=true;f.fresh=true;f.share=!!r.share;f.dirty=true;var cur=F;F=f;save();F=cur;if(cur===f&&!fm.hidden){drawRec();$('#cbRecS').scrollIntoView({block:'center'})}},function(){T().toast('녹음을 저장하지 못했어. 폰에 남은 공간을 봐 줘',4000)})};
  try{r.m.stop()}catch(e){r.m.onstop()}}
 document.addEventListener('visibilitychange',function(){if(document.hidden){hush();save();if(R){cut=(performance.now()-R.t0)/1000;endRec()}}else if(cut){var s=cut;cut=0;if(s>=1&&fm&&!fm.hidden)T().toast('녹음이 '+mmss(s)+'에서 멈췄어. 덜 읽었으면 다시 녹음해 줘',5000)}});

 /* 꼭 써야 하는 칸이 비었으면 그 칸으로 간다 */
 function missing(only){
  var q=[[F,'pages','읽은 쪽을 적어 줘']],used=F.exprs.filter(function(x,i){return!i||['en','ko','ex','exKo','memo'].some(function(k){return x[k].trim()})});
  used.forEach(function(x,i){q.push([x,'en','표현을 적어 줘'],[x,'ko','뜻을 적어 줘']);if(!i)q.push([x,'ex','이 표현으로 내 문장을 만들어 봐. 틀려도 괜찮아'])});
  q.push([F,'sentence','마음에 든 문장을 하나 적어 줘']);
  if(wd(dateOf(data().club,F.n))===5)q.push([F,'thought','금요일엔 생각을 한 줄이라도 남겨 줘']);
  if(only!==undefined)q=q.filter(function(x){return(/^(sentence|thought)$/.test(x[1])?1:0)===only});
  return q.find(function(x){return!String(x[0][x[1]]).trim()})}
 var busy=false;
 function submit(){
  if(busy)return;hush();var m=missing();if(m){var t=foc(m[0],m[1]);if(t)say(t.closest('.cbf'),m[2]);return}
  var tr=function(s){return String(s||'').trim()},old=entry('me',F.n),f=F;
  var e={user_id:'me',day_no:F.n,pages:tr(F.pages),exprs:F.exprs.map(function(x){return{en:tr(x.en),ko:tr(x.ko),ex:tr(x.ex),exKo:tr(x.exKo),memo:tr(x.memo)}}).filter(function(x){return x.en}),sentence:tr(F.sentence),sentence_ko:tr(F.sentence_ko),thought:tr(F.thought),audio_secs:F.audio_secs,blob:F.blob,created_at:old?old.created_at:now(),claps:old?old.claps:0};
  save();busy=true;var k=$('#cbSend');k.disabled=true;k.textContent='올리는 중…';
  send(e,f).then(function(){busy=false;try{localStorage.removeItem(dk(f.n))}catch(x){}f.dirty=false;setA('d-'+ak(f.n),null).catch(function(){});view=f.n;rtab='now';if(old){T().toast('고쳤어');close()}else yay(f.n)},
   function(x){busy=false;f.dirty=true;var cur=F;F=f;save();F=cur;k.disabled=false;k.textContent='다시 올리기';var s=$('#cbSaved');if(s)s.textContent=(why(x,1)||'못 올렸어')+'. 글과 녹음은 이 폰에 그대로 있어'})}
 function send(e,f){
  if(window.TGCLUB._.fail)return Promise.reject(new Error('test'));
  var bl=f.fresh?getA('d-'+ak(f.n)).then(function(b){if(!b)throw new Error('audio');return b}):Promise.resolve(null);
  if(live())return bl.then(function(b){return api().then(function(a){
   if(!b)e.audio_path=f.path;
   return a.save(D.club.id,f.n,Object.assign({},e,{sentence_ko:e.sentence_ko||NOKO}),{blob:b,old:f.path,share:!!f.share})})}).then(function(r){e.created_at=r.created_at;e.audio_path=r.audio_path;put(e)});
  return bl.then(function(b){return b?setA('e-'+ak(f.n),b):null}).then(function(){
   var L=mineSaved().filter(function(x){return x.day_no!==e.day_no});L.push(e);localStorage.setItem(LSK,JSON.stringify(L));put(e)})}
 function yay(n){
  var f0=(Math.ceil(n/5)-1)*5,wa=Math.min(5,data().club.days-f0),wn=0,wk5;for(var i=1;i<=wa;i++)if(entry('me',f0+i))wn++;wk5=wn===wa;
  var v=el('button','cbyay');v.type='button';
  var st=el('span','cbstamp-pop');st.append(el('b',null,'완료!'),el('small',null,'DAY '+n));
  v.append(st,el('span','cbhole'),carrot(''),el('b',null,'Day '+n+' 출석 도장 쾅!'),el('small',null,wk5?'Week '+Math.ceil(n/5)+' 다 읽었어!':'이번 주 '+wn+'/'+wa));fm.append(v);v.focus({preventScroll:true});
  var done=false,go=function(){if(done)return;done=true;v.remove();close()};v.onclick=go;setTimeout(go,2100)}


 /* ===== 운영 (방장만): 출석 · 분량 · 방 정보 ===== */
 var ad=null,A={tab:'att',only:'',text:''};
 function admin(){
  stop();if(!ad){ad=el('section','cbroom cbad');ad.id='clubAdmin';ad.setAttribute('aria-label','운영');document.body.append(ad)}
  ad.hidden=false;drawAd();ad.scrollTop=0;try{history.pushState({club:2},'')}catch(e){}}
 function drawAd(){
  var y=ad.scrollTop,c=data().club;ad.textContent='';
  var h=el('header','cbh');h.append(btn('cbx','✕',function(){close()}),el('b',null,'운영'),el('i'));h.firstChild.setAttribute('aria-label','닫기');ad.append(h);
  var t=el('div','cbtabs');[['att','출석'],['plan','분량'],['room','방 정보']].forEach(function(x){var k=btn('',x[1],function(){A.tab=x[0];drawAd();ad.scrollTop=0});k.setAttribute('aria-pressed',String(A.tab===x[0]));t.append(k)});ad.append(t);
  var b=el('div','cbb');ad.append(b);({att:attend,plan:plan,room:about})[A.tab](b,c);
  ad.querySelectorAll('textarea').forEach(grow);ad.scrollTop=y}
 function copy(x,msg){
  var ok=function(){T().toast(msg||'복사했어')},old=function(){var t=el('textarea');t.value=x;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();var y=false;try{y=document.execCommand('copy')}catch(e){}t.remove();if(y)ok();else T().toast('복사하지 못했어. 길게 눌러서 복사해 줘')};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(x).then(ok,old);else old()}

 /* 출석: 지난 날 가운데 몇 개를 했는지. 이름 옆 숫자가 %의 근거다 */
 function count(id,n){var k=0;for(var i=1;i<=n;i++)if(entry(id,i))k++;return k}
 function kakao(c,w){
  /* 아무도 안 했거나 모두 했을 때도 그대로 붙일 수 있게 (R-125) */
  var ms=data().members,all=ms.length,k,sun=wd(today())===0?'오늘':'일요일';
  if(w.p==='day'){k=ms.filter(function(m){return entry(m.id,w.day)}).length;
   return'Day '+w.day+' · '+(k===all?k+'/'+all+'명 인증! 오늘 다 같이 읽었어 🥕':k?k+'/'+all+'명 인증! 아직이면 주말까지 하면 돼 🥕':(planOf(w.day).pages?planOf(w.day).pages+'쪽! ':'')+'오늘 못 하면 주말까지 하면 돼 🥕')}
  if(w.p==='rest'){var f=(w.week-1)*5+1;k=ms.filter(function(m){for(var i=f;i<=w.day;i++)if(!entry(m.id,i))return false;return true}).length;
   return'Week '+w.week+' · '+(k===all?'이번 주 모두 다 읽었어! 푹 쉬어 🥕':(k?k+'/'+all+'명이 이번 주를 다 읽었어! ':'')+'남은 건 '+sun+'까지 하면 돼 🥕')}
  return''}
 /* 도장판: 평일에는 오늘, 주말에는 이번 주를 다 한 사람에게 도장이 찍힌다. 카톡으로 하던 출석 인증 자리 */
 function stamps(c,w,ms){
  var f=(w.week-1)*5+1,day=w.p==='day',need=w.day-f+1,n=0,s=el('section','cbs'),g=el('div','cbst');
  ms.map(function(m){
   if(day){var e=entry(m.id,w.day);return[m,!!e,e?new Date(e.created_at+324e5).toISOString().slice(11,16):'아직']}
   var k=0;for(var i=f;i<=w.day;i++)if(entry(m.id,i))k++;return[m,k===need,k+'/'+need+'일']
  }).forEach(function(x){if(x[1])n++;var o=el('div',x[1]?'on':''),r=el('span');if(x[1])r.append(carrot(''));o.append(r,el('b',null,nameOf(x[0])),el('small',null,x[2]));g.append(o)});
  s.append(head(day?'오늘 도장':'이번 주 도장',n+'/'+ms.length+'명'));if(n===ms.length)s.append(el('p','cball',day?'오늘 다 같이 읽었어!':'이번 주 모두 다 읽었어!'));
  s.append(g);return s}
 function attend(b,c){
  var w=where(c),ms=data().members;
  if(w.p==='before'){var s0=el('section','cbs');s0.append(head('출석'),el('p','cbnote','첫날은 '+md(c.starts_on,true)+'. 인증이 올라오면 여기서 보여'));b.append(s0);return}
  var f=(w.week-1)*5+1,week=function(m){for(var i=f;i<=w.day;i++)if(!entry(m.id,i))return true;return false};
  if(w.p!=='after')b.append(stamps(c,w,ms));
  var s=el('section','cbs');s.append(head('출석','Day '+w.day+'까지'));
  var fl=el('div','cbfl'),opt=[['','모두']];if(w.p==='day')opt.push(['day','오늘 아직']);if(w.p!=='after')opt.push(['week','이번 주 남음']);
  if(!opt.some(function(x){return x[0]===A.only}))A.only='';
  opt.forEach(function(x){var k=btn('',x[1],function(){A.only=x[0];drawAd()});k.setAttribute('aria-pressed',String(A.only===x[0]));fl.append(k)});s.append(fl);
  var L=ms.filter(function(m){return A.only==='day'?!entry(m.id,w.day):A.only==='week'?week(m):true});
  if(!L.length)s.append(el('p','cball','모두 다 했어!'));
  else{
   var bx=el('div','cbatt'),tb=el('table'),tr=el('tr');tr.append(el('th',null,'이름'));
   for(var i=1;i<=c.days;i++){var th=el('th',i===w.day&&w.p==='day'?'now':'',String(i));th.title=md(dateOf(c,i),true);tr.append(th)}
   var hd=el('thead');hd.append(tr);tb.append(hd);var bd=el('tbody');
   L.forEach(function(m){var n=count(m.id,w.day),r=el('tr'),h=el('th');h.scope='row';h.append(el('b',null,nameOf(m)),el('small',null,n+'/'+w.day+' · '+Math.round(n/w.day*100)+'%'));r.append(h);
    for(var i=1;i<=c.days;i++){var e=entry(m.id,i),q=stat(c,i,e),td=el('td',q||(i>w.day?'yet':'')),o=el('span');if(e)o.append(carrot(ST[q]));td.append(o);if(!e&&i<=w.day)td.setAttribute('aria-label','아직');r.append(td)}bd.append(r)});
   tb.append(bd);bx.tabIndex=0;bx.setAttribute('role','region');bx.setAttribute('aria-label','출석표. 옆으로 밀어서 봐');bx.append(tb);s.append(bx);
   requestAnimationFrame(function(){bx.scrollLeft=Math.max(0,(w.day-5)*34)});
   s.append(legend(),el('p','cbnote','옆으로 밀면 다른 날도 보여'))}
  b.append(s);
  var k=kakao(c,w);
  if(k){var s2=el('section','cbs');s2.append(head('카톡에 붙일 글'),el('p','cbq',k),btn('cbadd','복사하기',function(){copy(k,'복사했어. 카톡에 붙여 넣어 줘')}));b.append(s2)}
  var s3=el('section','cbs'),n=entries().length;s3.append(head('인증 모두 내려받기',n+'개'),el('p','cbnote','엑셀에서 여는 CSV야. 표현 하나가 한 줄이라 단어장 만들 때 그대로 쓰면 돼'));
  var d=btn('cbadd','내려받기',down);d.disabled=!n;s3.append(d);b.append(s3)}

 function cell(v){v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return'"'+v.replace(/"/g,'""')+'"'}
 function csv(){
  var c=data().club,R0=['Day','날짜','쪽','이름','표현번호','표현','뜻','예문','예문 뜻','메모','문장','문장 뜻','생각','녹음 있음','올린 때'],out=[R0],nm={};
  data().members.forEach(function(m){nm[m.id]=nameOf(m)});
  entries().slice().sort(function(a,b){return a.day_no-b.day_no||a.created_at-b.created_at}).forEach(function(e){e.exprs.forEach(function(x,i){
   out.push([e.day_no,dateOf(c,e.day_no),e.pages,nm[e.user_id]||'',i+1,x.en,x.ko,x.ex,x.exKo,x.memo,e.sentence,e.sentence_ko,e.thought,e.audio_secs?'O':'',new Date(e.created_at+324e5).toISOString().slice(0,16).replace('T',' ')])})});
  return'\ufeff'+out.map(function(r){return r.map(cell).join(',')}).join('\r\n')}
 function down(){
  var name=(data().club.name+' 인증 '+today()+'.csv').replace(/[\\/:*?"<>|]/g,''),f=new Blob([csv()],{type:'text/csv;charset=utf-8'});
  try{var g=new File([f],name,{type:'text/csv'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[g]})){navigator.share({files:[g]}).catch(function(e){if(e.name!=='AbortError')link()});return}}catch(e){}
  link();
  function link(){var a=el('a'),u=URL.createObjectURL(f);a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);T().toast('내려받았어')}}

 /* 분량: 카톡에 올리던 글을 그대로 읽는다. '1일차 1-10', 'Day 4 31–39 (셋째 줄까지)' */
 function readPlan(txt,days){
  var ok=[],bad=[],seen={};
  String(txt).split(/\r?\n/).forEach(function(l){
   var t=l.trim();if(!t)return;
   var m=/^[^\dA-Za-z가-힣]*(?:day\s*(\d+)|(\d+)\s*일\s*차)\s*(?:[(（]\s*(?:\d+\s*(?:[\/.]|월)\s*\d+\s*일?\s*)?(?:[월화수목금](?:요일)?)?\s*[)）]|\d+\/\d+(?:\s*[(（]?[월화수목금](?:요일)?[)）]?)?(?=\s))?\s*[:：.)\-]?\s*(.*)$/i.exec(t),n=m&&+(m[1]||m[2]);
   /* '1주차 분량' 같은 제목 줄은 못 읽은 줄이 아니다 */
   if(!m&&/주차|week|분량|일정/i.test(t)&&!/\d\s*(?:쪽|p)?\s*[-–—~～]\s*\d/.test(t))return;
   if(!m&&!/\d/.test(t))return; /* 인사말 */
   if(!m){bad.push([t,'며칠째인지 못 찾았어']);return}
   if(n<1||n>days){bad.push([t,'Day '+days+'까지만 있어']);return}
   var p=/^(?:p\.?\s*)?(\d+)\s*(?:쪽|p\b\.?)?\s*(?:(?:[-–—~～]|부터|에서)\s*(?:p\.?\s*)?(\d+)\s*(?:쪽|p\b\.?)?(?:\s*까지)?)?\s*(.*)$/i.exec(m[3]);
   if(!p){bad.push([t,'쪽수를 못 찾았어']);return}
   if(p[2]&&+p[2]<+p[1]){bad.push([t,'쪽수가 거꾸로야']);return}
   if(seen[n]){bad.push([t,'Day '+n+'이 두 번 있어']);return}seen[n]=1;
   ok.push({day_no:n,pages:p[2]?p[1]+'–'+p[2]:p[1],note:p[3].replace(/^[(（\s,·:]+|[)）\s]+$/g,'').slice(0,160)})});
  ok.sort(function(a,b){return a.day_no-b.day_no});return{ok:ok,bad:bad}}
 function table(L,c){var t=el('table','cbpl'),b=el('tbody');L.forEach(function(p){var r=el('tr');r.append(el('th',null,'Day '+p.day_no),el('td',null,md(dateOf(c,p.day_no),true)));var x=el('td');x.append(el('b',null,p.pages+'쪽'));if(p.note)x.append(el('small',null,p.note));r.append(x);b.append(r)});t.append(b);return t}
 function plan(b,c){
  var s=el('section','cbs'),w=el('div','cbf'),l=el('label',null,'카톡에 올리던 글을 그대로 붙여 넣어');l.htmlFor='cbPlanT';
  var t=el('textarea');t.id='cbPlanT';t.rows=5;t.maxLength=8000;t.value=A.text;t.placeholder='1일차 1-10\n2일차 11-20\n3일차 21-31 (셋째 줄까지)';
  s.append(head('분량 넣기','한 주치만 넣어도 돼'));w.append(l,t);s.append(w);var o=el('div');s.append(o);b.append(s);
  var show=function(){o.textContent='';if(!A.text.trim())return;var r=readPlan(A.text,c.days);
   if(r.bad.length){var x=el('div','cbbad');x.append(el('b',null,'못 읽은 줄 '+r.bad.length+'개'));r.bad.forEach(function(z){var q=el('p',null,z[0]);q.append(el('small',null,z[1]));x.append(q)});o.append(x)}
   if(r.ok.length){o.append(table(r.ok,c));
    /* 한 주치만 넣으면 다음 날 초안과 쪽이 어긋날 수 있다 */
    var la=r.ok[r.ok.length-1],nx=la.day_no<c.days&&planOf(la.day_no+1).pages,e1=+la.pages.split('–').pop(),s1=parseInt(nx,10);
    if(s1&&s1!==e1&&s1!==e1+1)o.append(el('p','cbnote','Day '+(la.day_no+1)+'은 아직 '+nx+'쪽으로 되어 있어. 다음 주 분량도 넣으면 맞춰져'));
    var g=btn('cbgo',r.ok.length+'일 저장하기',function(){
     var hit=r.ok.filter(function(p){return planOf(p.day_no).pages!==p.pages&&entries().some(function(e){return e.day_no===p.day_no})}),go=function(){saveRoom0('plan',r.ok,function(){r.ok.forEach(setPlan)}).then(function(){A.text='';T().toast(r.ok.length+'일 분량을 저장했어');drawAd()},function(){T().toast('저장하지 못했어. 다시 눌러 줘')})};
     if(!hit.length)go();else Promise.resolve(T().confirm({title:'분량을 바꿀까?',msg:hit.map(function(p){return'Day '+p.day_no}).join(', ')+'은 이미 올린 인증이 있어. 올린 글은 그대로 남아.',ok:'바꾸기'})).then(function(y){if(y)go()})});g.id='cbPlanSave';o.append(g)}};
  t.oninput=function(){A.text=t.value;grow(t);show()};show();
  var s2=el('section','cbs');s2.append(head('지금 분량',c.days+'일'),table(data().plan,c));b.append(s2)}

 function about(b,c){
  var s=el('section','cbs'),v=A.room||{book:c.book,author:c.author,notice:c.notice,links:(c.links||[]).map(function(l){return{name:l.name,url:l.url}})};
  /* 저장하기 전에 다른 탭에 다녀와도 쓰던 글이 남는다 (R-092) */
  var un=el('p','cbnote','아직 저장 안 했어'),ch=function(){A.room=v;un.hidden=false};un.hidden=!A.room;
  var f=function(o,k,label,max,rows){var id='cbf'+(++fid),w=el('div','cbf'),l=el('label',null,label),t=el('textarea');l.htmlFor=id;t.id=id;t.rows=rows||1;t.maxLength=max;t.value=o[k]||'';t.oninput=function(){if(!rows&&/\n/.test(t.value))t.value=t.value.replace(/\s*\n\s*/g,' ');o[k]=t.value;grow(t);say(w,'');ch()};w.append(l,t);return w};
  s.append(head('책과 공지'),f(v,'book','책 제목',80),f(v,'author','지은이',60),f(v,'notice','공지',2000,3));
  var box=el('div'),add=btn('cbadd','+ 자료 링크',function(){v.links.push({name:'',url:''});ch();li()});
  function li(){box.textContent='';v.links.forEach(function(l,i){var g=el('div','cbxp'),h=el('div','cbxh');h.append(el('b',null,'자료 '+(i+1)),btn('cbedit','빼기',function(){v.links.splice(i,1);ch();li()}));var u=f(l,'url','https 주소',500);u.dataset.url=i;g.append(h,f(l,'name','이름',40),u);box.append(g)});add.hidden=v.links.length>=10;box.querySelectorAll('textarea').forEach(grow)}
  li();s.append(box,add,un,btn('cbgo','저장하기',function(){
   var L=v.links.filter(function(l){return l.url.trim()||l.name.trim()}),bad=v.links.findIndex(function(l){return(l.url.trim()||l.name.trim())&&!/^https:\/\/[^\s]+$/.test(l.url.trim())});
   if(bad>=0){var w=box.querySelector('[data-url="'+bad+'"]');say(w,'https://로 시작하는 주소를 넣어 줘');w.querySelector('textarea').focus();return}
   if(!v.book.trim()){T().toast('책 제목을 적어 줘');return}
   var pt={book:v.book.trim(),author:v.author.trim(),notice:v.notice.trim(),links:L.map(function(l){return{name:l.name.trim(),url:l.url.trim()}})};
   saveRoom0('update',pt,function(){Object.assign(c,pt)}).then(function(){A.room=null;T().toast('저장했어');drawAd()},function(){T().toast('저장하지 못했어. 다시 눌러 줘')})}));
  b.append(s);
  var s2=el('section','cbs');s2.append(head('초대 링크'));
  if(c.code)s2.append(el('p','cbq',invite(c)),btn('cbadd','복사하기',function(){copy(invite(c),'초대 링크를 복사했어')}));else s2.append(el('p','cbnote','서버에 연결하면 여기에 링크가 생겨'));b.append(s2);
  var s3=el('section','cbs'),ms=data().members;s3.append(head('멤버',ms.length+'/'+c.cap+'명'));
  ms.forEach(function(m){var r=el('div','cbmem');r.append(el('b',null,nameOf(m)));if(m.id==='me')r.append(el('small',null,'방장'));else r.append(btn('cbedit','내보내기',function(){Promise.resolve(T().confirm({title:nameOf(m)+' 내보낼까?',msg:'이 방을 더 볼 수 없고, 올린 인증도 방에서 안 보여.',ok:'내보내기',danger:true})).then(function(y){if(!y)return;saveRoom0('kick',m.id,function(){drop(m.id)}).then(function(){T().toast(nameOf(m)+' 내보냈어');drawAd()},function(){T().toast('내보내지 못했어. 다시 눌러 줘')})})}));s3.append(r)});
  b.append(s3)}
 function invite(c){return location.origin+location.pathname+'?club='+encodeURIComponent(c.code)}

 /* ===== 초대 링크로 들어오기 (?club=코드) =====
    로그인하러 갔다 오면 주소의 코드가 사라져서 sessionStorage에도 둔다. 끝나거나 닫으면 지운다 */
 var CK='tgclub-code',inv=null,busy=false;
 function norm(v){v=String(v||'').replace(/\s/g,'').toUpperCase();return/^[A-Z0-9]{4,12}$/.test(v)?v:v?'?':''}
 function code(){
  var q=new URLSearchParams(location.search);
  if(q.has('club')){var c=norm(q.get('club'))||'?';try{sessionStorage.setItem(CK,c)}catch(e){}return c}
  try{return sessionStorage.getItem(CK)||''}catch(e){return''}}
 function forget(){inv=null;try{sessionStorage.removeItem(CK)}catch(e){}clean()}
 /* 주소에서 코드만 지운다. 방을 열기 전에 지워야 닫은 뒤 새로고침해도 초대 장이 또 뜨지 않는다 */
 function clean(){
  try{var u=new URL(location.href);if(u.searchParams.has('club')){u.searchParams.delete('club');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}}catch(e){}}
 /* 첫 화면·로그인·이름 짓기·다른 창이 모두 끝난 뒤에 보여 준다 */
 function clear(){
  var o=$('#onboarding'),s=$('#session');
  return!document.querySelector('.tgg,.tga-bg,.cbkko,dialog[open]')&&!(o&&!o.hidden)&&!(s&&!s.hidden)&&!(room&&!room.hidden)}
 function serverOn(){return!!mock||!!(window.TGAUTH&&window.TGAUTH.ready()&&!/[?&](debug|demo)=1/.test(location.search))}
 function waitInvite(){
  inv=code();if(!inv)return;
  var t=setInterval(function(){
   if(!inv){clearInterval(t);return}
   if(busy||!clear())return;
   if(!serverOn()||mock){clearInterval(t);showInvite();return}
   busy=true;window.TGAUTH.user().then(function(u){busy=false;if(inv&&u&&!u.guest&&clear()){clearInterval(t);showInvite()}},function(){busy=false})},400);
  /* 이름을 지은 뒤 바로 녹음이 시작되지 않게: 초대 장이 먼저다 */
  document.addEventListener('click',function(e){var o=$('#onboarding'),i=$('#v2Name');if(inv&&e.target.closest&&e.target.closest('#lvSave')&&o&&!o.hidden&&i&&/[A-Za-z]/.test(i.value))window.__nameOnly=true},true)}
 function peek(c){
  if(c==='?')return Promise.reject({reason:'club_not_found'});
  if(online())return api().then(function(a){return a.peek(c)});
  var x=data().club;return Promise.resolve({name:x.name,book:x.book,author:x.author,starts_on:x.starts_on,ends_on:dateOf(x,x.days),days:x.days,count:data().members.length-1,cap:x.cap,sample:true})}
 function showInvite(){
  if(!room){room=el('section','cbroom');room.id='clubRoom';document.body.append(room)}
  clean();room.setAttribute('aria-label','원서읽기 초대');room.hidden=false;document.body.style.overflow='hidden';room.scrollTop=0;
  try{if(!(history.state&&history.state.club))history.pushState({club:1},'')}catch(e){}
  blankRoom('초대 장을 여는 중…');
  peek(inv).then(function(p){if(room.hidden)return;if(p.member){enterRoom();return}drawInvite(p)},function(e){if(!room.hidden)inviteErr(e)})}
 function inviteErr(e){
  var r=e&&e.reason,no=r==='club_not_found',full=r==='club_full',out=r==='kicked';
  if(no||full||out){forget();blankRoom(no?'링크를 다시 확인해 줘':full?'자리가 다 찼어':'이 방에는 들어갈 수 없어',no?'은진이 보낸 링크를 그대로 눌러 줘':'은진에게 말해 줘');return}
  blankRoom('초대 장을 못 열었어',why(e)||'잠깐 뒤에 다시 해 볼래?',true);
  var b=room.querySelector('.cbgo');if(b)b.onclick=showInvite}
 /* 코드 없이 온 사람: 어떤 모임인지는 누구나 본다. 참여코드가 맞아야 멤버가 된다 (R-156, 서버 club_join이 확인) */
 function lobby(){var x=sample().club;drawInvite({name:x.name,book:x.book,author:x.author,starts_on:x.starts_on,ends_on:dateOf(x,x.days),days:x.days,sample:!online(),ask:true})}
 function drawInvite(p){
  if(p.full){inviteErr({reason:'club_full'});return}
  room.textContent='';var h=el('header','cbh'),ti=el('b',null,p.ask?'원서읽기':'초대 장');if(p.sample)ti.append(el('span','cbtag','예시'));
  h.append(btn('cbx','✕',function(){forget();close()}),ti,el('i'));h.firstChild.setAttribute('aria-label','닫기');
  var b=el('div','cbb'),s=el('section','cbtop'),im=new Image(),c=el('div','cbt');im.src='assets/v2/guild/book.webp';im.alt='';im.className='cbart';
  c.append(el('p','cbk',p.name),el('h2','cbbig',p.book),el('p','cbsub',p.author||''),el('p','cbsub',md(p.starts_on)+'~'+md(p.ends_on)+' · 평일 '+p.days+'일'));
  var ul=el('ol','cbdo');[['읽기','평일마다 하루 10쪽쯤'],['적기','새 표현 하나, 마음에 든 문장 하나'],['소리 내기','적은 것을 읽어서 녹음']].forEach(function(x){var l=el('li');l.append(el('b',null,x[0]),el('span',null,x[1]));ul.append(l)});c.append(ul);
  var ask=null,box=null,word=p.ask?'참여하기':'입장하기';
  if(p.ask){box=el('div','cbf cbcode');var lb=el('label',null,'참여코드');lb.htmlFor='cbCode';ask=el('input');ask.id='cbCode';ask.type='text';ask.maxLength=12;ask.placeholder='6글자';ask.autocomplete='off';ask.autocapitalize='characters';ask.spellcheck=false;ask.enterKeyHint='go';
   ask.oninput=function(){say(box,'')};ask.onkeydown=function(e){if(e.key==='Enter'&&!e.isComposing){e.preventDefault();go.click()}};box.append(lb,ask);c.append(box)}
  else if(inv&&inv!=='?')c.append(el('p','cbnote cbin','참여코드 '+inv));
  var go=btn('cbgo',word,function(){
   if(ask){var v=norm(ask.value);if(v.length!==6||(p.sample&&v!=='ABC234')){say(box,v?'코드를 다시 확인해 줘':'은진에게 받은 코드를 적어 줘');ask.focus();return}inv=v}
   go.disabled=true;go.textContent='들어가는 중…';
   (online()?api().then(function(a){return a.join(inv)}):Promise.resolve()).then(enterRoom,function(e){
    if(ask&&e&&e.reason==='club_not_found'){go.disabled=false;go.textContent=word;say(box,'코드를 다시 확인해 줘');ask.focus();return}
    if(ask&&e&&e.reason==='auth'){go.disabled=false;go.textContent=word;say(box,'로그인하면 참여할 수 있어');return}
    if(e&&/^(club_not_found|club_full|kicked)$/.test(e.reason)){inviteErr(e);return}
    go.disabled=false;go.textContent='다시 '+word;T().toast(why(e)||'들어가지 못했어. 다시 눌러 줘')})});
  c.append(go,el('p','cbnote cbin',p.ask?(p.sample?'예시 코드는 ABC234':'코드는 은진이 알려 줘'):p.count?'지금 '+p.count+'명 있어 · '+p.cap+'명까지':p.cap+'명까지 들어올 수 있어'));
  s.append(im,c);b.append(s);room.append(h,b)}
 function enterRoom(){
  forget();try{if(T().joined&&!T().joined(CID))T().leave(CID)}catch(e){} /* leave는 참여/나가기 토글이다 */
  D=null;fetchRoom.seen=false;room.setAttribute('aria-label','원서읽기 방');open()}

 /* 카톡 안 브라우저에서는 Google 로그인이 막힌다: 바깥 브라우저로 보낸다 */
 function kakaoOut(){
  if(!/KAKAOTALK/i.test(navigator.userAgent)||!(code()||serverOn()))return false;
  var go=function(){location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href)};
  var o=el('section','cbroom cbkko');o.setAttribute('aria-label','다른 브라우저로 열기');
  var b=el('div','cbb'),s=el('section','cbtop'),im=new Image(),c=el('div','cbt');im.src='assets/v2/guild/book.webp';im.alt='';im.className='cbart';
  c.append(el('h2','cbbig','브라우저에서 열어 줘'),el('p','cbsub','카톡 안에서는 Google 로그인이 안 돼'),btn('cbgo','브라우저로 열기',go));
  var w=el('div','cbhow'),m=el('span','cbdots');m.setAttribute('aria-hidden','true');m.append(el('i'),el('i'),el('i'));
  var t=el('p');t.append('안 열리면 화면 아래나 위의 메뉴를 누르고 ',el('b',null,'다른 브라우저로 열기'),'를 골라 줘');w.append(m,t);c.append(w,btn('cbadd','링크 복사하기',function(){copy(location.href,'링크를 복사했어')}));
  s.append(im,c);b.append(s);o.append(b);document.body.append(o);
  try{if(!sessionStorage.getItem('tgclub-out')){sessionStorage.setItem('tgclub-out','1');go()}}catch(e){}
  return true}
 function boot(){if(!kakaoOut())waitInvite();if(window.TGAUTH&&window.TGAUTH.onChange)window.TGAUTH.onChange(function(){hat=0;if(online())homeRow()})}
 if(document.readyState==='complete')setTimeout(boot,0);else addEventListener('load',function(){setTimeout(boot,0)});

 /* ===== 홈 한 줄: 원서읽기 멤버에게만. 오늘 분량을 보여 주고, 누르면 바로 인증하기 (R-023) ===== */
 var hrow=null,hat=0;
 function homeInfo(){
  var on=online();if(on?!live():!(T().joined&&T().joined(CID)))return null;
  var c=data().club,w=where(c),pg=function(n){return planOf(n).pages?planOf(n).pages+'쪽':''},j=function(a,b){return b?a+' · '+b:a};
  if(w.p==='after')return null;
  if(w.p==='before')return{t:j(md(c.starts_on)+' 시작',pg(1)&&'첫날 '+pg(1)),go:0};
  if(w.p==='rest'){var m=0;for(var i=(w.week-1)*5+1;i<=w.day;i++)if(!entry('me',i))m++;return m?{t:'이번 주 '+m+'개 남았어',go:0,todo:true}:null}
  return entry('me',w.day)?{t:'오늘 끝!'+(w.day<c.days&&pg(w.day+1)?(wd(today())===5?' 월요일은 ':' 내일은 ')+pg(w.day+1):''),go:0,ok:true}:{t:j('Day '+w.day,pg(w.day)),go:w.day,todo:true}}
 function homeRow(){
  /* 서버에서는 로그인한 사람만, 10분에 한 번까지만 불러온다 */
  if(online()&&!(room&&!room.hidden)&&Date.now()-hat>6e5){hat=Date.now();
   (mock?Promise.resolve({}):window.TGAUTH.user()).then(function(u){if(room&&!room.hidden)return;if(!u||u.guest){hat=0;if(live()){D=null;if(hrow)hrow.remove()}return}return load().then(function(d){if(!d&&live())D=null;homeRow()})}).catch(function(){hat-=54e4})}
  var x=homeInfo(),done=$('#todayDone'),box=done&&!done.hidden?done:$('#todayBox');if(!box)return;
  if(!x){if(hrow)hrow.remove();return}
  if(!hrow)hrow=btn('cbhome');
  var go=x.go&&draft(x.go)?'이어서 쓰기':'인증하기';
  hrow.textContent='';hrow.className='cbhome'+(x.ok?' ok':'');
  hrow.append(el('b',null,'원서읽기'),el('span',null,x.t),el('i',null,x.go?go:'›'));hrow.lastChild.className=x.go?'go':'';
  hrow.setAttribute('aria-label','원서읽기 '+x.t+(x.go?' '+go:' 방 열기'));
  hrow.onclick=function(){open();if(x.go&&data()&&!entry('me',x.go))form(x.go)};
  var q=box.id==='todayBox'&&box.querySelector('#shqChip');
  if(q){if(q.previousElementSibling!==hrow)q.before(hrow)}else if(hrow.parentNode!==box)box.append(hrow)}

 window.TGCLUB={id:CID,/* 서버에서 확인한 멤버인지. 저장하지 않아서 로그아웃하면 사라진다 (R-126) */member:live,open:open,homeRow:homeRow,close:close,enter:function(joined){if(joined||online())open();else{if(!room){room=el('section','cbroom');room.id='clubRoom';document.body.append(room)}room.setAttribute('aria-label','원서읽기');room.hidden=false;document.body.style.overflow='hidden';room.scrollTop=0;try{if(!(history.state&&history.state.club))history.pushState({club:1},'')}catch(e){}lobby()}},
  /* 시험용 */ _:{stat:function(n,t){var c=data().club;return stat(c,n,t?{day_no:n,created_at:Date.parse(t)}:null)},where:where,dateOf:dateOf,late:late,sunday:sunday,sample:sample,split:split,readPlan:readPlan,csv:csv,kakao:function(){return kakao(data().club,where(data().club))},fail:false,invite:function(c){inv=c;showInvite()},api:function(a){mock=a;D=null;A.room=null;hat=0;fetchRoom.seen=false},at:function(d){fake=d;view=Math.max(1,where(data().club).day);if(room&&!room.hidden)draw()}}};
})();
