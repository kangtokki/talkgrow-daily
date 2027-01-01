// TalkyGrow Daily 추천 표현 (수정 요청 05 4.2). 피드백 화면 "추천 표현" 탭과 단어장에 쓴다
// 형식: {en: 영어 표현, ko: 뜻, pos: 동사·명사·형용사·부사, kind: 숙어·구·단어, ex: 예문}
// - 카테고리 이름은 questions.js의 한국어 카테고리와 같다. 사진 일기는 "사진 일기"
// - 북마크는 en으로 저장한다 (id = 'ph-' + en). en을 바꾸면 이미 북마크한 표현과 따로 보인다
// - 미국 영어 기준. 운영자 검수 필요: 표현, 뜻, 예문
window.PHRASES = {
  "나와 일상": [
    { en: "wind down", ko: "하루를 마무리하며 쉬다", pos: "동사", kind: "구", ex: "I usually wind down with a show after dinner." },
    { en: "run errands", ko: "볼일을 보다", pos: "동사", kind: "구", ex: "I ran a few errands on my way home." },
    { en: "sleep in", ko: "(일부러) 늦잠 자다", pos: "동사", kind: "구", ex: "I like to sleep in on Saturdays." },
    { en: "a creature of habit", ko: "늘 하던 대로 하는 사람", pos: "명사", kind: "숙어", ex: "I'm a creature of habit, so I eat the same breakfast every day." },
    { en: "hectic", ko: "정신없이 바쁜", pos: "형용사", kind: "단어", ex: "My mornings are pretty hectic." },
    { en: "low-key", ko: "조용하고 편안한, 소박한", pos: "형용사", kind: "단어", ex: "I had a low-key weekend at home." },
    { en: "catch up on", ko: "밀린 것을 하다", pos: "동사", kind: "구", ex: "I caught up on sleep last weekend." },
    { en: "on the go", ko: "계속 바쁘게 움직이는", pos: "부사", kind: "숙어", ex: "I'm always on the go during the week." },
    { en: "routine", ko: "일과, 루틴", pos: "명사", kind: "단어", ex: "Walking my dog is part of my morning routine." },
    { en: "tidy up", ko: "정리하다, 치우다", pos: "동사", kind: "구", ex: "I tidy up my room before bed." }
  ],
  "기억과 경험": [
    { en: "look back on", ko: "~을 돌아보다", pos: "동사", kind: "구", ex: "When I look back on it, I'm glad I went." },
    { en: "vividly", ko: "생생하게", pos: "부사", kind: "단어", ex: "I vividly remember my first day at school." },
    { en: "at the time", ko: "그때는", pos: "부사", kind: "구", ex: "At the time, I didn't think it was a big deal." },
    { en: "a turning point", ko: "전환점", pos: "명사", kind: "구", ex: "That trip was a turning point for me." },
    { en: "I'll never forget", ko: "절대 잊지 못할 거야", pos: "동사", kind: "구", ex: "I'll never forget the look on her face." },
    { en: "end up", ko: "결국 ~하게 되다", pos: "동사", kind: "구", ex: "We got lost and ended up at a tiny café." },
    { en: "bittersweet", ko: "씁쓸하면서도 달콤한", pos: "형용사", kind: "단어", ex: "Graduation was a bittersweet moment." },
    { en: "once-in-a-lifetime", ko: "일생에 한 번뿐인", pos: "형용사", kind: "숙어", ex: "It was a once-in-a-lifetime experience." },
    { en: "learn the hard way", ko: "고생하며 배우다", pos: "동사", kind: "숙어", ex: "I learned the hard way to always back up my files." },
    { en: "nostalgic", ko: "그리운, 옛 생각이 나는", pos: "형용사", kind: "단어", ex: "That song always makes me nostalgic." }
  ],
  "취향과 여가": [
    { en: "be into", ko: "~에 빠져 있다", pos: "동사", kind: "구", ex: "I'm really into hiking these days." },
    { en: "go-to", ko: "늘 찾는, 단골", pos: "형용사", kind: "단어", ex: "This is my go-to restaurant." },
    { en: "binge-watch", ko: "몰아서 보다", pos: "동사", kind: "단어", ex: "I binge-watched a whole series last weekend." },
    { en: "not my cup of tea", ko: "내 취향이 아니다", pos: "명사", kind: "숙어", ex: "Horror movies aren't really my cup of tea." },
    { en: "get hooked on", ko: "~에 푹 빠지다", pos: "동사", kind: "구", ex: "I got hooked on baking last year." },
    { en: "hang out", ko: "어울려 놀다", pos: "동사", kind: "구", ex: "I usually hang out with friends on Fridays." },
    { en: "a big fan of", ko: "~을 엄청 좋아하는 사람", pos: "명사", kind: "구", ex: "I'm a big fan of K-dramas." },
    { en: "relaxing", ko: "편안한, 마음이 풀리는", pos: "형용사", kind: "단어", ex: "A long walk is really relaxing for me." },
    { en: "every now and then", ko: "가끔", pos: "부사", kind: "숙어", ex: "I go camping every now and then." },
    { en: "pick up", ko: "(취미를) 시작하다, 배우다", pos: "동사", kind: "구", ex: "I picked up the guitar last year." }
  ],
  "일과 성장": [
    { en: "step out of my comfort zone", ko: "익숙한 영역에서 벗어나다", pos: "동사", kind: "숙어", ex: "Giving a presentation made me step out of my comfort zone." },
    { en: "take on", ko: "(일을) 맡다", pos: "동사", kind: "구", ex: "I took on a new project this month." },
    { en: "tight deadline", ko: "빠듯한 마감", pos: "명사", kind: "구", ex: "We had a tight deadline last week." },
    { en: "learning curve", ko: "배우는 데 걸리는 과정", pos: "명사", kind: "구", ex: "There was a steep learning curve at first." },
    { en: "productive", ko: "생산적인, 일이 잘되는", pos: "형용사", kind: "단어", ex: "I'm most productive in the morning." },
    { en: "get the hang of", ko: "요령을 터득하다", pos: "동사", kind: "숙어", ex: "It took a while, but I got the hang of it." },
    { en: "constructive feedback", ko: "도움이 되는 피드백", pos: "명사", kind: "구", ex: "My manager gives me constructive feedback." },
    { en: "burned out", ko: "완전히 지친", pos: "형용사", kind: "구", ex: "I felt burned out after weeks of overtime." },
    { en: "step by step", ko: "한 걸음씩", pos: "부사", kind: "숙어", ex: "I'm getting better step by step." },
    { en: "pay off", ko: "결실을 보다", pos: "동사", kind: "구", ex: "All that practice finally paid off." }
  ],
  "가치관과 생각": [
    { en: "to be honest", ko: "솔직히 말하면", pos: "부사", kind: "구", ex: "To be honest, I see it a little differently." },
    { en: "it depends on", ko: "~에 따라 다르다", pos: "동사", kind: "구", ex: "It depends on the situation." },
    { en: "from my perspective", ko: "내 관점에서는", pos: "부사", kind: "구", ex: "From my perspective, health comes first." },
    { en: "make a difference", ko: "변화를 만들다, 차이가 나다", pos: "동사", kind: "숙어", ex: "Small habits can make a big difference." },
    { en: "overrated", ko: "과대평가된", pos: "형용사", kind: "단어", ex: "I think fancy coffee is a bit overrated." },
    { en: "on the other hand", ko: "반면에", pos: "부사", kind: "숙어", ex: "On the other hand, it's really expensive." },
    { en: "top priority", ko: "가장 중요한 것", pos: "명사", kind: "구", ex: "Family is my top priority." },
    { en: "torn between", ko: "~ 사이에서 갈등하는", pos: "형용사", kind: "구", ex: "I'm torn between the two options." },
    { en: "stand for", ko: "~을 지지하다, 의미하다", pos: "동사", kind: "구", ex: "I want to work for a company that stands for something." },
    { en: "worth it", ko: "그럴 가치가 있는", pos: "형용사", kind: "구", ex: "It was hard, but it was worth it." }
  ],
  "만약에": [
    { en: "if I had the chance", ko: "기회가 있다면", pos: "부사", kind: "구", ex: "If I had the chance, I'd live abroad for a year." },
    { en: "in a heartbeat", ko: "망설임 없이 당장", pos: "부사", kind: "숙어", ex: "I'd take that job in a heartbeat." },
    { en: "a dream come true", ko: "꿈이 이루어진 것", pos: "명사", kind: "숙어", ex: "Living by the ocean would be a dream come true." },
    { en: "go for it", ko: "한번 해 보다", pos: "동사", kind: "숙어", ex: "If I had more time, I'd totally go for it." },
    { en: "without a doubt", ko: "의심할 여지 없이", pos: "부사", kind: "구", ex: "Without a doubt, I'd choose to travel." },
    { en: "take a leap of faith", ko: "믿고 과감히 뛰어들다", pos: "동사", kind: "숙어", ex: "Sometimes you have to take a leap of faith." },
    { en: "ideally", ko: "이상적으로는", pos: "부사", kind: "단어", ex: "Ideally, I'd work four days a week." },
    { en: "bucket list", ko: "꼭 해 보고 싶은 일 목록", pos: "명사", kind: "구", ex: "Seeing the northern lights is on my bucket list." },
    { en: "tempting", ko: "끌리는, 솔깃한", pos: "형용사", kind: "단어", ex: "Moving to a new city sounds tempting." },
    { en: "have second thoughts", ko: "다시 생각하다, 망설이다", pos: "동사", kind: "숙어", ex: "I'd probably have second thoughts at the last minute." }
  ],
  "사진 일기": [
    { en: "capture", ko: "(사진에) 담다", pos: "동사", kind: "단어", ex: "I wanted to capture the sunset." },
    { en: "in the background", ko: "뒤쪽에, 배경에", pos: "부사", kind: "구", ex: "You can see the mountains in the background." },
    { en: "scenery", ko: "풍경", pos: "명사", kind: "단어", ex: "The scenery was amazing." },
    { en: "breathtaking", ko: "숨 막히게 멋진", pos: "형용사", kind: "단어", ex: "The view from the top was breathtaking." },
    { en: "candid", ko: "꾸미지 않은, 자연스러운", pos: "형용사", kind: "단어", ex: "This is a candid shot of my friend laughing." },
    { en: "snap a picture", ko: "사진을 찍다", pos: "동사", kind: "구", ex: "I snapped a picture before the food got cold." },
    { en: "caught off guard", ko: "방심한 순간에 걸린", pos: "형용사", kind: "숙어", ex: "My brother was caught off guard in this photo." },
    { en: "cozy", ko: "아늑한", pos: "형용사", kind: "단어", ex: "The café was small but cozy." },
    { en: "on a whim", ko: "즉흥적으로", pos: "부사", kind: "숙어", ex: "We took this trip on a whim." },
    { en: "take in", ko: "(경치를) 감상하다", pos: "동사", kind: "구", ex: "We just sat there and took in the view." }
  ]
};
// 질문팩·시즌 이벤트처럼 위에 없는 카테고리는 가까운 카테고리의 표현을 쓴다
window.PHRASE_MAP = { "여행 영어": "취향과 여가", "비즈니스 영어": "일과 성장", "오픽 IH-AL 팩": "나와 일상", "겨울 시즌": "기억과 경험", "봄 시즌": "나와 일상", "여름 시즌": "취향과 여가", "가을 시즌": "기억과 경험" };
// 카테고리마다 함께 보여 줄 표현 카드 테마 (cards.js)
window.PHRASE_CARDS = { "나와 일상": "food", "기억과 경험": "feel", "취향과 여가": "travel", "일과 성장": "work", "가치관과 생각": "idiom", "만약에": "idiom", "사진 일기": "travel" };
window.PHRASE_MAP["SeeReal"] = "사진 일기";

// ============================================================================
// v140 (2026-12-19): 질문 키워드·카테고리별 실전 표현 보강
// pickPhrases()가 질문 문장과 카테고리를 보고 알맞은 주제 표현을 먼저 골라 준다
// ============================================================================
// not: 질문이 이것에 맞으면 권하지 않는다(겨울 질문에 humid 막기, R-073)
window.PHRASE_TOPICS = {
  food: [
    { en: "grab a bite", ko: "간단히 뭐 좀 먹다", pos: "동사", kind: "숙어", ex: "I usually grab a bite near the office at noon." },
    { en: "eat out", ko: "외식하다", pos: "동사", kind: "구", ex: "We eat out on Friday nights." },
    { en: "home-cooked meal", ko: "집밥", pos: "명사", kind: "구", ex: "Nothing beats a home-cooked meal." },
    { en: "do the dishes", ko: "설거지하다", pos: "동사", kind: "구", ex: "I cook, and my roommate does the dishes." },
    { en: "craving", ko: "입이 당기는 것", pos: "명사", kind: "단어", ex: "I had a craving for spicy noodles." },
    { en: "picky eater", ko: "편식하는 사람", pos: "명사", kind: "구", ex: "I'm not a picky eater at all." }
  ],
  cook: [
    { en: "whip up", ko: "뚝딱 만들다", pos: "동사", kind: "구", ex: "I can whip up dinner in twenty minutes." },
    { en: "from scratch", ko: "처음부터 직접", pos: "부사", kind: "구", ex: "I made the soup from scratch." },
    { en: "simmer", ko: "약한 불로 졸이다", pos: "동사", kind: "단어", ex: "Let it simmer for ten minutes." },
    { en: "go-to dish", ko: "단골 요리", pos: "명사", kind: "구", ex: "Pasta is my go-to dish on busy days." },
    { en: "throw together", ko: "간단히 만들어 내다", pos: "동사", kind: "구", ex: "I just threw together a quick salad." },
    { en: "follow a recipe", ko: "레시피를 따라 하다", pos: "동사", kind: "구", ex: "I don't really follow a recipe when I cook." }
  ],
  coffee: [
    { en: "grab a coffee", ko: "커피 한 잔 사 들다", pos: "동사", kind: "구", ex: "I grab a coffee on my way to work." },
    { en: "perk me up", ko: "기운 나게 하다", pos: "동사", kind: "구", ex: "A shot of espresso always perks me up." },
    { en: "on my second cup", ko: "두 번째 잔째", pos: "부사", kind: "구", ex: "I'm already on my second cup today." },
    { en: "coffee run", ko: "커피 사러 가는 일", pos: "명사", kind: "구", ex: "We made a quick coffee run at three." },
    { en: "café vibe", ko: "카페 분위기", pos: "명사", kind: "구", ex: "I love the quiet café vibe on weekday mornings." },
    { en: "decaf", ko: "디카페인 커피", pos: "명사", kind: "단어", ex: "I switch to decaf after lunch." }
  ],
  phone: [
    { en: "scroll through my phone", ko: "폰을 훑어보다", pos: "동사", kind: "구", ex: "I scroll through my phone in bed every night." },
    { en: "run out of battery", ko: "배터리가 떨어지다", pos: "동사", kind: "구", ex: "My phone runs out of battery so fast." },
    { en: "put my phone down", ko: "폰을 내려놓다", pos: "동사", kind: "구", ex: "I try to put my phone down during meals." },
    { en: "check my phone", ko: "폰을 확인하다", pos: "동사", kind: "구", ex: "I check my phone first thing in the morning." },
    { en: "screen time", ko: "화면 보는 시간", pos: "명사", kind: "구", ex: "My screen time was over four hours yesterday." },
    { en: "on my phone all the time", ko: "하루 종일 폰을 보는", pos: "형용사", kind: "구", ex: "I'm on my phone all the time without noticing." }
  ],
  friends: [
    { en: "hang out with", ko: "~와 어울리다", pos: "동사", kind: "구", ex: "I hang out with my friends on weekends." },
    { en: "catch up with", ko: "~와 밀린 이야기를 나누다", pos: "동사", kind: "구", ex: "I caught up with my college friends over dinner." },
    { en: "have a lot in common", ko: "공통점이 많다", pos: "동사", kind: "구", ex: "We have a lot in common, so we never run out of things to say." },
    { en: "keep in touch", ko: "연락을 이어 가다", pos: "동사", kind: "구", ex: "We keep in touch through a group chat." },
    { en: "get together", ko: "함께 모이다", pos: "동사", kind: "구", ex: "We get together once a month for lunch." },
    { en: "close-knit", ko: "사이가 아주 돈독한", pos: "형용사", kind: "단어", ex: "I grew up with a close-knit group of friends." }
  ],
  weekend: [
    { en: "sleep in", ko: "늦잠 자다", pos: "동사", kind: "구", ex: "I sleep in until ten on Saturdays." },
    { en: "take it easy", ko: "편하게 보내다", pos: "동사", kind: "숙어", ex: "I just take it easy at home on weekends." },
    { en: "run errands", ko: "볼일을 보다", pos: "동사", kind: "구", ex: "I run errands and clean my room on Sunday." },
    { en: "make plans", ko: "약속을 잡다", pos: "동사", kind: "구", ex: "I don't like to make plans on weekends." },
    { en: "recharge", ko: "재충전하다", pos: "동사", kind: "단어", ex: "I stay home on weekends to recharge." },
    { en: "weekend getaway", ko: "주말에 다녀오는 짧은 여행", pos: "명사", kind: "구", ex: "We went on a weekend getaway to the mountains." }
  ],
  trip: [
    { en: "book a flight", ko: "항공권을 예매하다", pos: "동사", kind: "구", ex: "I booked a flight to Jeju for next month." },
    { en: "hit the road", ko: "길을 나서다", pos: "동사", kind: "숙어", ex: "We hit the road early to avoid traffic." },
    { en: "get away", ko: "여행을 떠나다", pos: "동사", kind: "구", ex: "I want to get away for a few days." },
    { en: "pack light", ko: "짐을 가볍게 싸다", pos: "동사", kind: "구", ex: "I always pack light for short trips." },
    { en: "must-see spot", ko: "꼭 봐야 할 곳", pos: "명사", kind: "구", ex: "The night market was the must-see spot on our trip." },
    { en: "worth every penny", ko: "돈이 아깝지 않은", pos: "형용사", kind: "숙어", ex: "The view was worth every penny." }
  ],
  work: [
    { en: "get off work", ko: "퇴근하다", pos: "동사", kind: "구", ex: "I usually get off work around six." },
    { en: "commute", ko: "출퇴근하다", pos: "동사", kind: "단어", ex: "I commute by subway every day." },
    { en: "wrap up", ko: "마무리하다", pos: "동사", kind: "구", ex: "I wrap up my work before I leave." },
    { en: "have a lot on my plate", ko: "할 일이 많다", pos: "동사", kind: "숙어", ex: "I have a lot on my plate this week." },
    { en: "coworker", ko: "직장 동료", pos: "명사", kind: "단어", ex: "My coworkers are really easy to talk to." },
    { en: "work from home", ko: "재택근무하다", pos: "동사", kind: "구", ex: "I work from home on Fridays." }
  ],
  morning: [
    { en: "hit snooze", ko: "알람을 미루다", pos: "동사", kind: "구", ex: "I hit snooze three times every morning." },
    { en: "get ready for work", ko: "출근 준비를 하다", pos: "동사", kind: "구", ex: "It takes me thirty minutes to get ready for work." },
    { en: "morning routine", ko: "아침 루틴", pos: "명사", kind: "구", ex: "My morning routine starts with a glass of water." },
    { en: "start my day", ko: "하루를 시작하다", pos: "동사", kind: "구", ex: "I start my day with a short walk." },
    { en: "rush out the door", ko: "급히 집을 나서다", pos: "동사", kind: "구", ex: "I always rush out the door without breakfast." },
    { en: "early bird", ko: "아침형 인간", pos: "명사", kind: "구", ex: "I'm not really an early bird." }
  ],
  weather: [
    { en: "chilly", ko: "쌀쌀한", pos: "형용사", kind: "단어", ex: "It's a bit chilly this morning.", not: /summer|hot/i },
    { en: "pour", ko: "퍼붓다", pos: "동사", kind: "단어", ex: "It started to pour right after lunch." },
    { en: "clear up", ko: "(날씨가) 개다", pos: "동사", kind: "구", ex: "I hope the sky clears up this afternoon." },
    { en: "bundle up", ko: "단단히 입다", pos: "동사", kind: "구", ex: "You should bundle up before going out.", not: /summer|hot/i },
    { en: "humid", ko: "습한", pos: "형용사", kind: "단어", ex: "Summer in Korea is hot and humid.", not: /winter|snow|cold|christmas/i },
    { en: "soak up the sun", ko: "햇볕을 쐬다", pos: "동사", kind: "구", ex: "We soaked up the sun at the park.", not: /winter|snow|cold|christmas/i }
  ],
  health: [
    { en: "work out", ko: "운동하다", pos: "동사", kind: "구", ex: "I work out three times a week." },
    { en: "go for a run", ko: "달리기를 하다", pos: "동사", kind: "구", ex: "I go for a run by the river in the morning." },
    { en: "stay in shape", ko: "몸매를 유지하다", pos: "동사", kind: "구", ex: "Walking helps me stay in shape." },
    { en: "cut back on", ko: "~을 줄이다", pos: "동사", kind: "구", ex: "I'm trying to cut back on sugar." },
    { en: "get some fresh air", ko: "바람을 쐬다", pos: "동사", kind: "구", ex: "I went out to get some fresh air." },
    { en: "stick to", ko: "~을 꾸준히 지키다", pos: "동사", kind: "구", ex: "It's hard to stick to a routine." }
  ],
  hobby: [
    { en: "pick up a hobby", ko: "취미를 시작하다", pos: "동사", kind: "구", ex: "I picked up a new hobby last year." },
    { en: "spend my free time", ko: "여가 시간을 보내다", pos: "동사", kind: "구", ex: "I spend my free time reading or drawing." },
    { en: "get into", ko: "~에 빠지다", pos: "동사", kind: "구", ex: "I got into baking during the winter." },
    { en: "big fan of", ko: "~을 무척 좋아하다", pos: "형용사", kind: "구", ex: "I'm a big fan of old movies." },
    { en: "try out", ko: "해 보다", pos: "동사", kind: "구", ex: "I want to try out rock climbing." },
    { en: "kill time", ko: "시간을 때우다", pos: "동사", kind: "구", ex: "I play games on my phone to kill time." }
  ],
  home: [
    { en: "tidy up", ko: "정리하다", pos: "동사", kind: "구", ex: "I tidy up my room every Sunday." },
    { en: "cozy", ko: "아늑한", pos: "형용사", kind: "단어", ex: "My room is small but cozy." },
    { en: "favorite spot", ko: "가장 좋아하는 자리", pos: "명사", kind: "구", ex: "My favorite spot is the sofa by the window." },
    { en: "move in", ko: "이사 오다", pos: "동사", kind: "구", ex: "We moved in last spring." },
    { en: "neat and organized", ko: "깔끔하게 정돈된", pos: "형용사", kind: "구", ex: "I like my desk neat and organized." },
    { en: "nearby", ko: "근처의", pos: "형용사", kind: "단어", ex: "There's a quiet park nearby." }
  ],
  family: [
    { en: "spend time with my family", ko: "가족과 시간을 보내다", pos: "동사", kind: "구", ex: "I spend time with my family on holidays." },
    { en: "take after", ko: "~를 닮다", pos: "동사", kind: "구", ex: "I take after my mom in many ways." },
    { en: "family gathering", ko: "가족 모임", pos: "명사", kind: "구", ex: "We have a big family gathering every New Year." },
    { en: "quality time", ko: "함께하는 알찬 시간", pos: "명사", kind: "구", ex: "Weekend dinners are our quality time." },
    { en: "look up to", ko: "~를 존경하다", pos: "동사", kind: "구", ex: "I look up to my older sister." },
    { en: "close to my family", ko: "가족과 가까운", pos: "형용사", kind: "구", ex: "I'm very close to my family." }
  ],
  shopping: [
    { en: "window shopping", ko: "눈으로만 구경하기", pos: "명사", kind: "구", ex: "I went window shopping after lunch." },
    { en: "splurge on", ko: "~에 과감히 돈을 쓰다", pos: "동사", kind: "구", ex: "I splurged on a nice pair of shoes." },
    { en: "good deal", ko: "좋은 가격", pos: "명사", kind: "구", ex: "That jacket was a really good deal." },
    { en: "try it on", ko: "입어 보다", pos: "동사", kind: "구", ex: "Can I try it on first?" },
    { en: "sold out", ko: "품절된", pos: "형용사", kind: "구", ex: "The item I wanted was sold out." },
    { en: "return it", ko: "반품하다", pos: "동사", kind: "구", ex: "I had to return it because it was too big." }
  ],
  media: [
    { en: "binge-watch", ko: "몰아서 보다", pos: "동사", kind: "단어", ex: "I binge-watched a whole season last weekend." },
    { en: "listen to podcasts", ko: "팟캐스트를 듣다", pos: "동사", kind: "구", ex: "I listen to podcasts on my commute." },
    { en: "catch up on a show", ko: "밀린 드라마를 보다", pos: "동사", kind: "구", ex: "I caught up on a show last night." },
    { en: "favorite playlist", ko: "좋아하는 재생목록", pos: "명사", kind: "구", ex: "I put on my favorite playlist while cleaning." },
    { en: "background music", ko: "배경 음악", pos: "명사", kind: "구", ex: "I always have background music on at home." },
    { en: "hooked on", ko: "~에 푹 빠진", pos: "형용사", kind: "구", ex: "I'm hooked on this new series." }
  ],
  study: [
    { en: "practice out loud", ko: "소리 내어 연습하다", pos: "동사", kind: "구", ex: "I practice out loud every morning." },
    { en: "make progress", ko: "실력이 늘다", pos: "동사", kind: "구", ex: "I'm slowly making progress in English." },
    { en: "get better at", ko: "~에 더 능숙해지다", pos: "동사", kind: "구", ex: "I want to get better at speaking." },
    { en: "keep practicing", ko: "계속 연습하다", pos: "동사", kind: "구", ex: "Just keep practicing a little every day." },
    { en: "step by step", ko: "한 걸음씩", pos: "부사", kind: "숙어", ex: "I'm learning it step by step." },
    { en: "out of my comfort zone", ko: "익숙한 영역 밖의", pos: "형용사", kind: "구", ex: "Speaking English still feels out of my comfort zone." }
  ]
};
// 질문 문장에서 주제를 찾아 주는 규칙 (위에서부터 먼저 맞는 것을 쓴다)
window.PHRASE_TOPIC_RULES = [
  { re: /\b(cook|cooking|recipe|dish|meal|food|eat|ate|dinner|lunch|breakfast|lunch)\b/i, keys: ['cook', 'food'] },
  { re: /\b(coffee|latte|espresso|cafe|café)\b/i, keys: ['coffee'] },
  { re: /\b(phone|smartphone|text|app|screen|battery)\b/i, keys: ['phone'] },
  { re: /\b(friend|friends|best friend|classmate)\b/i, keys: ['friends'] },
  { re: /\b(weekend|saturday|sunday|day off)\b/i, keys: ['weekend'] },
  { re: /\b(trip|travel|traveling|travelling|vacation|holiday|flight|jeju|abroad)\b/i, keys: ['trip'] },
  { re: /\b(morning|wake up|alarm|routine)\b/i, keys: ['morning'] },
  { re: /\b(work|job|office|boss|coworker|colleague|meeting|overtime|commute|career)\b/i, keys: ['work'] },
  { re: /\b(sports?|skiing)\b/i, keys: ['health'] },
  { re: /\b(weather|rain|rainy|snow|sunny|hot|cold|season|autumn|winter|summer|spring)\b/i, keys: ['weather'] },
  { re: /\b(exercise|work out|workout|run|running|health|diet|gym|walk)\b/i, keys: ['health'] },
  { re: /\b(hobby|hobbies|free time|fun|game|games|draw|drawing|music|movie|movies|drama|book|reading|guitar)\b/i, keys: ['hobby'] },
  { re: /\b(home|room|house|apartment|neighborhood|desk|clean|tidy)\b/i, keys: ['home'] },
  { re: /\b(family|mom|mother|dad|father|parents|brother|sister|grandma|grandparents)\b/i, keys: ['family'] },
  { re: /\b(shop|shopping|buy|store|mall|clothes|shoes|online order)\b/i, keys: ['shopping'] },
  { re: /\b(music|podcast|playlist|movie|movies|show|series|drama|watch|TV|netflix|youtube)\b/i, keys: ['media'] },
  { re: /\b(stud(y|ied|ying)|learn|learning|english|language|practice|speak)\b/i, keys: ['study'] }
];

