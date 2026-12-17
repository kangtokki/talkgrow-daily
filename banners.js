// TalkyGrow Daily 배너 테마 (2026-12-18 은진님 요청)
// 당근으로 여는 영어권 여행 핫스팟. 그라데이션 + 감성 SVG 일러스트.
// 형식: {id, name, emoji, price(당근), g1/g2(그라데이션), deep(어두운 배경이면 글자를 흰색으로), art(SVG 문자열)}
window.BANNERS = [
 {
  id: 'studio', name: '클린 스튜디오', emoji: '🎙️', price: 0,
  g1: '#EEF3FF', g2: '#DCE7FF', deep: false,
  art: '<svg viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true">'
   +'<circle cx="308" cy="18" r="52" fill="#FFFFFF" opacity=".55"/>'
   +'<circle cx="48" cy="92" r="40" fill="#C9D8FF" opacity=".45"/>'
   +'<g fill="#2453D6" opacity=".85">'
   +'<rect x="176" y="22" width="9" height="22" rx="4.5"/>'
   +'<rect x="167" y="40" width="27" height="6" rx="3"/>'
   +'<rect x="178" y="46" width="5" height="14"/>'
   +'<rect x="166" y="60" width="29" height="4" rx="2"/></g>'
   +'<g fill="#FF6B35" opacity=".9"><rect x="268" y="62" width="4" height="10" rx="2"/><rect x="276" y="56" width="4" height="16" rx="2"/><rect x="284" y="64" width="4" height="8" rx="2"/></g>'
   +'</svg>'
 },
 {
  id: 'nyc', name: '뉴욕 센트럴 파크', emoji: '🗽', price: 8,
  g1: '#DDEBFF', g2: '#BBD8FF', deep: false,
  art: '<svg viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true">'
   +'<circle cx="72" cy="26" r="16" fill="#FFF3D6" opacity=".9"/>'
   +'<g fill="#6E8CBF" opacity=".42">'
   +'<rect x="0" y="44" width="26" height="52"/><rect x="30" y="34" width="20" height="62"/><rect x="54" y="52" width="18" height="44"/>'
   +'<rect x="286" y="40" width="24" height="56"/><rect x="314" y="30" width="18" height="66"/><rect x="336" y="48" width="24" height="48"/>'
   +'<path d="M162 96V38h8v58z"/><path d="M156 38h20l-10-16z"/><rect x="150" y="52" width="32" height="6"/></g>'
   +'<g fill="#3F7A57" opacity=".55"><circle cx="96" cy="78" r="14"/><circle cx="114" cy="84" r="10"/><circle cx="248" cy="80" r="13"/><circle cx="266" cy="86" r="9"/></g>'
   +'<rect x="0" y="88" width="360" height="8" fill="#3F7A57" opacity=".35"/>'
   +'</svg>'
 },
 {
  id: 'london', name: '런던 템즈강', emoji: '🎡', price: 12,
  g1: '#E9EEFF', g2: '#C6D6F5', deep: false,
  art: '<svg viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true">'
   +'<circle cx="286" cy="46" r="30" fill="none" stroke="#5C78B0" stroke-width="3" opacity=".45"/>'
   +'<g stroke="#5C78B0" stroke-width="2" opacity=".35">'
   +'<path d="M286 16v60M256 46h60M265 25l42 42M307 25l-42 42"/></g>'
   +'<g fill="#5C78B0" opacity=".55"><rect x="196" y="34" width="16" height="52"/><rect x="192" y="28" width="24" height="8"/>'
   +'<circle cx="204" cy="42" r="4" fill="#FFF6DC"/><path d="M196 26l8-12 8 12z"/></g>'
   +'<path d="M0 80h360v16H0z" fill="#9DBBE4" opacity=".55"/>'
   +'<path d="M0 84c30-6 60 6 90 0s60-8 90 0 60 6 90 0 60-6 90 0v12H0z" fill="#7FA3D6" opacity=".45"/>'
   +'</svg>'
 },
 {
  id: 'la', name: 'LA 산타모니카', emoji: '🌴', price: 16,
  g1: '#FFE7CC', g2: '#FFC49B', deep: false,
  art: '<svg viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true">'
   +'<circle cx="268" cy="40" r="24" fill="#FFB067" opacity=".85"/>'
   +'<path d="M0 72h360v24H0z" fill="#8FD0E8" opacity=".55"/>'
   +'<g stroke="#8A5A3B" stroke-width="5" fill="none" opacity=".8">'
   +'<path d="M64 96c0-22 4-34 10-44"/><path d="M74 52c-12-8-24-8-34-2M74 52c4-12 0-22-8-28M74 52c12-6 22-4 30 4M74 52c10 4 16 12 16 22"/></g>'
   +'<g stroke="#8A5A3B" stroke-width="4" fill="none" opacity=".6">'
   +'<path d="M306 96c0-16 2-24 6-30"/><path d="M312 66c-8-6-16-6-22-2M312 66c2-8 0-14-5-18M312 66c8-4 14-2 19 3"/></g>'
   +'<rect x="0" y="88" width="360" height="8" fill="#F6D9B4" opacity=".9"/>'
   +'</svg>'
 },
 {
  id: 'sydney', name: '시드니 하버', emoji: '🦘', price: 20,
  g1: '#E1F4FF', g2: '#B7E3F8', deep: false,
  art: '<svg viewBox="0 0 360 96" preserveAspectRatio="none" aria-hidden="true">'
   +'<circle cx="56" cy="28" r="14" fill="#FFF6D9" opacity=".9"/>'
   +'<path d="M188 74c0-26 40-44 82-44" fill="none" stroke="#5E7FA8" stroke-width="4" opacity=".55"/>'
   +'<path d="M188 74h84" stroke="#5E7FA8" stroke-width="3" opacity=".45"/>'
   +'<g fill="#FFFFFF" opacity=".92"><path d="M236 74c0-18 10-30 22-34-4 14-2 26 6 34z"/><path d="M256 74c0-16 9-26 20-30-4 12-2 22 5 30z"/><path d="M220 74c0-14 8-24 18-28-4 11-2 20 5 28z"/></g>'
   +'<path d="M0 78h360v18H0z" fill="#7FC6E6" opacity=".5"/>'
   +'<path d="M0 84c40-5 80 5 120 0s80-6 120 0 80 5 120 0v12H0z" fill="#5FAFD6" opacity=".38"/>'
   +'</svg>'
 }
];
