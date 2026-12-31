// TalkyGrow Daily 코스튬 (수정 요청 03 2장, 04 2장·12장)
// 세트 하나 = 모자(hat) + 옷(outfit) + 소품(prop). 단품으로 하나씩도 사고, 세트로 사면 단품 합계보다 10% 싸다
// 형식: {id, file, name, desc, price, limited, month, group, parts:{hat, outfit, prop}}
// - id: 세트 id. 단품 id는 '<세트 id>:hat' | ':outfit' | ':prop' (st.shop.owned에 들어간다)
// - soon: true면 새 토키로 다시 그리는 중. 샵에 팔지 않고, 가진 사람은 그대로 가지고 있다. 그림이 나오면 file을 바꾸고 soon을 지운다
// - file: 세트를 다 입은 토끼 그림 (높이 900px, 배경 투명 webp). 단품 그림이 없는 세트는 이 그림 하나로 세트만 판다
// - price: 세트 가격 (가진 단품이 없을 때). 단품 합계 = round(price / 0.9), 옷 50% · 모자 25% · 소품 25% (없는 칸의 몫은 옷에)
//   세트를 살 때 실제 가격 = round(아직 없는 단품 가격 합 × 0.9). 숫자는 여기에 적어 두고 화면에서 다시 계산하지 않는다
// - parts.<칸>: {name, price, ready, dx, dy, scale, rotate}
//   ready: 단품 그림 파일이 있으면 true. 파일은 assets/rabbit/parts/<id에서 cos- 뺀 이름>-<hat|outfit|prop>.webp
//   옷 그림은 "옷만 입은 토끼" 전체(높이 900px), 모자·소품은 그 물건만 (긴 변 400px). dx, dy, scale, rotate는 붙는 자리 보정값
// - limited: 연속 보상으로만 얻는다 (price 없음). month: 그 달에만 판매. group: 'sport'는 샵에서 스포츠 묶음
// - v2: 새 토키 옷. 값은 그림 이름(assets/v2/cos/<v2>-<칸>-<색>.webp). colors는 고를 수 있는 색(첫 번째가 기본, 옷마다 종류와 개수가 다르다), 고른 색은 st.shop.colors[id]. 단품에 colors가 있으면 그 단품만 따로 고른다(st.shop.colors[단품 id])
//   그림은 모두 같은 틀(730x900, 토키 몸이 x147 y20에서 436x854)이라 자리 보정값이 필요 없다
// - 새 세트는 끝에 붙인다. id를 바꾸면 이미 산 코스튬이 사라진다
(function () {
  const P = (name, price) => ({ name, price, ready: false });
  // 새 토키 옷: 색이 있는 칸은 <v2>-<칸>-<색>.webp, one이면 색 하나(<v2>-<칸>.webp)
  const V = (name, price, one) => ({ name, price, ready: true, one: !!one });
  window.COSTUMES = [
    { id: 'cos-rain', file: 'assets/v2/full1.webp', soon: true, name: 'Rainy Day 우비', desc: '노란 우비, 장화, 우산', price: 40,
      parts: { outfit: P('우비 + 장화', 33), prop: P('우산', 11) } },
    { id: 'cos-pajama', v2: 'pajama', colors: ['blue', 'pink', 'black', 'white', 'orange'], file: 'assets/v2/cos/pajama.webp', name: '줄무늬 파자마', desc: '수면 모자, 파자마, 거북이 인형', price: 45,
      parts: { hat: V('수면 모자', 13), outfit: V('줄무늬 파자마', 24), prop: V('거북이 인형', 13, true) } },
    { id: 'cos-gardener', file: 'assets/v2/full1.webp', soon: true, name: 'Gardener 정원사', desc: '앞치마, 화분', price: 45,
      parts: { outfit: P('정원사 앞치마', 37), prop: P('화분', 13) } },
    { id: 'cos-baker', file: 'assets/v2/full1.webp', soon: true, name: 'Baker 베이커', desc: '제빵사 모자, 앞치마, 바게트', price: 50,
      parts: { hat: P('제빵사 모자', 14), outfit: P('줄무늬 앞치마', 28), prop: P('바게트', 14) } },
    { id: 'cos-tennis', file: 'assets/v2/full1.webp', soon: true, name: 'Tennis 테니스', desc: '헤어밴드, 트랙 재킷, 라켓', price: 55,
      parts: { hat: P('헤어밴드', 15), outfit: P('트랙 재킷 + 반바지', 31), prop: P('라켓', 15) } },
    { id: 'cos-artist', file: 'assets/v2/full1.webp', soon: true, name: 'Artist 화가', desc: '베레모, 물감 앞치마, 팔레트', price: 55,
      parts: { hat: P('베레모', 15), outfit: P('물감 앞치마', 31), prop: P('팔레트 + 붓', 15) } },
    { id: 'cos-doctor', file: 'assets/v2/full1.webp', soon: true, name: 'Doctor 의사', desc: '가운, 청진기, 차트', price: 60,
      parts: { outfit: P('가운 + 청진기', 50), prop: P('차트', 17) } },
    { id: 'cos-firefighter', file: 'assets/v2/full1.webp', soon: true, name: 'Firefighter 소방관', desc: '헬멧, 방화복', price: 60,
      parts: { hat: P('소방 헬멧', 17), outfit: P('방화복', 50) } },
    { id: 'cos-police', file: 'assets/v2/full1.webp', soon: true, name: 'Police 경찰', desc: '경찰 모자, 제복', price: 60,
      parts: { hat: P('경찰 모자', 17), outfit: P('제복', 50) } },
    { id: 'cos-busker', file: 'assets/v2/full1.webp', soon: true, name: 'Busker 버스킹', desc: '주황 비니, 후디, 기타', price: 60,
      parts: { hat: P('주황 비니', 17), outfit: P('남색 후디', 33), prop: P('기타', 17) } },
    { id: 'cos-pirate', file: 'assets/v2/full1.webp', soon: true, name: 'Pirate 해적', desc: '해적 모자, 코트, 망원경', price: 65,
      parts: { hat: P('해적 모자', 18), outfit: P('해적 코트', 36), prop: P('망원경', 18) } },
    { id: 'cos-explorer', file: 'assets/v2/full1.webp', soon: true, name: 'Explorer 탐험가', desc: '사파리 모자, 조끼, 카메라', price: 70,
      parts: { hat: P('사파리 모자', 20), outfit: P('탐험 조끼', 38), prop: P('카메라', 20) } },
    { id: 'cos-hanbok', file: 'assets/v2/full1.webp', soon: true, name: 'Hanbok 한복', desc: '색동 저고리, 바지, 갓', price: 70,
      parts: { hat: P('갓', 20), outfit: P('색동 한복', 58) } },
    { id: 'cos-xmas', file: 'assets/v2/full1.webp', soon: true, name: 'Christmas 크리스마스', desc: '산타 모자, 니트, 선물', price: 40, month: 12,
      parts: { hat: P('산타 모자', 11), outfit: P('니트 + 목도리', 22), prop: P('선물 상자', 11) } },
    { id: 'cos-astronaut', file: 'assets/v2/full1.webp', soon: true, name: 'Astronaut 우주비행사', desc: '우주복 (헬멧 포함)', limited: '30일 연속',
      parts: { outfit: P('우주복', 0) } },
    // ---------- 스포츠 (수정 요청 04 12장). 단품 그림이 아직 없어서 세트로만 판다 ----------
    { id: 'cos-soccer', file: 'assets/v2/full1.webp', soon: true, name: 'Soccer Star 축구 선수', desc: '줄무늬 유니폼, 축구공', price: 55, group: 'sport',
      parts: { outfit: P('축구 유니폼', 46), prop: P('축구공', 15) } },
    { id: 'cos-basketball', file: 'assets/v2/full1.webp', soon: true, name: 'Hoops 농구 선수', desc: '농구 유니폼, 농구공', price: 55, group: 'sport',
      parts: { outfit: P('농구 유니폼', 46), prop: P('농구공', 15) } },
    { id: 'cos-badminton', file: 'assets/v2/full1.webp', soon: true, name: 'Badminton 배드민턴', desc: '민트 운동복, 라켓, 셔틀콕', price: 55, group: 'sport',
      parts: { outfit: P('민트 운동복', 46), prop: P('라켓 + 셔틀콕', 15) } },
    { id: 'cos-yoga', file: 'assets/v2/full1.webp', soon: true, name: 'Yoga 요가', desc: '요가복, 요가 매트', price: 50, group: 'sport',
      parts: { outfit: P('요가복', 42), prop: P('요가 매트', 14) } },
    { id: 'cos-runner', file: 'assets/v2/full1.webp', soon: true, name: 'Runner 러너', desc: '바이저, 러닝복, 운동화', price: 55, group: 'sport',
      parts: { hat: P('바이저', 15), outfit: P('러닝복', 46) } },
    { id: 'cos-swim', file: 'assets/v2/full1.webp', soon: true, name: 'Swimmer 수영', desc: '수영모, 물안경, 수영복', price: 60, group: 'sport',
      parts: { hat: P('수영모 + 물안경', 17), outfit: P('수영복', 50) } },
    // v278-r7: 새 토키 첫 옷
    { id: 'cos-satin', v2: 'satin', colors: ['black', 'blue', 'pink', 'white', 'orange'], file: 'assets/v2/cos/satin.webp', name: '새틴 파자마', desc: '졸린 안대, 파자마', price: 40,
      parts: { hat: V('졸린 안대', 12), outfit: V('새틴 파자마', 32) } },
    // v278-r12: 안경은 모자와 다른 칸(glasses)이라 같이 쓸 수 있고, 테 색을 따로 고른다
    { id: 'cos-study', v2: 'study', colors: ['black', 'gray', 'navy'], file: 'assets/v2/cos/study.webp', name: '공부하는 토키', desc: '오벌 안경, 워시드 후드집업과 배기진, 백팩, 영어책', price: 60,
      parts: { glasses: { ...V('오벌 안경', 14), colors: ['silver', 'black', 'gold', 'clear'] }, outfit: V('후드집업 + 배기진', 30), bag: V('백팩', 12, true), prop: V('영어책', 11, true) } },
    // v278-r13: 수건은 귀를 안에 넣는다(noEars). 쓰면 토키 그림에서 귀를 가린다
    { id: 'cos-robe', v2: 'robe', colors: ['white', 'navy', 'black', 'red', 'orange', 'pink'], file: 'assets/v2/cos/robe.webp', name: '샤워가운', desc: '돌돌 감은 수건, 보들보들 가운, 오리', price: 50,
      parts: { hat: { ...V('돌돌 감은 수건', 14), noEars: true }, outfit: V('보들보들 가운', 30), prop: V('오리', 12, true) } },
    // v278-r19: 원컬러 세트(colors 없음). 사원증은 옷 위에 거는 칸(badge)이라 다른 옷에도 걸 수 있다
    { id: 'cos-office', v2: 'office', file: 'assets/v2/cos/office.webp', name: '회사원 토키', desc: '셔츠와 슬랙스, 사원증, 아이스 아메리카노', price: 50,
      parts: { outfit: V('셔츠 + 슬랙스', 30, true), badge: V('사원증', 14, true), prop: V('아아', 12, true) } },
    // v280-r23: 패딩, 귀마개, 신발, 겨울 간식. 하나씩 파는 것은 단품이 하나뿐인 세트로 둔다(할인 없음)
    { id: 'cos-puffer', v2: 'puffer', colors: ['orange', 'black', 'beige', 'sky'], file: 'assets/v2/cos/puffer.webp', name: '숏패딩', desc: '가슴에 당근 마크', price: 32, parts: { outfit: V('숏패딩', 32) } },
    { id: 'cos-long', v2: 'long', colors: ['orange', 'black', 'beige', 'sky'], file: 'assets/v2/cos/long.webp', name: '롱패딩', desc: '가슴에 당근 마크', price: 36, parts: { outfit: { ...V('롱패딩', 36), long: true } } },
    { id: 'cos-gloss', v2: 'gloss', colors: ['black', 'navy', 'red', 'silver', 'white', 'pink'], file: 'assets/v2/cos/gloss.webp', name: '유광 패딩', desc: '번쩍이는 숏패딩', price: 34, parts: { outfit: V('유광 패딩', 34) } },
    { id: 'cos-muffs', v2: 'muffs', file: 'assets/v2/cos/muffs.webp', name: '귀마개', desc: '폭신한 핑크 귀마개', price: 14, parts: { hat: V('귀마개', 14, true) } },
    { id: 'cos-boots', v2: 'boots', colors: ['camel', 'choco', 'black', 'gray', 'pink', 'sky'], file: 'assets/v2/cos/boots.webp', name: '양털부츠', desc: '발목까지 폭신해', price: 16, parts: { shoes: V('양털부츠', 16) } },
    { id: 'cos-slip', v2: 'slip', colors: ['camel', 'choco', 'black', 'gray', 'pink', 'sky'], file: 'assets/v2/cos/slip.webp', name: '양털 슬리퍼', desc: '가볍게 신는 털 슬리퍼', price: 12, parts: { shoes: V('양털 슬리퍼', 12) } },
    { id: 'cos-fish', v2: 'fish', file: 'assets/v2/cos/fish.webp', name: '붕어빵', desc: '겨울 간식', price: 12, parts: { prop: V('붕어빵', 12, true) } },
    { id: 'cos-hotteok', v2: 'hotteok', file: 'assets/v2/cos/hotteok.webp', name: '호떡', desc: '겨울 간식', price: 10, parts: { prop: V('호떡', 10, true) } },
    { id: 'cos-odeng', v2: 'odeng', file: 'assets/v2/cos/odeng.webp', name: '오뎅', desc: '겨울 간식', price: 12, parts: { prop: V('오뎅', 12, true) } },
    { id: 'cos-goguma', v2: 'goguma', file: 'assets/v2/cos/goguma.webp', name: '군고구마', desc: '겨울 간식', price: 10, parts: { prop: V('군고구마', 10, true) } },
  ];
})();
