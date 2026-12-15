// TalkyGrow Daily 코스튬 (수정 요청 03, 2장): 옷 한 벌을 입은 토끼 그림 전체를 당근으로 산다
// 형식: {id, file, name, desc, price, limited, month}
// - file: assets/rabbit/ 아래 그림 (높이 900px, 배경 투명 webp)
// - limited: 연속 보상으로만 얻는다. 샵에서 팔지 않는다 (price 없음)
// - month: 그 달에만 판매. 이미 산 사람은 언제든 입는다
// - 새 코스튬은 끝에 붙인다. id를 바꾸면 이미 산 코스튬이 사라진다
window.COSTUMES = [
  { id: 'cos-rain', file: 'assets/rabbit/cos-rain.webp', name: 'Rainy Day 우비', desc: '노란 우비, 장화, 우산', price: 40 },
  { id: 'cos-pajama', file: 'assets/rabbit/cos-pajama.webp', name: 'Sleepy 잠옷', desc: '줄무늬 파자마, 수면 모자, 곰 인형', price: 45 },
  { id: 'cos-gardener', file: 'assets/rabbit/cos-gardener.webp', name: 'Gardener 정원사', desc: '앞치마, 화분', price: 45 },
  { id: 'cos-baker', file: 'assets/rabbit/cos-baker.webp', name: 'Baker 베이커', desc: '제빵사 모자, 앞치마, 바게트', price: 50 },
  { id: 'cos-tennis', file: 'assets/rabbit/cos-tennis.webp', name: 'Tennis 테니스', desc: '헤어밴드, 트랙 재킷, 라켓', price: 55 },
  { id: 'cos-artist', file: 'assets/rabbit/cos-artist.webp', name: 'Artist 화가', desc: '베레모, 물감 앞치마, 팔레트', price: 55 },
  { id: 'cos-doctor', file: 'assets/rabbit/cos-doctor.webp', name: 'Doctor 의사', desc: '가운, 청진기, 차트', price: 60 },
  { id: 'cos-firefighter', file: 'assets/rabbit/cos-firefighter.webp', name: 'Firefighter 소방관', desc: '헬멧, 방화복', price: 60 },
  { id: 'cos-police', file: 'assets/rabbit/cos-police.webp', name: 'Police 경찰', desc: '경찰 모자, 제복', price: 60 },
  { id: 'cos-busker', file: 'assets/rabbit/cos-busker.webp', name: 'Busker 버스킹', desc: '주황 비니, 후디, 기타', price: 60 },
  { id: 'cos-pirate', file: 'assets/rabbit/cos-pirate.webp', name: 'Pirate 해적', desc: '해적 모자, 코트, 망원경', price: 65 },
  { id: 'cos-explorer', file: 'assets/rabbit/cos-explorer.webp', name: 'Explorer 탐험가', desc: '사파리 모자, 조끼, 카메라', price: 70 },
  { id: 'cos-hanbok', file: 'assets/rabbit/cos-hanbok.webp', name: 'Hanbok 한복', desc: '색동 저고리, 바지, 갓', price: 70 },
  { id: 'cos-xmas', file: 'assets/rabbit/cos-xmas.webp', name: 'Christmas 크리스마스', desc: '산타 모자, 니트, 선물', price: 40, month: 12 },
  { id: 'cos-astronaut', file: 'assets/rabbit/cos-astronaut.webp', name: 'Astronaut 우주비행사', desc: '우주복', limited: '30일 연속' },
];
