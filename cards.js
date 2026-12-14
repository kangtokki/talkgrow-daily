// TalkyGrow Daily 표현 카드 (기획서 2.8). 테마 5개 × 12장 = 60장
// 형식: {id, t:테마, r:등급, en:표현, ko:뜻, ex:예문, m:받아쓰기에서 찾을 정규식(없으면 en으로 만든다)}
// - 등급: c 일반, r 레어, e 에픽 (뽑기 확률 80 / 18 / 2%)
// - id를 바꾸면 이미 모은 카드가 사라진다. 새 카드는 테마 끝에 붙인다
// - 운영자 검수 필요: 표현, 뜻, 예문 (기획서 7장)
window.CARD_SETS = { food: '음식', work: '일', travel: '여행', feel: '감정', idiom: '관용구' };
window.CARDS = [
  // ---------- 음식 ----------
  { id: 'grab-a-bite', t: 'food', r: 'c', en: 'grab a bite', ko: '간단히 먹다', ex: 'Want to grab a bite after work?' },
  { id: 'starving', t: 'food', r: 'c', en: "I'm starving", ko: '배고파 죽겠어', ex: "I skipped lunch, so I'm starving.", m: 'starving' },
  { id: 'craving', t: 'food', r: 'c', en: 'craving', ko: '~가 엄청 당겨', ex: "I'm craving something spicy tonight." },
  { id: 'takeout', t: 'food', r: 'c', en: 'takeout', ko: '포장 음식', ex: "Let's just get takeout tonight.", m: 'take[- ]?out' },
  { id: 'my-treat', t: 'food', r: 'c', en: 'my treat', ko: '내가 쏠게', ex: "Put your wallet away. It's my treat." },
  { id: 'hit-the-spot', t: 'food', r: 'c', en: 'hit the spot', ko: '딱 좋다, 딱 당기던 거야', ex: 'That hot soup really hit the spot.' },
  { id: 'sweet-tooth', t: 'food', r: 'c', en: 'sweet tooth', ko: '단 걸 좋아하는 입맛', ex: 'I have a huge sweet tooth.' },
  { id: 'picky-eater', t: 'food', r: 'c', en: 'picky eater', ko: '편식하는 사람', ex: 'I was a picky eater as a kid.' },
  { id: 'leftovers', t: 'food', r: 'c', en: 'leftovers', ko: '남은 음식', ex: "I'm just having leftovers for dinner." },
  { id: 'comfort-food', t: 'food', r: 'r', en: 'comfort food', ko: '먹으면 마음이 편해지는 음식', ex: 'Kimchi stew is my comfort food.' },
  { id: 'pig-out', t: 'food', r: 'r', en: 'pig out', ko: '폭식하다', ex: 'We pigged out on pizza last night.' },
  { id: 'icing-on-the-cake', t: 'food', r: 'e', en: 'the icing on the cake', ko: '금상첨화', ex: 'The view from the hotel was the icing on the cake.', m: 'icing on the cake' },

  // ---------- 일 ----------
  { id: 'touch-base', t: 'work', r: 'c', en: 'touch base', ko: '잠깐 연락하다, 확인하다', ex: "Let's touch base on Friday." },
  { id: 'swamped', t: 'work', r: 'c', en: 'swamped', ko: '일이 엄청 많은', ex: "I'm swamped this week." },
  { id: 'call-it-a-day', t: 'work', r: 'c', en: 'call it a day', ko: '오늘은 여기까지 하다', ex: "It's late. Let's call it a day." },
  { id: 'same-page', t: 'work', r: 'c', en: 'on the same page', ko: '같은 생각인', ex: "Let's make sure we're on the same page." },
  { id: 'heads-up', t: 'work', r: 'c', en: 'heads-up', ko: '미리 알려 줌', ex: 'Thanks for the heads-up.', m: 'heads?[- ]up' },
  { id: 'follow-up', t: 'work', r: 'c', en: 'follow up', ko: '후속 연락하다', ex: "I'll follow up with an email.", m: 'follow(ed|ing|s)?[- ]up' },
  { id: 'running-late', t: 'work', r: 'c', en: 'running late', ko: '늦어지고 있다', ex: "Sorry, I'm running late.", m: '(running|run|ran) late' },
  { id: 'work-from-home', t: 'work', r: 'c', en: 'work from home', ko: '재택근무하다', ex: 'I work from home on Mondays.', m: '(work|works|working|worked) from home' },
  { id: 'tight-deadline', t: 'work', r: 'c', en: 'tight deadline', ko: '빠듯한 마감', ex: "We're on a tight deadline." },
  { id: 'outside-the-box', t: 'work', r: 'r', en: 'think outside the box', ko: '틀을 깨고 생각하다', ex: 'We need to think outside the box.', m: 'outside the box' },
  { id: 'ball-rolling', t: 'work', r: 'r', en: 'get the ball rolling', ko: '일을 시작하다', ex: "Let's get the ball rolling on this project.", m: 'the ball rolling' },
  { id: 'extra-mile', t: 'work', r: 'e', en: 'go the extra mile', ko: '기대 이상으로 애쓰다', ex: 'She always goes the extra mile for her clients.', m: 'the extra mile' },

  // ---------- 여행 ----------
  { id: 'check-in', t: 'travel', r: 'c', en: 'check in', ko: '체크인하다', ex: 'What time can we check in?', m: 'check(ed|ing|s)?[- ]in\\b' },
  { id: 'jet-lag', t: 'travel', r: 'c', en: 'jet lag', ko: '시차 피로', ex: 'I had terrible jet lag for three days.', m: 'jet[- ]?lag' },
  { id: 'layover', t: 'travel', r: 'c', en: 'layover', ko: '경유 대기', ex: 'We have a two-hour layover in Tokyo.' },
  { id: 'get-around', t: 'travel', r: 'c', en: 'get around', ko: '돌아다니다', ex: "It's easy to get around by subway.", m: '(get|gets|getting|got) around' },
  { id: 'sightseeing', t: 'travel', r: 'c', en: 'sightseeing', ko: '관광', ex: 'We did some sightseeing downtown.' },
  { id: 'tourist-trap', t: 'travel', r: 'c', en: 'tourist trap', ko: '관광객 바가지 장소', ex: 'That restaurant is a total tourist trap.' },
  { id: 'book-a-room', t: 'travel', r: 'c', en: 'book a room', ko: '방을 예약하다', ex: 'I booked a room near the station.', m: 'book(ed|ing|s)? a (room|table|flight)' },
  { id: 'carry-on', t: 'travel', r: 'c', en: 'carry-on', ko: '기내용 가방', ex: 'I only brought a carry-on.', m: 'carry[- ]on' },
  { id: 'window-seat', t: 'travel', r: 'c', en: 'window seat', ko: '창가 자리', ex: 'Could I get a window seat?' },
  { id: 'beaten-path', t: 'travel', r: 'r', en: 'off the beaten path', ko: '사람들이 잘 안 가는 곳', ex: 'We found a little café off the beaten path.', m: 'off the beaten (path|track)' },
  { id: 'travel-light', t: 'travel', r: 'r', en: 'travel light', ko: '짐을 가볍게 다니다', ex: 'I always try to travel light.' },
  { id: 'travel-bug', t: 'travel', r: 'e', en: 'catch the travel bug', ko: '여행에 푹 빠지다', ex: 'I caught the travel bug after my first trip to Europe.', m: 'the travel bug' },

  // ---------- 감정 ----------
  { id: 'stressed-out', t: 'feel', r: 'c', en: 'stressed out', ko: '스트레스를 엄청 받은', ex: 'I was so stressed out last week.' },
  { id: 'thrilled', t: 'feel', r: 'c', en: 'thrilled', ko: '정말 신난', ex: 'I was thrilled to hear the news.' },
  { id: 'freak-out', t: 'feel', r: 'c', en: 'freak out', ko: '기겁하다', ex: 'I totally freaked out.' },
  { id: 'bummed', t: 'feel', r: 'c', en: 'bummed', ko: '실망한, 아쉬운', ex: 'I was bummed that it rained all weekend.' },
  { id: 'on-edge', t: 'feel', r: 'c', en: 'on edge', ko: '신경이 곤두선', ex: "I've been on edge all day." },
  { id: 'fed-up', t: 'feel', r: 'c', en: 'fed up with', ko: '~에 질린', ex: "I'm fed up with the traffic.", m: 'fed up' },
  { id: 'blown-away', t: 'feel', r: 'c', en: 'blown away', ko: '감탄한, 압도된', ex: 'I was blown away by the view.' },
  { id: 'homesick', t: 'feel', r: 'c', en: 'homesick', ko: '집이 그리운', ex: 'I got homesick during my first month abroad.' },
  { id: 'relieved', t: 'feel', r: 'c', en: 'relieved', ko: '안도한', ex: 'I was so relieved when it was over.' },
  { id: 'over-the-moon', t: 'feel', r: 'r', en: 'over the moon', ko: '날아갈 듯 기쁜', ex: 'She was over the moon about the promotion.' },
  { id: 'butterflies', t: 'feel', r: 'r', en: 'butterflies in my stomach', ko: '긴장돼서 떨리는', ex: 'I had butterflies in my stomach before the speech.', m: 'butterflies in (my|his|her|your|our|their) stomach' },
  { id: 'cloud-nine', t: 'feel', r: 'e', en: 'on cloud nine', ko: '구름 위를 걷는 듯 행복한', ex: 'I was on cloud nine all weekend.', m: 'cloud (nine|9)' },

  // ---------- 관용구 ----------
  { id: 'hit-the-hay', t: 'idiom', r: 'c', en: 'hit the hay', ko: '잠자리에 들다', ex: "I'm going to hit the hay early tonight." },
  { id: 'piece-of-cake', t: 'idiom', r: 'c', en: 'a piece of cake', ko: '식은 죽 먹기', ex: 'The test was a piece of cake.', m: 'piece of cake' },
  { id: 'break-the-ice', t: 'idiom', r: 'c', en: 'break the ice', ko: '어색함을 깨다', ex: 'A funny question can break the ice.', m: '(break|breaks|breaking|broke|broken) the ice' },
  { id: 'under-the-weather', t: 'idiom', r: 'c', en: 'under the weather', ko: '몸이 좀 안 좋은', ex: "I'm feeling a bit under the weather." },
  { id: 'blue-moon', t: 'idiom', r: 'c', en: 'once in a blue moon', ko: '아주 가끔', ex: 'I go to the movies once in a blue moon.' },
  { id: 'arm-and-a-leg', t: 'idiom', r: 'c', en: 'cost an arm and a leg', ko: '엄청 비싸다', ex: 'That bag cost an arm and a leg.', m: 'an arm and a leg' },
  { id: 'hang-in-there', t: 'idiom', r: 'c', en: 'hang in there', ko: '조금만 버텨', ex: 'Hang in there. It gets easier.' },
  { id: 'no-big-deal', t: 'idiom', r: 'c', en: 'no big deal', ko: '별일 아니야', ex: "Don't worry. It's no big deal." },
  { id: 'sleep-on-it', t: 'idiom', r: 'c', en: 'sleep on it', ko: '하룻밤 생각해 보다', ex: 'Let me sleep on it.', m: '(sleep|sleeping|slept) on it' },
  { id: 'ball-in-court', t: 'idiom', r: 'r', en: 'the ball is in your court', ko: '이제 네가 결정할 차례야', ex: "I've made my offer. The ball is in your court.", m: "ball('s| is) in (your|my|his|her|our|their) court" },
  { id: 'bite-the-bullet', t: 'idiom', r: 'r', en: 'bite the bullet', ko: '꾹 참고 하다', ex: 'I finally bit the bullet and signed up.', m: '(bite|bites|biting|bit|bitten) the bullet' },
  { id: 'two-birds', t: 'idiom', r: 'e', en: 'kill two birds with one stone', ko: '일석이조', ex: 'Walking to work kills two birds with one stone.', m: 'two birds with one stone' },
];
