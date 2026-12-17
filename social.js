// TalkyGrow Daily 함께 말하기 피드 (2026-12-17 은진님 요청)
// 스터디 멤버들의 오늘 인증 상태와 말하기 일기, 친구 영어 페이지 데이터.
// 서버가 생기기 전까지 쓰는 예시 데이터다 (2단계에서 서버 데이터로 바뀐다). 내 기록은 sessions·streakInfo()에서 실시간으로 그린다.
// 형식: {id, name, level(토끼 단계 0~9), streak(연속), speaks(총 말하기), done(오늘 했는지), at(오늘 시각),
//        photos(사진 일기 3열 그리드, assets/social/<이름>.webp), entries:[{id, when, tag, q, text, fix, ex:[{en,ko,pos,kind}], photo, clap, fire}]}
// ex는 단어장에 그대로 담긴다. id는 'ph-'+영어표현 (phrases.js와 같은 규칙)이라 추천 표현과 겹치면 하나로 모인다.
window.SOCIAL_MEMBERS = [
 {
  id: 'minji', name: '민지', level: 6, streak: 14, speaks: 186, done: true, at: '07:42',
  photos: ['coffee', 'breakfast', 'street'],
  entries: [
   {
    id: 'minji-1', when: '오늘 07:42', tag: '아침 루틴',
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
    id: 'minji-2', when: '어제 22:10', tag: '하루 돌아보기',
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
  id: 'hyunwoo', name: '현우', level: 7, streak: 9, speaks: 240, done: true, at: '08:05',
  photos: ['rain', 'street', 'night'],
  entries: [
   {
    id: 'hyunwoo-1', when: '오늘 08:05', tag: '오늘 날씨',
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
    id: 'hyunwoo-2', when: '어제 21:30', tag: '요즘 가는 곳',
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
  id: 'sujin', name: '수진', level: 8, streak: 21, speaks: 312, done: true, at: '06:50',
  photos: ['river', 'breakfast', 'coffee'],
  entries: [
   {
    id: 'sujin-1', when: '오늘 06:50', tag: '주말 충전',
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
    id: 'sujin-2', when: '어제 20:15', tag: '아침 식사',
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
  id: 'taeho', name: '태호', level: 4, streak: 4, speaks: 58, done: false, at: '',
  photos: ['night', 'street', 'rain'],
  entries: [
   {
    id: 'taeho-1', when: '어제 22:10', tag: '이번 달 목표',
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
    id: 'taeho-2', when: '12월 15일 22:40', tag: '퇴근길',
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
