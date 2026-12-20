// TalkyGrow Daily 함께 말하기 피드 (2026-12-17 은진님 요청)
// 스터디 멤버들의 오늘 인증 상태와 말하기 일기, 친구 영어 페이지 데이터.
// 서버가 생기기 전까지 쓰는 예시 데이터다 (2단계에서 서버 데이터로 바뀐다). 내 기록은 sessions·streakInfo()에서 실시간으로 그린다.
// 형식: {id, name, level(토끼 단계 0~9), streak(연속), speaks(총 말하기), done(오늘 했는지), at(오늘 시각),
//        photos(사진 일기 3열 그리드, assets/social/<이름>.webp), entries:[{id, when, tag, q, text, fix, ex:[{en,ko,pos,kind}], photo, clap, fire}]}
// ex는 단어장에 그대로 담긴다. id는 'ph-'+영어표현 (phrases.js와 같은 규칙)이라 추천 표현과 겹치면 하나로 모인다.
window.SOCIAL_MEMBERS = [
 {
  id: 'jun', name: 'Jun', level: 6, streak: 14, speaks: 186, done: true, at: '07:42',
  banner: 'nyc', motto: 'Small steps, every single day.',
  badge: { type: 'OPIc', grade: 'IH' }, target: { type: 'OPIc', grade: 'AL', dday: 14 },
  cohorts: [
   { id: 'book-1', title: '원서읽기 1기 수료', en: 'BOOK CLUB · 1ST', date: '2026-08-30', serial: 'TG-BC1-014' },
   { id: 'book-2', title: '원서읽기 2기 수료', en: 'BOOK CLUB · 2ND', date: '2026-10-25', serial: 'TG-BC2-009' },
   { id: 'opic-1', title: '오픽 챌린지 완주', en: 'OPIC CHALLENGE', date: '2026-11-29', serial: 'TG-OC1-031' }
  ],
  photos: ['coffee', 'breakfast', 'street'],
  // SeeReal (v74): 오늘의 순간 30초. 사진 한 장 + 30초 말하기 + 교정본 · hoursAgo(지금 기준 몇 시간 전) · 24시간 지나면 만료(v161)
  seereal: {
   photo: 'coffee', secs: 27, at: '07:35', hoursAgo: 2.5, cat: '작업', ar: 'p45', src: 'assets/seereal/jun-office.webp', clap: 19, fire: 11,
   text: "Right now I'm on my second coffee and the office is still quiet. I'm listing three things I want to finish before lunch. The first one is a report I keep pushing back, so I'm starting there.",
   fix: "Right now I'm on my second coffee and the office is still quiet. I'm listing three things I want to finish before lunch. The first one is a report I keep putting off, so I'm starting there.",
   ex: [{ en: "put off", ko: "미루다", pos: "동사", kind: "구" }, { en: "before lunch", ko: "점심 전에", pos: "부사", kind: "구" }]
  },
  entries: [
   {
    id: 'jun-1', when: '오늘 07:42', tag: '아침 루틴',
    q: "What's your morning routine before work?",
    text: "I usually wake up around six thirty and make a pour-over coffee. While the water boils, I stretch for five minutes and listen to a short English podcast. I leave home at eight, so it's a slow start. The coffee part is what I look forward to the most.",
    fix: "I usually wake up around 6:30 and make pour-over coffee. While the water boils, I stretch for five minutes and listen to a short English podcast. I leave home at eight, so it's a slow start — the coffee is what I look forward to most.",
    ex: [
     { en: "look forward to", ko: "~을 기대하다", pos: "동사", kind: "구" },
     { en: "pour-over coffee", ko: "핸드드립 커피", pos: "명사", kind: "구" }
    ],
    photo: 'coffee', clap: 12, fire: 8
   },
   {
    id: 'jun-2', when: '어제 22:10', tag: '하루 돌아보기',
    q: "What made you smile today?",
    text: "A small thing, actually. My coworker brought me a piece of cake for no reason. We ate it on the rooftop and complained about the same meeting. I laughed so hard I almost cried.",
    fix: "A small thing, actually. My coworker brought me a piece of cake for no reason. We ate it on the rooftop and complained about the same meeting. I laughed so hard that I almost cried.",
    ex: [
     { en: "for no reason", ko: "이유 없이", pos: "부사", kind: "구" }
    ],
    photo: null, clap: 9, fire: 4
   }
  ]
 },
 {
  id: 'junini', name: 'Junini', level: 7, streak: 9, speaks: 240, done: true, at: '08:05',
  banner: 'london', motto: 'Say it before it is perfect.',
  badge: { type: 'OPIc', grade: 'IH' }, target: { type: 'OPIc', grade: 'AL', dday: 7 },
  cohorts: [
   { id: 'book-1', title: '원서읽기 1기 수료', en: 'BOOK CLUB · 1ST', date: '2026-08-30', serial: 'TG-BC1-027' },
   { id: 'opic-1', title: '오픽 챌린지 완주', en: 'OPIC CHALLENGE', date: '2026-11-29', serial: 'TG-OC1-044' }
  ],
  photos: ['rain', 'street', 'night'],
  seereal: {
   photo: 'rain', secs: 29, at: '08:10', hoursAgo: 5, cat: '일상', ar: 'p34', src: 'assets/seereal/junini-rainstreet.webp', clap: 23, fire: 12,
   text: "It just stopped raining, so the street is shiny and everybody is walking fast. I'm on my way to a client meeting and I'm practicing my opening line in my head. Wish me luck.",
   fix: "It just stopped raining, so the street is shiny and everybody is walking fast. I'm on my way to a client meeting, and I'm practicing my opening line in my head. Wish me luck.",
   ex: [{ en: "on my way to", ko: "~로 가는 길에", pos: "부사", kind: "구" }, { en: "opening line", ko: "첫마디", pos: "명사", kind: "구" }]
  },
  entries: [
   {
    id: 'junini-1', when: '오늘 08:05', tag: '오늘 날씨',
    q: "How is the weather today, and did it change your plan?",
    text: "It was raining hard this morning, so I skipped my run. Instead I took the bus and read on the way. The streets were gray and quiet, which honestly felt nice. I'll run tomorrow if it clears up.",
    fix: "It was raining hard this morning, so I skipped my run. Instead, I took the bus and read on the way. The streets were gray and quiet, which honestly felt nice. I'll run tomorrow if it clears up.",
    ex: [
     { en: "clear up", ko: "(날이) 개다", pos: "동사", kind: "구" },
     { en: "skip", ko: "건너뛰다", pos: "동사", kind: "단어" }
    ],
    photo: 'rain', clap: 9, fire: 5
   },
   {
    id: 'junini-2', when: '어제 21:30', tag: '요즘 가는 곳',
    q: "Is there a place you keep going back to these days?",
    text: "There's a tiny study café near my office. The seats are uncomfortable and the coffee is just okay, but nobody talks there. I get forty minutes of quiet reading, then walk home. It became my reset button.",
    fix: "There's a tiny study café near my office. The seats are uncomfortable and the coffee is just okay, but nobody talks there. I get forty minutes of quiet reading, and then I walk home. It has become my reset button.",
    ex: [
     { en: "reset button", ko: "기분을 되돌리는 장치", pos: "명사", kind: "구" }
    ],
    photo: 'night', clap: 7, fire: 3
   }
  ]
 },
 {
  id: 'tei', name: 'Tei', level: 8, streak: 21, speaks: 312, done: true, at: '06:50',
  banner: 'la', motto: 'Mistakes are my practice notes.',
  badge: { type: 'OPIc', grade: 'AL' }, target: { type: 'OPIc', grade: 'AL', dday: 0 },
  cohorts: [
   { id: 'book-2', title: '원서읽기 2기 수료', en: 'BOOK CLUB · 2ND', date: '2026-10-25', serial: 'TG-BC2-003' },
   { id: 'opic-1', title: '오픽 챌린지 완주', en: 'OPIC CHALLENGE', date: '2026-11-29', serial: 'TG-OC1-008' }
  ],
  photos: ['river', 'breakfast', 'coffee'],
  seereal: {
   photo: 'river', secs: 24, at: '06:55', hoursAgo: 8, cat: '일상', ar: 'p34', src: 'assets/seereal/tei-riverside.webp', clap: 27, fire: 15,
   text: "I'm at the river for a quick walk before the sun goes down. The air is cold but it smells like winter. I'm trying to leave my phone in my pocket for ten minutes.",
   fix: "I'm at the river for a quick walk before the sun goes down. The air is cold, but it smells like winter. I'm trying to leave my phone in my pocket for ten minutes.",
   ex: [{ en: "smell like", ko: "~한 냄새가 나다", pos: "동사", kind: "구" }, { en: "for ten minutes", ko: "10분 동안", pos: "부사", kind: "구" }]
  },
  entries: [
   {
    id: 'tei-1', when: '오늘 06:50', tag: '주말 충전',
    q: "What did you do last weekend that made you feel refreshed?",
    text: "I went for a long walk along the river with my dog. We stopped at a small bakery and shared a piece of bread on a bench. No phone, no plan, just walking. It really helped me recharge.",
    fix: "I went for a long walk along the river with my dog. We stopped at a small bakery and shared a piece of bread on a bench. No phone, no plan — just walking. It really helped me recharge.",
    ex: [
     { en: "recharge", ko: "재충전하다", pos: "동사", kind: "단어" },
     { en: "along the river", ko: "강을 따라", pos: "부사", kind: "구" }
    ],
    photo: 'river', clap: 21, fire: 14
   },
   {
    id: 'tei-2', when: '어제 20:15', tag: '아침 식사',
    q: "What did you eat today that you would recommend?",
    text: "I made butter toast and cut up strawberries, and it took ten minutes. I used to skip breakfast, but I found that a warm slice of bread makes the whole morning softer. Now it's my favorite part of the day.",
    fix: "I made butter toast and cut up strawberries, and it took ten minutes. I used to skip breakfast, but I found that a warm slice of bread makes the whole morning softer. Now it is my favorite part of the day.",
    ex: [
     { en: "a slice of bread", ko: "빵 한 조각", pos: "명사", kind: "구" }
    ],
    photo: 'breakfast', clap: 11, fire: 6
   }
  ]
 },
 {
  id: 'heewoo', name: 'Heewoo', level: 4, streak: 4, speaks: 58, done: true, at: '09:12',
  banner: 'sydney', motto: 'One minute today, confidence tomorrow.',
  badge: null, target: { type: 'OPIc', grade: 'IM3', dday: 30 },
  cohorts: [],
  photos: ['night', 'street', 'rain'],
  seereal: null, // 아직 오늘 안 올림 (1분 말하기만 완료 — 시리얼로그 전 상태)
  entries: [
   {
    id: 'heewoo-1', when: '어제 22:10', tag: '이번 달 목표',
    q: "What is one thing you want to get better at this month?",
    text: "This month I want to get better at speaking in meetings. I freeze when someone asks a follow-up question. So I practice short answers, one sentence first, then details. It's slow, but I can feel it working.",
    fix: "This month I want to get better at speaking in meetings. I freeze when someone asks a follow-up question. So I practice short answers: one sentence first, then details. It is slow, but I can feel it working.",
    ex: [
     { en: "freeze", ko: "(말이) 막히다", pos: "동사", kind: "단어" },
     { en: "follow-up question", ko: "추가 질문", pos: "명사", kind: "구" }
    ],
    photo: 'night', clap: 6, fire: 3
   },
   {
    id: 'heewoo-2', when: '12월 15일 22:40', tag: '퇴근길',
    q: "What was the best part of your day?",
    text: "The bus was almost empty, so I got a window seat. I listened to one English song and tried to sing along quietly. I didn't understand every word, but I got the feeling. That made my day.",
    fix: "The bus was almost empty, so I got a window seat. I listened to one English song and tried to sing along quietly. I didn't understand every word, but I got the feeling. That made my day.",
    ex: [
     { en: "sing along", ko: "따라 부르다", pos: "동사", kind: "구" }
    ],
    photo: 'street', clap: 4, fire: 2
   }
  ]
 }
];

// ================= 같은 질문 멤버 답변 (v74, 2026-12-17 은진님) =================
// 하루에 한 질문을 골라 세 사람이 답한 예시. 날짜로 돌아가며 나오고(index = 오늘 날짜),
// 홈의 "같은 질문 멤버 답변 3개 보기"가 이 질문의 답을 피드에 모아 보여 준다.
// 서버가 생기면 "오늘의 질문"에 실제 멤버 답변이 붙는다. 형식: {id, q, tag, answers:{멤버id:{when, text, fix, ex, clap, fire, photo}}}
window.SOCIAL_SHARED = [
 {
  id: 'sq-work', q: 'What did you do right after work yesterday?', tag: '퇴근 후',
  answers: {
   jun: { when: '오늘 07:42', clap: 9, fire: 5,
    text: "I walked out at six and went straight to a pilates class. It was my first time, so I mostly watched the instructor. On the way home I bought a piece of sweet potato cake and ate it standing in the kitchen.",
    fix: "I left the office at six and went straight to a pilates class. It was my first time, so I mostly watched the instructor. On the way home I bought a slice of sweet potato cake and ate it standing in the kitchen.",
    ex: [{ en: 'went straight to', ko: '곧장 ~에 갔다', pos: '동사', kind: '구' }, { en: 'on the way home', ko: '집에 오는 길에', pos: '부사', kind: '구' }] },
   junini: { when: '오늘 08:05', clap: 6, fire: 3, photo: 'night',
    text: "I had a late meeting, so I ordered noodles at my desk. While I was waiting I cleaned my inbox, which felt weirdly satisfying. I got home around nine and fell asleep on the sofa with the lights on.",
    fix: "I had a late meeting, so I ordered noodles at my desk. While I was waiting, I cleaned my inbox, which felt weirdly satisfying. I got home around nine and fell asleep on the sofa with the lights on.",
    ex: [{ en: 'weirdly satisfying', ko: '묘하게 뿌듯한', pos: '형용사', kind: '구' }] },
   tei: { when: '오늘 06:50', clap: 12, fire: 7, photo: 'river',
    text: "I took the bus instead of the subway to see the river. I listened to an English podcast and tried to repeat the sentences under my breath. Then I cooked kimchi fried rice and watched one episode of a drama.",
    fix: "I took the bus instead of the subway to see the river. I listened to an English podcast and tried to repeat the sentences under my breath. Then I cooked kimchi fried rice and watched one episode of a drama.",
    ex: [{ en: 'under my breath', ko: '작은 소리로', pos: '부사', kind: '구' }, { en: 'instead of', ko: '~대신에', pos: '전치사', kind: '구' }] }
  }
 },
 {
  id: 'sq-small', q: "What's one small thing that made your day better this week?", tag: '작은 좋은 일',
  answers: {
   jun: { when: '오늘 07:30', clap: 14, fire: 8, photo: 'coffee',
    text: "The barista at the café downstairs remembered my order and asked if I wanted the same as always. It took her two seconds, but it made me feel like a regular. I walked to the office smiling like an idiot.",
    fix: "The barista at the café downstairs remembered my order and asked whether I wanted the same as always. It took her two seconds, but it made me feel like a regular, and I walked to the office smiling like an idiot.",
    ex: [{ en: 'a regular', ko: '단골손님', pos: '명사', kind: '구' }, { en: 'the same as always', ko: '여느 때와 같은 것', pos: '명사', kind: '구' }] },
   junini: { when: '오늘 08:00', clap: 7, fire: 4, photo: 'rain',
    text: "I forgot my umbrella, and a coworker walked me to the station under hers. We talked about nothing important for ten minutes. I usually hate rain, but that day it was fine.",
    fix: "I forgot my umbrella, and a coworker shared hers with me all the way to the station. We talked about nothing important for ten minutes. I usually hate the rain, but that day it was fine.",
    ex: [{ en: 'walk someone to', ko: '~까지 같이 걸어가 주다', pos: '동사', kind: '구' }] },
   tei: { when: '오늘 06:40', clap: 18, fire: 11,
    text: "An old friend sent me a photo from college with no message. I laughed out loud in the middle of a meeting. We haven't talked in months, so I sent back a stupid sticker and we picked up where we left off.",
    fix: "An old friend sent me a photo from college with no message. I laughed out loud in the middle of a meeting. We hadn't talked in months, so I sent back a silly sticker and we picked up where we left off.",
    ex: [{ en: 'pick up where we left off', ko: '하던 데서 다시 이어가다', pos: '동사', kind: '구' }, { en: 'out loud', ko: '소리 내어', pos: '부사', kind: '구' }] }
  }
 },
 {
  id: 'sq-sunday', q: 'How do you usually spend your Sunday?', tag: '주말 루틴',
  answers: {
   jun: { when: '오늘 07:20', clap: 8, fire: 5, photo: 'breakfast',
    text: "I keep Sunday boring on purpose. I sleep until nine, make a big breakfast, and do laundry while a podcast plays. In the afternoon I plan the week in a notebook. By evening I'm a little nervous about Monday, but at least my fridge is full.",
    fix: "I keep Sunday boring on purpose. I sleep until nine, make a big breakfast, and do laundry while a podcast plays. In the afternoon I plan the week in a notebook. By evening I'm a little nervous about Monday, but at least my fridge is full.",
    ex: [{ en: 'on purpose', ko: '일부러', pos: '부사', kind: '구' }] },
   junini: { when: '오늘 08:15', clap: 5, fire: 2, photo: 'street',
    text: "I usually meet my running group at the park around eight. We run for an hour and then eat something greasy together. The rest of the day is for errands and a long nap. It's not exciting, but Monday feels lighter.",
    fix: "I usually meet my running group at the park around eight. We run for an hour and then eat something greasy together. The rest of the day is for errands and a long nap. It isn't exciting, but Monday feels lighter.",
    ex: [{ en: 'errands', ko: '볼일, 심부름', pos: '명사', kind: '단어' }, { en: 'feel lighter', ko: '가볍게 느껴지다', pos: '동사', kind: '구' }] },
   tei: { when: '오늘 06:30', clap: 11, fire: 6, photo: 'coffee',
    text: "I go to a bread class every other Sunday. I'm not good at it, but kneading dough clears my head. I bring the leftovers to my parents, and my dad pretends he doesn't like them while eating three.",
    fix: "I go to a bread class every other Sunday. I'm not good at it, but kneading dough clears my head. I bring the leftovers to my parents, and my dad pretends he doesn't like them while eating three.",
    ex: [{ en: 'every other Sunday', ko: '격주 일요일마다', pos: '부사', kind: '구' }, { en: 'clear my head', ko: '머리를 비우다', pos: '동사', kind: '구' }] }
  }
 },
 {
  id: 'sq-place', q: "What's a place in your neighborhood you'd recommend to a friend?", tag: '동네 추천',
  answers: {
   jun: { when: '오늘 07:50', clap: 10, fire: 6, photo: 'street',
    text: "There's a tiny bookstore with a coffee corner near the market. The owner picks a book for you if you tell him your mood. It's slow and a little dusty, and I love it.",
    fix: "There's a tiny bookstore with a coffee corner near the market. The owner picks a book for you if you tell him your mood. It's slow and a little dusty, and I love it.",
    ex: [{ en: 'tell someone your mood', ko: '기분을 말하다', pos: '동사', kind: '구' }] },
   junini: { when: '오늘 08:20', clap: 6, fire: 3, photo: 'night',
    text: "I'd take them to the night market behind the station. You can eat five different things for ten dollars and nobody bothers you. Go hungry and bring cash.",
    fix: "I'd take them to the night market behind the station. You can eat five different things for ten dollars, and nobody bothers you. Go hungry and bring cash.",
    ex: [{ en: 'go hungry', ko: '배를 비우고 가다', pos: '동사', kind: '구' }] },
   tei: { when: '오늘 06:45', clap: 13, fire: 9, photo: 'river',
    text: "A small park with a view of the river, about ten minutes from my place. There are only three benches, so it's never crowded. I go there when I need to think.",
    fix: "A small park with a view of the river, about ten minutes from my place. There are only three benches, so it's never crowded. I go there when I need to think.",
    ex: [{ en: 'never crowded', ko: '붐비지 않는', pos: '형용사', kind: '구' }, { en: 'a view of', ko: '~이 보이는', pos: '명사', kind: '구' }] }
  }
 },
 {
  id: 'sq-forward', q: 'What are you looking forward to this month?', tag: '이번 달 기대',
  answers: {
   jun: { when: '오늘 07:40', clap: 15, fire: 10, photo: 'breakfast',
    text: "I'm looking forward to my sister's wedding at the end of the month. I have to give a short speech, which scares me, but I've already written the first line. I'm also looking forward to the buffet, honestly.",
    fix: "I'm looking forward to my sister's wedding at the end of the month. I have to give a short speech, which scares me, but I've already written the first line. I'm also looking forward to the buffet, honestly.",
    ex: [{ en: 'look forward to', ko: '~을 기대하다', pos: '동사', kind: '구' }] },
   junini: { when: '오늘 08:30', clap: 8, fire: 4, photo: 'night',
    text: "I finally booked a ski trip for the last weekend of December. I haven't been on a slope in four years, so I'll probably fall a lot. I'm looking forward to the hot chocolate more than the skiing.",
    fix: "I finally booked a ski trip for the last weekend of December. I haven't been on a slope in four years, so I'll probably fall a lot. I'm looking forward to the hot chocolate more than the skiing.",
    ex: [{ en: 'more than', ko: '~보다 더', pos: '부사', kind: '구' }, { en: 'book a trip', ko: '여행을 예약하다', pos: '동사', kind: '구' }] },
   tei: { when: '오늘 06:35', clap: 17, fire: 12, photo: 'coffee',
    text: "My friend is coming back from Canada, and we're going to eat everything we missed together. I've been keeping a list on my phone. The first item is cold noodles, no question.",
    fix: "My friend is coming back from Canada, and we're going to eat everything we missed together. I've been keeping a list on my phone. The first item is cold noodles, no question.",
    ex: [{ en: 'no question', ko: '두말할 것 없이', pos: '부사', kind: '구' }] }
  }
 },
 // v126: 현재 Today's Question과 같은 질문의 답만 보여 주도록, 실제 질문 목록(questions.js)의 질문에 맞춘 예시 답변을 추가했다.
 {
  id: 'sq-phone', qid: 112, q: 'If you lost your phone for a week, how would your life change?', tag: '휴대폰 없이 일주일',
  answers: {
   jun: { when: '오늘 07:50', clap: 13, fire: 7, photo: 'coffee',
    text: "Honestly, the first day would feel like a small vacation. I'd sleep in, read a real book, and cook without looking up recipes. By day three I'd probably get lost driving because I trust my phone for every route. I might talk to strangers more, and that part sounds nice.",
    fix: "Honestly, the first day would feel like a small vacation. I'd sleep in, read a real book, and cook without looking up recipes. By day three, I'd probably get lost driving because I rely on my phone for every route. I might talk to strangers more, and that part sounds nice.",
    ex: [{ en: 'look up', ko: '(정보를) 찾아보다', pos: '동사', kind: '구' }, { en: 'rely on', ko: '~에 의지하다', pos: '동사', kind: '구' }] },
   junini: { when: '오늘 08:10', clap: 9, fire: 5, photo: 'street',
    text: "I think I'd be more productive at first. I'd use my laptop for work and go to bed earlier because there is nothing to scroll in bed. But I would miss to take pictures of small things and texting my sister. By the end of the week, I might actually enjoy the quiet.",
    fix: "I think I'd be more productive at first. I'd use my laptop for work and go to bed earlier because there's nothing to scroll in bed. But I would miss taking pictures of small things and texting my sister. By the end of the week, I might actually enjoy the quiet.",
    ex: [{ en: 'by the end of', ko: '~이 끝날 무렵', pos: '전치사', kind: '구' }, { en: 'miss -ing', ko: '~하는 게 그립다', pos: '동사', kind: '구' }] },
   tei: { when: '오늘 06:55', clap: 11, fire: 6, photo: 'river',
    text: "It would be a little scary, to be honest. I'd have to memorize my subway stops and write down directions before I leave. Instead of text my friends, I'd probably call them. I'd also notice the birds and the traffic again. I might even like it.",
    fix: "It would be a little scary, to be honest. I'd have to memorize my subway stops and write down directions before I leave. Instead of texting my friends, I'd probably call them. I'd also notice the birds and the traffic again. I might even like it.",
    ex: [{ en: 'instead of', ko: '~대신에', pos: '전치사', kind: '구' }, { en: 'write down', ko: '적어 두다', pos: '동사', kind: '구' }] }
  }
 },
 {
  id: 'sq-homefood', qid: 10, q: 'What kind of food do you cook or eat most often at home?', tag: '집에서 자주 먹는 음식',
  answers: {
   jun: { when: '오늘 07:35', clap: 12, fire: 8, photo: 'breakfast',
    text: "Rice bowls are my go-to. I cook rice, stir-fry whatever vegetables are in the fridge, and put a fried egg on top. I add a spoon of chili oil and it takes ten minutes. I make it at least three times a week, so it has become my comfort food.",
    fix: "Rice bowls are my go-to. I cook rice, stir-fry whatever vegetables are in the fridge, and put a fried egg on top. I add a spoonful of chili oil, and it takes ten minutes. I make them at least three times a week, so rice bowls have become my comfort food.",
    ex: [{ en: 'go-to', ko: '단골 선택', pos: '명사', kind: '단어' }, { en: 'comfort food', ko: '위로가 되는 음식', pos: '명사', kind: '구' }] },
   junini: { when: '오늘 08:20', clap: 8, fire: 4, photo: 'coffee',
    text: "I make a big pot of kimchi stew on Sunday and eat it for two or three days. I add tofu and mushrooms, and a few rice cakes make it more filling. It's cheap and warm, and honestly it tastes better the next day.",
    fix: "I make a big pot of kimchi stew on Sunday and eat it for two or three days. I add tofu and mushrooms, and a few rice cakes make it more filling. It's cheap and warm, and honestly it tastes even better the next day.",
    ex: [{ en: 'filling', ko: '배가 부르게 하는', pos: '형용사', kind: '단어' }, { en: 'the next day', ko: '다음 날', pos: '부사', kind: '구' }] },
   tei: { when: '오늘 06:45', clap: 15, fire: 9, photo: 'river',
    text: "Most nights I cook pasta with garlic, olive oil, and whatever greens I have in the fridge. When I'm too tired, I just toast bread and fry an egg, and call it breakfast for dinner. I always keep frozen dumplings for lazy days.",
    fix: "Most nights I cook pasta with garlic, olive oil, and whatever greens I have in the fridge. When I'm too tired, I just toast bread and fry an egg, and call it breakfast for dinner. I always keep frozen dumplings in the freezer for lazy days.",
    ex: [{ en: 'breakfast for dinner', ko: '저녁에 먹는 아침 식사', pos: '명사', kind: '구' }, { en: 'lazy day', ko: '축 늘어지는 날', pos: '명사', kind: '구' }] }
  }
 }
];

// ================= 길드 2종 (v168, 2026-12-20 은진님) =================
// 길드 개설 기능은 나중에 오픈. 지금은 이 두 길드만 보여 준다(고정 방 예시 데이터 — 서버 TGAPI.guild는 아직 화면에 연결 전).
// 형식: {id, name, en(킥커), icon(자체 SVG #tgi-*), theme(hero 색), intro, meta:[문구], rules:[[아이콘,제목,설명]], cap, members:[멤버 id]}
window.SOCIAL_GUILDS = [
 {
  id: 'book-club-3', name: '원서읽기 3기', en: 'BOOK CLUB · 3RD', icon: 'book', theme: 'book',
  intro: '영어 원서를 한 챕터씩 같이 읽고, 마음에 남은 문장을 1분 영어로 말해요.',
  meta: ['매주 1챕터', '1분 인증', '정원 12명'],
  rules: [
   ['book', '같이 읽기', '정한 챕터를 매주 함께 읽어요'],
   ['mic', '1분 말하기', '읽은 문장을 소리 내어 1분 말해요'],
   ['leaf', '표현 줍기', '마음에 남은 표현을 단어장에 담아요']
  ],
  cap: 12, members: ['jun', 'junini', 'tei']
 },
 {
  id: 'opic-challenge', name: '오픽 챌린지', en: 'OPIC CHALLENGE', icon: 'target', theme: 'opic',
  intro: '오픽 질문에 매일 1분씩 답하면서 시험을 같이 준비해요.',
  meta: ['매일 1분', '오픽 질문', '정원 20명'],
  rules: [
   ['target', '매일 1분 인증', '오픽 질문 하나에 1분씩 답해요'],
   ['mic', '표현 줍기', '답변에 쓴 표현을 단어장에 담아요'],
   ['headphones', '길드 보이스룸', '나중에 출시 예정']
  ],
  cap: 20, members: ['yujin', 'dohyun', 'seoyeon']
 }
];

// ================= 시리얼로그 · SeeReal Log 전체 공개 피드 (v142, 2026-12-19 은진님) =================
// 챌린지 멤버만이 아니라 전체 사용자가 올린 시리얼로그를 핀터레스트 2열 그리드로 구경한다.
// 형식: {id, name, g:'f'|'m'(목소리), cat:'일상'|'카페'|'여행'|'작업'|'OPIc', ar:타일 비율('p45'|'p34'|'p916'|'p11'),
//        photo:'assets/seereal/<파일>.webp', secs, at, hoursAgo, streak, badge, text(원문), fix(교정본), ex:[{en,ko,pos,kind}], clap, fire}
// v161 (2026-12-20): 시리얼로그는 올린 뒤 24시간 동안만 유효하다. members.seereal·SOCIAL_SEEREAL_LOG 모두
//        hoursAgo(지금부터 몇 시간 전에 올렸는지)로 상대 시각을 적어 예시가 늘 24시간 안에 살아 있게 한다.
//        ts(ms)나 createdAt이 있으면 그 값이 우선이고, hoursAgo가 24 이상이거나 ts가 24시간보다 오래되면 만료된다.
window.SOCIAL_SEEREAL_LOG = [
 {
  id: 'mina', name: 'Mina', g: 'f', cat: '일상', ar: 'p45', photo: 'assets/seereal/mina-homecinema.webp',
  secs: 28, at: '오늘 21:10', hoursAgo: 1, streak: 12, badge: { type: 'OPIc', grade: 'IH' }, clap: 34, fire: 21,
  text: "Right now my friends and I are lying on the floor sofa under one blanket. We projected a cartoon on the wall and the whole room feels like a tiny theater. I made popcorn and someone already ate half of it. I feel warm and a little sleepy, but really happy.",
  fix: "Right now my friends and I are lying on the floor sofa under one blanket. We projected a cartoon onto the wall, and the whole room feels like a tiny theater. I made popcorn and someone already ate half of it. I feel warm and a little sleepy, but really happy.",
  ex: [{ en: 'under one blanket', ko: '담요 하나를 같이 덮고', pos: '부사', kind: '구' }, { en: 'a tiny theater', ko: '작은 극장', pos: '명사', kind: '구' }]
 },
 {
  id: 'leo', name: 'Leo', g: 'm', cat: '일상', ar: 'p916', photo: 'assets/seereal/leo-rainysubway.webp',
  secs: 27, at: '오늘 18:40', hoursAgo: 4, streak: 8, badge: null, clap: 22, fire: 13,
  text: "I'm on the subway and rain is running down the window. The car is almost empty, so I put my headphones on and watched the city lights blur. I usually hate rainy days, but today it feels calm. Maybe I'll stop somewhere warm for soup before I go home.",
  fix: "I'm on the subway and rain is running down the window. The car is almost empty, so I put my headphones on and watched the city lights blur. I usually hate rainy days, but today it feels calm. Maybe I'll stop somewhere warm for soup before going home.",
  ex: [{ en: 'blur', ko: '흐려지다', pos: '동사', kind: '단어' }, { en: 'somewhere warm', ko: '따뜻한 곳', pos: '명사', kind: '구' }]
 },
 {
  id: 'sora', name: 'Sora', g: 'f', cat: '카페', ar: 'p11', photo: 'assets/seereal/sora-cafeflatlay.webp',
  secs: 30, at: '오늘 14:20', hoursAgo: 7, streak: 19, badge: { type: 'OPIc', grade: 'AL' }, clap: 41, fire: 27,
  text: "This is my favorite little café table. I ordered a matcha latte and a butter croissant, and I brought my film camera and a notebook. The sun is coming through the window right on my table. I think I'll stay here until my coffee gets cold.",
  fix: "This is my favorite little café table. I ordered a matcha latte and a butter croissant, and I brought my film camera and a notebook. The sun is coming through the window right onto my table. I think I'll stay here until my coffee gets cold.",
  ex: [{ en: 'come through the window', ko: '창문으로 들어오다', pos: '동사', kind: '구' }, { en: 'film camera', ko: '필름 카메라', pos: '명사', kind: '구' }]
 },
 {
  id: 'noah', name: 'Noah', g: 'm', cat: '여행', ar: 'p34', photo: 'assets/seereal/noah-tokyostreet.webp',
  secs: 29, at: '오늘 20:05', hoursAgo: 2, streak: 16, badge: null, clap: 52, fire: 33,
  text: "I just got to Tokyo tonight and this alley looked like a movie set. The rain stopped a minute ago, so the whole street is shining with neon colors. I don't even know the name of this street, but I'm okay with getting lost. That's the best part of traveling alone.",
  fix: "I just got to Tokyo tonight, and this alley looked like a movie set. The rain stopped a minute ago, so the whole street is shining with neon colors. I don't even know the name of this street, but I'm okay with getting lost. That's the best part of traveling alone.",
  ex: [{ en: 'movie set', ko: '영화 세트장', pos: '명사', kind: '구' }, { en: 'get lost', ko: '길을 잃다', pos: '동사', kind: '구' }]
 },
 {
  id: 'yuna', name: 'Yuna', g: 'f', cat: '여행', ar: 'p45', photo: 'assets/seereal/yuna-eurostreet.webp',
  secs: 26, at: '오늘 11:45', hoursAgo: 10, streak: 23, badge: { type: 'OPIc', grade: 'AL' }, clap: 47, fire: 25,
  text: "Look where I am today! This is a square in Vienna and the buildings are so grand that I keep looking up. I wore my warmest coat and this blue scarf, but my ears are still freezing. I'm about to find a small bakery for lunch. Wish me luck with the menu!",
  fix: "Look where I am today! This is a square in Vienna, and the buildings are so grand that I keep looking up. I'm wearing my warmest coat and this blue scarf, but my ears are still freezing. I'm about to find a small bakery for lunch. Wish me luck with the menu!",
  ex: [{ en: 'be about to', ko: '막 ~하려 하다', pos: '동사', kind: '구' }, { en: 'grand', ko: '웅장한', pos: '형용사', kind: '단어' }]
 },
 {
  id: 'alex', name: 'Alex', g: 'm', cat: '작업', ar: 'p45', photo: 'assets/seereal/alex-workspace.webp',
  secs: 30, at: '오늘 23:15', hoursAgo: 0.5, streak: 6, badge: null, clap: 18, fire: 9,
  text: "It's almost midnight and I'm still at my desk. I turned the lamp on, put on a lo-fi playlist, and told myself I'd finish one more page. My laptop screen is the only bright thing in the room. I'll go to bed after this paragraph, I promise.",
  fix: "It's almost midnight and I'm still at my desk. I turned the lamp on, put on a lo-fi playlist, and told myself I'd finish one more page. My laptop screen is the only bright thing in the room. I'll go to bed after this paragraph, I promise.",
  ex: [{ en: 'tell myself', ko: '스스로에게 다짐하다', pos: '동사', kind: '구' }, { en: 'the only bright thing', ko: '유일하게 밝은 것', pos: '명사', kind: '구' }]
 },
 {
  id: 'hana', name: 'Hana', g: 'f', cat: '일상', ar: 'p11', photo: 'assets/seereal/hana-bunny.webp',
  secs: 24, at: '오늘 09:30', hoursAgo: 12, streak: 15, badge: null, clap: 63, fire: 38,
  text: "My rabbit Mocha got a new knitted hat this morning. I put a carrot on the blanket to take a picture, and he bit it right away. He looks like a tiny old man going to work. I couldn't stop laughing, so this is my happy moment today.",
  fix: "My rabbit Mocha got a new knitted hat this morning. I put a carrot on the blanket to take a picture, and he bit it right away. He looks like a tiny old man going to work. I couldn't stop laughing, so this is my happy moment today.",
  ex: [{ en: 'right away', ko: '바로, 곧바로', pos: '부사', kind: '구' }, { en: "couldn't stop -ing", ko: '~하지 않을 수 없었다', pos: '동사', kind: '구' }]
 },
 {
  id: 'theo', name: 'Theo', g: 'm', cat: 'OPIc', ar: 'p34', photo: 'assets/seereal/theo-opicnotes.webp',
  secs: 30, at: '오늘 22:30', hoursAgo: 1.5, streak: 11, badge: null, clap: 28, fire: 17,
  text: "My OPIc test is in ten days, so I'm studying at night again. I wrote down five expressions about my hometown and read them out loud with my headphones on. My desk is a mess, but I'm starting to remember the sentences without looking. One more page and then I'll sleep.",
  fix: "My OPIc test is in ten days, so I'm studying at night again. I wrote down five expressions about my hometown and read them out loud with my headphones on. My desk is a mess, but I'm starting to remember the sentences without looking. One more page, and then I'll sleep.",
  ex: [{ en: 'write down', ko: '적어 두다', pos: '동사', kind: '구' }, { en: 'out loud', ko: '소리 내어', pos: '부사', kind: '구' }]
 },
 {
  id: 'riko', name: 'Riko', g: 'f', cat: 'OPIc', ar: 'p45', photo: 'assets/seereal/riko-opicmic.webp',
  secs: 29, at: '오늘 20:50', hoursAgo: 3, streak: 27, badge: { type: 'OPIc', grade: 'AL' }, clap: 35, fire: 29,
  text: "I'm recording my answer to today's OPIc question on my microphone. My goal is to talk for three minutes without stopping. I used to freeze after ten seconds, but now I can fill the time with small details. It's a little embarrassing to hear my voice, but I'll do one more round.",
  fix: "I'm recording my answer to today's OPIc question on my microphone. My goal is to talk for three minutes without stopping. I used to freeze after ten seconds, but now I can fill the time with small details. It's a little embarrassing to hear my own voice, but I'll do one more round.",
  ex: [{ en: 'freeze', ko: '말이 막히다', pos: '동사', kind: '단어' }, { en: 'one more round', ko: '한 번 더', pos: '명사', kind: '구' }]
 },
 {
  id: 'jay', name: 'Jay', g: 'm', cat: '여행', ar: 'p45', photo: 'assets/seereal/jay-camping.webp',
  secs: 28, at: '오늘 06:40', hoursAgo: 15, streak: 9, badge: null, clap: 44, fire: 26,
  text: "I woke up before sunrise and unzipped the tent. The sea was right under the cliff and the sky was pink and orange. I boiled water for coffee while the wind pushed my chair. I didn't check my phone once this morning, and it felt amazing.",
  fix: "I woke up before sunrise and unzipped the tent. The sea was right below the cliff, and the sky was pink and orange. I boiled water for coffee while the wind pushed my chair. I didn't check my phone once this morning, and it felt amazing.",
  ex: [{ en: 'before sunrise', ko: '해 뜨기 전에', pos: '부사', kind: '구' }, { en: 'feel amazing', ko: '정말 좋게 느껴지다', pos: '동사', kind: '구' }]
 },
 {
  id: 'chloe', name: 'Chloe', g: 'f', cat: '카페', ar: 'p34', photo: 'assets/seereal/chloe-cafewindow.webp',
  secs: 27, at: '오늘 15:10', hoursAgo: 6, streak: 14, badge: null, clap: 31, fire: 18,
  text: "It started raining just as I found a seat by the window. I got a latte and a slice of cake, and I'm reading a book I should have finished weeks ago. The raindrops look like little notes on the glass. Honestly, I kind of hope the rain stays a little longer.",
  fix: "It started raining just as I found a seat by the window. I got a latte and a slice of cake, and I'm reading a book I should have finished weeks ago. The raindrops look like little notes on the glass. Honestly, I kind of hope the rain stays a little longer.",
  ex: [{ en: 'just as', ko: '마침 ~할 때', pos: '접속사', kind: '구' }, { en: 'kind of hope', ko: '살짝 바라다', pos: '동사', kind: '구' }]
 },
 {
  id: 'nari', name: 'Nari', g: 'f', cat: '카페', ar: 'p11', photo: 'assets/seereal/nari-brunch.webp',
  secs: 25, at: '오늘 12:15', hoursAgo: 9, streak: 5, badge: null, clap: 26, fire: 14,
  text: "This is my first proper brunch in weeks, so I ordered everything I wanted. Avocado toast, fresh berries, and a strawberry latte that is almost too pretty to drink. The sunlight on the marble table makes the whole meal glow. I'm going to take a slow bite before my next class.",
  fix: "This is my first proper brunch in weeks, so I ordered everything I wanted. Avocado toast, fresh berries, and a strawberry latte that is almost too pretty to drink. The sunlight on the marble table makes the whole meal glow. I'm going to take a slow bite before my next class.",
  ex: [{ en: 'too pretty to drink', ko: '마시기 아까울 만큼 예쁜', pos: '형용사', kind: '구' }, { en: 'take a bite', ko: '한 입 베어 물다', pos: '동사', kind: '구' }]
 }
];
