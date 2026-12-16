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
