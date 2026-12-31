/* TalkyGrow 리디자인 v2 — 새 요소만 그린다. 앱 로직은 index.html에 그대로 있고, 여기서는 window.TGV2로 읽기만 한다. */
(function(){
 var $=function(q){return document.querySelector(q)};
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 var DAYS=['월','화','수','목','금','토','일'],MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],WK=['SUN','MON','TUE','WED','THU','FRI','SAT'];

 /* 로고: 'o' 위에 한쪽 접힌 귀 */
 function logo(){var b=el('b','v2logo');b.setAttribute('aria-hidden','true');b.append('TalkyGr');b.append(el('i','v2o','o'));b.append('w');return b}

 function once(){
  var prof=$('#prof');if(prof&&!$('#prof .v2logo')){
   prof.prepend(logo());
   prof.append(el('span','v2lab'));
   var m=el('div','v2mem');m.id='v2Mem';prof.append(m);
  }
  var ob=$('.onb-brand');if(ob&&!ob.querySelector('.v2logo')){ob.textContent='';ob.append(logo())}
  var qq=$('#qq');if(qq&&!$('#v2Week')){
   var w=el('div','v2week');w.id='v2Week';w.setAttribute('role','img');qq.append(w);
   var foot=el('div','v2foot'),meta=el('div','v2meta');
   var stamp=el('span','v2stamp');stamp.id='v2Stamp';stamp.setAttribute('aria-hidden','true');
   foot.append(meta,stamp);qq.append(foot);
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
  $('#v2Stamp').textContent=MON[n.getMonth()]+' '+n.getDate()+' · '+WK[n.getDay()];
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
 if(window.TGV2)window.TGV2_INIT();
})();
