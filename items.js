// TalkyGrow Daily 당근 샵 아이템 (기획서 2.7, 4.3)
// 형식: {id, emoji, slot, name, price, svg, limited, lv, fur, sleeve, seat, back, bgc, ground, month, scene}
// - slot: hat 모자 | glasses 안경 | neck 목도리 | top 옷 | gloves 장갑 | hand 소품(오른손) | pet 펫 | seat 방석 | bg 배경 | fur 스킨(털 색)
// - emoji: 샵 카드와 문구에 쓰는 이모지. 펫은 이 이모지를 토끼 발 옆 바닥에 놓는다 (index.html ANCHORS)
// - img: 몸에 입는 아이템(모자·안경·목도리·장갑·소품)의 종이공예 그림 assets/rabbit/parts/item-<id>.webp (배경 투명).
//   img가 없으면 토끼에 입히지 않고 샵에 "준비 중"으로 보인다 (수정 요청 04 6장). 위치 보정 {dx, dy, scale, rotate}도 같이 둘 수 있다
// - seat: 방석 색 (발밑 타원), back: 등받이 색 / bgc, ground: 이모지 배경의 하늘·바닥 색 / month: 그 달에만 판매
// - svg는 토끼 그림 좌표(200x200) 그대로 그린다. 기준점:
//   머리 중심 (101,98) 가로 반지름 45 / 세로 37.5, 머리 꼭대기 y≈61
//   눈 (88,97) (115,95.5), 몸 중심 (100,152), 오른손 (131,148). 배경은 0~200 전체
// - limited: 연속이나 레벨로만 얻는 한정 아이템. 샵에서 팔지 않는다 (price 없음)
// - lv: 이 레벨에서 무료로 받는 아이템
// - sleeve: 옷을 입으면 팔도 이 색이 된다
// - retired: 새 토끼 이미지에 맞지 않는 예전 SVG 옷 (수정 요청 03). 샵에 안 나오고 그리지 않는다. 산 사람은 한 번 환불했다
// - 새 아이템은 끝에 붙인다. id를 바꾸면 이미 산 아이템이 사라진다
(function () {
  const O = 'stroke="var(--olive)" stroke-width="2.5" stroke-linejoin="round"';
  const T = (x, y, s, c, t, w) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w || 900}" fill="${c}" text-anchor="middle" font-family="Pretendard, sans-serif">${t}</text>`;

  // 모자 공통 모양
  const beanie = (c, c2, extra) => `<path d="M60 84C58 58 78 47 101 47C124 47 144 56 143 80Z" fill="${c}" ${O}/><path d="M80 52v28M92 48v31M104 47v31M116 49v30M128 54v26" stroke="${c2}" stroke-width="2" opacity=".55"/><path d="M55 87C55 80 59 77 65 77L138 73C144 73 148 76 148 82C148 89 144 91 138 91L66 94C60 94 55 92 55 87Z" fill="${c2}" ${O}/>${extra || ''}`;
  // 옷 공통 모양 (몸통을 덮는다)
  const tee = (c, extra) => `<path d="M64 141C64 124 80 118 100 118C120 118 136 124 136 141L137 171C137 179 129 183 100 183C71 183 63 179 63 171Z" fill="${c}" ${O}/>${extra || ''}`;
  const hood = (c, c2, extra) => tee(c, `<path d="M78 121C84 132 116 132 122 121" fill="none" stroke="${c2}" stroke-width="3" stroke-linecap="round"/><path d="M93 128v14M107 128v14" stroke="${c2}" stroke-width="2.4" stroke-linecap="round"/><path d="M80 160h40l-3 14H83Z" fill="none" stroke="${c2}" stroke-width="2.2" stroke-linejoin="round"/>${extra || ''}`);
  // 손에 드는 것 공통 위치
  const hand = (inner) => `<g transform="translate(133 146) rotate(14)">${inner}</g>`;
  const mic = (head) => hand(`<path d="M-3.5 0h7l-1.5 24h-4Z" fill="#1a1810" ${O}/><circle cx="0" cy="-8" r="9" fill="${head}" ${O}/><path d="M-6 -11h12M-7 -6h14" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/>`);
  // 배경 공통 틀
  const bg = (c, inner) => `<rect x="2" y="2" width="196" height="196" rx="28" fill="${c}"/>${inner}`;

  window.ITEMS = [
    // ---------- 모자 (Lv.3부터) ----------
    { retired: true, id: 'hat-beanie', emoji: '🧶', slot: 'hat', name: '머스터드 비니', price: 20, svg: beanie('#f9b43a', '#dd9620') },
    { retired: true, id: 'hat-cap', emoji: '🧢', slot: 'hat', name: '블랙 볼캡', price: 25, svg: `<path d="M62 82C61 56 80 46 102 46C124 46 141 56 141 79Z" fill="#1a1810" ${O}/><path d="M118 77Q150 70 170 80Q152 89 120 86Z" fill="#1a1810" ${O}/><circle cx="101" cy="47" r="3" fill="#f9b43a"/>` },
    { retired: true, id: 'hat-bucket', emoji: '👒', slot: 'hat', name: '버킷햇', price: 30, svg: `<path d="M67 77L73 53Q101 42 130 53L136 77Z" fill="#c9b47a" ${O}/><path d="M48 82Q101 64 154 80Q154 90 101 92Q48 92 48 82Z" fill="#b39f62" ${O}/>` },
    { retired: true, id: 'hat-headphones', emoji: '🎧', slot: 'hat', name: '헤드폰', price: 40, svg: `<path d="M57 98C52 44 150 38 146 94" fill="none" stroke="#1a1810" stroke-width="7" stroke-linecap="round"/><rect x="47" y="84" width="16" height="28" rx="7" fill="#2453d6" ${O}/><rect x="139" y="80" width="16" height="28" rx="7" fill="#2453d6" ${O}/>` },
    { id: 'hat-beanie-tg', emoji: '🧢', slot: 'hat', name: 'TalkyGrow 캡', limited: '14일 연속' },

    // ---------- 안경 (Lv.2부터) ----------
    { retired: true, id: 'glasses-round', emoji: '👓', slot: 'glasses', name: '동그란 안경', price: 20, svg: `<g fill="rgba(255,255,255,.18)" stroke="#1a1810" stroke-width="2.4"><circle cx="88" cy="97" r="10"/><circle cx="115" cy="95.5" r="10"/></g><path d="M98 96Q101.5 93 105 95.5M78 96l-20-4M125 94l20-5" fill="none" stroke="#1a1810" stroke-width="2.2" stroke-linecap="round"/>` },
    { retired: true, id: 'glasses-sun', emoji: '🕶️', slot: 'glasses', name: '선글라스', price: 30, svg: `<path d="M76 89h22v8c0 6-4 9-11 9s-11-3-11-9Z" fill="#1a1810"/><path d="M104 88h22v8c0 6-4 9-11 9s-11-3-11-9Z" fill="#1a1810"/><path d="M98 92h6M76 90l-18-3M126 89l18-4" stroke="#1a1810" stroke-width="2.4" stroke-linecap="round"/><path d="M80 93l5-3M108 92l5-3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>` },

    // ---------- 옷 (Lv.5부터) ----------
    { retired: true, id: 'top-hoodie-tg', emoji: '🧥', slot: 'top', name: 'TalkyGrow 후디', lv: 5, sleeve: '#2453d6', svg: hood('#2453d6', '#f9b43a', T(100, 156, 9, '#fff', 'TALKYGROW')) },
    { retired: true, id: 'top-stripe', emoji: '👕', slot: 'top', name: '스트라이프 티', price: 40, sleeve: '#ffffff', svg: tee('#ffffff', `<path d="M64 134h72M63 147h74M63 160h74M63 173h74" stroke="#2453d6" stroke-width="4"/>`) },
    { retired: true, id: 'top-ny', emoji: '👕', slot: 'top', name: 'I ♥ NY 티', price: 45, sleeve: '#ffffff', svg: tee('#ffffff', `${T(100, 160, 15, '#1a1810', 'I')}<path d="M108 150c2-4 8-4 8 1 0 4-8 9-8 9s-8-5-8-9c0-5 6-5 8-1Z" fill="#e5482f" transform="translate(-14 0)"/>${T(116, 160, 15, '#1a1810', 'NY')}`) },
    { retired: true, id: 'top-varsity', emoji: '🧥', slot: 'top', name: '바시티 재킷', price: 60, sleeve: '#f4ecd8', svg: tee('#3f5e34', `<path d="M100 120v62" stroke="#f4ecd8" stroke-width="2" stroke-dasharray="2 5"/><path d="M80 120l20 14 20-14" fill="none" stroke="#f4ecd8" stroke-width="4" stroke-linejoin="round"/>${T(84, 160, 20, '#f9b43a', 'T')}`) },
    { retired: true, id: 'top-100days', emoji: '🧥', slot: 'top', name: '100 DAYS 후디', limited: '100일 연속', sleeve: '#f9b43a', svg: hood('#f9b43a', '#1a1810', `${T(100, 158, 15, '#1a1810', '100')}${T(100, 169, 7, '#1a1810', 'DAYS')}`) },

    // ---------- 소품 (Lv.6부터, 오른손) ----------
    { retired: true, id: 'hand-coffee', emoji: '☕', slot: 'hand', name: '테이크아웃 커피', price: 25, svg: hand(`<path d="M-9 -10h18l-3 26h-12Z" fill="#fff" ${O}/><path d="M-8 -2h16l-1 9h-14Z" fill="#a06f4c"/><rect x="-11" y="-15" width="22" height="6" rx="2" fill="#1a1810"/>`) },
    { retired: true, id: 'hand-book', emoji: '📘', slot: 'hand', name: '영어 원서', price: 30, svg: hand(`<rect x="-10" y="-14" width="20" height="27" rx="2" fill="#2453d6" ${O}/><path d="M-6 -7h12M-6 -2h9" stroke="#f9b43a" stroke-width="2.2" stroke-linecap="round"/>${T(0, 9, 6, '#fff', 'ABC')}`) },
    { retired: true, id: 'hand-mic', emoji: '🎤', slot: 'hand', name: '스피치 마이크', price: 35, svg: mic('#cfcfcf') },
    { retired: true, id: 'hand-passport', emoji: '🛂', slot: 'hand', name: '여권', price: 45, svg: hand(`<rect x="-9" y="-13" width="18" height="25" rx="2" fill="#3f5e34" ${O}/><circle cx="0" cy="-2" r="5" fill="none" stroke="#f3c74f" stroke-width="1.6"/>${T(0, 9, 4.5, '#f3c74f', 'PASSPORT', 800)}`) },
    { retired: true, id: 'hand-goldmic', emoji: '🎤', slot: 'hand', name: '골드 마이크', limited: '30일 연속 · Lv.10', svg: mic('#f3c74f') },

    // ---------- 배경 (Lv.4부터) ----------
    { id: 'bg-studio', emoji: '📻', slot: 'bg', name: '라디오 스튜디오', lv: 4, svg: bg('#3a362c', `<rect x="24" y="22" width="56" height="20" rx="5" fill="#e5482f"/>${T(52, 36, 11, '#fff', 'ON AIR')}<g fill="#4a4538">${[0, 1, 2, 3].map(i => `<rect x="${118 + i * 16}" y="22" width="12" height="12" rx="2"/><rect x="${118 + i * 16}" y="38" width="12" height="12" rx="2"/>`).join('')}</g><rect x="2" y="160" width="196" height="38" rx="0" fill="#2c2920"/>`) },
    { id: 'bg-cafe', emoji: '☕', slot: 'bg', name: '카페', price: 40, svg: bg('#ead6b5', `<rect x="20" y="24" width="64" height="56" rx="6" fill="#bcd8ef" stroke="#8a6a46" stroke-width="4"/><path d="M52 24v56M20 52h64" stroke="#8a6a46" stroke-width="3"/><path d="M150 2v26" stroke="#1a1810" stroke-width="2"/><path d="M136 40q14-16 28 0Z" fill="#1a1810"/><circle cx="150" cy="42" r="4" fill="#f9b43a"/><rect x="2" y="168" width="196" height="30" fill="#a87d53"/>`) },
    { id: 'bg-london', emoji: '💂', slot: 'bg', name: '런던 거리', price: 60, svg: bg('#c8dcf2', `<rect x="22" y="40" width="22" height="130" fill="#b9a678"/><path d="M22 40l11-22 11 22Z" fill="#9c8a5e"/><circle cx="33" cy="62" r="7" fill="#fff" stroke="#6b5b38" stroke-width="2"/><rect x="152" y="96" width="30" height="74" rx="4" fill="#d8352a"/><rect x="157" y="106" width="20" height="26" fill="#f5e7c8"/>${T(167, 103, 5, '#fff', 'TELEPHONE', 800)}<rect x="2" y="170" width="196" height="28" fill="#8a8a86"/>`) },
    { id: 'bg-subway', emoji: '🚇', slot: 'bg', name: '뉴욕 지하철', price: 80, svg: bg('#f2f0e8', `<g stroke="#dcd8cb" stroke-width="1.5">${[30, 50, 70, 90, 110, 130, 150].map(y => `<path d="M2 ${y}h196"/>`).join('')}</g><rect x="2" y="56" width="196" height="16" fill="#2453d6"/><rect x="26" y="24" width="74" height="22" rx="4" fill="#1a1810"/>${T(63, 39, 10, '#fff', 'SUBWAY')}<circle cx="150" cy="35" r="11" fill="#f9b43a"/>${T(150, 39, 11, '#1a1810', 'Q')}<rect x="2" y="168" width="196" height="30" fill="#8b8778"/>`) },
    { id: 'bg-nyroof', emoji: '🌃', slot: 'bg', name: 'New York Rooftop', limited: '50일 연속', svg: bg('#22305e', `<circle cx="160" cy="36" r="12" fill="#f3e3a1"/><g fill="#141c3d"><rect x="10" y="80" width="26" height="100"/><rect x="38" y="54" width="20" height="126"/><path d="M48 54l0-22" stroke="#141c3d" stroke-width="3"/><rect x="60" y="96" width="30" height="84"/><rect x="128" y="70" width="24" height="110"/><rect x="154" y="104" width="34" height="76"/></g><g fill="#f9b43a" opacity=".8">${[[16, 92], [24, 110], [42, 70], [50, 90], [66, 110], [80, 126], [134, 86], [142, 112], [160, 120], [174, 140]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="6"/>`).join('')}</g><rect x="2" y="172" width="196" height="26" fill="#3a3a44"/>`) },
    { id: 'bg-stage', emoji: '🎙️', slot: 'bg', name: 'Speech Stage', limited: 'Lv.9 레전드', lv: 9, svg: bg('#1a1810', `<path d="M2 2h46c-6 60-6 120 0 170H2Z" fill="#2453d6"/><path d="M198 2h-46c6 60 6 120 0 170h46Z" fill="#2453d6"/><path d="M70 2h60l28 170H42Z" fill="#f9b43a" opacity=".22"/><rect x="2" y="166" width="196" height="32" fill="#f9b43a"/>${T(100, 188, 11, '#1a1810', 'TALK MORE, GROW MORE!')}`) },

    // ---------- 털 색 (Lv.2부터) ----------
    { id: 'fur-cream', emoji: '🍦', slot: 'fur', name: '크림 털', price: 30, fur: 'cream' },
    { id: 'fur-gray', emoji: '🐭', slot: 'fur', name: '그레이 털', price: 30, fur: 'gray' },
    { id: 'fur-choco', emoji: '🍫', slot: 'fur', name: '초코 털', price: 40, fur: 'choco' },

    // ---------- 2026-12 이모지 아이템 (수정 요청 02). svg 없이 이모지를 ANCHORS 자리에 붙인다 ----------
    { id: 'neck-scarf', emoji: '🧣', slot: 'neck', name: '빨간 목도리', price: 20 },
    { id: 'neck-tie', emoji: '👔', slot: 'neck', name: '비즈니스 넥타이', price: 30 },
    { id: 'neck-ribbon', emoji: '🎀', slot: 'neck', name: '리본', price: 15 },
    { id: 'gloves-knit', emoji: '🧤', slot: 'gloves', name: '털장갑', price: 20 },
    { id: 'gloves-boxing', emoji: '🥊', slot: 'gloves', name: '권투 장갑', price: 35 },
    { id: 'hat-grad', emoji: '🎓', slot: 'hat', name: '졸업모', price: 40 },
    { id: 'hat-straw', emoji: '👒', slot: 'hat', name: '밀짚모자', price: 30 },
    { id: 'hat-silk', emoji: '🎩', slot: 'hat', name: '실크햇', price: 45 },
    { id: 'hand-carrot', emoji: '🥕', slot: 'hand', name: '당근', price: 10 },
    { id: 'hand-balloon', emoji: '🎈', slot: 'hand', name: '풍선', price: 15 },
    { id: 'hand-camera', emoji: '📸', slot: 'hand', name: '카메라', price: 35 },
    { id: 'hand-map', emoji: '🗺️', slot: 'hand', name: '여행 지도', price: 30 },
    { id: 'pet-chick', emoji: '🐥', slot: 'pet', name: '병아리', price: 50 },
    { id: 'pet-hamster', emoji: '🐹', slot: 'pet', name: '햄스터', price: 60 },
    { id: 'pet-turtle', emoji: '🐢', slot: 'pet', name: '거북이', price: 60 },
    { id: 'pet-hedgehog', emoji: '🦔', slot: 'pet', name: '고슴도치', price: 70 },
    { id: 'seat-purple', emoji: '🟣', slot: 'seat', name: '보라 방석', price: 25, seat: '#8e6bd6' },
    { id: 'seat-cloud', emoji: '☁️', slot: 'seat', name: '구름 쿠션', price: 40, seat: '#ffffff' },
    { id: 'seat-sofa', emoji: '🛋️', slot: 'seat', name: '소파', price: 80, seat: '#c65a3e', back: '#a8452d' },
    { id: 'bg-ny', emoji: '🗽', slot: 'bg', name: '뉴욕', price: 60, bgc: '#cfe2f6', ground: '#9aa3ad' },
    { id: 'bg-park', emoji: '🎡', slot: 'bg', name: '놀이공원', price: 50, bgc: '#ffe3ef', ground: '#8fc97a' },
    { id: 'bg-beach', emoji: '🏖️', slot: 'bg', name: '해변', price: 50, bgc: '#bfe8f7', ground: '#f3dca6' },
    { id: 'bg-xmas', emoji: '🎄', slot: 'bg', name: '크리스마스', price: 40, bgc: '#1f4d3a', ground: '#f4f1ea', month: 12 },
    { id: 'fur-sakura', emoji: '🌸', slot: 'fur', name: '벚꽃 핑크 스킨', price: 60, fur: 'sakura' },
    { id: 'fur-night', emoji: '🌌', slot: 'fur', name: '밤하늘 스킨', price: 80, fur: 'night' },

    // ---------- 2026-12 계절 배경 (수정 요청 04 8장). scene: index.html sceneBg()가 CSS로 그리는 장면 ----------
    { id: 'bg-spring', emoji: '🌸', slot: 'bg', name: '벚꽃 공원', price: 40, scene: 'spring' },
    { id: 'bg-summer', emoji: '🏝️', slot: 'bg', name: '바닷가', price: 40, scene: 'summer' },
    { id: 'bg-autumn', emoji: '🍁', slot: 'bg', name: '단풍길', price: 40, scene: 'autumn' },
    { id: 'bg-winter', emoji: '❄️', slot: 'bg', name: '눈 오는 밤', price: 40, scene: 'winter' },
    // ---------- 2026-12 장기 연속 보상 (수정 요청 04 11.2). limited라 샵에서 팔지 않는다 ----------
    { id: 'bg-starhill', emoji: '🌌', slot: 'bg', name: '별빛 언덕', limited: '150일 연속', scene: 'starhill' },
    { id: 'hat-crown-gold', emoji: '👑', slot: 'hat', name: '금토끼 왕관', limited: '365일 연속' },
    { id: 'pet-goldfairy', emoji: '🧚', slot: 'pet', name: '황금 당근 요정', limited: '500일 연속' },
    { id: 'bg-frame2y', emoji: '🖼️', slot: 'bg', name: '2주년 액자', limited: '730일 연속', scene: 'frame' },
  ];

  // 학습 아이템 (기획서 2.7 B). 개수로 쌓이는 소모품과 한 번 사면 끝나는 해금
  window.LEARN = [
    { id: 'hint', name: '힌트 키워드', desc: '생각하는 15초 동안 답변 키워드 3개를 보여줘요', price: 3 },
    { id: 'reroll', name: '다른 질문 +1', desc: '하루 1번 제한 위에 한 번 더 뽑아요', price: 5 },
    { id: 'cardpack', name: '표현 카드 팩', desc: '표현 카드 3장', price: 15 },
  ];
})();
