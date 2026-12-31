/* 하나씩 열리기. 첫날에 말하기 → 당근밭 → 피드 → 시리얼로그·토끼굴 차례로 만난다. 체험(?demo=1)과 시험(?debug=1) 주소에서는 다 열려 있고, &lab=1을 붙이면 처음 온 사람처럼 잠긴다.
   따로 저장하지 않고 기록에서 셈한다. 어제까지 말한 적이 있거나 원서읽기로 온 사람은 처음부터 다 열려 있다 */
document.addEventListener('DOMContentLoaded',function(){
 if((/[?&](demo|debug)=1(&|$)/.test(location.search)&&!/[?&]lab=1(&|$)/.test(location.search))||!window.TGV2||!window.TGV2.opened)return;
 /* 원서읽기 링크로 온 사람: 주소의 코드는 곧 지워지니(club.js) 들어온 순간에 적어 둔다 */
 var came=/[?&]club=/.test(location.search);
 try{if(came)sessionStorage.setItem('tgclub-came','1');else came=!!(sessionStorage.getItem('tgclub-came')||sessionStorage.getItem('tgclub-code'))}catch(e){}
 var T=window.TGV2,B=document.body,ORD=['words','feed','sr','guild'],was=null;
 var NM={words:'당근밭',feed:'피드',sr:'시리얼로그',guild:'토끼굴'};
 var HOW={words:'당근밭은 1분 말하면 열려',feed:'피드는 당근밭에 표현 하나 심으면 열려',sr:'시리얼로그는 내 답을 나누면 열려',guild:'토끼굴은 내 답을 나누면 열려'};
 var NEW={words:'당근밭이 열렸어! 배운 표현을 심어 봐',feed:'피드가 열렸어! 친구들 답도 읽어 봐',sr:'시리얼로그랑 토끼굴이 열렸어! 구경해 봐'};
 var tabOf=function(k){return document.querySelector(k==='words'||k==='feed'?'.tabbar a[data-go='+k+']':'#vFeed .feedtabs [data-fd='+k+']')};
 function state(){
  var o=T.opened(),all=o.old||o.sr||o.club||came;
  return {words:all||o.say||o.plant,feed:all||o.plant||o.share,sr:all||o.share,guild:all||o.share,all:all};
 }
 function paint(){
  var s=state(),first=!was;
  ORD.forEach(function(k){
   var t=tabOf(k),lock=!s[k];B.classList.toggle('lk-'+k,lock);if(!t)return;
   if(lock){t.setAttribute('aria-description',HOW[k])}else{t.removeAttribute('aria-description')}
   if(!first&&!lock&&!was[k]){if(!s.all){t.classList.add('lkdot');if(NEW[k])hello(k)}}
  });
  was=s;gate();if(ORD.every(function(k){return s[k]}))clearInterval(tm);
 }
 /* 주소나 다른 단추로 잠긴 탭에 와도 홈으로 돌려보내고 여는 법을 알려 준다 */
 function gate(){
  var k=['words','feed'].find(function(k){var e=tabOf(k);return !was[k]&&e&&e.getAttribute('aria-current')==='page'});
  if(k){location.hash='home';T.st.toast(HOW[k],2600)}
 }
 addEventListener('hashchange',function(){if(was)setTimeout(paint,0)});
 /* 말하기나 교정 화면이 닫힌 뒤에 한 번 알려 준다 */
 function hello(k){
  var n=0;(function go(){
   if(document.querySelector('dialog[open]')||['session','review','saved','done'].some(function(i){var e=document.getElementById(i);return e&&!e.hidden})){if(n++<900)setTimeout(go,800);return}
   T.st.toast(NEW[k],2600)})();
 }
 document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('.tabbar a[data-go],#vFeed .feedtabs [data-fd]');if(!t)return;
  var k=t.dataset.go||t.dataset.fd;t.classList.remove('lkdot');
  if(was&&k in was&&!was[k]){paint();if(!was[k]){e.preventDefault();e.stopPropagation();T.st.toast(HOW[k],2600)}}
 },true);
 var tm=setInterval(function(){if(T.demo.ready())paint()},900);if(T.demo.ready())paint();
});
