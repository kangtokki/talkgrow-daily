/* 진짜 멤버와 잇기: 이름, 나누기, 피드, 시리얼로그. 로그인 서버(config.js)가 있을 때만 켜지고, 체험(?demo=1)과 시험(?debug=1) 주소에서는 예시를 그대로 보인다.
   나누기와 이름은 이 폰에 적어 두고 보낸다. 끊겨도 다음에 다시 보낸다(특히 '나만 보기'는 꼭 도착해야 한다) */
(function(){
 var KEY='tgdaily-live',mock=null,TTL=60000,cache={},sr={at:0,list:[],state:''};
 var T=function(){return window.TGV2},toast=function(t){T().st.toast(t,3000)};
 function on(){return !!mock||!!(window.TGAPI&&window.TGAPI.ready()&&window.TGAUTH&&window.TGAUTH.ready()&&!/[?&](debug|demo)=1/.test(location.search))}
 function api(){return mock||window.TGAPI}
 function box(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}}
 function keep(f){var b=box();b.q=b.q||{};f(b);try{localStorage.setItem(KEY,JSON.stringify(b))}catch(e){}}
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 function redraw(){if(T())T().st.after()}

 /* ── 이름: 방 명단, 출석표, 피드에 보이는 이름. 바뀌었을 때만 보낸다 ── */
 var naming=null;
 function name(){
  if(!on()||!T())return Promise.resolve(false);
  var n=T().getName();if(!n||n==='나')return Promise.resolve(false);
  return naming||(naming=api().session().then(function(s){
   if(box().name===s.userId+'|'+n)return false;
   return api().profile.save({nickname:n}).then(function(){keep(function(b){b.name=s.userId+'|'+n});return true});
  }).finally(function(){naming=null}));
 }

 /* ── 나누기 ── */
 function opts(s){var S=T().share;return {share:S.can(s)&&S.on(s),fix:S.fix(s)}}
 function send(s,want){
  if(s.date===T().todayKey()&&S0(s)){var o=opts(s);return api().talks.save(s,{share:want,fix:o.fix,uploadAudio:false}).then(function(){return true})}
  return api().talks.share(s.id,want);
 }
 function S0(s){return T().share.can(s)}
 var chain=Promise.resolve();
 function share(s,want){
  if(!on())return;
  keep(function(b){b.q[s.id]=want?1:0});
  chain=chain.then(function(){return flush(s.id)});
 }
 function flush(say){
  if(!on()||!T())return Promise.resolve();
  var q=box().q||{},ids=Object.keys(q);
  return ids.reduce(function(p,id){return p.then(function(){
   var s=T().share.find(id),want=!!q[id];
   if(!s){keep(function(b){delete b.q[id]});return want?null:api().talks.share(id,false).catch(function(){keep(function(b){b.q[id]=0})})}
   return send(s,want).then(function(ok){
    keep(function(b){if(!!b.q[id]===want)delete b.q[id]});cache={};
    if(!ok&&want){T().share.undo(s);if(say===id)toast('이 답은 서버에 없어서 나누지 못했어')}
    redraw();
   }).catch(function(e){
    if(e&&e.reason==='banned'){keep(function(b){delete b.q[id]});T().share.undo(s);toast('지금은 나누기를 쓸 수 없어. 은진에게 말해 줘');return}
    if(say===id)toast(want?'아직 못 보냈어. 인터넷이 되면 다시 보낼게':'아직 멤버에게 보여. 인터넷이 되면 바로 내릴게');
   })})},Promise.resolve());
 }

 /* ── 지우기: 되돌리기 5초가 지나면 서버의 글·사진·백업도 지운다. 끊겼으면 적어 뒀다가 다시 (R-053) ── */
 var HOLD=7000,dt=0;
 function plan(ms){clearTimeout(dt);dt=setTimeout(function(){chain=chain.then(sweep)},ms)}
 function gone(s){ // 기록을 통째로 지움
  if(!on()||!s)return;
  keep(function(b){b.del=b.del||{};b.del[s.id]={k:T().isSeeReal(s)?'sr':'talk',at:Date.now(),vis:T().isSeeReal(s)||T().share.on(s)?1:0}});plan(HOLD+200);
 }
 function cut(s,last){ // 시도 하나만 지움(지우기 직전에 부른다). 서버에는 마지막 시도가 올라가 있다
  if(!on()||!s||!T().share.on(s))return;
  keep(function(b){b.del=b.del||{};var o=b.del[s.id];b.del[s.id]={k:'cut',n:o&&o.k==='cut'?o.n:s.takes.length,at:Date.now(),last:last||(o&&o.last)?1:0}});plan(HOLD+200);
 }
 function dels(){var d=box().del||{};return Object.keys(d).filter(function(i){return d[i].k!=='cut'})}
 function sweep(){
  if(!on()||!T()||!T().demo.ready())return Promise.resolve();
  var d=box().del||{};
  return Object.keys(d).reduce(function(p,id){return p.then(function(){
   var x=d[id],s=T().share.find(id),age=Date.now()-x.at,drop=function(){keep(function(b){if(b.del&&b.del[id]&&b.del[id].at===x.at)delete b.del[id]})};
   if(age>=0&&age<HOLD){plan(HOLD-age+200);return}
   if(x.k==='cut'){
    drop();if(!s||s.takes.length>=x.n||!T().share.on(s))return; // 되돌렸거나 이미 내린 글
    if(s.date===T().todayKey())keep(function(b){b.q[id]=1});
    else if(x.last){T().share.undo(s);keep(function(b){b.q[id]=0});toast('지운 시도는 멤버에게도 안 보이게 내렸어')}
    else return;
    redraw();return flush(id);
   }
   if(s){drop();return} // 되돌렸다
   var bad=false,Y=!mock&&window.TGSYNC;
   return (Y?Y.push().catch(function(){bad=true}):Promise.resolve()).then(function(){return (x.k==='sr'?api().seereal:api().talks).remove(id)}).then(function(){
    cache={};keep(function(b){delete b.q[id]});
    if(bad||Y&&Y.has(id))plan(30000);else drop();
   }).catch(function(){if(x.vis&&!x.told){keep(function(b){if(b.del&&b.del[id])b.del[id].told=1});toast('멤버에게는 아직 보일 수 있어. 인터넷이 되면 바로 지울게')}});
  })},Promise.resolve());
 }

 /* ── 피드: 같은 질문에 답한 멤버 + 오늘 다른 질문에 답한 멤버 ── */
 function kst(){return new Date(Date.now()+324e5).toISOString().slice(0,10)}
 function when(ts){var d=new Date(ts),p=function(n){return ('0'+n).slice(-2)};return (d.toDateString()===new Date().toDateString()?'오늘':(d.getMonth()+1)+'월 '+d.getDate()+'일')+' '+p(d.getHours())+':'+p(d.getMinutes())}
 function item(r){
  var c=r.corrected||{},n=(r.counts||{});
  return {id:r.id,m:{id:r.userId,name:r.nickname,live:true},e:{q:r.question||'',text:r.transcript||'',fix:c.corrected||'',when:when(r.at),tag:"Today's Topic",clap:n.clap||0,fire:n.fire||0,mine:n.mine||[],
   ex:(Array.isArray(c.phrases)?c.phrases:[]).filter(function(p){return p&&p.en}).map(function(p){return {en:String(p.en),ko:String(p.ko||''),pos:'',kind:'구'}})}};
 }
 function load(cur){
  var k=cur.q,c=cache[k];if(c&&(c.state==='load'||Date.now()-c.at<TTL))return c;
  c=cache[k]={at:Date.now(),state:'load',same:c?c.same:[],other:c?c.other:[]};
  Promise.all([api().talks.feed({question:cur.q,limit:40}),api().talks.feed({day:kst(),limit:40})]).then(function(r){
   var seen={},same=r[0].filter(function(x){return !x.mine}),other=r[1].filter(function(x){return !x.mine});
   same.forEach(function(x){seen[x.id]=1});other=other.filter(function(x){return !seen[x.id]});
   var ids=same.concat(other).map(function(x){return x.id});
   return (ids.length?api().social.reactions('talk',ids).catch(function(){return {}}):Promise.resolve({})).then(function(n){
    var f=function(x){x.counts=(n||{})[x.id];return item(x)};
    c.same=same.reverse().map(f);c.other=other.map(f);c.state='ok';c.at=Date.now();redraw()});
  }).catch(function(e){c.state=e&&e.reason==='offline'?'offline':'err';c.at=Date.now();redraw()});
  return c;
 }
 function same(cur){return cur?load(cur).same.slice():[]}
 function state(cur){return cur?load(cur):{state:'ok',same:[],other:[]}}
 function again(){cache={};sr.at=0;redraw()}
 /* 불러오는 중, 못 불러옴 한 줄 */
 function note(s){
  if(s==='load')return el('p','fempty','멤버들 답을 불러오고 있어');
  if(s==='ok')return null;
  var b=el('div','lvnote');b.append(el('p',null,s==='offline'?'인터넷이 끊겼어. 연결되면 다시 눌러 줘':'멤버들 답을 못 불러왔어'));
  var k=el('button','btn ghost','다시 불러오기');k.type='button';k.onclick=again;b.append(k);return b;
 }
 /* 카드: 이름을 눌러도 갈 곳이 없으니 글자로 두고, 오른쪽은 신고·차단 */
 function card(c,x){
  var m=x.m,av=c.querySelector('.av'),go=c.querySelector('.go');
  if(av){var s=el('span','av');s.innerHTML=av.innerHTML;av.replaceWith(s)}
  if(go){var k=el('button','go lvmore','⋯');k.type='button';k.setAttribute('aria-label',m.name+'의 글 신고 · 차단');k.onclick=function(){menu('talk',x.id,m)};go.replaceWith(k)}
  c.querySelectorAll('.react').forEach(function(b,i){
   var n=i?'fire':'clap',own=x.e.mine.indexOf(n)>=0,num=b.querySelector('b');
   var put=function(){b.classList.toggle('on',own);b.setAttribute('aria-pressed',String(own));num.textContent=String(x.e[n])};put();
   b.setAttribute('aria-label',i?'불꽃':'박수');
   b.onclick=function(){if(b.disabled)return;b.disabled=true;own=!own;x.e[n]=Math.max(0,x.e[n]+(own?1:-1));put();
    api().social.react('talk',x.id,n,own).then(function(r){if(r&&r[n]!=null){x.e[n]=r[n];x.e.mine=r.mine||[]}put()}).catch(function(){own=!own;x.e[n]=Math.max(0,x.e[n]+(own?1:-1));put();toast('못 보냈어. 조금 뒤에 다시 눌러 줘')}).then(function(){b.disabled=false})};
  });
  return c;
 }
 function menu(kind,id,m){
  var gone=function(t){return function(){toast(t);again()}},no=function(){toast('못 보냈어. 조금 뒤에 다시 눌러 줘')};
  T().sheet(m.name+'의 글','신고한 사람이 누구인지는 알려 주지 않아.',[
   ['신고하기',function(){api().safety.report(kind,id,'other').then(gone('신고했어. 은진이 확인할게')).catch(no)}],
   [m.name+' 차단하기',function(){T().club.confirm({title:m.name+'의 글을 안 볼까?',msg:'서로의 글과 시리얼로그가 안 보여.',ok:'차단하기',danger:true}).then(function(y){if(y)api().safety.block(m.id,true).then(gone('차단했어')).catch(no)})}],
   ['닫기']]);
 }

 /* ── 시리얼로그 ── */
 function srList(){
  if(sr.state!=='load'&&Date.now()-sr.at>TTL){
   sr.state='load';
   api().seereal.feed({limit:40}).then(function(r){sr.list=r.filter(function(x){return !x.mine&&x.photoUrl}).map(function(x){
     return {id:x.id,uid:x.userId,live:true,name:x.nickname,photo:x.photoUrl,text:x.transcript||'',fix:x.corrected||'',ts:x.createdAt,at:when(x.createdAt),cat:x.category||'일상',audio:x.audioUrl||null,secs:x.audioUrl&&x.secs||Math.max(1,Math.round(((x.corrected||x.transcript||'').match(/[A-Za-z']+/g)||[]).length*.42+1)),
      ex:(Array.isArray(x.phrases)?x.phrases:[]).filter(function(p){return p&&p.en}).map(function(p){return {en:String(p.en),ko:String(p.ko||'')}})}});sr.state='ok'})
    .catch(function(e){sr.state=e&&e.reason==='offline'?'offline':'err'}).then(function(){sr.at=Date.now();redraw()});
  }
  return sr.list;
 }
 /* ── 다음 주 같이하기 (R-168). 예약·매칭·오늘 말했는지는 서버가 정한다: challenge_status, challenge_board.
    마지막으로 받은 것을 적어 두고 그린다. 끊겼을 때도 지어낸 친구는 나오지 않는다 ── */
 var ct={at:0,busy:null,gen:0};
 function addDay(k,n){var d=new Date(k+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
 function monday(){var k=kst();return addDay(k,-((new Date(k+'T00:00:00Z').getUTCDay()+6)%7))}
 function chLoad(){
  var A=api().challenge,gen=ct.gen;if(!A)return Promise.resolve();
  if(ct.busy)return ct.busy;ct.at=Date.now();
  return ct.busy=api().session().then(function(s){return Promise.all([A.status(),A.board()]).then(function(r){
    var g=r[0].nextGroup,a=g&&!g.solo?A.people(r[0].nextWeek).catch(function(){return []}):[];
    return Promise.all([a,r[1].mode==='random'?A.pokes(kst()).catch(function(){return []}):[]]).then(function(x){
     if(gen!==ct.gen)return;
     var was=JSON.stringify(box().ch||null),now={uid:s.userId,st:{nextWeek:r[0].nextWeek,reserved:!!r[0].reserved,group:g||null},bd:{week:r[1].week,day:r[1].day,mode:r[1].mode,members:r[1].members||[]},np:x[0]};
     if(was!==JSON.stringify(now)){keep(function(b){b.ch=now});redraw()}
     poked(x[1]);
    })})}).catch(function(){}).then(function(){ct.busy=null});
 }
 function ch(){
  if(!api().challenge)return null;
  if(Date.now()-ct.at>TTL)setTimeout(chLoad,0);
  var c=box().ch,o={reserved:false,match:null,next:null,list:[],all:[]};if(!c)return o;
  var mon=monday(),today=c.bd.day===kst(),srs={},nx=c.st.nextWeek===addDay(mon,7);
  if(c.bd.week===mon&&c.bd.mode==='random'){
   srList().forEach(function(x){if(!srs[x.uid])srs[x.uid]=x});
   o.list=c.bd.members.filter(function(m){return !m.me}).map(function(m){var s=srs[m.userId];
    return {id:m.userId,name:m.nickname,live:true,done:today&&!!m.done,week:m.weekDone||0,days:0,entries:[],seereal:s?{ts:s.ts}:null,srId:s?s.id:null}});
   o.match={week:mon,members:o.list.map(function(m){return m.id})};
  }
  if(nx){o.reserved=c.st.reserved;if(c.st.group)o.next={week:c.st.nextWeek,solo:!!c.st.group.solo,members:c.np.map(function(p){return p.userId})}}
  o.all=o.list.concat(nx?c.np.filter(function(p){return !o.list.some(function(m){return m.id===p.userId})}).map(function(p){return {id:p.userId,name:p.nickname,live:true,soon:true,days:0,entries:[]}}):[]);
  return o;
 }
 function reserve(v){
  return api().challenge.reserve(v).then(function(){ct.gen++;ct.busy=null;return chLoad()}).then(function(){var c=box().ch;if(c&&c.st.reserved!==!!v)keep(function(b){b.ch.st.reserved=!!v});return true})
   .catch(function(e){var r=e&&e.reason;toast(r==='closed'?'예약이 끝났어. 월요일에 다시 열려':r==='auth'||r==='guest'?'로그인하면 예약할 수 있어':r==='offline'?'인터넷이 끊겼어. 연결되면 다시 눌러 줘':'못 보냈어. 조금 뒤에 다시 눌러 줘');return false});
 }
 function poke(id){
  api().challenge.poke(id).catch(function(e){
   if(e&&e.reason==='already_done'){ct.at=0;chLoad();toast('벌써 말했대!');return}
   T().st.setNudge(id,false);redraw();toast('콕을 못 보냈어. 조금 뒤에 다시 눌러 줘')});
 }
 function poked(ids){ // 오늘 나를 찌른 친구는 알림함에 한 번
  var k=kst(),b=box(),old=b.pk&&b.pk.d===k?b.pk.l:[],add=ids.filter(function(i){return old.indexOf(i)<0});if(!add.length)return;
  keep(function(b){b.pk={d:k,l:old.concat(add)}});
  add.forEach(function(i){var m=(ch()||{all:[]}).all.find(function(m){return m.id===i});if(m){var t=m.name+(T().st.jong(m.name)?'이':'가')+' 나를 콕 찔렀어! 오늘 1분 말해 볼까?';T().note(t);toast(t)}});
 }
 function person(m){
  var S=T().st,l=[];
  if(!m.soon&&!m.done&&!S.nudged(m.id))l.push(['콕 찌르기',function(){S.setNudge(m.id,true);toast(m.name+'에게 콕! 말하러 오라고 했어');redraw()}]);
  l.push(['닫기'],[m.name+' 차단하기',function(){T().club.confirm({title:m.name+'의 글을 안 볼까?',msg:'서로의 글과 시리얼로그가 안 보이고, 다음 주부터 같이 묶이지 않아.',ok:'차단하기',danger:true}).then(function(y){if(y)api().safety.block(m.id,true).then(function(){toast('차단했어');again()},function(){toast('못 보냈어. 조금 뒤에 다시 눌러 줘')})})}]);
  T().sheet(m.name,m.soon?'월요일부터 같이 말할 친구야':(m.done?'오늘 말했어':'오늘은 아직이야')+'. 이번 주 '+m.week+'일 말했어',l);
 }
 function chReset(){ct={at:0,busy:null,gen:ct.gen+1}}

 function sent(){if(on()&&window.TGSYNC)setTimeout(function(){window.TGSYNC.push().catch(function(){})},800)}

 function wake(){if(!on()||!T())return;if(api().challenge&&Date.now()-ct.at>5000)chLoad();name().catch(function(){});chain=chain.then(function(){return flush()}).then(sweep)}
 window.TGLIVE={on:on,name:name,share:share,gone:gone,cut:cut,dels:dels,opts:opts,same:same,state:state,note:note,card:card,menu:menu,sr:srList,srState:function(){return sr.state},sent:sent,wake:wake,ch:ch,reserve:reserve,poke:poke,person:person,
  _:{now:function(){return mock},load:function(){ct.at=0;return chLoad()},api:function(m){mock=m;chReset();cache={};sr={at:0,list:[],state:''}},box:box,wait:function(){return chain}}};
 addEventListener('online',function(){setTimeout(wake,1500)});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)wake()});
 addEventListener('load',function(){if(window.TGAUTH&&window.TGAUTH.onChange)window.TGAUTH.onChange(function(){cache={};sr={at:0,list:[],state:''};chReset();api().session().then(function(s){var c=box().ch;if(c&&c.uid!==s.userId){keep(function(b){delete b.ch});redraw()}},function(){keep(function(b){delete b.ch})}).then(wake)});var n=0,t=setInterval(function(){if(T()&&T().demo.ready()){clearInterval(t);setTimeout(wake,2500)}else if(n++>60)clearInterval(t)},500)});
})();
