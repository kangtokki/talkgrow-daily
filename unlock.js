/* 하나씩 열리기 (시험판: 주소에 ?lab=1). 첫날에 말하기 → 당근밭 → 피드 → 시리얼로그 → 토끼굴 차례로 만난다.
   따로 저장하지 않고 기록에서 셈한다. 어제까지 말한 적이 있거나 원서읽기로 온 사람은 처음부터 다 열려 있다 */
document.addEventListener('DOMContentLoaded',function(){
 if(!/[?&]lab=1(&|$)/.test(location.search)||!window.TGV2||!window.TGV2.opened)return;
 var T=window.TGV2,B=document.body,ORD=['words','feed','sr','guild'],was=null;
 var NM={words:'당근밭',feed:'피드',sr:'시리얼로그',guild:'토끼굴'};
 var HOW={words:'당근밭은 1분 말하면 열려',feed:'피드는 당근밭에 표현 하나 심으면 열려',sr:'시리얼로그는 내 답을 나누면 열려',guild:'토끼굴은 시리얼로그 한 장 올리면 열려'};
 var NEW={words:'당근밭이 열렸어! 배운 표현을 심어 봐',feed:'피드가 열렸어! 친구들 답도 읽어 봐',sr:'시리얼로그가 열렸어! 사진 한 장 남겨 봐',guild:'토끼굴이 열렸어! 구경해 봐'};
 var tabOf=function(k){return document.querySelector(k==='words'||k==='feed'?'.tabbar a[data-go='+k+']':'#vFeed .feedtabs [data-fd='+k+']')};
 function state(){
  var o=T.opened(),all=o.old||o.sr||o.club||/[?&]club=/.test(location.search);
  return {words:all||o.say||o.plant,feed:all||o.plant||o.share,sr:all||o.share,guild:all};
 }
 function paint(){
  var s=state(),first=!was;
  ORD.forEach(function(k){
   var t=tabOf(k),lock=!s[k];B.classList.toggle('lk-'+k,lock);if(!t)return;
   if(lock){t.setAttribute('aria-description',HOW[k])}else{t.removeAttribute('aria-description')}
   if(!first&&!lock&&!was[k]){t.classList.add('lkdot');hello(k)}
  });
  was=s;if(ORD.every(function(k){return s[k]}))clearInterval(tm);
 }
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
